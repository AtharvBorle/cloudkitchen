"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check, CheckCircle2, AlertTriangle, Bell, Download } from "lucide-react";
import styles from "./ResponsiveCashHandover.module.css";
import { sellerRoute } from "@/lib/portal-urls";
import {
  downloadRiderLedgerCsv,
  filterRiderLedgerRows,
  type RiderLedgerCsvRowInput,
} from "@/lib/export-rider-ledger-csv";

export interface CashOrderLine {
  id: string;
  orderId?: string;
  orderNumber: string;
  customerName: string;
  rawCustomerName?: string;
  paymentMethod?: string;
  amount: string;
  rawAmount?: number;
  type?: string;
  description?: string;
  status?: string;
  createdAt?: string;
}

export interface DiscrepancyRecord {
  id: string;
  ticketId: string;
  riderName: string;
  expectedAmount: string;
  actualAmount: string;
  shortageAmount: string;
  reason: string;
  note: string;
  status: "UNDER_REVIEW" | "RESOLVED" | "PENDING_VERIFICATION";
  createdAt: string;
}

export interface ResponsiveCashHandoverProps {
  riderName?: string;
  riderPhone?: string;
  riderVehicleNumber?: string;
  riderInitials?: string;
  totalCash?: string;
  pendingAmount?: number;
  ordersCount?: number;
  orders?: CashOrderLine[];
  transactions?: RiderLedgerCsvRowInput[];
  showReportDiscrepancy?: boolean;
  isConfirming?: boolean;
  isConfirmed?: boolean;
  feedbackMessage?: { type: "success" | "error"; message: string } | null;
  onConfirmReceipt?: () => void;
  onReportDiscrepancy?: () => void;
  onBack?: () => void;
}

const DEFAULT_ORDERS: CashOrderLine[] = [];

