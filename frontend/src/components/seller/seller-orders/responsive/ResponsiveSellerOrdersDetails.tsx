"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Phone,
  FileText,
  CookingPot,
  Bike,
  Package,
  CheckCircle2,
  Bell,
  XCircle,
  Clock,
  Check,
  Loader2,
  Receipt,
  UserCheck,
  UserPlus,
  Wallet,
} from "lucide-react";
import { OrderTaxBreakdown } from "@/components/common/OrderTaxBreakdown";
import { getRemainingSeconds } from "../SellerOrders";
import { fetchApi } from "@/lib/fetch-api";
import styles from "./ResponsiveSellerOrdersDetails.module.css";
import { sellerRoute } from "@/lib/portal-urls";

export interface ResponsiveOrderItemLine {
  id: string;
  name: string;
  qty: number;
  price: string;
  addons?: {
    id?: string;
    name: string;
    quantity: number;
    price: number;
    lineTotal: number;
  }[];
  addonsSubtotal?: number;
}

export type OrderTimelineStep = "Order Placed" | "Preparing" | "On the way" | "Delivered" | "Cancelled";

export interface ResponsiveSellerOrdersDetailsProps {
  orderId?: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  riderName?: string;
  riderInitials?: string;
  riderPhone?: string;
  riderEta?: string;
  items?: ResponsiveOrderItemLine[];
  subtotal?: string;
  deliveryFee?: string;
  discount?: string;
  total?: string;
  paymentMethod?: string;
  isPaid?: boolean;
  initialStatus?: OrderTimelineStep;
  createdAt?: string;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  rawOrder?: any;
  taxCalc?: any;
  onBack?: () => void;
  onCallRider?: () => void;
  onStatusChange?: (newStatus: OrderTimelineStep) => Promise<void> | void;
}

const DEFAULT_ITEMS: ResponsiveOrderItemLine[] = [];

export const ResponsiveSellerOrdersDetails: React.FC<
  ResponsiveSellerOrdersDetailsProps
