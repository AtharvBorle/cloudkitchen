"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ResponsiveCashHandover from "@/components/seller/delivery/responsive/ResponsiveCashHandover";
import { fetchApi } from "@/lib/fetch-api";
import { sellerRoute } from "@/lib/portal-urls";
import {
  extractCustomerNameFromTx,
  extractPaymentMethodFromTx,
} from "@/lib/export-rider-ledger-csv";

function CashHandoverContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const riderId = searchParams.get("riderId");

  const [rider, setRider] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadRiderAndTransactions = React.useCallback(async () => {
    try {
      const res = await fetchApi("/api/seller/delivery");
      if (res.ok) {
        const data = await res.json();
        const list = data.data?.deliveryPersons || data.deliveryPersons || data.data || [];
        if (Array.isArray(list) && list.length > 0) {
          const found = riderId
            ? list.find((r: any) => r.id === riderId) || list[0]
            : list[0];
          if (found) {
            setRider(found);
            setIsConfirmed((found.outstandingBalance ?? 0) <= 0);

            try {
              const txRes = await fetchApi(`/api/seller/delivery/${found.id}/transactions`);
              if (txRes.ok) {
                const txData = await txRes.json();
                const txList = txData.data?.transactions || txData.transactions || txData.data || [];
                if (Array.isArray(txList)) {
                  setTransactions(txList);
                }
              }
            } catch (txErr) {
              console.error("Failed to load rider transactions:", txErr);
            }
          }
        }
      }
    } catch (err) {
      console.error("Failed to load delivery person details:", err);
    }
  }, [riderId]);

  useEffect(() => {
    loadRiderAndTransactions();
  }, [loadRiderAndTransactions]);

  const handleConfirmReceipt = async () => {
    if (!rider || !rider.id || isConfirming) return;
    const amount = Math.max(0, Number(rider.outstandingBalance ?? 0));
    if (amount <= 0 || isConfirmed) {
      setIsConfirmed(true);
      setFeedback({
        type: "success",
        message: "This cash handover has already been confirmed and settled.",
      });
      return;
    }

    setIsConfirming(true);
    setFeedback(null);
    try {
      const res = await fetchApi(`/api/seller/delivery/${rider.id}/collect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          description: "Mobile cash handover confirmed by seller",
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        const errMsg =
          payload?.message ||
          payload?.error ||
          "Failed to confirm cash handover. Please try again.";
        // If already settled on the server (409), refresh state immediately
        if (res.status === 409) {
          setIsConfirmed(true);
          await loadRiderAndTransactions();
        }
        setFeedback({ type: "error", message: errMsg });
        return;
      }

      const newBalance = Math.max(
        0,
        Number(payload?.data?.outstandingBalance ?? payload?.outstandingBalance ?? 0)
      );
      setRider((prev: any) => (prev ? { ...prev, outstandingBalance: newBalance } : prev));
      setIsConfirmed(newBalance <= 0);
      setFeedback({
        type: "success",
        message: `Receipt of ₹${amount.toLocaleString("en-IN")} confirmed successfully! Remaining balance: ₹${newBalance.toLocaleString("en-IN")}.`,
      });
      await loadRiderAndTransactions();
    } catch (err) {
      console.error("Failed to collect cash:", err);
      setFeedback({
        type: "error",
        message: "Network error while confirming cash handover. Please try again.",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  const cashOrders = React.useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return [];
    }
    return transactions.map((tx: any, idx: number) => {
      const txType = String(tx.type || "COD_COLLECTION").toUpperCase();
      const isSettlement = txType === "SETTLEMENT";
      const isAdjustment = txType === "ADJUSTMENT";
      const rawNum = Number(tx.amount || 0);
      const amt = Math.abs(rawNum);
      const isOutward = isSettlement || (isAdjustment && rawNum < 0);

      const orderRef = tx.order?.orderNumber
        ? `#${tx.order.orderNumber}`
        : tx.orderId
          ? `#${String(tx.orderId).slice(0, 8)}`
          : tx.description?.match(/#[A-Za-z0-9-]+/)?.[0] ||
            (isSettlement ? "Settlement" : isAdjustment ? "Adjustment" : `#ORD-${idx + 101}`);

      const custName = extractCustomerNameFromTx(tx);
      const payMethod = extractPaymentMethodFromTx(tx);
      const displayLabel = isSettlement
        ? (tx.description?.trim() || "Cash Handover to Owner")
        : isAdjustment
          ? (tx.description?.trim() || "Balance Adjustment")
          : custName === "N/A"
            ? "Customer"
            : custName;

      return {
        id: tx.id || String(idx),
        orderId: tx.orderId || tx.order?.id || undefined,
        orderNumber: orderRef,
        customerName: displayLabel,
        rawCustomerName: custName,
        paymentMethod: payMethod,
        amount: `${isOutward ? "-" : "+"}₹${amt.toLocaleString("en-IN")}`,
        rawAmount: isOutward ? -amt : amt,
        type: txType,
        description: tx.description || "",
        status: String(tx.status || "COMPLETED").toUpperCase(),
        createdAt: tx.createdAt || undefined,
      };
    });
  }, [transactions]);

  const collectionOrdersCount = React.useMemo(
    () => cashOrders.filter((o) => o.type !== "SETTLEMENT" && o.type !== "ADJUSTMENT").length,
    [cashOrders]
  );

  // Always show actual pending cash balance (₹0 once settled — never fall back to historical order sums!)
  const pendingBalance = Math.max(0, Number(rider?.outstandingBalance ?? 0));

  return (
    <ResponsiveCashHandover
      riderName={rider?.name || "Rider"}
      riderPhone={rider?.phone || "N/A"}
      riderVehicleNumber={rider?.vehicleNumber || rider?.vehicleType || "N/A"}
      riderInitials={
        rider?.name
          ? rider.name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
          : "RD"
      }
      totalCash={`₹${pendingBalance.toLocaleString("en-IN")}`}
      pendingAmount={pendingBalance}
      ordersCount={collectionOrdersCount}
      orders={cashOrders}
      transactions={transactions}
      isConfirming={isConfirming}
      isConfirmed={isConfirmed || pendingBalance <= 0}
      feedbackMessage={feedback}
      onConfirmReceipt={handleConfirmReceipt}
      onBack={() => router.push(sellerRoute("/seller/delivery/riders"))}
    />
  );
}

export default function ResponsiveCashHandoverPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 24, textAlign: "center", color: "#64748B" }}>
          Loading Cash Handover...
        </div>
      }
    >
      <CashHandoverContent />
    </Suspense>
  );
}


