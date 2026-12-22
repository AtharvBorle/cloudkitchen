"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Check,
  Clock,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  CreditCard,
  ChefHat,
  Bike,
  Sparkles,
  Compass,
  ArrowRight,
  Receipt,
  XCircle,
  AlertOctagon,
} from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/explore-desktop/footer";
import styles from "./OrderConfirmation.module.css";

import { fetchApi } from "@/lib/fetch-api";
import { getOrderBreakdown } from "@/lib/tax-calculator";
import { useRealtimeStream } from "@/hooks/useRealtimeStream";

interface ConfirmedOrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  variant?: string;
  selectedAddons?: Array<{ id?: string; name: string; price: number }>;
  basePrice?: number;
  addonsTotal?: number;
  itemType?: "VEG" | "NON_VEG" | string;
}

interface ConfirmedOrderData {
  orderId: string;
  orderTime: string;
  status: string;
  estimatedDelivery: string;
  deliveryTimerStartedAt?: string | null;
  deliveryDelayMinutes?: number;
  createdAt?: string;
  deliveryAddress: {
    fullName: string;
    phoneNumber: string;
    streetAddress: string;
    city: string;
    pincode: string;
  };
  paymentMethod: string;
  isPaid?: boolean;
  rawPaymentMethod?: string;
  items: ConfirmedOrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  couponDiscountPercentage?: number;
  issuedCoupons?: Array<{
    code: string;
    discount_type?: string;
    discount_value?: number;
    discount_label?: string | null;
    target_platform_slug?: string;
    target_platform_name?: string | null;
    target_platform_url?: string | null;
    max_uses?: number | null;
    expires_at?: string | null;
  }>;
  deliveryFee: number;
  taxes: number;
  taxBreakdown?: any;
  grandTotal: number;
  sellerName?: string;
  deliveryPerson?: {
    id?: string;
    name?: string;
    phone?: string;
    vehicleType?: string;
    vehicleNumber?: string;
  } | null;
}

function computeConfirmationEta(
  rawStatus?: string,
  timerStartedAt?: string | null,
  delayMinutes?: number,
  nowMs: number = Date.now()
): string {
  const s = (rawStatus || "PENDING").toUpperCase();
  if (s === "DELIVERED") return "Delivered";
  if (s === "CANCELLED" || s === "REJECTED") return "Cancelled";

  const delay = Math.max(0, Number(delayMinutes) || 0);
  const startedMs = timerStartedAt ? new Date(timerStartedAt).getTime() : nowMs;
  const elapsedMinutes = !isNaN(startedMs) ? Math.max(0, Math.floor((nowMs - startedMs) / 60000)) : 0;

  const remMin = 20 + delay - elapsedMinutes;
  const remMax = 25 + delay - elapsedMinutes;

  if (remMax < 1) {
    return "Delayed";
  }

  if (remMin >= 1) {
    return `${remMin}-${remMax} mins`;
  }

  return `${remMax} ${remMax === 1 ? "min" : "mins"}`;
}

// Colors for the celebratory confetti
const CONFETTI_COLORS = ["#FF6B00", "#F97316", "#22C55E", "#EAB308", "#EC4899", "#3B82F6", "#A855F7"];

// Deterministic static confetti configuration for identical SSR and client hydration
const STATIC_CONFETTI = Array.from({ length: 36 }).map((_, i) => {
  const leftPct = (i * 2.77 + ((i * 17) % 7) * 0.35).toFixed(1);
  const delaySec = (((i * 13) % 23) * 0.09).toFixed(2);
  const sizePx = 8 + ((i * 7) % 9);
  return {
    id: i,
    left: `${leftPct}%`,
    bg: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: `${delaySec}s`,
    size: `${sizePx}px`,
  };
});

export interface OrderConfirmationProps {
  orderIdProp?: string;
}