export const ResponsiveCashHandover: React.FC<ResponsiveCashHandoverProps> = ({
  riderName = "Rider",
  riderPhone = "N/A",
  riderVehicleNumber = "N/A",
  riderInitials = "RD",
  totalCash = "₹0",
  pendingAmount,
  ordersCount = 0,
  orders = DEFAULT_ORDERS,
  transactions,
  showReportDiscrepancy = false,
  isConfirming = false,
  isConfirmed = false,
  feedbackMessage = null,
  onConfirmReceipt,
  onReportDiscrepancy,
  onBack,
}) => {
  const router = useRouter();
  const [isChecked, setIsChecked] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isReporting, setIsReporting] = useState(false);

  const numericTotalCash =
    pendingAmount !== undefined
      ? pendingAmount
      : parseFloat(String(totalCash || "0").replace(/[^0-9.]/g, "")) || 0;
  const isSettled = isConfirmed || numericTotalCash <= 0;

  // Filter States for Mobile Ledger & CSV Export
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const exportSourceRows: RiderLedgerCsvRowInput[] = React.useMemo(() => {
    if (transactions && transactions.length > 0) {
      return transactions;
    }
    return (orders || []).map((o) => ({
      id: o.id,
      orderId: o.orderId,
      orderNumber: o.orderNumber,
      createdAt: o.createdAt,
      type: o.type || "COD_COLLECTION",
      amount: o.rawAmount !== undefined ? o.rawAmount : o.amount,
      customerName: o.rawCustomerName || o.customerName,
      paymentMethod: o.paymentMethod,
      description: o.description || `Cash Collected from ${o.orderNumber}`,
      status: o.status || "COMPLETED",
    }));
  }, [transactions, orders]);

  const filteredExportRows = React.useMemo(() => {
    return filterRiderLedgerRows(exportSourceRows, {
      fromDate,
      toDate,
      typeFilter,
      searchQuery,
    });
  }, [exportSourceRows, fromDate, toDate, typeFilter, searchQuery]);

  const filteredOrders = React.useMemo(() => {
    return filterRiderLedgerRows(
      (orders || []).map((o) => ({
        ...o,
        amount: o.rawAmount !== undefined ? o.rawAmount : o.amount,
        _orig: o,
      })),
      { fromDate, toDate, typeFilter, searchQuery }
    ).map((r) => r._orig);
  }, [orders, fromDate, toDate, typeFilter, searchQuery]);

  // Discrepancy Form States
  const [discrepancyReason, setDiscrepancyReason] = useState("Cash shortage in handover");
  const [actualCashReceived, setActualCashReceived] = useState("");
  const [discrepancyNotes, setDiscrepancyNotes] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("seller_cash_discrepancies");
      } catch {}
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleBack = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onBack) {
      onBack();
    } else {
      router.push(sellerRoute("/seller/delivery/riders"));
    }
  };

  const handleConfirm = () => {
    if (!isChecked || isConfirming || isSettled) return;
    if (onConfirmReceipt) {
      onConfirmReceipt();
    } else {
      showToast(`Receipt of ${totalCash} confirmed successfully!`);
      setTimeout(() => {
        router.push(sellerRoute("/seller/delivery/riders"));
      }, 1000);
    }
  };

  const handleReport = () => {
    if (onReportDiscrepancy) {
      onReportDiscrepancy();
    } else {
      setActualCashReceived("");
      setDiscrepancyNotes("");
      setIsReporting(true);
    }
  };

  const handleSubmitDiscrepancy = () => {
    const ordersTotal = orders.reduce(
      (sum, o) => sum + (parseFloat(o.amount.replace(/[^0-9.]/g, "")) || 0),
      0
    );
    const parsedTotalCash = parseFloat(totalCash.replace(/[^0-9.]/g, "")) || 0;
    const rawExpected = parsedTotalCash > 0 ? parsedTotalCash : ordersTotal;
    const rawActual = parseFloat(actualCashReceived.replace(/[^0-9.]/g, "")) || 0;
    const rawShortage = Math.max(0, rawExpected - rawActual);
    const ticketNum = `DISC-${Math.floor(100000 + Math.random() * 900000)}`;

    const newRecord: DiscrepancyRecord = {
      id: `disc-${Date.now()}`,
      ticketId: ticketNum,
      riderName,
      expectedAmount: `₹${rawExpected.toLocaleString("en-IN")}`,
      actualAmount: actualCashReceived ? `₹${rawActual.toLocaleString("en-IN")}` : "₹0",
      shortageAmount: `₹${rawShortage.toLocaleString("en-IN")}`,
      reason: discrepancyReason,
      note: discrepancyNotes.trim() || "Mismatch reported by seller during cash handover verification.",
      status: "UNDER_REVIEW",
      createdAt: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    };

    if (typeof window !== "undefined") {
      try {
        window.dispatchEvent(new CustomEvent("seller-discrepancy-submitted", { detail: newRecord }));
      } catch {}
    }

    setIsReporting(false);
    showToast(`Discrepancy ticket #${ticketNum} reported.`);
  };

  const handleExportCsv = () => {
    downloadRiderLedgerCsv(filteredExportRows, {
      riderName,
      riderPhone,
      vehicleNumber: riderVehicleNumber,
      filenamePrefix: "rider_ledger",
    });
    showToast(
      `Rider ledger CSV exported (${filteredExportRows.length} ${filteredExportRows.length === 1 ? "row" : "rows"}).`
    );
  };

  return (
    <div className={styles.screenWrapper}>
      {/* 420px Mobile View Container */}
      <div className={styles.mobileContainer}>
        {/* Top Header Bar */}
        <header className={styles.topBar}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
            aria-label="Back"
            title="Back"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>

          <h1 className={styles.headerTitle}>Cash Handover</h1>

          <button
            type="button"
            className={styles.iconButton}
            onClick={() => router.push(sellerRoute("/seller/notifications"))}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={20} />
          </button>
        </header>

        {/* Content Area */}
        <main className={styles.contentArea}>
          {/* Rider Card */}
          <section className={styles.riderCard}>
            <div className={styles.avatarCircle}>{riderInitials}</div>
            <div className={styles.riderInfo}>
              <h2 className={styles.riderName}>{riderName}</h2>
              <p className={styles.riderSubtext}>
                {isSettled ? "All cash handovers settled" : "is handing over cash"}
              </p>
            </div>
          </section>

          {/* Highlight Cash Banner */}
          <section
            className={styles.highlightBanner}
            style={
              isSettled
                ? {
                    background: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
                    borderColor: "#86EFAC",
                  }
                : undefined
            }
          >
            <h3
              className={styles.amountTitle}
              style={isSettled ? { color: "#15803D" } : undefined}
            >
              {totalCash}
            </h3>
            <p
              className={styles.ordersCountText}
              style={isSettled ? { color: "#166534" } : undefined}
            >
              {isSettled
                ? "Completed • No Pending Cash"
                : `Pending Handover • ${ordersCount} ${ordersCount === 1 ? "Order" : "Orders"} Total`}
            </p>
          </section>

          {/* Confirmation Feedback Banner */}
          {feedbackMessage && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "12px 14px",
                borderRadius: "12px",
                backgroundColor: feedbackMessage.type === "success" ? "#ECFDF5" : "#FEF2F2",
                border: `1px solid ${feedbackMessage.type === "success" ? "#86EFAC" : "#FECACA"}`,
                color: feedbackMessage.type === "success" ? "#166534" : "#991B1B",
                fontSize: "13px",
                fontWeight: 600,
                lineHeight: 1.4,
              }}
            >
              {feedbackMessage.type === "success" ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: "1px" }} />
              ) : (
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: "1px" }} />
              )}
              <span>{feedbackMessage.message}</span>
            </div>
          )}

          {/* Orders Breakdown */}
          <section className={styles.breakdownSection}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <h4 className={styles.sectionLabel} style={{ margin: 0 }}>ORDERS BREAKDOWN</h4>
              {exportSourceRows.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2563EB",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    cursor: "pointer",
                    padding: "2px 4px",
                  }}
                  title="Export Rider Ledger CSV"
                >
                  <Download size={13} />
                  <span>Export CSV ({filteredExportRows.length})</span>
                </button>
              )}
            </div>

            {exportSourceRows.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  padding: "8px",
                  marginBottom: "8px",
                  backgroundColor: "#F8FAFC",
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                  <input
                    type="date"
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(e) => setFromDate(e.target.value)}
                    aria-label="From date"
                    style={{
                      width: "100%",
                      fontSize: "11px",
                      padding: "5px 6px",
                      borderRadius: "6px",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                      boxSizing: "border-box",
                    }}
                  />
                  <input
                    type="date"
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(e) => setToDate(e.target.value)}
                    aria-label="To date"
                    style={{
                      width: "100%",
                      fontSize: "11px",
                      padding: "5px 6px",
                      borderRadius: "6px",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    aria-label="Transaction type filter"
                    style={{
                      fontSize: "11px",
                      padding: "5px 6px",
                      borderRadius: "6px",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                      color: "#334155",
                    }}
                  >
                    <option value="ALL">All Types</option>
                    <option value="COD_COLLECTION">Collection</option>
                    <option value="SETTLEMENT">Settlement</option>
                    <option value="ADJUSTMENT">Adjustment</option>
                  </select>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search order / customer..."
                    aria-label="Search ledger entries"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: "11px",
                      padding: "5px 8px",
                      borderRadius: "6px",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                    }}
                  />
                  {(fromDate || toDate || typeFilter !== "ALL" || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFromDate("");
                        setToDate("");
                        setTypeFilter("ALL");
                        setSearchQuery("");
                      }}
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: "#DC2626",
                        background: "#FEE2E2",
                        border: "none",
                        borderRadius: "6px",
                        padding: "0 8px",
                        cursor: "pointer",
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className={styles.breakdownList}>
              {filteredOrders.length === 0 ? (
                <div style={{ padding: "16px 8px", textAlign: "center", color: "#64748B", fontSize: "0.85rem" }}>
                  {orders.length === 0
                    ? "No transactions recorded yet."
                    : "No records match the applied filters."}
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const txType = String(order.type || "COD_COLLECTION").toUpperCase();
                  const isSettlement = txType === "SETTLEMENT";
                  const isAdjustment = txType === "ADJUSTMENT";
                  const dateLabel = order.createdAt
                    ? new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "";
                  const badgeBg = isSettlement ? "#ECFDF5" : isAdjustment ? "#FEF3C7" : "#EFF6FF";
                  const badgeColor = isSettlement ? "#059669" : isAdjustment ? "#B45309" : "#2563EB";
                  const badgeText = isSettlement ? "Settlement" : isAdjustment ? "Adjustment" : "Collection";
                  const amtColor = isSettlement || (order.rawAmount !== undefined && order.rawAmount < 0)
                    ? "#059669"
                    : "#0F172A";

                  return (
                    <div key={order.id} className={styles.breakdownRow} style={{ alignItems: "flex-start", gap: "8px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: 0, flex: 1 }}>
                        <span className={styles.orderText} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "5px" }}>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 700,
                              padding: "1px 6px",
                              borderRadius: "999px",
                              backgroundColor: badgeBg,
                              color: badgeColor,
                              flexShrink: 0,
                            }}
                          >
                            {badgeText}
                          </span>
                          <strong className={styles.orderNum}>{order.orderNumber}</strong>
                        </span>
                        <span
                          className={styles.orderCust}
                          style={{
                            fontSize: "12px",
                            color: "#475569",
                            whiteSpace: "normal",
                            wordBreak: "break-word",
                          }}
                        >
                          {order.customerName}
                        </span>
                        {dateLabel && (
                          <span style={{ fontSize: "10.5px", color: "#94A3B8" }}>{dateLabel}</span>
                        )}
                      </div>
                      <span
                        className={styles.orderAmount}
                        style={{ color: amtColor, flexShrink: 0, whiteSpace: "nowrap" }}
                      >
                        {order.amount}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Confirmation Controls (Hidden once settled to prevent duplicate confirmations) */}
          {isSettled ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "14px 16px",
                borderRadius: "14px",
                backgroundColor: "#ECFDF5",
                border: "1px solid #86EFAC",
                color: "#15803D",
                fontSize: "14px",
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={18} />
              <span>Cash Handover Completed</span>
            </div>
          ) : (
            <>
              {/* Confirmation Checkbox Card */}
              <div
                className={styles.checkboxCard}
                onClick={() => {
                  if (!isConfirming) setIsChecked((prev) => !prev);
                }}
                role="checkbox"
                aria-checked={isChecked}
                aria-disabled={isConfirming}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (!isConfirming && (e.key === "Enter" || e.key === " ")) {
                    setIsChecked((prev) => !prev);
                  }
                }}
                style={isConfirming ? { opacity: 0.65, pointerEvents: "none" } : undefined}
              >
                <div
                  className={`${styles.checkboxBox} ${
                    !isChecked ? styles.checkboxBoxUnchecked : ""
                  }`}
                >
                  {isChecked && <Check size={14} strokeWidth={3.2} />}
                </div>
                <span className={styles.checkboxLabel}>
                  I confirm I have received {totalCash} in cash
                </span>
              </div>

              {/* Confirm Receipt Action */}
              <button
                type="button"
                className={styles.confirmReceiptBtn}
                disabled={!isChecked || isConfirming}
                onClick={handleConfirm}
              >
                {isConfirming ? "Confirming Receipt..." : "Confirm Receipt"}
              </button>
            </>
          )}

          {/* Report Discrepancy & Export Actions */}
          {(showReportDiscrepancy || orders.length > 0) && (
            <div style={{ display: "flex", gap: "8px", width: "100%" }}>
              {showReportDiscrepancy && (
                <button
                  type="button"
                  className={styles.reportBtn}
                  onClick={handleReport}
                  style={{ flex: 1 }}
                >
                  Report discrepancy
                </button>
              )}
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "12px 14px",
                    backgroundColor: "#FFFFFF",
                    color: "#475569",
                    border: "1px solid #CBD5E1",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    width: showReportDiscrepancy ? "auto" : "100%",
                  }}
                  title="Download Handover CSV"
                >
                  <Download size={15} />
                  <span>{showReportDiscrepancy ? "CSV" : "Download Handover CSV"}</span>
                </button>
              )}
            </div>
          )}
        </main>

        {/* Report Discrepancy Modal */}
        {isReporting && (
          <div
            className={styles.modalOverlay}
            onClick={() => setIsReporting(false)}
          >
            <div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <AlertTriangle size={24} color="#EF4444" />
                <h3 className={styles.modalTitle}>Report Discrepancy</h3>
              </div>
              <p className={styles.modalText}>
                Record and track a mismatch in cash collected vs expected amount for <strong>{riderName}</strong>.
              </p>

              {/* Amount Breakdown Summary */}
              {(() => {
                const ordersTotal = orders.reduce(
                  (sum, o) => sum + (parseFloat(o.amount.replace(/[^0-9.]/g, "")) || 0),
                  0
                );
                const parsedTotalCash = parseFloat(totalCash.replace(/[^0-9.]/g, "")) || 0;
                const modalExpected = parsedTotalCash > 0 ? parsedTotalCash : ordersTotal;
                const modalActual = parseFloat(actualCashReceived.replace(/[^0-9.]/g, "")) || 0;
                const modalShortage = Math.max(0, modalExpected - modalActual);

                return (
                  <div
                    style={{
                      backgroundColor: "#F8FAFC",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      border: "1px solid #E2E8F0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>
                        EXPECTED CASH
                      </div>
                      <div style={{ fontSize: "15px", fontWeight: 800, color: "#0F172A" }}>
                        ₹{modalExpected.toLocaleString("en-IN")}
                      </div>
                    </div>
                    {actualCashReceived !== "" && (
                      <div style={{ textAlign: "right" }}>
                        <div
                          style={{
                            fontSize: "11px",
                            color: modalShortage > 0 ? "#DC2626" : "#16A34A",
                            fontWeight: 700,
                          }}
                        >
                          {modalShortage > 0 ? "SHORTAGE" : "EXACT / SURPLUS"}
                        </div>
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: 800,
                            color: modalShortage > 0 ? "#DC2626" : "#16A34A",
                          }}
                        >
                          ₹{modalShortage.toLocaleString("en-IN")}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className={styles.formField}>
                <label className={styles.fieldLabel}>Discrepancy Reason</label>
                <select
                  className={styles.selectInput}
                  value={discrepancyReason}
                  onChange={(e) => setDiscrepancyReason(e.target.value)}
                >
                  <option value="Cash shortage in handover">Cash shortage in handover</option>
                  <option value="Damaged or counterfeit notes">Damaged or counterfeit notes</option>
                  <option value="Customer payment dispute">Customer payment dispute</option>
                  <option value="Order marked delivered but unpaid">Order marked delivered but unpaid</option>
                  <option value="Other">Other discrepancy</option>
                </select>
              </div>

              <div className={styles.formField}>
                <label className={styles.fieldLabel}>Actual Cash Received (₹)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  className={styles.textInput}
                  placeholder="e.g. 800"
                  value={actualCashReceived}
                  onChange={(e) => setActualCashReceived(e.target.value)}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.fieldLabel}>Notes / Explanation</label>
                <textarea
                  className={styles.textareaInput}
                  placeholder="Describe the discrepancy details for operations review..."
                  value={discrepancyNotes}
                  onChange={(e) => setDiscrepancyNotes(e.target.value)}
                  rows={2}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.modalCancelBtn}
                  onClick={() => setIsReporting(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.modalReportBtn}
                  onClick={handleSubmitDiscrepancy}
                >
                  Submit &amp; Track Report
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className={styles.toastNotification}>
            <CheckCircle2 size={18} color="#10B981" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponsiveCashHandover;

