"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  ShieldCheck,
  Sparkles,
  Tag,
  AlertCircle,
  ArrowRight,
  Utensils,
  BedDouble,
} from "lucide-react";
import { fetchApi } from "@/lib/fetch-api";
import { useRoomModule } from "@/context/RoomModuleContext";
import {
  getSellerDraft,
  saveSellerDraft,
  hydrateSellerDraftAsync,
  type SellerRegistrationDraft,
} from "@/lib/seller-registration-store";
import styles from "./OnboardingPlanPayment.module.css";

interface SubscriptionPlanItem {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  features: string[];
  category: "FOOD" | "PROPERTY" | "BOTH" | string;
}

export interface OnboardingPlanPaymentProps {
  onContinue: () => void;
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("razorpay-checkout-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.id = "razorpay-checkout-script";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

function formatDuration(months: number): string {
  if (months === 1) return "1 Month";
  if (months === 12) return "1 Year";
  return `${months} Months`;
}

export const OnboardingPlanPayment: React.FC<OnboardingPlanPaymentProps> = ({
  onContinue,
}) => {
  const { isRoomEnabled } = useRoomModule();
  const [draft, setDraft] = useState<SellerRegistrationDraft>(() => getSellerDraft());
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    hydrateSellerDraftAsync().then((hydrated) => {
      setDraft(hydrated);
      if (hydrated.selectedPlanId) {
        setSelectedPlanId(hydrated.selectedPlanId);
      }
    });
  }, []);

  useEffect(() => {
    if (!isRoomEnabled && (activeCategory === "PROPERTY" || activeCategory === "BOTH")) {
      setActiveCategory("FOOD");
    }
  }, [isRoomEnabled, activeCategory]);

