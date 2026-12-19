"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { useRouter } from "next/navigation";
import ResponsiveSellerOrders, {
  ResponsiveOrderItem,
} from "@/components/seller/seller-orders/responsive/ResponsiveSellerOrders";
import { fetchApi } from "@/lib/fetch-api";
import { useRealtimeStream } from "@/hooks/useRealtimeStream";
import { playNewOrderChime } from "@/lib/audio-chime";
import { sellerRoute } from "@/lib/portal-urls";

function ResponsiveSellerOrdersContent() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const res = await fetchApi("/api/seller/orders");
      if (res.ok) {
        const data = await res.json();
        const list = data.data?.orders || data.orders || data.data || [];
        if (Array.isArray(list)) {
          setOrders(list);
        }
      }
    } catch (err) {
      console.error("Failed to load seller orders:", err);
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  // Real-time SSE stream replaces 4s auto-polling
  useRealtimeStream({
    url: "/api/seller/orders/stream",
    onConnected: () => {
      loadOrders(true);
    },
    onOrder: (payload) => {
      if (payload.event === "MEAL_SUBSCRIPTION_UPDATED" || payload.event === "MEAL_PLAN_UPDATED") {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("meal-subscriptions-updated"));
        }
        return;
      }
      if (payload.event === "ORDER_CREATED") {
        playNewOrderChime();
        if (payload.order && payload.order.id) {
          setOrders((prev) => {
            if (prev.some((o) => o.id === payload.order.id)) return prev;
            return [payload.order, ...prev];
          });
        }
      } else if (payload.event === "ORDER_UPDATED" && payload.orderId) {
        if (payload.status) {
          setOrders((prev) =>
            prev.map((o) => (o.id === payload.orderId ? { ...o, status: payload.status } : o))
          );
        }
      } else if (payload.event === "ORDER_CANCELLED" && payload.orderId) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === payload.orderId
              ? {
                  ...o,
                  status: "CANCELLED",
                  cancelledBy: payload.order?.cancelledBy || "USER",
                  cancellationReason: payload.order?.cancellationReason || "Cancelled by customer",
                }
              : o
          )
        );
      }
      loadOrders(true);
    },
  });

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await fetchApi(`/api/seller/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PREPARING" }),
      });
      loadOrders(true);
    } catch (err) {
      console.error("Failed to accept order:", err);
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    const res = await fetchApi(`/api/seller/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || data?.message || "Failed to reject order");
    }
    loadOrders(true);
  };

  const mappedOrders: ResponsiveOrderItem[] = useMemo(() => {
    if (!orders || orders.length === 0) return [];
    return orders.map((o: any) => {
      let itemsSummary = "";
      let itemCount = 1;
      try {
        const parsed = typeof o.items === "string" ? JSON.parse(o.items) : o.items;
        if (Array.isArray(parsed)) {
          itemCount = parsed.length;
          itemsSummary = parsed.map((i: any) => `${i.quantity || 1}x ${i.name}`).join(", ");
        }
      } catch (e) {
        itemsSummary = "Kitchen Items";
      }

      let statusVal: "Pending" | "Preparing" | "Out for Delivery" | "Completed" | "Cancelled" = "Pending";
      const s = (o.status || "").toUpperCase();
      if (s === "PREPARING") statusVal = "Preparing";
      else if (s === "OUT_FOR_DELIVERY" || s === "ON_THE_WAY") statusVal = "Out for Delivery";
      else if (s === "DELIVERED" || s === "COMPLETED") statusVal = "Completed";
      else if (s === "CANCELLED") statusVal = "Cancelled";
      else statusVal = "Pending";

      const timeAgoStr = o.createdAt
        ? new Date(o.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
        : "Just now";

      const isCancelledByUser = o.cancelledBy === "USER" ||
        (Boolean(o.cancellationReason) && /cancelled by (customer|user|you)/i.test(o.cancellationReason)) ||
        (Boolean(o.refund?.reason) && /cancelled by (customer|user|you)/i.test(o.refund.reason));

      const displayId = (o.orderNumber || o.id || "").replace(/^#/, "").slice(0, 8);
      return {
        id: o.id,
        orderNumber: displayId,
        timeAgo: timeAgoStr,
        customerName: o.user?.name || "Customer",
        itemsText: itemsSummary || `${itemCount} items • ₹${o.totalAmount || 0}`,
        priorOrdersCount: 0,
        totalAmount: `₹${o.totalAmount || 0}`,
        rating: 5.0,
        deliveredCount: 0,
        cancelledCount: 0,
        status: statusVal,
        createdAt: o.createdAt,
        cancelledBy: o.cancelledBy || (isCancelledByUser ? "USER" : null),
        cancellationReason: o.cancellationReason || o.refund?.reason || null,
        deliveryPersonId: o.deliveryPersonId || o.deliveryPerson?.id || null,
        deliveryPersonName: o.deliveryPerson?.name || null,
        riderName: o.deliveryPerson?.name || null,
        riderPhone: o.deliveryPerson?.phone || null,
        deliveryAddress: o.deliveryAddress || null,
        rawAmount: Number(o.totalAmount) || 0,
        dateTimeText: o.createdAt
          ? `${new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}, ${timeAgoStr}`
          : timeAgoStr,
      };
    });
  }, [orders]);

  return (
    <ResponsiveSellerOrders
      orders={mappedOrders}
      loading={loading}
      onAccept={handleAcceptOrder}
      onReject={handleRejectOrder}
      onOrderClick={(order) => {
        router.push(sellerRoute(`/seller/orders/details?orderId=${encodeURIComponent(order.id)}&from=orders`));
      }}
    />
  );
}

export default function ResponsiveSellerOrdersPage() {
  return (
    <Suspense fallback={null}>
      <ResponsiveSellerOrdersContent />
    </Suspense>
  );
}