export default function OrderConfirmation({ orderIdProp }: OrderConfirmationProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const paramId = typeof params?.id === "string" ? params.id : undefined;
  const effectiveOrderId = orderIdProp || searchParams.get("orderId") || paramId || "";

  const [orderData, setOrderData] = useState<ConfirmedOrderData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const parseAndSetOrder = (data: any) => {
    if (!data) return;
    const rawOrder = data.data || data;
    if (!rawOrder || !rawOrder.id) return;

    let parsedItems: ConfirmedOrderItem[] = [];
    if (typeof rawOrder.items === "string") {
      try {
        const arr = JSON.parse(rawOrder.items);
        if (Array.isArray(arr)) {
          parsedItems = arr.map((item: any, idx: number) => ({
            id: item.id || `item_${idx + 1}`,
            name: item.name || "Food Item",
            price: item.price || 0,
            basePrice: item.basePrice,
            addonsTotal: item.addonsTotal,
            selectedAddons: item.selectedAddons,
            qty: item.quantity || item.qty || 1,
            image: item.image || "/images/places/place-pizza.png",
            variant: item.variant,
            itemType: item.itemType || "VEG",
          }));
        }
      } catch (e) {
        console.error("Failed to parse order items:", e);
      }
    } else if (Array.isArray(rawOrder.items)) {
      parsedItems = rawOrder.items.map((item: any, idx: number) => ({
        id: item.id || `item_${idx + 1}`,
        name: item.name || "Food Item",
        price: item.price || 0,
        basePrice: item.basePrice,
        addonsTotal: item.addonsTotal,
        selectedAddons: item.selectedAddons,
        qty: item.quantity || item.qty || 1,
        image: item.image || "/images/places/place-pizza.png",
        variant: item.variant,
        itemType: item.itemType || "VEG",
      }));
    }

    const dateStr = rawOrder.createdAt
      ? new Date(rawOrder.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true })
      : "Just now";

    let computedItemsSubtotal = 0;
    if (parsedItems.length > 0) {
      computedItemsSubtotal = parsedItems.reduce((acc, it) => acc + (it.price * it.qty), 0);
    }
    const finalTotal =
      rawOrder.totalAmount !== undefined && rawOrder.totalAmount !== null && !isNaN(Number(rawOrder.totalAmount))
        ? Number(rawOrder.totalAmount)
        : computedItemsSubtotal;
    const computedDiscount = Math.max(0, computedItemsSubtotal - finalTotal);

    const appliedCoupon = rawOrder.appliedCoupon;
    const couponCode = appliedCoupon?.code || rawOrder.couponCode;
    const couponDiscountPercentage = appliedCoupon?.discountPercentage || rawOrder.couponDiscountPercentage;

    let parsedTaxBreakdown: any = null;
    try {
      parsedTaxBreakdown = getOrderBreakdown(rawOrder);
    } catch {
      if (rawOrder.taxBreakdown) {
        parsedTaxBreakdown = typeof rawOrder.taxBreakdown === "string" ? JSON.parse(rawOrder.taxBreakdown) : rawOrder.taxBreakdown;
      }
    }

    const rawStatus = (rawOrder.status || "PENDING").toUpperCase();
    const timerStartedAt = rawOrder.deliveryTimerStartedAt || rawOrder.createdAt || new Date().toISOString();
    const delayMinutes = Number(rawOrder.deliveryDelayMinutes) || 0;
    const computedEta = computeConfirmationEta(rawStatus, timerStartedAt, delayMinutes, Date.now());

    const nextOrderData: ConfirmedOrderData = {
      orderId: rawOrder.id,
      orderTime: dateStr,
      status: rawStatus,
      estimatedDelivery: computedEta,
      deliveryTimerStartedAt: timerStartedAt,
      deliveryDelayMinutes: delayMinutes,
      createdAt: rawOrder.createdAt,
      deliveryAddress: {
        fullName: rawOrder.user?.name || "Customer",
        phoneNumber: rawOrder.customerPhone || rawOrder.user?.phone || "",
        streetAddress: rawOrder.deliveryAddress || rawOrder.address || "Your Delivery Address",
        city: "",
        pincode: "",
      },
      paymentMethod: `${rawOrder.paymentMethod === "ONLINE" ? "Online Payment" : (rawOrder.paymentMethod || "COD")} ${rawOrder.isPaid ? "(Paid Online)" : "(Pay on Delivery)"}`,
      isPaid: Boolean(rawOrder.isPaid),
      rawPaymentMethod: rawOrder.paymentMethod || (rawOrder.isPaid ? "ONLINE" : "COD"),
      items: parsedItems,
      subtotal: parsedTaxBreakdown ? parsedTaxBreakdown.productGross : (computedItemsSubtotal > 0 ? computedItemsSubtotal : finalTotal),
      discount: parsedTaxBreakdown ? parsedTaxBreakdown.productDiscount : computedDiscount,
      couponCode,
      couponDiscountPercentage,
      issuedCoupons: Array.isArray(rawOrder.issuedCoupons) ? rawOrder.issuedCoupons : [],
      deliveryFee: parsedTaxBreakdown ? parsedTaxBreakdown.deliveryGross : 0,
      taxes: parsedTaxBreakdown ? (parsedTaxBreakdown.productGst + parsedTaxBreakdown.deliveryGst) : 0,
      taxBreakdown: parsedTaxBreakdown,
      grandTotal: parsedTaxBreakdown ? parsedTaxBreakdown.grandTotal : finalTotal,
      sellerName: rawOrder.seller?.restaurantName || rawOrder.seller?.businessName,
      deliveryPerson: rawOrder.deliveryPerson,
    };

    setOrderData(nextOrderData);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("latestConfirmedOrder", JSON.stringify(nextOrderData));
      } catch {}
    }
  };

  useEffect(() => {
    let isMounted = true;

    // First check sessionStorage and localStorage for immediate render across restarts
    if (typeof window !== "undefined") {
      try {
        const storedOrder = sessionStorage.getItem("latestConfirmedOrder") || localStorage.getItem("latestConfirmedOrder");
        if (storedOrder) {
          const parsed = JSON.parse(storedOrder);
          if (parsed && parsed.orderId) {
            setOrderData(parsed);
          }
        }
      } catch (err) {
        console.error("Error reading confirmed order data:", err);
      }
    }

    const orderIdToFetch = effectiveOrderId || (typeof window !== "undefined" ? (() => {
      try {
        const s = sessionStorage.getItem("latestConfirmedOrder") || localStorage.getItem("latestConfirmedOrder");
        return s ? JSON.parse(s)?.orderId : null;
      } catch { return null; }
    })() : null);

    async function fetchLiveOrder() {
      if (!orderIdToFetch) {
        if (isMounted) setIsLoading(false);
        return;
      }
      try {
        const res = await fetchApi(`/api/user/orders/${orderIdToFetch}`);
        if (res.ok && isMounted) {
          const data = await res.json();
          parseAndSetOrder(data);
        }
      } catch (err) {
        console.error("Failed to fetch live order details:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchLiveOrder();

    // Auto fade confetti after 6 seconds
    const timer = setTimeout(() => {
      if (isMounted) setShowConfetti(false);
    }, 6000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [effectiveOrderId]);

  // Real-time SSE stream replaces 4s auto-polling
  useRealtimeStream({
    url: effectiveOrderId
      ? `/api/user/orders/stream?orderId=${encodeURIComponent(effectiveOrderId)}`
      : "/api/user/orders/stream",
    onOrder: (payload) => {
      const orderIdToFetch = effectiveOrderId || (typeof window !== "undefined" ? (() => {
        try {
          const s = sessionStorage.getItem("latestConfirmedOrder") || localStorage.getItem("latestConfirmedOrder");
          return s ? JSON.parse(s)?.orderId : null;
        } catch { return null; }
      })() : null);

      if (!orderIdToFetch) return;
      if (!payload.orderId || payload.orderId === orderIdToFetch || payload.orderId === orderData?.orderId?.replace("#NCR-", "")) {
        fetchApi(`/api/user/orders/${orderIdToFetch}`)
          .then((res) => res.ok && res.json())
          .then((data) => data && parseAndSetOrder(data))
          .catch(() => {});
      }
    },
  });

  if (!orderData) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main className={styles.mainContainer}>
          <div
            style={{
              maxWidth: 500,
              margin: "80px auto",
              textAlign: "center",
              padding: "48px 24px",
              backgroundColor: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
            }}
          >
            <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#0F172A", marginBottom: "8px" }}>
              {isLoading ? "Retrieving order details..." : "No order details found"}
            </h2>
            <p style={{ color: "#64748B", fontSize: "14px", marginBottom: "24px", lineHeight: 1.5 }}>
              {isLoading
                ? "Please wait while we check your order status."
                : "We couldn't locate this order confirmation. You can view your active orders in My Orders."}
            </p>
            {!isLoading && (
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  style={{
                    display: "inline-block",
                    backgroundColor: "#FF5500",
                    color: "#FFFFFF",
                    padding: "10px 24px",
                    borderRadius: "8px",
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Return to Home
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/order-history-desktop")}
                  style={{
                    display: "inline-block",
                    backgroundColor: "#F1F5F9",
                    color: "#0F172A",
                    padding: "10px 24px",
                    borderRadius: "8px",
                    fontWeight: 600,
                    border: "1px solid #CBD5E1",
                    cursor: "pointer",
                  }}
                >
                  My Orders
                </button>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleCopyOrderId = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(orderData.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const status = (orderData.status || "PENDING").toUpperCase();
  const isPending = status === "PENDING";
  const isPreparing = status === "PREPARING";
  const isOutForDelivery = status === "OUT_FOR_DELIVERY";
  const isDelivered = status === "DELIVERED";
  const isCancelled = status === "CANCELLED";

  const isCodOrder =
    !orderData.isPaid &&
    ((orderData.rawPaymentMethod || "").toUpperCase() === "COD" ||
      (orderData.rawPaymentMethod || "").toUpperCase() === "CASH ON DELIVERY" ||
      (orderData.paymentMethod || "").toUpperCase().includes("COD") ||
      (orderData.paymentMethod || "").toUpperCase().includes("CASH ON DELIVERY") ||
      (orderData.paymentMethod || "").toUpperCase().includes("PAY ON DELIVERY"));

  const liveEta = orderData
    ? computeConfirmationEta(
        orderData.status,
        orderData.deliveryTimerStartedAt || orderData.createdAt,
        orderData.deliveryDelayMinutes,
        nowMs
      )
    : "20-25 mins";
  const isDelayed = liveEta === "Delayed";

  const timelineSteps = isCancelled
    ? [
        {
          id: 1,
          title: "Order Placed",
          time: orderData.orderTime || "Just now",
          desc: "Order was received and submitted to the seller.",
          icon: CheckCircle2,
          status: "done",
        },
        {
          id: 2,
          title: "Store Confirmation: Cancelled",
          time: "Request Rejected",
          desc: `The kitchen (${orderData.sellerName || "the store"}) was unable to accept your order request.`,
          icon: XCircle,
          status: "cancelled",
        },
      ]
    : [
        {
          id: 1,
          title: "Order Placed",
          time: orderData.orderTime || "Just now",
          desc: "Order received and submitted to the seller.",
          icon: CheckCircle2,
          status: "done",
        },
        {
          id: 2,
          title: "Store Confirmation",
          time: isPending ? "Waiting for Store ⏳" : "Confirmed ✅",
          desc: isPending
            ? `Awaiting confirmation from ${orderData.sellerName || "the kitchen"}.`
            : `Accepted & confirmed by ${orderData.sellerName || "the kitchen"}.`,
          icon: CheckCircle2,
          status: isPending ? "active" : "done",
        },
        {
          id: 3,
          title: "Kitchen Preparation",
          time: isPreparing ? "In Progress 🍳" : (isOutForDelivery || isDelivered ? "Completed" : "Waiting"),
          desc: isPreparing
            ? "Fresh ingredients are currently being cooked with high hygiene standards."
            : (isOutForDelivery || isDelivered ? "Food preparation was freshly completed." : "Kitchen will begin cooking once confirmed."),
          icon: ChefHat,
          status: isPreparing ? "active" : isOutForDelivery || isDelivered ? "done" : "pending",
        },
        {
          id: 4,
          title: orderData.deliveryPerson?.name ? `Rider ${orderData.deliveryPerson.name}` : "Delivery Partner Assignment",
          time: isOutForDelivery ? "On The Way 🛵" : (isDelivered ? "Delivered" : (orderData.deliveryPerson ? "Assigned" : "Assigning shortly")),
          desc: orderData.deliveryPerson
            ? `${orderData.deliveryPerson.name}${orderData.deliveryPerson.vehicleType ? ` (${orderData.deliveryPerson.vehicleType}${orderData.deliveryPerson.vehicleNumber ? ` - ${orderData.deliveryPerson.vehicleNumber}` : ""})` : ""} is assigned for delivery.`
            : "A delivery partner will be assigned shortly once food preparation starts.",
          icon: Bike,
          status: isOutForDelivery ? "active" : isDelivered ? "done" : (orderData.deliveryPerson ? "done" : "pending"),
        },
        {
          id: 5,
          title: "Delivered to Doorstep",
          time: isDelivered ? "Delivered 🎉" : isDelayed ? "Delayed" : `Est. ${liveEta}`,
          desc: isDelivered
            ? `Handover completed at ${orderData.deliveryAddress.streetAddress}.`
            : `Will be delivered to ${orderData.deliveryAddress.streetAddress}.`,
          icon: MapPin,
          status: isDelivered ? "done" : "pending",
        },
      ];

  return (
    <div className={styles.pageWrapper}>
      {/* 0. Top Navbar */}
      <Navbar />

      {/* Celebratory Floating Confetti (Rendered on client to eliminate SSR hydration mismatch) */}
      {mounted && showConfetti && !isCancelled && (
        <div className={styles.confettiCanvas} aria-hidden="true">
          {STATIC_CONFETTI.map((piece) => (
            <div
              key={piece.id}
              className={styles.confettiPiece}
              style={{
                left: piece.left,
                backgroundColor: piece.bg,
                animationDelay: piece.delay,
                width: piece.size,
                height: piece.size,
              }}
            />
          ))}
        </div>
      )}

      {/* Main Content Container */}
      <main className={styles.mainContainer}>
        {/* 1. Stepper Progress Header */}
        <section className={styles.stepperRow} aria-label="Checkout Progress">
          <div className={styles.stepPillDone}>
            <Check size={14} strokeWidth={3} />
            <span>1. Cart</span>
          </div>

          <div className={styles.stepperLineDone} />

          <div className={styles.stepPillDone}>
            <Check size={14} strokeWidth={3} />
            <span>2. Checkout</span>
          </div>

          <div className={styles.stepperLineDone} />

          <div className={isCancelled ? styles.stepPillCancelled : styles.stepPillActive}>
            {isCancelled ? (
              <XCircle size={15} color="#DC2626" />
            ) : (
              <Sparkles size={15} color="#EA580C" />
            )}
            <span>
              {isCancelled
                ? "3. Order Cancelled"
                : isPending
                ? "3. Waiting for Confirmation"
                : "3. Order Confirmed"}
            </span>
          </div>
        </section>

        {/* 2. Hero Celebration Card */}
        <section className={styles.heroCard}>
          <div className={styles.heroBackgroundGlow} />

          {/* Animated Success / Cancelled Checkmark Ring */}
          <div className={isCancelled ? styles.cancelledIconWrapper : styles.successIconWrapper}>
            <div className={isCancelled ? styles.pulsingRingCancelled : styles.pulsingRing} />
            {isCancelled ? (
              <XCircle size={54} strokeWidth={2.4} color="#FFFFFF" />
            ) : (
              <CheckCircle2 size={54} strokeWidth={2.4} color={isPending ? "#F59E0B" : "#22C55E"} />
            )}
          </div>

          <h1 className={styles.heroTitle}>
            {isCancelled
              ? "Order Cancelled"
              : isDelivered
              ? "Order Delivered!"
              : isOutForDelivery
              ? "Your Food is on the Way!"
              : isPreparing
              ? "Order Confirmed & Kitchen Preparing"
              : isPending
              ? "Waiting for Confirmation by Seller"
              : "Woohoo! Order Confirmed"}
          </h1>
          <p className={styles.heroSubtitle}>
            {isCancelled
              ? isCodOrder
                ? "This order was cancelled. Since this was a Cash on Delivery (COD) order, no payment was charged."
                : "This order was cancelled. Any online payment has been submitted for instant refund processing."
              : isDelivered
              ? "Your meal has been successfully delivered to your doorstep. Bon Appétit!"
              : isOutForDelivery
              ? orderData.deliveryPerson?.name
                ? `${orderData.deliveryPerson.name} has picked up your order and is rushing towards your address!`
                : "Our delivery valet has picked up your order and is rushing towards your address!"
              : isPreparing
              ? `The chefs at ${orderData.sellerName || "the kitchen"} have accepted your order and are cooking freshly!`
              : isPending
              ? `Your order has been placed. Waiting for ${orderData.sellerName || "the kitchen"} to confirm and start cooking.`
              : "Your order has been placed and transmitted to the kitchen. Sit back and relax!"}
          </p>

          {/* Quick Meta Pills */}
          <div className={styles.orderMetaBar}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Order ID:</span>
              <button
                type="button"
                className={styles.copyIdBtn}
                onClick={handleCopyOrderId}
                title="Click to copy order ID"
              >
                <span>#{orderData.orderId}</span>
                {copied ? <Check size={14} color="#16A34A" /> : <Copy size={14} />}
              </button>
            </div>

            <div className={styles.metaDivider} />

            <div className={styles.metaItem}>
              <Clock size={16} color={isCancelled ? "#DC2626" : "#EA580C"} />
              <span className={styles.metaLabel}>Est. Delivery:</span>
              <span className={styles.metaValue}>{isCancelled ? "Cancelled" : isDelayed ? "Order Delayed" : liveEta}</span>
            </div>

            <div className={styles.metaDivider} />

            <div className={styles.metaItem}>
              <CreditCard size={16} color="#16A34A" />
              <span className={styles.metaLabel}>Payment:</span>
              <span className={styles.metaValue}>{orderData.paymentMethod}</span>
            </div>
          </div>
        </section>

        {/* 3. Two-Column Details Grid */}
        <div className={styles.contentGrid}>
          {/* Left Column: Live Status Timeline */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardTitleGroup}>
                <div
                  className={styles.cardIconBox}
                  style={isCancelled ? { background: "#fee2e2", color: "#dc2626" } : undefined}
                >
                  {isCancelled ? <AlertOctagon size={22} /> : <ChefHat size={22} />}
                </div>
                <div>
                  <h2 className={styles.cardTitle}>Live Order Status</h2>
                </div>
              </div>
              {isCancelled ? (
                <div className={styles.cancelledBadge}>
                  <AlertOctagon size={14} />
                  <span>Order Cancelled</span>
                </div>
              ) : (
                <div className={styles.estimatedBadge}>
                  <Clock size={14} />
                  <span>{isDelivered ? "Delivered" : isDelayed ? "Order Delayed" : `On Time • ${liveEta}`}</span>
                </div>
              )}
            </div>

            <div className={styles.timelineContainer}>
              {timelineSteps.map((step, idx) => {
                const isDone = step.status === "done";
                const isActive = step.status === "active";
                const isCancelledStep = step.status === "cancelled";
                const isLast = idx === timelineSteps.length - 1;

                const IconComponent = step.icon;

                return (
                  <div key={step.id} className={styles.timelineItem}>
                    <div className={styles.timelineLeft}>
                      <div
                        className={`${styles.timelineDot} ${
                          isCancelledStep
                            ? styles.timelineDotCancelled
                            : isDone
                            ? styles.timelineDotDone
                            : isActive
                            ? styles.timelineDotActive
                            : styles.timelineDotPending
                        }`}
                      >
                        <IconComponent size={20} strokeWidth={isCancelledStep || isActive ? 2.4 : 2} />
                      </div>

                      {!isLast && (
                        <div
                          className={`${styles.timelineConnector} ${
                            isCancelledStep
                              ? styles.timelineConnectorCancelled
                              : isDone
                              ? styles.timelineConnectorDone
                              : isActive
                              ? styles.timelineConnectorActive
                              : ""
                          }`}
                        />
                      )}
                    </div>

                    <div className={styles.timelineContent}>
                      <div className={styles.timelineTitleRow}>
                        <h3
                          className={`${styles.timelineTitle} ${
                            isCancelledStep
                              ? styles.timelineTitleCancelled
                              : isActive
                              ? styles.timelineTitleActive
                              : ""
                          }`}
                        >
                          {step.title}
                        </h3>
                        <span
                          className={
                            isCancelledStep ? styles.timelineTimeCancelled : styles.timelineTime
                          }
                        >
                          {step.time}
                        </span>
                      </div>
                      <p className={styles.timelineDesc}>{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Column: Order Items & Delivery Summary */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Items Summary Card */}
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleGroup}>
                  <div className={styles.cardIconBox}>
                    <ShoppingBag size={18} />
                  </div>
                  <h2 className={styles.cardTitle}>
                    <span>Order Summary</span>{" "}
                    <span className={styles.cardTitleCount}>
                      ({orderData.items.length} {orderData.items.length === 1 ? "item" : "items"})
                    </span>
                  </h2>
                </div>
                {orderData.status === "DELIVERED" ? (
                  <a
                    href={'/invoice/order/' + orderData.orderId}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.invoiceHeaderBtn}
                    title="Download Invoice"
                  >
                    <Receipt size={15} />
                    <span>Invoice</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={styles.invoiceHeaderBtnDisabled}
                    title="Invoice available after order delivery"
                  >
                    <Receipt size={15} />
                    <span className={styles.invoiceBtnFullText}>Invoice (On Delivery)</span>
                    <span className={styles.invoiceBtnShortText}>Invoice</span>
                  </button>
                )}
              </div>

              <div className={styles.itemsList}>
                {orderData.items.map((item) => (
                  <div key={item.id} className={styles.itemRow}>
                    <div className={styles.itemLeft}>
                      <div className={styles.itemImageWrapper}>
                        <Image
                          src={item.image || "/images/places/place-pizza.png"}
                          alt={item.name}
                          width={52}
                          height={52}
                          className={styles.itemImage}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                          }}
                        />
                      </div>
                      <div className={styles.itemInfo}>
                        <div className={styles.itemNameRow}>
                          {item.itemType === "VEG" ? (
                            <div className={styles.dietSymbolVeg} title="Pure Veg">
                              <span className={styles.dietDotVeg} />
                            </div>
                          ) : (
                            <div className={styles.dietSymbolNonVeg} title="Non Veg">
                              <span className={styles.dietDotNonVeg} />
                            </div>
                          )}
                          <h4 className={styles.itemName}>{item.name}</h4>
                        </div>
                        {item.selectedAddons && item.selectedAddons.length > 0 ? (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", margin: "2px 0" }}>
                            {item.selectedAddons.map((a, idx) => (
                              <span
                                key={idx}
                                style={{
                                  fontSize: "0.72rem",
                                  color: "#C2410C",
                                  backgroundColor: "#FFF7ED",
                                  border: "1px solid #FFEDD5",
                                  padding: "1px 6px",
                                  borderRadius: "4px",
                                  fontWeight: "600",
                                }}
                              >
                                + {a.name} (₹{a.price})
                              </span>
                            ))}
                          </div>
                        ) : item.variant ? (
                          <span style={{ fontSize: "0.75rem", color: "#64748B" }}>• {item.variant}</span>
                        ) : null}
                        <span className={styles.itemQtyText}>
                          Qty: {item.qty}
                        </span>
                      </div>
                    </div>
                    <span className={styles.itemPrice}>
                      ₹{(item.price * item.qty).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className={styles.pricingTable}>
                <div className={styles.pricingRow}>
                  <span>Item Subtotal</span>
                  <span>₹{orderData.subtotal.toLocaleString("en-IN")}</span>
                </div>

                {orderData.discount > 0 && (
                  <div className={styles.pricingRow}>
                    <span className={styles.discountValue}>
                      {orderData.couponCode ? `Coupon Discount (${orderData.couponCode})` : "Discount (Applied)"}
                      {orderData.couponDiscountPercentage ? ` • ${orderData.couponDiscountPercentage}% OFF` : ""}
                    </span>
                    <span className={styles.discountValue}>
                      - ₹{orderData.discount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {orderData.taxBreakdown && (
                  <>
                    <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                      <span>Product Taxable Value</span>
                      <span>₹{orderData.taxBreakdown.productTaxable.toFixed(2)}</span>
                    </div>
                    <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                      <span>CGST ({orderData.taxBreakdown.productTaxRate / 2}%)</span>
                      <span>₹{orderData.taxBreakdown.productCgst.toFixed(2)}</span>
                    </div>
                    <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                      <span>SGST ({orderData.taxBreakdown.productTaxRate / 2}%)</span>
                      <span>₹{orderData.taxBreakdown.productSgst.toFixed(2)}</span>
                    </div>

                    {orderData.taxBreakdown.deliveryTotal > 0 && (
                      <>
                        <div className={styles.pricingRow}>
                          <span>Delivery Charges</span>
                          <span>₹{orderData.taxBreakdown.deliveryGross.toFixed(2)}</span>
                        </div>
                        <div className={styles.pricingRow} style={{ fontSize: "0.8rem", color: "#64748B", paddingLeft: "10px" }}>
                          <span>Delivery GST ({orderData.taxBreakdown.deliveryTaxRate}%: CGST ₹{orderData.taxBreakdown.deliveryCgst.toFixed(2)} + SGST ₹{orderData.taxBreakdown.deliverySgst.toFixed(2)})</span>
                          <span>₹{orderData.taxBreakdown.deliveryGst.toFixed(2)}</span>
                        </div>
                      </>
                    )}

                    <div style={{ margin: "4px 0", display: "flex", justifyContent: "flex-end" }}>
                      <span style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "2px 8px",
                        borderRadius: "9999px",
                        backgroundColor: orderData.taxBreakdown.taxMode === "TAX_INCLUSIVE" ? "#DCFCE7" : "#EFF6FF",
                        color: orderData.taxBreakdown.taxMode === "TAX_INCLUSIVE" ? "#166534" : "#1E40AF"
                      }}>
                        {orderData.taxBreakdown.taxMode === "TAX_INCLUSIVE" ? "Tax Inclusive Pricing (GST included)" : "Tax Exclusive Pricing (GST added)"}
                      </span>
                    </div>
                  </>
                )}

                <div className={styles.pricingTotalRow}>
                  <div>
                    <span>{orderData.grandTotal === 0 ? "Total Paid" : isCodOrder ? "Cash on Delivery (COD)" : "Total Paid"}</span>
                    <span className={orderData.grandTotal === 0 ? styles.paidBadge : isCodOrder ? styles.codBadge : styles.paidBadge}>
                      {orderData.grandTotal === 0 ? "FREE" : isCodOrder ? "PAY ON DELIVERY" : "PAID"}
                    </span>
                  </div>
                  <span>₹{orderData.grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </section>

            {/* Cross-Platform Reward Coupons Issued by NeoPace Engine */}
            {Array.isArray(orderData.issuedCoupons) && orderData.issuedCoupons.length > 0 && (
              <section
                className={styles.card}
                style={{
                  background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
                  border: "1.5px solid #FDBA74",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "#9A3412" }}>
                      🎁 You unlocked {orderData.issuedCoupons.length === 1 ? "a Reward Coupon!" : `${orderData.issuedCoupons.length} Reward Coupons!`}
                    </h4>
                    <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "#C2410C" }}>
                      Use these cross-platform offers on your next eligible order.
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {orderData.issuedCoupons.map((cpn, idx) => {
                      const dtype = String(cpn.discount_type || "").toUpperCase();
                      const discountText = cpn.discount_label?.trim()
                        ? cpn.discount_label.trim()
                        : dtype === "PERCENT"
                          ? `${cpn.discount_value}% OFF`
                          : dtype === "FIXED_AMOUNT"
                            ? `₹${Number(cpn.discount_value || 0) / 100} OFF`
                            : "Special Offer";
                      const platformLabel = cpn.target_platform_name || cpn.target_platform_slug || "";
                      const safePlatformUrl =
                        cpn.target_platform_url && /^https?:\/\//i.test(cpn.target_platform_url.trim())
                          ? cpn.target_platform_url.trim()
                          : null;

                      return (
                        <div
                          key={`${cpn.code}-${idx}`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                            backgroundColor: "#FFFFFF",
                            border: "1px dashed #EA580C",
                            borderRadius: "10px",
                            padding: "10px 12px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#EA580C", letterSpacing: "0.04em" }}>
                              {cpn.code}
                            </span>
                            <span style={{ fontSize: "0.75rem", color: "#475569" }}>
                              {discountText}
                              {platformLabel ? ` on ${platformLabel}` : ""}
                              {cpn.expires_at ? ` • Expires ${new Date(cpn.expires_at).toLocaleDateString("en-IN")}` : ""}
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (typeof navigator !== "undefined" && navigator.clipboard) {
                                  navigator.clipboard.writeText(cpn.code).catch(() => {});
                                }
                              }}
                              style={{
                                padding: "6px 12px",
                                borderRadius: "8px",
                                border: "1px solid #EA580C",
                                backgroundColor: "#FFF7ED",
                                color: "#EA580C",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              Copy Code
                            </button>
                            {safePlatformUrl && (
                              <a
                                href={safePlatformUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "8px",
                                  border: "1px solid #EA580C",
                                  backgroundColor: "#EA580C",
                                  color: "#FFFFFF",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  textDecoration: "none",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Visit {platformLabel || "Store"} →
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Delivery Details Card */}
            <section className={styles.card}>
              <div className={styles.infoStack}>
                <div className={styles.infoBox}>
                  <div className={styles.infoIconBox}>
                    <MapPin size={18} />
                  </div>
                  <div className={styles.infoContent}>
                    <h4 className={styles.infoTitle}>Delivery Destination</h4>
                    <p className={styles.infoText}>
                      {orderData.deliveryAddress.fullName} • {orderData.deliveryAddress.phoneNumber}
                    </p>
                    <p className={styles.infoText}>
                      {orderData.deliveryAddress.streetAddress}{orderData.deliveryAddress.city ? `, ${orderData.deliveryAddress.city}` : ""}{orderData.deliveryAddress.pincode ? ` - ${orderData.deliveryAddress.pincode}` : ""}
                    </p>
                  </div>
                </div>

                {/* Delivery Partner Status Box / Cancellation Notice */}
                {isCancelled ? (
                  <div className={styles.infoBox} style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                    <div className={styles.infoIconBox} style={{ background: "#fee2e2", color: "#dc2626" }}>
                      <AlertOctagon size={18} />
                    </div>
                    <div className={styles.infoContent}>
                      <h4 className={styles.infoTitle} style={{ color: "#991b1b" }}>
                        Order Cancellation & Refund Notice
                      </h4>
                      <p className={styles.infoText} style={{ color: "#b91c1c" }}>
                        {orderData.grandTotal === 0 ? (
                          "This order request was cancelled. Since a 100% discount coupon was applied (₹0 paid), no refund is required."
                        ) : isCodOrder ? (
                          "This order request was cancelled. Since this was a Cash on Delivery (COD) order, no payment was deducted and no refund is needed."
                        ) : (
                          `This order request was cancelled by the store. If you made an online payment, a full refund of ₹${orderData.grandTotal.toLocaleString("en-IN")} will be credited to your original payment method within 2-4 business hours.`
                        )}
                      </p>
                    </div>
                  </div>
                ) : orderData.deliveryPerson ? (
                  <div className={styles.infoBox} style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                    <div className={styles.infoIconBox} style={{ background: "#dcfce7", color: "#16a34a" }}>
                      <Bike size={18} />
                    </div>
                    <div className={styles.infoContent} style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h4 className={styles.infoTitle} style={{ color: "#15803d" }}>Delivery Partner Assigned</h4>
                        {orderData.deliveryPerson.phone && (
                          <a
                            href={`tel:${orderData.deliveryPerson.phone}`}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              background: "#ffffff",
                              color: "#16a34a",
                              padding: "4px 10px",
                              borderRadius: "8px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              textDecoration: "none",
                              border: "1px solid #bbf7d0",
                            }}
                          >
                            <Phone size={12} />
                            <span>Call</span>
                          </a>
                        )}
                      </div>
                      <p className={styles.infoText} style={{ fontWeight: 700, color: "#0f172a" }}>
                        {orderData.deliveryPerson.name}
                      </p>
                      <p className={styles.infoText}>
                        {orderData.deliveryPerson.vehicleType || "Delivery Vehicle"}
                        {orderData.deliveryPerson.vehicleNumber ? ` (${orderData.deliveryPerson.vehicleNumber})` : ""}
                        {orderData.deliveryPerson.phone ? ` • ${orderData.deliveryPerson.phone}` : ""}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className={styles.infoBox} style={{ background: "#fffbeb", borderColor: "#fef3c7" }}>
                    <div className={styles.infoIconBox} style={{ background: "#fef3c7", color: "#d97706" }}>
                      <Clock size={18} />
                    </div>
                    <div className={styles.infoContent}>
                      <h4 className={styles.infoTitle} style={{ color: "#92400e" }}>
                        Assigning Delivery Partner Shortly
                      </h4>
                      <p className={styles.infoText} style={{ color: "#b45309" }}>
                        The kitchen is assigning a delivery partner for your order. Live contact and vehicle details will appear here once assigned.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* 4. Action CTA Buttons */}
        <section className={styles.actionButtonsRow}>
          {/* Primary Track Order Button */}
          <Link href="/orders-desktop" className={styles.trackOrderBtn}>
            <Bike size={20} />
            <span>Track Order in My Orders</span>
            <ArrowRight size={18} />
          </Link>

          {/* Download Tax Invoice CTA */}
          {orderData.status === "DELIVERED" ? (
            <a
              href={'/invoice/order/' + orderData.orderId}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.invoiceBtn}
              title="Download Invoice"
            >
              <Receipt size={18} />
              <span>Download Invoice</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className={styles.invoiceBtnDisabled}
              title="Invoice available after order delivery"
            >
              <Receipt size={18} />
              <span>Download Invoice (Available after delivery)</span>
            </button>
          )}

          {/* Secondary Continue Exploring Button */}
          <Link href="/food-explore" className={styles.exploreBtn}>
            <Compass size={18} color="#EA580C" />
            <span>Explore More Dishes</span>
          </Link>
        </section>
      </main>

      {/* Global Responsive Footer */}
      <Footer />
    </div>
  );
}
