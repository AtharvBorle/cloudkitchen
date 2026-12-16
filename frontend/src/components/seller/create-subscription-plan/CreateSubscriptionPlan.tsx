'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2, Pencil, CheckCircle2 } from 'lucide-react';
import ConsoleSidebar from '../sidebar/Sidebar';
import Topbar from '../nav/Topbar';
import { useSellerProfile } from '@/hooks/useSellerProfile';
import { saveMealPlan, fetchMealSlots } from '@/lib/meal-subscriptions';
import { PREDEFINED_MEAL_SLOTS, MealSlotDefinition } from '@/lib/meal-slots';
import styles from './CreateSubscriptionPlan.module.css';
import { sellerRoute } from "@/lib/portal-urls";

const DRAFT_STORAGE_KEY = "seller_meal_plan_draft_create";

export interface CreateSubscriptionPlanProps {
  ownerName?: string;
  partnerRole?: string;
  avatarInitials?: string;
  onSearch?: (query: string) => void;
  onNotificationClick?: () => void;
}

export interface PlanFeature {
  id: string;
  label: string;
  checked: boolean;
}

export const CreateSubscriptionPlan: React.FC<CreateSubscriptionPlanProps> = ({
  ownerName: initialOwnerName,
  partnerRole: initialPartnerRole,
  avatarInitials: initialAvatarInitials,
  onSearch,
  onNotificationClick,
}) => {
  const router = useRouter();
  const seller = useSellerProfile();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ownerName = initialOwnerName || seller.ownerName;
  const partnerRole = initialPartnerRole || seller.partnerRole;
  const avatarInitials = initialAvatarInitials || seller.avatarInitials;

  // Form states
  const [planName, setPlanName] = useState('');
  const [planTier, setPlanTier] = useState('Bronze');
  const [weeklyPrice, setWeeklyPrice] = useState('');

  // Included in weekly plans feature list (starts empty for user to add)
  const [features, setFeatures] = useState<PlanFeature[]>([]);

  // 4. Plan Timing & Schedule
  const [planDuration, setPlanDuration] = useState('1 Week');
  const [slotsWithTimings, setSlotsWithTimings] = useState<MealSlotDefinition[]>(PREDEFINED_MEAL_SLOTS);
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);

  const isHydratedRef = useRef(false);

  // Restore draft from sessionStorage if returning from Manage Meal Timings
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.planName === "string") setPlanName(parsed.planName);
          if (typeof parsed.planTier === "string") setPlanTier(parsed.planTier);
          if (typeof parsed.weeklyPrice === "string") setWeeklyPrice(parsed.weeklyPrice);
          if (Array.isArray(parsed.features)) setFeatures(parsed.features);
          if (typeof parsed.planDuration === "string") setPlanDuration(parsed.planDuration);
          if (Array.isArray(parsed.selectedSlotIds)) setSelectedSlotIds(parsed.selectedSlotIds);
          if (typeof parsed.allowPauseSubscription === "boolean") setAllowPauseSubscription(parsed.allowPauseSubscription);
          if (typeof parsed.pauseBillingPeriod === "string") setPauseBillingPeriod(parsed.pauseBillingPeriod);
        }
      }
    } catch (e) {
      console.error("Failed to restore meal subscription draft:", e);
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    const loadSlots = () => {
      fetchMealSlots()
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setSlotsWithTimings(data);
          }
        })
        .catch((err) => console.error("Error fetching meal slots:", err));
    };

    loadSlots();
    window.addEventListener("focus", loadSlots);
    window.addEventListener("meal-timings-updated", loadSlots);
    return () => {
      window.removeEventListener("focus", loadSlots);
      window.removeEventListener("meal-timings-updated", loadSlots);
    };
  }, []);

  // 5. Subscription Policies
  const [allowPauseSubscription, setAllowPauseSubscription] = useState(true);
  const [pauseBillingPeriod, setPauseBillingPeriod] = useState('30 Days');

  // Synchronize form draft to sessionStorage on every change
  useEffect(() => {
    if (!isHydratedRef.current || typeof window === "undefined") return;
    try {
      const draft = {
        planName,
        planTier,
        weeklyPrice,
        features,
        planDuration,
        selectedSlotIds,
        allowPauseSubscription,
        pauseBillingPeriod,
      };
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (e) {}
  }, [
    planName,
    planTier,
    weeklyPrice,
    features,
    planDuration,
    selectedSlotIds,
    allowPauseSubscription,
    pauseBillingPeriod,
  ]);

  const handleToggleSlot = (slotId: string) => {
    setSelectedSlotIds((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
  };

  const handleToggleFeature = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, checked: !f.checked } : f))
    );
  };

  const handleUpdateFeatureLabel = (id: string, label: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, label } : f))
    );
  };

  const handleRemoveFeature = (id: string) => {
    setFeatures((prev) =>
      prev.filter((f) => f.id !== id));
  };

  const handleAddFeature = () => {
    const newFeature: PlanFeature = {
      id: `feat-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      label: '',
      checked: true,
    };
    setFeatures((prev) => [...prev, newFeature]);
  };

  const enabledFeatures = features.filter((f) => f.checked && f.label.trim().length > 0);

  const parsedPriceNum = parseFloat(weeklyPrice);
  const formattedPrice =
    weeklyPrice && !isNaN(parsedPriceNum) && parsedPriceNum >= 0
      ? parsedPriceNum.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '0.00';

  return (
    <div className={styles.planContainer}>
      {/* 1. Left Sidebar with active Subscription tab */}
      <ConsoleSidebar
        activeItemId="subscription"
        isMobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        ownerName={ownerName}
        partnerRole={partnerRole}
        avatarInitials={avatarInitials}
      />

      {/* 2. Right Content Section */}
      <div className={styles.rightSection}>
        {/* Top Navbar */}
        <Topbar
          title="Owner Operations Console"
          ownerName={ownerName}
          partnerRole={partnerRole}
          avatarInitials={avatarInitials}
          onSearch={onSearch}
          onNotificationClick={onNotificationClick}
          onMenuToggle={() => setIsMobileOpen((prev) => !prev)}
        />

        {/* Main Content Canvas */}
        <main className={styles.mainContent}>
          {/* Header Row: Breadcrumb, Title & Subtitle */}
          <div className={styles.headerSection}>
            <div className={styles.breadcrumbRow}>
              <Link href={sellerRoute("/seller/subscription")} className={styles.breadcrumbRoot} style={{ textDecoration: 'none' }}>
                Subscriptions
              </Link>
              <span className={styles.breadcrumbSeparator}>&gt;</span>
              <span className={styles.breadcrumbCurrent}>Create Plan</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h1 className={styles.title}>Create New Subscription Plan</h1>
                <p className={styles.subtitle}>
                  Define tier packages, custom features, and cycle options for partners.
                </p>
              </div>
              <Link
                href={sellerRoute("/seller/subscription")}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  color: '#475569',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                ← Back to Plans
              </Link>
            </div>
          </div>

          {/* 2-Column Form & Live Preview Layout */}
          <div className={styles.contentLayout}>
            {/* Left Column: Form Cards */}
            <div className={styles.leftColumn}>
              {/* 1. Plan Basics Card */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Plan Basics &amp; Duration</h2>
                <div className={styles.twoColRow}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Plan Name</label>
                    <input
                      type="text"
                      className={styles.textInput}
                      placeholder="e.g. Starter Partner, Enterprise Growth"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Plan Tier</label>
                    <div className={styles.selectWrapper}>
                      <select
                        className={styles.selectInput}
                        value={planTier}
                        onChange={(e) => setPlanTier(e.target.value)}
                      >
                        <option value="Bronze">Bronze Tier</option>
                        <option value="Silver">Silver Tier</option>
                        <option value="Gold">Gold Tier</option>
                      </select>
                      <span className={styles.selectArrow}>▼</span>
                    </div>
                  </div>
                </div>

                {/* Plan Duration Dropdown */}
                <div className={styles.fieldGroup} style={{ marginTop: "6px" }}>
                  <label className={styles.fieldLabel}>Plan Duration (Billing Cycle)</label>
                  <div className={styles.selectWrapper}>
                    <select
                      className={styles.selectInput}
                      value={planDuration}
                      onChange={(e) => setPlanDuration(e.target.value)}
                    >
                      <option value="1 Week">1 Week (Weekly)</option>
                      <option value="2 Weeks">2 Weeks (Bi-weekly)</option>
                      <option value="1 Month">1 Month (Monthly)</option>
                    </select>
                    <span className={styles.selectArrow}>▼</span>
                  </div>
                  <p style={{ fontSize: "11.5px", color: "#64748B", margin: "4px 0 0 0" }}>
                    Selected cycle: <strong>{planDuration}</strong>. Subscriptions will automatically operate and renew on this cycle.
                  </p>
                </div>
              </div>

              {/* 2. Plan Pricing Card */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Plan Pricing (₹ INR)</h2>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>
                    Price for {planDuration} (₹)
                  </label>
                  <div className={styles.priceInputWrapper}>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className={styles.priceInput}
                      placeholder={`Enter price for ${planDuration}`}
                      value={weeklyPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || (!isNaN(Number(val)) && Number(val) >= 0)) {
                          setWeeklyPrice(val);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                          e.preventDefault();
                        }
                      }}
                    />
                  </div>
                  <p style={{ fontSize: "11.5px", color: "#64748B", margin: "4px 0 0 0" }}>
                    Direct amount charged to subscribers for the entire <strong>{planDuration}</strong> duration.
                  </p>
                </div>
              </div>

              {/* 3. Included Features Card */}
              <div className={styles.card}>
                <div className={styles.cardHeaderRow}>
                  <h2 className={styles.cardTitle}>Included in Plan</h2>
                  <button
                    type="button"
                    className={styles.addBtn}
                    onClick={handleAddFeature}
                  >
                    <span>+ Add</span>
                  </button>
                </div>

                {/* Features List */}
                <div className={styles.featuresList}>
                  {features.length === 0 ? (
                    <div className={styles.emptyFeaturesState}>
                      <span>No items added yet.</span>
                      <button
                        type="button"
                        className={styles.addBtn}
                        onClick={handleAddFeature}
                        style={{ padding: '6px 12px', border: '1px solid #FED7AA', borderRadius: '6px', backgroundColor: '#FFF7ED' }}
                      >
                        + Add Meal Item
                      </button>
                    </div>
                  ) : (
                    features.map((feature) => (
                      <div key={feature.id} className={styles.featureItem}>
                        <label
                          className={styles.checkboxLabel}
                          onClick={() => handleToggleFeature(feature.id)}
                        >
                          <div
                            className={`${styles.checkboxBox} ${
                              feature.checked ? styles.checkboxBoxActive : ''
                            }`}
                          >
                            {feature.checked && <span className={styles.checkmark}>✓</span>}
                          </div>
                        </label>
                        <input
                          type="text"
                          className={styles.featureInput}
                          placeholder="e.g. 7 Meals per week, 1 Dal + 1 Sabzi..."
                          value={feature.label}
                          onChange={(e) => handleUpdateFeatureLabel(feature.id, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFeature();
                            }
                          }}
                          autoFocus={!feature.label}
                        />
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleRemoveFeature(feature.id)}
                          aria-label="Remove feature"
                        >
                          <Trash2 size={16} strokeWidth={2.2} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* 4. Predefined Meal Slots Selection */}
              <div className={styles.card}>
                <div className={styles.cardHeaderRow}>
                  <div>
                    <h2 className={styles.cardTitle}>Included Meal Slots</h2>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748B" }}>
                      Select which standardized meal slots are covered in this plan (minimum 1 required).
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: selectedSlotIds.length > 0 ? "#EA580C" : "#EF4444",
                      backgroundColor: selectedSlotIds.length > 0 ? "#FFF7ED" : "#FEF2F2",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: selectedSlotIds.length > 0 ? "1px solid #FFEDD5" : "1px solid #FECACA",
                    }}
                  >
                    {selectedSlotIds.length} of {slotsWithTimings.length} Selected
                  </span>
                </div>

                {/* Predefined Slots List */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px" }}>
                  {slotsWithTimings.map((slot) => {
                    const isSelected = selectedSlotIds.includes(slot.id);
                    const hasTiming = Boolean(slot.defaultTimeRange && slot.defaultTimeRange.trim().length > 0);
                    return (
                      <div
                        key={slot.id}
                        onClick={() => handleToggleSlot(slot.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          border: isSelected
                            ? (hasTiming ? "1.5px solid #EA580C" : "1.5px solid #F59E0B")
                            : "1px solid #E2E8F0",
                          backgroundColor: isSelected ? "#FFFDFB" : "#FFFFFF",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <input
                            type="checkbox"
                            id={`slot-${slot.id}`}
                            checked={isSelected}
                            onChange={() => {}} // handled by parent div
                            style={{
                              width: "18px",
                              height: "18px",
                              accentColor: "#EA580C",
                              cursor: "pointer",
                            }}
                          />
                          <div>
                            <div
                              style={{
                                fontSize: "13.5px",
                                fontWeight: 700,
                                color: isSelected ? "#0F172A" : "#334155",
                              }}
                            >
                              {slot.name}
                            </div>
                            <div style={{ fontSize: "11.5px", color: "#64748B" }}>
                              {slot.subtitle}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {hasTiming ? (
                            <span
                              style={{
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: isSelected ? "#C2410C" : "#64748B",
                                backgroundColor: isSelected ? "#FFEDD5" : "#F1F5F9",
                                padding: "3px 9px",
                                borderRadius: "6px",
                              }}
                            >
                              🕒 {slot.defaultTimeRange}
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                color: "#D97706",
                                backgroundColor: "#FEF3C7",
                                padding: "3px 8px",
                                borderRadius: "6px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              ⚠️ Timing Not Added
                            </span>
                          )}
                          <Link
                            href={sellerRoute("/seller/subscription/timings?returnTo=/seller/subscription/add")}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (typeof window !== "undefined") {
                                sessionStorage.setItem(
                                  DRAFT_STORAGE_KEY,
                                  JSON.stringify({
                                    planName,
                                    planTier,
                                    weeklyPrice,
                                    features,
                                    planDuration,
                                    selectedSlotIds,
                                    allowPauseSubscription,
                                    pauseBillingPeriod,
                                  })
                                );
                              }
                            }}
                            style={{
                              fontSize: "11px",
                              fontWeight: 600,
                              color: "#2563EB",
                              textDecoration: "underline",
                              padding: "2px 4px",
                            }}
                          >
                            {hasTiming ? "Edit" : "Add Timing"}
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. Subscription Policies Card */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Subscription Policies</h2>

                {/* Policy: Allow User to Pause Subscription */}
                <div className={styles.policyRow}>
                  <div className={styles.policyInfo}>
                    <span className={styles.policyLabel}>Allow User to Pause Subscription</span>
                    <p className={styles.policyDescription}>
                      When enabled, users can pause their meal subscription for up to the max configured days.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={allowPauseSubscription}
                      onClick={() => setAllowPauseSubscription(!allowPauseSubscription)}
                      className={`${styles.toggleSwitch} ${allowPauseSubscription ? styles.toggleSwitchActive : ''}`}
                      title={allowPauseSubscription ? "Disable pause subscription" : "Enable pause subscription"}
                    >
                      <div className={`${styles.toggleThumb} ${allowPauseSubscription ? styles.toggleThumbActive : ''}`} />
                    </button>
                    <div className={styles.pauseSelectWrapper} style={{ opacity: allowPauseSubscription ? 1 : 0.4, pointerEvents: allowPauseSubscription ? 'auto' : 'none' }}>
                      <select
                        className={styles.pauseSelectInput}
                        value={pauseBillingPeriod}
                        disabled={!allowPauseSubscription}
                        onChange={(e) => setPauseBillingPeriod(e.target.value)}
                      >
                        {Array.from({ length: 30 }, (_, i) => {
                          const day = i + 1;
                          const label = `${day} ${day === 1 ? 'Day' : 'Days'}`;
                          return (
                            <option key={label} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                      <span className={styles.selectArrow}>▼</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Plan Preview Card */}
            <div className={styles.rightColumn}>
              <div className={styles.previewCard}>
                <h3 className={styles.previewTitle}>Live Plan Preview</h3>

                {/* Inner Preview Box */}
                <div className={styles.innerPreviewBox}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                    <span className={styles.previewModeLabel}>PREVIEW MODE</span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        backgroundColor: planTier === 'Bronze' ? '#FFFBEB' : planTier === 'Silver' ? '#F1F5F9' : '#FEF3C7',
                        color: planTier === 'Bronze' ? '#B45309' : planTier === 'Silver' ? '#475569' : '#D97706',
                      }}
                    >
                      {planTier} Tier
                    </span>
                  </div>
                  <h4 className={styles.previewPlanName}>
                    {planName.trim() ? planName : '[Plan Name Draft]'}
                  </h4>
                  <div className={styles.previewPriceRow}>
                    <span className={styles.previewPriceAmount}>
                      ₹{formattedPrice}
                    </span>
                    <span className={styles.previewPriceCycle}>
                      {planDuration === "1 Week" ? " / week" : planDuration === "2 Weeks" ? " / 2 weeks" : " / month"}
                    </span>
                  </div>

                  <div className={styles.previewDivider} />

                  <div className={styles.previewFeaturesList}>
                    {enabledFeatures.length > 0 ? (
                      enabledFeatures.map((f) => (
                        <div key={f.id} className={styles.previewFeatureItem}>
                          <span className={styles.previewCheckIcon}>✓</span>
                          <span>{f.label}</span>
                        </div>
                      ))
                    ) : (
                      <div className={styles.noFeaturesText}>
                        <span className={styles.previewCheckMuted}>✓</span>
                        <span>No Features Enabled Yet</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.previewDivider} />

                  {/* Selected Meal Slots in Preview */}
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Selected Meal Slots ({selectedSlotIds.length})
                    </div>
                    {selectedSlotIds.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {selectedSlotIds.map((slotId) => {
                          const slot = PREDEFINED_MEAL_SLOTS.find((s) => s.id === slotId);
                          return (
                            <span
                              key={slotId}
                              style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                padding: '2px 8px',
                                borderRadius: '4px',
                                backgroundColor: '#FFF7ED',
                                color: '#EA580C',
                                border: '1px solid #FED7AA',
                              }}
                            >
                              {slot?.name || slotId}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span style={{ fontSize: '11.5px', color: '#EF4444', fontWeight: 600 }}>
                        ⚠️ No meal slot selected
                      </span>
                    )}
                  </div>
                </div>

                {/* Metadata details */}
                <div className={styles.metaDetails}>
                  <div className={styles.metaRow}>
                    <span className={styles.metaKey}>Cycle Duration</span>
                    <span className={styles.metaValue}>{planDuration}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    style={{
                      padding: "12px 14px",
                      backgroundColor: "#FEF2F2",
                      color: "#DC2626",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      lineHeight: 1.5,
                      border: "1px solid #FECACA",
                    }}
                  >
                    <div>{errorMessage}</div>
                    {errorMessage.includes("add timings first") && (
                      <Link
                        href={sellerRoute("/seller/subscription/timings?returnTo=/seller/subscription/add")}
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            sessionStorage.setItem(
                              DRAFT_STORAGE_KEY,
                              JSON.stringify({
                                planName,
                                planTier,
                                weeklyPrice,
                                features,
                                planDuration,
                                selectedSlotIds,
                                allowPauseSubscription,
                                pauseBillingPeriod,
                              })
                            );
                          }
                        }}
                        style={{
                          display: "inline-block",
                          marginTop: "8px",
                          color: "#EA580C",
                          fontWeight: 700,
                          textDecoration: "underline",
                          fontSize: "12.5px",
                        }}
                      >
                        Go to Manage Meal Subscription Timings →
                      </Link>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <button
                  type="button"
                  className={styles.deployBtn}
                  onClick={async () => {
                    if (!planName.trim()) {
                      setErrorMessage('Please enter a Plan Name before deploying.');
                      return;
                    }
                    const basePriceNum = parseFloat(weeklyPrice);
                    if (!weeklyPrice.trim() || isNaN(basePriceNum) || basePriceNum <= 0) {
                      setErrorMessage(`Please enter a valid positive Price (₹) greater than 0 for ${planDuration}.`);
                      return;
                    }
                    if (selectedSlotIds.length === 0) {
                      setErrorMessage('Please select at least one Meal Slot for this subscription plan.');
                      return;
                    }

                    // Check if any selected slot is missing delivery timings
                    const missingTimingSlots = selectedSlotIds
                      .map((id) => slotsWithTimings.find((s) => s.id === id) || PREDEFINED_MEAL_SLOTS.find((s) => s.id === id))
                      .filter((s) => !s || !s.defaultTimeRange || s.defaultTimeRange.trim() === "");

                    if (missingTimingSlots.length > 0) {
                      const missingNames = missingTimingSlots.map((s) => s?.name || "Slot").join(", ");
                      setErrorMessage(
                        `Delivery timing is not added for: ${missingNames}. You need to add timings first in Manage Meal Subscription Timings before creating a meal subscription.`
                      );
                      return;
                    }

                    setErrorMessage(null);

                    const durLower = planDuration.toLowerCase();
                    const isWeekly = durLower.includes("week");
                    const selectedSlots = slotsWithTimings.filter((s) => selectedSlotIds.includes(s.id));

                    try {
                      await saveMealPlan({
                        name: planName.trim(),
                        tier: planTier,
                        weeklyPrice: isWeekly ? String(basePriceNum) : "",
                        monthlyPrice: isWeekly ? "" : `₹${basePriceNum.toFixed(0)}`,
                        quarterlyPrice: "",
                        yearlyPrice: "",
                        duration: planDuration,
                        features: enabledFeatures.map((f) => f.label),
                        mealTimings: selectedSlots.map((m) => `${m.name}: ${m.defaultTimeRange}`),
                        slotIds: selectedSlotIds,
                        status: 'Live',
                        allowCancel: false,
                        pauseBillingPeriod: allowPauseSubscription ? pauseBillingPeriod : "None",
                      });

                      if (typeof window !== "undefined") {
                        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
                      }
                      setToastMessage(`Plan "${planName}" created & deployed successfully!`);
                      setTimeout(() => {
                        router.push(sellerRoute('/seller/subscription'));
                      }, 900);
                    } catch (err: any) {
                      setErrorMessage(err.message || 'Failed to create subscription plan.');
                    }
                  }}
                >
                  Create & Deploy Plan
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "32px",
            right: "32px",
            backgroundColor: "#0F172A",
            color: "#FFFFFF",
            padding: "14px 24px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: 600,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <CheckCircle2 size={18} color="#22C55E" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default CreateSubscriptionPlan;