  useEffect(() => {
    let mounted = true;
    async function loadPlans() {
      setLoading(true);
      try {
        const res = await fetchApi("/api/seller/subscription/plans");
        if (res.ok) {
          const json = await res.json();
          const list: SubscriptionPlanItem[] = json.data || json || [];
          if (mounted) {
            setPlans(list);
            if (!selectedPlanId && list.length > 0) {
              const visible = isRoomEnabled
                ? list
                : list.filter((p) => p.category === "FOOD" || !p.category);
              if (visible.length > 0) {
                setSelectedPlanId(visible[0].id);
              }
            }
          }
        } else if (mounted) {
          setErrorMessage("Could not load platform subscription plans. Please refresh.");
        }
      } catch (err) {
        console.error("Failed to fetch onboarding plans:", err);
        if (mounted) setErrorMessage("Network error while loading subscription plans.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadPlans();
    return () => {
      mounted = false;
    };
  }, [isRoomEnabled]);

  const availablePlans = useMemo(() => {
    if (isRoomEnabled) return plans;
    return plans.filter((p) => p.category === "FOOD" || !p.category);
  }, [plans, isRoomEnabled]);

  const filteredPlans = useMemo(() => {
    if (activeCategory === "ALL") return availablePlans;
    return availablePlans.filter((p) => p.category === activeCategory);
  }, [availablePlans, activeCategory]);

  const selectedPlan = useMemo(
    () =>
      availablePlans.find((p) => p.id === selectedPlanId) ||
      filteredPlans[0] ||
      availablePlans[0],
    [availablePlans, filteredPlans, selectedPlanId]
  );

  // Reset coupon if user switches plans
  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    setAppliedCoupon(null);
    setCouponError("");
    setErrorMessage("");
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !selectedPlan) return;
    setCouponError("");
    setIsApplyingCoupon(true);
    try {
      const res = await fetchApi("/api/seller/subscriptions/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          planId: selectedPlan.id,
        }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data);
      } else {
        setAppliedCoupon(null);
        setCouponError(data.message || "Invalid coupon code");
      }
    } catch {
      setCouponError("Unable to validate coupon right now.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const finalPrice = appliedCoupon
    ? Number(appliedCoupon.finalPrice ?? 0)
    : Number(selectedPlan?.price ?? 0);

  const persistPaymentAndProceed = (paymentInfo: {
    planId: string;
    planName: string;
    planCategory: string;
    planPrice: number;
    durationMonths: number;
    amountPaid: number;
    couponCode?: string | null;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    preRegPaymentToken: string;
  }) => {
    const inferredSellerType: "FOOD" | "PROPERTY" | "BOTH" =
      paymentInfo.planCategory === "PROPERTY"
        ? "PROPERTY"
        : paymentInfo.planCategory === "BOTH" && isRoomEnabled
        ? "BOTH"
        : "FOOD";

    const updated = saveSellerDraft({
      isSubscriptionPaid: true,
      selectedPlanId: paymentInfo.planId,
      selectedPlanName: paymentInfo.planName,
      selectedPlanCategory: paymentInfo.planCategory,
      selectedPlanPrice: paymentInfo.planPrice,
      selectedPlanDurationMonths: paymentInfo.durationMonths,
      subscriptionAmountPaid: paymentInfo.amountPaid,
      appliedCouponCode: paymentInfo.couponCode || "",
      razorpayOrderId: paymentInfo.razorpayOrderId,
      razorpayPaymentId: paymentInfo.razorpayPaymentId,
      preRegPaymentToken: paymentInfo.preRegPaymentToken,
      sellerType: inferredSellerType,
    });
    setDraft(updated);
    onContinue();
  };

  const handlePayNow = async () => {
    if (!selectedPlan) {
      setErrorMessage("Please select a platform subscription plan first.");
      return;
    }

    setErrorMessage("");
    setIsProcessing(true);

    try {
      const orderRes = await fetchApi("/api/seller/subscription/onboarding/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          couponCode: appliedCoupon ? couponCode.trim().toUpperCase() : undefined,
        }),
      });

      const orderJson = await orderRes.json();
      const orderData = orderJson.data || orderJson;

      if (!orderRes.ok) {
        setErrorMessage(
          orderJson.message || orderJson.error || "Failed to initiate subscription payment."
        );
        setIsProcessing(false);
        return;
      }

      // Free / 100% coupon order
      if ((orderData.isFree || orderData.amount === 0) && orderData.preRegPaymentToken) {
        persistPaymentAndProceed({
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          planCategory: selectedPlan.category || "FOOD",
          planPrice: selectedPlan.price,
          durationMonths: selectedPlan.durationMonths || 1,
          amountPaid: 0,
          couponCode: appliedCoupon ? couponCode.trim().toUpperCase() : null,
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: orderData.paymentId || orderData.orderId,
          preRegPaymentToken: orderData.preRegPaymentToken,
        });
        setIsProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !(window as any).Razorpay) {
        setErrorMessage("Could not load Razorpay checkout. Please check your connection and try again.");
        setIsProcessing(false);
        return;
      }

      const prefill: Record<string, string> = {};
      if (draft.ownerName?.trim()) prefill.name = draft.ownerName.trim();
      if (draft.email?.trim()) prefill.email = draft.email.trim();
      if (draft.phone?.trim()) prefill.contact = draft.phone.replace(/\D/g, "").slice(-10);

      const options = {
        key: orderData.key,
        amount: Math.round(Number(orderData.amount) * 100),
        currency: "INR",
        name: "NeoCloudBites",
        description: `${selectedPlan.name} Partner Subscription`,
        order_id: orderData.orderId,
        ...(Object.keys(prefill).length > 0 ? { prefill } : {}),
        handler: async (response: any) => {
          try {
            const verifyRes = await fetchApi("/api/seller/subscription/onboarding/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyJson = await verifyRes.json();
            const verifyData = verifyJson.data || verifyJson;

            if (verifyRes.ok && verifyData.preRegPaymentToken) {
              const summary = verifyData.paymentSummary || {};
              persistPaymentAndProceed({
                planId: summary.planId || selectedPlan.id,
                planName: summary.planName || selectedPlan.name,
                planCategory: summary.planCategory || selectedPlan.category || "FOOD",
                planPrice: selectedPlan.price,
                durationMonths: summary.durationMonths || selectedPlan.durationMonths || 1,
                amountPaid: Number(summary.amountPaid ?? orderData.amount),
                couponCode: summary.couponCode || (appliedCoupon ? couponCode.trim().toUpperCase() : null),
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                preRegPaymentToken: verifyData.preRegPaymentToken,
              });
            } else {
              setErrorMessage(
                verifyJson.message || verifyJson.error || "Payment verification failed. Please contact support."
              );
            }
          } catch (vErr: any) {
            setErrorMessage(vErr?.message || "Failed to verify payment.");
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        theme: {
          color: "#F97316",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (resp: any) => {
        setErrorMessage(resp?.error?.description || "Payment was cancelled or declined.");
        setIsProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      setErrorMessage(err?.message || "Unable to complete subscription payment.");
      setIsProcessing(false);
    }
  };

  const isAlreadyPaid = Boolean(draft.isSubscriptionPaid && draft.preRegPaymentToken);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.headerGroup}>
          <span className={styles.stepBadge}>
            <Sparkles size={13} />
            Step 1 of 6 — Platform Subscription
          </span>
          <h2 className={styles.title}>Choose Your Partner Subscription & Pay</h2>
          <p className={styles.subtitle}>
            Select a NeoCloudBites platform subscription plan and complete payment to unlock seller account setup and verification.
          </p>
        </div>

        {isAlreadyPaid ? (
          <div className={styles.paidBanner}>
            <div className={styles.paidHeader}>
              <div className={styles.paidIcon}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h3 className={styles.paidTitle}>Platform Subscription Paid</h3>
                <p className={styles.paidMeta}>
                  Your subscription payment is verified and will activate automatically once your registration is submitted.
                </p>
              </div>
            </div>

            <div className={styles.paidDetails}>
              <div>
                <span className={styles.paidStatLabel}>Selected Plan</span>
                <span className={styles.paidStatValue}>
                  {draft.selectedPlanName || "Partner Plan"}
                </span>
              </div>
              <div>
                <span className={styles.paidStatLabel}>Amount Paid</span>
                <span className={styles.paidStatValue}>
                  {Number(draft.subscriptionAmountPaid ?? 0) === 0
                    ? "₹0 (100% Coupon)"
                    : `₹${Number(draft.subscriptionAmountPaid).toLocaleString("en-IN")}`}
                </span>
              </div>
              <div>
                <span className={styles.paidStatLabel}>Payment Reference</span>
                <span className={styles.paidStatValue}>
                  {draft.razorpayPaymentId || "Verified"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className={styles.primaryBtn}
            >
              <span>Continue to Account Information</span>
              <ArrowRight size={18} />
            </button>
          </div>
        ) : loading ? (
          <div className={styles.loadingState}>
            <Loader2 size={28} className="animate-spin" color="#F97316" />
            <span>Loading platform subscription plans...</span>
          </div>
        ) : availablePlans.length === 0 ? (
          <div className={styles.emptyState}>
            <AlertCircle size={28} color="#EA580C" />
            <span>No active subscription plans are available right now. Please try again shortly.</span>
          </div>
        ) : (
          <>
            {isRoomEnabled && (
              <div className={styles.categoryTabs}>
                {[
                  { key: "ALL", label: "All Plans", icon: Sparkles },
                  { key: "FOOD", label: "Food Kitchen", icon: Utensils },
                  { key: "PROPERTY", label: "Rooms / Property", icon: BedDouble },
                  { key: "BOTH", label: "Food & Rooms", icon: CheckCircle2 },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveCategory(tab.key)}
                      className={`${styles.categoryTab} ${active ? styles.categoryTabActive : ""}`}
                    >
                      <Icon size={14} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className={styles.plansGrid}>
              {filteredPlans.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`${styles.planCard} ${isSelected ? styles.planCardSelected : ""}`}
                  >
                    <div className={styles.planTop}>
                      <h3 className={styles.planName}>{plan.name}</h3>
                      <span className={styles.planDuration}>
                        <Clock size={12} />
                        {formatDuration(plan.durationMonths || 1)}
                      </span>
                    </div>

                    <div className={styles.planPriceRow}>
                      <span className={styles.planPrice}>
                        ₹{Number(plan.price).toLocaleString("en-IN")}
                      </span>
                      <span className={styles.planPricePeriod}>
                        / {formatDuration(plan.durationMonths || 1)}
                      </span>
                    </div>

                    {Array.isArray(plan.features) && plan.features.length > 0 && (
                      <ul className={styles.featuresList}>
                        {plan.features.slice(0, 5).map((feat, idx) => (
                          <li key={idx} className={styles.featureItem}>
                            <Check size={14} className={styles.featureIcon} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className={styles.selectedCheck}>
                      {isSelected ? (
                        <>
                          <CheckCircle2 size={15} />
                          <span>Selected Plan</span>
                        </>
                      ) : (
                        <span style={{ color: "#64748b", fontWeight: 500 }}>Click to select</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedPlan && (
              <div className={styles.checkoutSection}>
                <div>
                  <div className={styles.couponRow}>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Have a promo coupon code?"
                      disabled={Boolean(appliedCoupon)}
                      className={styles.couponInput}
                    />
                    {appliedCoupon ? (
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className={styles.couponBtn}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={!couponCode.trim() || isApplyingCoupon}
                        className={styles.couponBtn}
                      >
                        {isApplyingCoupon ? "Checking..." : "Apply Coupon"}
                      </button>
                    )}
                  </div>
                  {couponError && (
                    <p style={{ color: "#DC2626", fontSize: "0.8rem", margin: "6px 0 0" }}>
                      {couponError}
                    </p>
                  )}
                  {appliedCoupon && (
                    <p style={{ color: "#16A34A", fontSize: "0.82rem", margin: "6px 0 0", display: "flex", alignItems: "center", gap: 4 }}>
                      <Tag size={13} /> Coupon {couponCode} applied — saved ₹{Number(appliedCoupon.discount || 0).toLocaleString("en-IN")}!
                    </p>
                  )}
                </div>

                <div className={styles.summaryBox}>
                  <div className={styles.summaryRow}>
                    <span>Selected Plan ({selectedPlan.name})</span>
                    <span>₹{Number(selectedPlan.price).toLocaleString("en-IN")}</span>
                  </div>
                  {appliedCoupon && Number(appliedCoupon.discount) > 0 && (
                    <div className={styles.summaryRow} style={{ color: "#16A34A" }}>
                      <span>Coupon Discount ({couponCode})</span>
                      <span>− ₹{Number(appliedCoupon.discount).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className={styles.summaryTotal}>
                    <span>Total Payable</span>
                    <span>₹{finalPrice.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className={styles.errorBox}>
                    <AlertCircle size={17} style={{ flexShrink: 0 }} />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={isProcessing}
                  className={styles.primaryBtn}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : finalPrice <= 0 ? (
                    <>
                      <span>Activate Plan & Continue</span>
                      <ArrowRight size={18} />
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} />
                      <span>Pay ₹{finalPrice.toLocaleString("en-IN")} & Continue</span>
                    </>
                  )}
                </button>

                <div className={styles.trustRow}>
                  <ShieldCheck size={15} color="#16a34a" />
                  <span>256-bit SSL secured checkout via Razorpay</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OnboardingPlanPayment;