> = ({
  orderId = "",
  customerName = "Customer",
  customerPhone = "",
  deliveryAddress = "",
  riderName = "",
  riderInitials = "",
  riderPhone = "",
  riderEta = "",
  items = DEFAULT_ITEMS,
  subtotal = "₹0",
  deliveryFee = "Free",
  discount,
  total = "₹0",
  paymentMethod = "COD",
  isPaid,
  initialStatus = "Order Placed",
  createdAt,
  cancelledBy,
  cancellationReason,
  rawOrder,
  taxCalc,
  onBack,
  onCallRider,
  onStatusChange,
}) => {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState<OrderTimelineStep>(initialStatus);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const cleanOrderId = (orderId || "").replace(/^#(?:ncr|ord)-?/i, "").replace(/^(?:ncr|ord)-?/i, "").replace(/^#/, "").trim();
  const [now, setNow] = useState(Date.now());
  const normalizedMethod = String(paymentMethod || rawOrder?.paymentMethod || "").toUpperCase();
  const isCod = normalizedMethod.includes("COD") || normalizedMethod.includes("CASH");
  const isDelivered = currentStatus === "Delivered";
  const [cashCollected, setCashCollected] = useState(false);
  const isOrderPaid = isDelivered || cashCollected || (isPaid !== undefined ? isPaid : Boolean(rawOrder?.isPaid)) || (!isCod && (normalizedMethod.includes("ONLINE") || normalizedMethod.includes("PAID") || normalizedMethod.includes("UPI") || normalizedMethod.includes("CARD")));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Synchronize status whenever initialStatus prop updates
  useEffect(() => {
    setCurrentStatus(initialStatus);
  }, [initialStatus]);

  const remainingSec = createdAt ? getRemainingSeconds(createdAt, now) : 300;
  // Expiry is STRICTLY for unaccepted pending orders ("Order Placed")
  const isPendingOrder = initialStatus === "Order Placed" && currentStatus === "Order Placed";
  const isExpired = isPendingOrder && remainingSec <= 0;
  const isCancelled = currentStatus === "Cancelled" || (isPendingOrder && isExpired);
  const isCancelledByUser = isCancelled && (
    cancelledBy === "USER" ||
    (Boolean(cancellationReason) && /cancelled by (customer|user|you)/i.test(cancellationReason!))
  );
  const pinColor = currentStatus === "Cancelled" ? "#DC2626" : currentStatus === "Delivered" ? "#10B981" : "#EA4335";

  useEffect(() => {
    if (isExpired && isPendingOrder) {
      setCurrentStatus("Cancelled");
    }
  }, [isExpired, isPendingOrder]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleUpdateStatus = async (targetStep: OrderTimelineStep) => {
    if (updatingStatus || currentStatus === targetStep || currentStatus === "Cancelled") return;

    const orderProgression: OrderTimelineStep[] = ["Order Placed", "Preparing", "On the way", "Delivered"];
    const currentIndex = orderProgression.indexOf(currentStatus);
    const targetIndex = orderProgression.indexOf(targetStep);

    // Guard: Prevent reverting to an earlier stage in the order lifecycle
    if (targetIndex < currentIndex) {
      showToast("Cannot revert order to a previous stage.");
      return;
    }

    // Guard: Enforce sequential progression through the lifecycle
    if (targetIndex > currentIndex + 1) {
      showToast(`Please complete the ${orderProgression[currentIndex + 1]} stage first.`);
      return;
    }

    // Guard: Prevent advancing to "On the way" without assigned delivery partner
    if (targetStep === "On the way" && !riderName) {
      showToast("Please assign a delivery partner before marking order out for delivery.");
      router.push(sellerRoute(`/seller/orders/assign-rider?orderId=${encodeURIComponent(cleanOrderId || orderId)}`));
      return;
    }

    try {
      setUpdatingStatus(true);
      if (onStatusChange) {
        await onStatusChange(targetStep);
      } else {
        const cleanId = (orderId || "").replace(/^#(?:ncr|ord)-?/i, "").replace(/^(?:ncr|ord)-?/i, "").replace(/^#/, "").trim();
        if (cleanId) {
          let backendStatus = "PENDING";
          if (targetStep === "Preparing") backendStatus = "PREPARING";
          else if (targetStep === "On the way") backendStatus = "OUT_FOR_DELIVERY";
          else if (targetStep === "Delivered") backendStatus = "DELIVERED";
          else if (targetStep === "Cancelled") backendStatus = "CANCELLED";

          const res = await fetchApi(`/api/seller/orders/${cleanId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: backendStatus,
              ...(targetStep === "Delivered" ? { isPaid: true } : {}),
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data?.message || data?.error || "Failed to update order status");
          }
        }
      }

      setCurrentStatus(targetStep);
      if (targetStep === "Delivered") {
        setCashCollected(true);
        showToast("🎉 Order marked as Delivered successfully!");
      } else if (targetStep === "On the way") {
        showToast("🛵 Order marked Out for Delivery!");
      } else if (targetStep === "Preparing") {
        showToast("🍳 Order accepted & cooking started!");
      } else {
        showToast(`Order status updated to ${targetStep}`);
      }
    } catch (err: any) {
      console.error("Failed to update status:", err);
      showToast(err?.message || "Failed to update order status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStepStatus = (stepKey: OrderTimelineStep): "completed" | "active" | "inactive" => {
    if (currentStatus === "Cancelled") {
      return stepKey === "Order Placed" ? "completed" : "inactive";
    }
    const orderProgression: OrderTimelineStep[] = ["Order Placed", "Preparing", "On the way", "Delivered"];
    const currentIndex = orderProgression.indexOf(currentStatus);
    const stepIndex = orderProgression.indexOf(stepKey);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "active";
    return "inactive";
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const fromParam = urlParams.get("from");
      if (fromParam === "dashboard") {
        router.push(sellerRoute("/seller/res/dashboard"));
        return;
      }
      if (fromParam === "orders") {
        router.push(sellerRoute("/seller/res/orders"));
        return;
      }
      if (document.referrer) {
        if (
          document.referrer.includes("/seller/res/dashboard") ||
          document.referrer.includes("/seller/dashboard")
        ) {
          router.push(sellerRoute("/seller/res/dashboard"));
          return;
        }
        if (
          document.referrer.includes("/seller/orders") ||
          document.referrer.includes("/seller/res/orders")
        ) {
          router.push(sellerRoute("/seller/res/orders"));
          return;
        }
      }
      if (window.history.length > 1) {
        const prevPath = window.location.pathname;
        router.back();
        setTimeout(() => {
          if (window.location.pathname === prevPath) {
            router.push(sellerRoute("/seller/res/dashboard"));
          }
        }, 200);
        return;
      }
      router.push(sellerRoute("/seller/res/dashboard"));
    } else {
      router.push(sellerRoute("/seller/res/dashboard"));
    }
  };

  const handleCallRider = () => {
    if (onCallRider) {
      onCallRider();
    } else {
      if (typeof window !== "undefined") {
        window.location.href = `tel:${riderPhone}`;
      }
    }
  };

  return (
    <div className={styles.screenWrapper}>
      {/* 420px Mobile View Container */}
      <div className={styles.mobileContainer}>
        {/* Top Header */}
        <header className={styles.topBar}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBackClick}
            aria-label="Back to Orders"
            title="Back"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
          </button>

          <h1 className={styles.orderHeaderTitle}>Order {orderId}</h1>

          <button
            type="button"
            className={styles.iconButton}
            onClick={() => router.push(sellerRoute("/seller/notifications"))}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={22} />
          </button>
        </header>

        {/* Scrollable Content */}
        <main className={styles.contentArea}>
          {/* 1. Map Illustration View Card */}
          <section className={styles.mapCard}>
            <div className={styles.mapGraphicWrapper}>
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 380 180"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={styles.mapSvg}
              >
                {/* Background Map Land */}
                <rect width="380" height="180" rx="16" fill="#EEF2F6" />

                {/* Building Blocks */}
                <rect x="20" y="20" width="80" height="50" rx="6" fill="#E2E8F0" />
                <rect x="110" y="20" width="100" height="40" rx="6" fill="#E2E8F0" />
                <rect x="220" y="20" width="80" height="45" rx="6" fill="#E2E8F0" />
                <rect x="25" y="80" width="90" height="70" rx="6" fill="#E2E8F0" />
                <rect x="250" y="75" width="105" height="75" rx="6" fill="#E2E8F0" />

                {/* Present Green Cloud-like Circle (Fixed Position with Running Border Animation) */}
                <path
                  d="M130 65 C140 45, 230 40, 245 65 C260 90, 240 140, 210 145 C180 150, 140 135, 125 105 C115 85, 120 75, 130 65 Z"
                  fill="#DCFCE7"
                  stroke="#86EFAC"
                  strokeWidth="1.5"
                  className={styles.fixedGreenCloud}
                />
                <path
                  d="M130 65 C140 45, 230 40, 245 65 C260 90, 240 140, 210 145 C180 150, 140 135, 125 105 C115 85, 120 75, 130 65 Z"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  strokeDasharray="8 6"
                  className={styles.runningCloudBorder}
                />

                {/* Primary Roads */}
                <path
                  d="M0 75 L380 75 M115 0 L115 180 M240 0 L240 180 M0 150 L380 150"
                  stroke="#FFFFFF"
                  strokeWidth="10"
                  strokeLinecap="round"
                />

                {/* Road Centerlines */}
                <path
                  d="M0 75 L380 75 M115 0 L115 180 M240 0 L240 180"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {/* Compass Marker */}
                <circle cx="345" cy="28" r="12" fill="#FFFFFF" opacity="0.9" />
                <path d="M345 19 L348 28 L345 25 L342 28 Z" fill="#EF4444" />
                <path d="M345 37 L348 28 L345 31 L342 28 Z" fill="#64748B" />

                {/* Ground Contact Shadow */}
                <ellipse
                  cx="190"
                  cy="86.5"
                  rx="6.5"
                  ry="2.4"
                  fill="#000000"
                  className={styles.pinGroundShadow}
                />

                {/* Ground Destination Ripple Pulse */}
                <circle
                  cx="190"
                  cy="85"
                  r="14"
                  fill={pinColor}
                  fillOpacity="0.18"
                />

                {/* Classic Teardrop Location Marker (Replica of uploaded reference image) */}
                <g className={styles.classicMapPin}>
                  {/* Pin Body */}
                  <path
                    d="M 190 85 L 179.33 67.51 A 12.5 12.5 0 1 1 200.67 67.51 Z"
                    fill={pinColor}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    filter="drop-shadow(0 2.5px 4px rgba(0, 0, 0, 0.25))"
                  />
                  {/* Center White Circular Hole */}
                  <circle
                    cx="190"
                    cy="61"
                    r="5.2"
                    fill="#FFFFFF"
                  />
                </g>
              </svg>
            </div>
          </section>

          {/* Order Acceptance Countdown Alert (if Order Placed) */}
          {currentStatus === "Order Placed" && !isExpired && (
            <div style={{
              margin: "0 16px 14px 16px",
              padding: "10px 14px",
              backgroundColor: remainingSec <= 60 ? "#FEF2F2" : "#FFF7ED",
              border: `1.5px solid ${remainingSec <= 60 ? "#FECACA" : "#FED7AA"}`,
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: remainingSec <= 60 ? "#DC2626" : "#C2410C",
              fontSize: "0.84rem",
              fontWeight: 600,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Clock size={16} />
                <span>Acceptance Window</span>
              </div>
              <div style={{
                backgroundColor: remainingSec <= 60 ? "#DC2626" : "#EA580C",
                color: "#FFFFFF",
                padding: "3px 10px",
                borderRadius: "999px",
                fontWeight: 700,
                fontSize: "0.8rem",
                fontVariantNumeric: "tabular-nums"
              }}>
                ⏱️ {String(Math.floor(remainingSec / 60)).padStart(2, "0")}:{String(remainingSec % 60).padStart(2, "0")}
              </div>
            </div>
          )}

          {/* 2. Stepper Progress Bar */}
          <section className={styles.stepperCard}>
            <div className={styles.stepperRow}>
              {currentStatus === "Cancelled" ? (
                <>
                  {/* Step 1: Order Placed */}
                  <div className={styles.stepCol}>
                    <div className={`${styles.stepCircle} ${styles.stepCircleCompleted}`}>
                      <FileText size={16} />
                    </div>
                    <span className={`${styles.stepLabel} ${styles.stepLabelCompleted}`}>
                      Order Placed
                    </span>
                  </div>

                  {/* Dotted Line Cancelled */}
                  <div className={`${styles.dottedLine} ${styles.dottedLineCancelled}`} />

                  {/* Step 2: Cancelled */}
                  <div className={styles.stepCol}>
                    <div className={`${styles.stepCircle} ${styles.stepCircleCancelled}`}>
                      <XCircle size={16} />
                    </div>
                    <span className={`${styles.stepLabel} ${styles.stepLabelCancelled}`}>
                      {isCancelledByUser ? "Cancelled by User" : "Cancelled"}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {/* Step 1: Order Placed */}
                  <div className={styles.stepCol}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      onClick={() => handleUpdateStatus("Order Placed")}
                      disabled={true}
                      title="Step 1: Order Placed"
                      aria-label="Step 1: Order Placed"
                    >
                      <div
                        className={`${styles.stepCircle} ${
                          getStepStatus("Order Placed") === "active"
                            ? styles.stepCircleActivePulse
                            : styles.stepCircleCompleted
                        }`}
                      >
                        {getStepStatus("Order Placed") === "completed" ? (
                          <Check size={16} strokeWidth={2.8} />
                        ) : (
                          <FileText size={16} />
                        )}
                      </div>
                      <span
                        className={`${styles.stepLabel} ${
                          getStepStatus("Order Placed") === "active"
                            ? styles.stepLabelActive
                            : styles.stepLabelCompleted
                        }`}
                      >
                        Order Placed
                      </span>
                    </button>
                  </div>

                  {/* Dotted Line 1-2 */}
                  <div
                    className={`${styles.dottedLine} ${
                      getStepStatus("Preparing") === "active"
                        ? styles.dottedLineFlowing
                        : getStepStatus("Preparing") === "completed"
                        ? styles.dottedLineCompleted
                        : styles.dottedLineInactive
                    }`}
                  />

                  {/* Step 2: Preparing */}
                  <div className={styles.stepCol}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      onClick={() => handleUpdateStatus("Preparing")}
                      disabled={updatingStatus || currentStatus !== "Order Placed"}
                      title={
                        currentStatus === "Order Placed"
                          ? "Tap to Accept & Start Cooking"
                          : getStepStatus("Preparing") === "completed"
                          ? "Step 2: Preparing (Completed)"
                          : "Step 2: Preparing"
                      }
                      aria-label="Step 2: Preparing"
                    >
                      <div
                        className={`${styles.stepCircle} ${
                          getStepStatus("Preparing") === "active"
                            ? styles.stepCircleActivePulse
                            : getStepStatus("Preparing") === "completed"
                            ? styles.stepCircleCompleted
                            : styles.stepCircleInactive
                        }`}
                      >
                        {getStepStatus("Preparing") === "completed" ? (
                          <Check size={16} strokeWidth={2.8} />
                        ) : (
                          <CookingPot size={16} />
                        )}
                      </div>
                      <span
                        className={`${styles.stepLabel} ${
                          getStepStatus("Preparing") === "active"
                            ? styles.stepLabelActive
                            : getStepStatus("Preparing") === "completed"
                            ? styles.stepLabelCompleted
                            : styles.stepLabelInactive
                        }`}
                      >
                        Preparing
                      </span>
                    </button>
                  </div>

                  {/* Dotted Line 2-3 */}
                  <div
                    className={`${styles.dottedLine} ${
                      getStepStatus("On the way") === "active"
                        ? styles.dottedLineFlowing
                        : getStepStatus("On the way") === "completed"
                        ? styles.dottedLineCompleted
                        : styles.dottedLineInactive
                    }`}
                  />

                  {/* Step 3: On the way */}
                  <div className={styles.stepCol}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      onClick={() => handleUpdateStatus("On the way")}
                      disabled={updatingStatus || currentStatus !== "Preparing"}
                      title={
                        currentStatus === "Preparing"
                          ? "Tap to Mark Out for Delivery"
                          : getStepStatus("On the way") === "completed"
                          ? "Step 3: On the way (Completed)"
                          : "Step 3: On the way"
                      }
                      aria-label="Step 3: On the way"
                    >
                      <div
                        className={`${styles.stepCircle} ${
                          getStepStatus("On the way") === "active"
                            ? styles.stepCircleActivePulse
                            : getStepStatus("On the way") === "completed"
                            ? styles.stepCircleCompleted
                            : styles.stepCircleInactive
                        }`}
                      >
                        {getStepStatus("On the way") === "completed" ? (
                          <Check size={16} strokeWidth={2.8} />
                        ) : (
                          <Bike size={16} />
                        )}
                      </div>
                      <span
                        className={`${styles.stepLabel} ${
                          getStepStatus("On the way") === "active"
                            ? styles.stepLabelActive
                            : getStepStatus("On the way") === "completed"
                            ? styles.stepLabelCompleted
                            : styles.stepLabelInactive
                        }`}
                      >
                        On the way
                      </span>
                    </button>
                  </div>

                  {/* Dotted Line 3-4 */}
                  <div
                    className={`${styles.dottedLine} ${
                      currentStatus === "Delivered"
                        ? styles.dottedLineDeliveredGreen
                        : styles.dottedLineInactive
                    }`}
                  />

                  {/* Step 4: Delivered (COMPLETION SHOWS AS GREEN) */}
                  <div className={styles.stepCol}>
                    <button
                      type="button"
                      className={styles.stepBtn}
                      onClick={() => handleUpdateStatus("Delivered")}
                      disabled={updatingStatus || currentStatus !== "On the way"}
                      title={
                        currentStatus === "On the way"
                          ? "Tap to Mark as Delivered"
                          : currentStatus === "Delivered"
                          ? "Step 4: Delivered (Completed)"
                          : "Step 4: Delivered"
                      }
                      aria-label="Step 4: Delivered"
                    >
                      <div
                        className={`${styles.stepCircle} ${
                          currentStatus === "Delivered"
                            ? styles.stepCircleDeliveredGreen
                            : styles.stepCircleInactive
                        }`}
                      >
                        {currentStatus === "Delivered" ? (
                          <Check size={18} strokeWidth={2.8} />
                        ) : (
                          <Package size={16} />
                        )}
                      </div>
                      <span
                        className={`${styles.stepLabel} ${
                          currentStatus === "Delivered"
                            ? styles.stepLabelDeliveredGreen
                            : styles.stepLabelInactive
                        }`}
                      >
                        {currentStatus === "Delivered" ? "Delivered ✓" : "Delivered"}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Contextual Action Bar below stepper */}
            {currentStatus !== "Cancelled" && (
              <div className={styles.stepperActionBox}>
                {currentStatus === "Order Placed" && (
                  <button
                    type="button"
                    className={styles.advanceStepBtn}
                    onClick={() => handleUpdateStatus("Preparing")}
                    disabled={updatingStatus}
                  >
                    {updatingStatus ? <Loader2 size={16} className={styles.spin} /> : <CookingPot size={16} />}
                    <span>Accept &amp; Start Preparing Food</span>
                  </button>
                )}

                {currentStatus === "Preparing" && (
                  !riderName ? (
                    <button
                      type="button"
                      className={styles.advanceStepBtn}
                      onClick={() =>
                        router.push(sellerRoute(`/seller/orders/assign-rider?orderId=${encodeURIComponent(cleanOrderId || orderId)}`))
                      }
                      title="Assign Delivery Rider"
                    >
                      <Bike size={16} />
                      <span>Assign Delivery Rider</span>
                    </button>
                  ) : (
                    <div className={styles.preparingActionBox}>
                      <button
                        type="button"
                        className={styles.advanceStepBtn}
                        onClick={() => handleUpdateStatus("On the way")}
                        disabled={updatingStatus}
                      >
                        {updatingStatus ? <Loader2 size={16} className={styles.spin} /> : <Bike size={16} />}
                        <span>Mark Out for Delivery (On the way)</span>
                      </button>

                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() =>
                          router.push(sellerRoute(`/seller/orders/assign-rider?orderId=${encodeURIComponent(cleanOrderId || orderId)}`))
                        }
                      >
                        <UserCheck size={16} />
                        <span>Reassign Delivery Partner</span>
                      </button>
                    </div>
                  )
                )}

                {currentStatus === "On the way" && (
                  <div className={styles.deliveryActionContainer}>
                    {isCod && !isOrderPaid ? (
                      <div className={styles.codPaymentNotice}>
                        <div className={styles.codPaymentNoticeHeader}>
                          <Wallet size={16} color="#B45309" />
                          <span className={styles.codPaymentNoticeTitle}>Cash Collection on Delivery</span>
                        </div>
                        <p className={styles.codPaymentNoticeText}>
                          Payment method is <strong>Cash on Delivery (COD)</strong>. Please collect <strong>{total || `₹${taxCalc?.grandTotal?.toFixed(2) || "0.00"}`}</strong> in cash from the customer before completing delivery.
                        </p>
                      </div>
                    ) : (
                      <div className={styles.prepaidPaymentNotice}>
                        <CheckCircle2 size={15} color="#15803D" />
                        <span>Prepaid Order — Payment confirmed. No cash collection required.</span>
                      </div>
                    )}

                    <button
                      type="button"
                      className={`${styles.advanceStepBtn} ${styles.advanceStepBtnGreen}`}
                      onClick={() => handleUpdateStatus("Delivered")}
                      disabled={updatingStatus}
                    >
                      {updatingStatus ? (
                        <Loader2 size={16} className={styles.spin} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      <span>
                        {isCod && !isOrderPaid
                          ? `Collect Cash (${total || `₹${taxCalc?.grandTotal?.toFixed(2) || "0.00"}`}) & Mark Delivered ✓`
                          : "Mark as Delivered & Complete ✓"}
                      </span>
                    </button>
                  </div>
                )}

                {currentStatus === "Delivered" && (
                  <div className={styles.completedNoticeBanner}>
                    <div className={styles.completedNoticeHeader}>
                      <CheckCircle2 size={17} color="#059669" />
                      <span className={styles.completedNoticeTitle}>Order Successfully Delivered</span>
                    </div>
                    <p className={styles.completedNoticeText}>
                      {isCod
                        ? `Delivery concluded and Cash on Delivery payment of ${total || `₹${taxCalc?.grandTotal?.toFixed(2) || "0.00"}`} has been collected and confirmed.`
                        : "All preparation, courier dispatch, and customer delivery stages have concluded with confirmed online payment."}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 3. Rider Quick Status Card or Cancelled Notice */}
          {currentStatus === "Cancelled" ? (
            <section className={styles.cancelledNoticeCard}>
              <div className={styles.cancelledNoticeHeader}>
                <XCircle size={18} />
                <span>{isCancelledByUser ? "Order Cancelled by Customer" : "Order Rejected / Cancelled"}</span>
              </div>
              <p className={styles.cancelledNoticeText}>
                {isCancelledByUser
                  ? "The customer cancelled this order prior to preparation. No food should be prepared or dispatched."
                  : "This order was rejected/cancelled. All preparation, rider assignment, and delivery stages have concluded."}
              </p>
              {isCancelledByUser && cancellationReason && (
                <div style={{ marginTop: "10px", fontSize: "0.82rem", color: "#991B1B", background: "#FEE2E2", padding: "6px 12px", borderRadius: "8px", display: "inline-block", textAlign: "left" }}>
                  <strong>Cancellation Reason:</strong> {cancellationReason}
                </div>
              )}
            </section>
          ) : (
            <section className={styles.riderCard}>
              <div className={styles.riderLeft}>
                <div className={styles.avatarCircle}>{riderInitials || "DP"}</div>
                <div className={styles.riderInfo}>
                  <h3 className={styles.riderName}>{riderName || "Delivery Partner"}</h3>
                  <p className={styles.riderEta}>{riderEta || (riderName ? "Assigned" : "Assigning shortly")}</p>
                </div>
              </div>

              {!riderName && currentStatus !== "Order Placed" && currentStatus !== "Delivered" && !isCancelled ? (
                <button
                  type="button"
                  className={styles.riderCardAssignBtn}
                  onClick={() =>
                    router.push(sellerRoute(`/seller/orders/assign-rider?orderId=${encodeURIComponent(cleanOrderId || orderId)}`))
                  }
                  title="Assign a delivery partner"
                >
                  <UserPlus size={14} />
                  <span>Assign</span>
                </button>
              ) : riderPhone ? (
                <a
                  href={`tel:${riderPhone}`}
                  className={styles.riderCallBtn}
                  onClick={(e) => {
                    if (onCallRider) {
                      e.preventDefault();
                      onCallRider();
                    }
                  }}
                  aria-label={`Call ${riderName}`}
                >
                  <Phone size={18} />
                </a>
              ) : null}
            </section>
          )}

          {/* 4. Delivery To & Item Details Card */}
          <section className={styles.detailsCard}>
            <div className={styles.deliveryToHeader}>
              <span className={styles.sectionLabelUpper}>DELIVERY TO</span>
              <h3 className={styles.customerName}>{customerName}</h3>
              <p className={styles.addressText}>{deliveryAddress}</p>
            </div>

            <div className={styles.cardDivider} />

            {/* Items List */}
            <div className={styles.itemsList}>
              {items.map((item) => (
                <div key={item.id} style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "6px 0", borderBottom: "1px dashed #F1F5F9" }}>
                  <div className={styles.itemRow} style={{ padding: 0 }}>
                    <span className={styles.itemTitle}>
                      {item.name} <strong className={styles.itemMultiply}>×{item.qty}</strong>
                    </span>
                    <span className={styles.itemPrice}>{item.price}</span>
                  </div>
                  {item.addons && item.addons.length > 0 && (
                    <div style={{ paddingLeft: "10px", borderLeft: "2px solid #E2E8F0", margin: "4px 0 2px 4px", fontSize: "0.78rem" }}>
                      <div style={{ color: "#64748B", fontWeight: 600 }}>Add-ons:</div>
                      {item.addons.map((addon, aIdx) => (
                        <div key={addon.id || aIdx} style={{ display: "flex", justifyContent: "space-between", color: "#475569", marginTop: "2px" }}>
                          <span>• {addon.name} (x{addon.quantity} @ ₹{addon.price})</span>
                          <span style={{ fontWeight: 600 }}>₹{addon.lineTotal}</span>
                        </div>
                      ))}
                      <div style={{ textAlign: "right", color: "#EA580C", fontWeight: 600, marginTop: "2px" }}>
                        Add-ons Total: ₹{item.addonsSubtotal}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.cardDivider} />

            {/* Complete GST Price Breakdown */}
            <OrderTaxBreakdown
              order={{
                ...(rawOrder || {}),
                id: orderId,
                items: rawOrder?.items || items,
                subtotal,
                deliveryFee,
                discount,
                total,
                paymentMethod: isCod ? "COD" : "ONLINE",
                isPaid: isOrderPaid,
                status: currentStatus === "Delivered" ? "DELIVERED" : currentStatus,
                taxBreakdown: rawOrder?.taxBreakdown,
              }}
              taxCalc={taxCalc}
              isPaid={isOrderPaid}
              paymentMethod={isCod ? "COD" : "ONLINE"}
              orderId={orderId}
              showInvoiceButton={true}
            />
          </section>

          {/* 5. Bottom Action Buttons (Only displayed after order is accepted and applicable) */}
          {currentStatus !== "Order Placed" && !isCancelled && (
            <div className={styles.bottomActions}>
              {Boolean(riderPhone || riderName) && currentStatus !== "Delivered" && (
                <button
                  type="button"
                  className={styles.callRiderButton}
                  onClick={handleCallRider}
                >
                  Call Rider
                </button>
              )}

              <button
                type="button"
                className={`${styles.assignRiderButton} ${currentStatus === "Delivered" ? styles.assignRiderButtonDisabled : ""}`}
                disabled={currentStatus === "Delivered"}
                onClick={() => {
                  if (currentStatus !== "Delivered") {
                    router.push(sellerRoute(`/seller/orders/assign-rider?orderId=${encodeURIComponent(cleanOrderId || orderId)}`));
                  }
                }}
                title={
                  currentStatus === "Delivered"
                    ? "Order completed and delivered"
                    : undefined
                }
              >
                {currentStatus === "Delivered"
                  ? "Order Delivered ✓"
                  : riderName
                  ? "Reassign Rider →"
                  : "Assign Delivery Rider →"}
              </button>
            </div>
          )}
        </main>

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

export default ResponsiveSellerOrdersDetails;
