"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { performLogout } from "@/lib/logout";
import { fetchApi } from "@/lib/fetch-api";
import { validateUpiId } from "@/lib/upi-validation";
import {
  ChevronLeft,
  Menu as MenuIcon,
  Share2,
  Download,
  CreditCard,
  CheckCircle2,
  QrCode,
  Bell,
  AlertTriangle,
  Calendar,
  Clock,
  RefreshCw,
  Copy,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Check,
  X,
  Edit3,
  Lock,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import ResponsiveNavMenu from "../../nav/ResponsiveNavMenu";
import { PhoneInput } from "@/components/common/PhoneInput/PhoneInput";
import SellerMapPicker from "@/components/seller/seller-registration/business-information/SellerMapPicker";
import styles from "./ResSellerProfile.module.css";
import { useRoomModule } from "@/context/RoomModuleContext";

import { useSellerProfile, isGenericFallbackName, updateCachedProfile, computeInitials } from "@/hooks/useSellerProfile";
import { useSellerNotifications } from "@/hooks/useSellerNotifications";
import { sellerRoute, getPortalOrigin } from "@/lib/portal-urls";

export interface PlanServiceItem {
  id: string;
  name: string;
  currentPlan: string;
  validity: string;
}

export interface ResSellerProfileProps {
  initialOwnerName?: string;
  initialMobileNumber?: string;
  initialPrimaryEmail?: string;
  initialOutletName?: string;
  initialRegisteredAddress?: string;
  initialLatitude?: number | null;
  initialLongitude?: number | null;
  initialIsLocationPinned?: boolean;
  initialUpiId?: string;
  initialTrackingId?: string;
  onBack?: () => void;
  onSaveProfile?: (profileData: any) => void;
  onLogout?: () => void;
  onSyncDevices?: () => void;
}

export const ResSellerProfile: React.FC<ResSellerProfileProps> = ({
  initialOwnerName,
  initialMobileNumber,
  initialPrimaryEmail,
  initialOutletName,
  initialRegisteredAddress,
  initialLatitude,
  initialLongitude,
  initialIsLocationPinned,
  initialUpiId,
  initialTrackingId,
  onBack,
  onSaveProfile,
  onLogout,
  onSyncDevices,
}) => {
  const router = useRouter();
  const seller = useSellerProfile();
  const { isRoomEnabled } = useRoomModule();
  const { unreadCount } = useSellerNotifications();
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);

  // Form State
  const [ownerName, setOwnerName] = useState<string>(
    initialOwnerName && !isGenericFallbackName(initialOwnerName)
      ? initialOwnerName
      : (seller.userFullName || seller.ownerName || "")
  );
  const [mobileNumber, setMobileNumber] = useState<string>(
    initialMobileNumber && initialMobileNumber !== "+91 98887 76655" ? initialMobileNumber : (seller.phone || "")
  );
  const [primaryEmail, setPrimaryEmail] = useState<string>(
    initialPrimaryEmail && initialPrimaryEmail !== "john.doe@neocloudroom.com"
      ? initialPrimaryEmail
      : (seller.email || "")
  );
  const [outletName, setOutletName] = useState<string>(
    initialOutletName && !isGenericFallbackName(initialOutletName)
      ? initialOutletName
      : (seller.businessName || seller.ownerName || "")
  );
  const [registeredAddress, setRegisteredAddress] = useState<string>(
    initialRegisteredAddress && !initialRegisteredAddress.includes("Koramangala")
      ? initialRegisteredAddress
      : (seller.address || "")
  );
  const [latitude, setLatitude] = useState<number | null>(
    initialLatitude !== undefined ? initialLatitude : (seller.latitude ?? null)
  );
  const [longitude, setLongitude] = useState<number | null>(
    initialLongitude !== undefined ? initialLongitude : (seller.longitude ?? null)
  );
  const [isLocationPinned, setIsLocationPinned] = useState<boolean>(
    initialIsLocationPinned !== undefined ? initialIsLocationPinned : (seller.isLocationPinned ?? false)
  );
  const [upiId, setUpiId] = useState<string>(
    initialUpiId || seller.upiId || (seller.profile as any)?.upiId || ""
  );
  const [savedUpiId, setSavedUpiId] = useState<string>(
    (initialUpiId || seller.upiId || (seller.profile as any)?.upiId || "").trim()
  );
  const [isEditingUpi, setIsEditingUpi] = useState<boolean>(
    !(initialUpiId || seller.upiId || (seller.profile as any)?.upiId || "").trim()
  );

  useEffect(() => {
    const fetched = (seller.upiId || (seller.profile as any)?.upiId || "").trim();
    if (fetched && !savedUpiId) {
      setSavedUpiId(fetched);
      setIsEditingUpi(false);
    }
  }, [seller.upiId, seller.profile, savedUpiId]);

  const [trackingId, setTrackingId] = useState<string>(
    initialTrackingId || seller.trackingId || (seller.profile as any)?.trackingId || ""
  );

  // Customer-facing Origin & Dynamic URIs
  const [customerOrigin, setCustomerOrigin] = useState("https://neocloudbites.com");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCustomerOrigin(getPortalOrigin("customer", window.location.host, window.location.protocol));
    }
  }, []);

  const sellerTrackingId = trackingId || seller.trackingId || (seller.profile as any)?.trackingId || seller.id || "store";
  const shopUrl = `${customerOrigin}/shop/${sellerTrackingId}`;

  const activeUpiId = (upiId || seller.upiId || (seller.profile as any)?.upiId || "").trim();
  const businessTitle = outletName || seller.businessName || "Neo Cloud Kitchen";
  const upiPaymentUri = activeUpiId
    ? `upi://pay?pa=${encodeURIComponent(activeUpiId)}&pn=${encodeURIComponent(businessTitle)}&cu=INR&tn=${encodeURIComponent("Counter Payment - " + businessTitle)}`
    : "";

  // Subscription Status Data
  const [statusData, setStatusData] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);

  const loadStatus = React.useCallback(async (isManual = false) => {
    try {
      if (isManual) setIsRefreshingStatus(true);
      else setLoadingStatus(true);

      const res = await fetchApi(`/api/seller/dashboard/status?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setStatusData(data.data || data);
      }
    } catch (err) {
      console.error("Failed to load subscription status:", err);
    } finally {
      setLoadingStatus(false);
      setIsRefreshingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();

    const handleSubUpdated = () => {
      loadStatus();
    };

    const handleFocus = () => {
      loadStatus();
    };

    window.addEventListener("subscription-updated", handleSubUpdated);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("subscription-updated", handleSubUpdated);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("visibilitychange", handleFocus);
    };
  }, [loadStatus]);

  useEffect(() => {
    if (seller.ownerName || seller.businessName) {
      setOwnerName((prev) => (!prev || isGenericFallbackName(prev) ? (seller.userFullName || seller.ownerName) : prev));
    }
    if (seller.phone) {
      setMobileNumber((prev) => (!prev || prev === "+91 98887 76655" ? seller.phone : prev));
    }
    if (seller.email) {
      setPrimaryEmail((prev) => (!prev || prev === "john.doe@neocloudroom.com" ? seller.email : prev));
    }
    if (seller.businessName || seller.ownerName) {
      setOutletName((prev) => (!prev || isGenericFallbackName(prev) ? (seller.businessName || seller.ownerName) : prev));
    }
    if (seller.address) {
      setRegisteredAddress((prev) => (!prev || prev.includes("Koramangala") ? seller.address : prev));
    }
    if (seller.latitude !== undefined && seller.latitude !== null) {
      setLatitude((prev) => (prev === null ? seller.latitude ?? null : prev));
    }
    if (seller.longitude !== undefined && seller.longitude !== null) {
      setLongitude((prev) => (prev === null ? seller.longitude ?? null : prev));
    }
    if (seller.isLocationPinned !== undefined) {
      setIsLocationPinned((prev) => prev || Boolean(seller.isLocationPinned));
    }
    if (seller.upiId) {
      setUpiId((prev) => (!prev ? seller.upiId || "" : prev));
    }
    if (seller.trackingId) {
      setTrackingId((prev) => (!prev ? seller.trackingId || "" : prev));
    }
  }, [seller.ownerName, seller.userFullName, seller.phone, seller.email, seller.businessName, seller.address, seller.latitude, seller.longitude, seller.isLocationPinned, seller.upiId, seller.trackingId]);

  // Stacked active subscriptions calculation
  const getStackedSubs = (subsList: any[]) => {
    const sorted = [...subsList].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const result = [];
    let currentEnd: Date | null = null;

    for (let i = 0; i < sorted.length; i++) {
      const sub = sorted[i];
      const duration = sub.plan?.durationMonths || 1;
      const created = new Date(sub.createdAt);

      let start: Date;
      if (currentEnd && currentEnd > created) {
        start = new Date(currentEnd);
      } else {
        start = created;
      }

      const end = sub.validUntil ? new Date(sub.validUntil) : new Date(start);
      if (!sub.validUntil) {
        end.setMonth(end.getMonth() + duration);
      }

      result.push({
        ...sub,
        startDate: start,
        endDate: end,
      });

      currentEnd = end;
    }
    return result;
  };

  const activeSubs = statusData?.activeSubs || [];
  const foodSubs = activeSubs.filter(
    (s: any) =>
      (s.plan?.category || "").toUpperCase() === "FOOD" ||
      (s.plan?.category || "").toUpperCase() === "BOTH" ||
      (!s.plan?.category &&
        (statusData?.sellerProfile?.businessCategory === "FOOD" ||
          statusData?.sellerProfile?.businessCategory === "BOTH"))
  );
  const propertySubs = activeSubs.filter(
    (s: any) =>
      (s.plan?.category || "").toUpperCase() === "PROPERTY" ||
      (s.plan?.category || "").toUpperCase() === "BOTH" ||
      (!s.plan?.category &&
        (statusData?.sellerProfile?.businessCategory === "PROPERTY" ||
          statusData?.sellerProfile?.businessCategory === "BOTH"))
  );

  const stackedFood = getStackedSubs(foodSubs);
  const foodExpiry =
    statusData?.foodExpiry ? new Date(statusData.foodExpiry) : stackedFood.length > 0 ? stackedFood[stackedFood.length - 1].endDate : null;

  const stackedProperty = getStackedSubs(propertySubs);
  const propertyExpiry =
    statusData?.propertyExpiry ? new Date(statusData.propertyExpiry) : stackedProperty.length > 0 ? stackedProperty[stackedProperty.length - 1].endDate : null;

  const hasAnyActiveSub = Boolean(
    stackedFood.length > 0 ||
      (isRoomEnabled && stackedProperty.length > 0) ||
      statusData?.isFoodActive ||
      (isRoomEnabled && statusData?.isPropertyActive)
  );
  const isFoodVerified =
    statusData?.sellerProfile?.foodVerificationStatus === "APPROVED" ||
    (statusData?.sellerProfile?.verificationStatus === "APPROVED" &&
      (statusData?.sellerProfile?.businessCategory === "FOOD" ||
        statusData?.sellerProfile?.businessCategory === "BOTH"));

  const isPropertyVerified =
    isRoomEnabled &&
    (statusData?.sellerProfile?.propertyVerificationStatus === "APPROVED" ||
      (statusData?.sellerProfile?.verificationStatus === "APPROVED" &&
        (statusData?.sellerProfile?.businessCategory === "PROPERTY" ||
          statusData?.sellerProfile?.businessCategory === "BOTH")));

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(sellerRoute("/seller/dashboard"));
    }
  };

  const handleSaveChanges = async () => {
    const cleanPin = registeredAddress?.match(/\b\d{6}\b/)?.[0] || seller.pincode || "";
    const cleanCity = seller.city || "Pune";

    const payload = {
      ownerName,
      mobileNumber,
      primaryEmail,
      outletName,
      registeredAddress,
      pincode: cleanPin,
      city: cleanCity,
      latitude,
      longitude,
      isLocationPinned: Boolean(latitude && longitude),
      upiId,
    };

    updateCachedProfile({
      ownerName: outletName || ownerName,
      businessName: outletName,
      userFullName: ownerName,
      email: primaryEmail,
      phone: mobileNumber,
      address: registeredAddress,
      pincode: cleanPin,
      city: cleanCity,
      latitude,
      longitude,
      isLocationPinned: Boolean(latitude && longitude),
      upiId,
      avatarInitials: computeInitials(outletName || ownerName),
    });

    if (onSaveProfile) {
      onSaveProfile(payload);
      showToast("Profile Changes Saved Successfully!");
    } else {
      try {
        const res = await fetchApi("/api/seller/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ownerName,
            mobileNumber,
            email: primaryEmail,
            outletName,
            registeredAddress,
            pincode: cleanPin,
            city: cleanCity,
            latitude,
            longitude,
            isLocationPinned: Boolean(latitude && longitude),
            upiId,
          }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          showToast(errData.message || "Failed to save profile changes");
          return;
        }
        if (upiId && validateUpiId(upiId).isValid) {
          setSavedUpiId(upiId.trim());
          setIsEditingUpi(false);
        }
        showToast("Profile Changes Saved Successfully!");
      } catch (err) {
        console.error("Failed to save profile:", err);
        showToast("Failed to save profile changes");
      }
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      if (typeof window !== "undefined" && window.confirm("Are you sure you want to log out?")) {
        performLogout({ role: "SELLER" });
      }
    }
  };

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isUpiTestModalOpen, setIsUpiTestModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpiUri, setCopiedUpiUri] = useState(false);
  const [copiedUpiId, setCopiedUpiId] = useState(false);

  const handleShareProfileQR = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: businessTitle,
          text: `Order food online from ${businessTitle} on Neo Cloud Kitchen!`,
          url: shopUrl,
        });
        showToast("Store link shared!");
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shopUrl);
      showToast("Store link copied to clipboard!");
    } else {
      showToast("Store Link: " + shopUrl);
    }
    setIsShareModalOpen(true);
  };

  const handleDownloadProfileQR = () => {
    const canvas = document.getElementById("canvas-mobile-profile-qr") as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `${(outletName || "kitchen").toLowerCase().replace(/[^a-z0-9]/g, "-")}-store-qr.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      showToast("Store QR Code downloaded!");
    } else {
      showToast("Store QR Code ready!");
    }
  };

  const handleCopyUPI = () => {
    if (!activeUpiId) {
      showToast("Please enter and save a UPI ID first");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(activeUpiId);
      showToast(`UPI ID "${activeUpiId}" copied!`);
    }
  };

  const handleTestUPIQR = () => {
    if (!activeUpiId) {
      showToast("Please enter and save a UPI ID first");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(upiPaymentUri);
    }
    if (typeof window !== "undefined") {
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile) {
        window.location.href = upiPaymentUri;
      }
    }
    setIsUpiTestModalOpen(true);
    showToast("UPI URI copied! Verify destination below.");
  };

  const [openedUpiApp, setOpenedUpiApp] = useState(false);

  const handleOpenUpiApp = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!activeUpiId) {
      showToast("Please enter and save a UPI ID first");
      return;
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(upiPaymentUri);
    }

    setOpenedUpiApp(true);
    setTimeout(() => setOpenedUpiApp(false), 2500);

    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
      showToast("Opening UPI app (GPay, PhonePe, Paytm)...");
      try {
        window.location.href = upiPaymentUri;
      } catch (err) {
        console.warn("Failed to open UPI app directly:", err);
      }
    } else {
      try {
        window.location.assign(upiPaymentUri);
      } catch {
        // Fallback handled
      }
      showToast("UPI link copied! Scan the QR code above with your mobile UPI app.");
    }
  };

  const handleDownloadPaymentQR = () => {
    if (!activeUpiId) {
      showToast("Please enter a UPI ID first to generate Payment QR");
      return;
    }
    const canvas = document.getElementById("canvas-mobile-payment-qr") as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `${(outletName || "kitchen").toLowerCase().replace(/[^a-z0-9]/g, "-")}-upi-payment-qr.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      showToast("Payment UPI QR downloaded!");
    } else {
      showToast("Payment QR ready!");
    }
  };

  const currentDisplayOutlet = outletName || seller.businessName || seller.ownerName;

  return (
    <div className={styles.screenWrapper}>
      {/* Slide-out Drawer Navigation Menu */}
      <ResponsiveNavMenu
        isOpen={isNavMenuOpen}
        onClose={() => setIsNavMenuOpen(false)}
        activeItemId="profile"
        ownerName={currentDisplayOutlet}
        onSyncDevices={onSyncDevices}
      />

      {/* 390px Mobile View Container */}
      <div className={styles.mobileContainer}>
        {/* Top Header Bar */}
        <header className={styles.topBar}>
          {/* Top-Left Hamburger Menu Button + Logo */}
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={(e) => {
                e.stopPropagation();
                setIsNavMenuOpen(true);
              }}
              aria-label="Open Navigation Menu"
              title="Menu"
            >
              <MenuIcon size={24} />
            </button>
            <Link href={sellerRoute("/seller/dashboard")} className={styles.headerLogoLink} title="Neo Cloud Bites">
              <div className={styles.headerLogoWrapper}>
                <Image
                  src="/images/logo-nav.png"
                  alt="Neo Cloud Bites"
                  width={30}
                  height={30}
                  className={styles.headerLogoImg}
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Centered Title & Subtitle */}
          <div className={styles.headerCenter}>
            <h1 className={styles.headerTitle}>Profile Settings</h1>
            <p className={styles.headerSubtitle}>Manage Operations credential</p>
          </div>

          {/* Top-Right Notification Bell */}
          <div className={styles.headerRight}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => router.push(sellerRoute("/seller/notifications"))}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={22} />
              {unreadCount > 0 && <span className={styles.notificationDot} />}
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className={styles.contentArea}>
          {/* Card 1: Account Console Profile */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Account Console Profile</h2>

            {/* Personal Credentials */}
            <span className={styles.sectionTag}>PERSONAL CREDENTIALS</span>

            <div className={styles.formGroup}>
              <label htmlFor="ownerFullName" className={styles.label}>
                Owner Full Name
              </label>
              <input
                id="ownerFullName"
                type="text"
                className={styles.input}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <PhoneInput
                id="ownerMobile"
                label="Mobile Number"
                value={mobileNumber}
                onChange={(val) => setMobileNumber(val)}
                placeholder="98765 43210"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="ownerEmail" className={styles.label}>
                Primary Email
              </label>
              <input
                id="ownerEmail"
                type="email"
                className={styles.input}
                value={primaryEmail}
                onChange={(e) => setPrimaryEmail(e.target.value)}
              />
            </div>

            {/* Business Workspace Information */}
            <span className={styles.sectionTag}>BUSINESS WORKSPACE INFORMATION</span>

            <div className={styles.formGroup}>
              <label htmlFor="outletNameInput" className={styles.label}>
                Neo Cloud Outlet Name
              </label>
              <input
                id="outletNameInput"
                type="text"
                className={styles.input}
                value={outletName}
                onChange={(e) => setOutletName(e.target.value)}
              />
            </div>

            {/* Delivery Coverage & Nearby Customers Notice Banner */}
            <div
              style={{
                backgroundColor: "#FFF7ED",
                border: "1.5px solid #FED7AA",
                borderRadius: "12px",
                padding: "12px 14px",
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                marginBottom: "4px",
              }}
            >
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "6px",
                  backgroundColor: "#FFEDD5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: "1px",
                }}
              >
                <MapPin size={16} color="#EA580C" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "12.5px", fontWeight: 700, color: "#9A3412" }}>
                    Delivery Distance &amp; Nearby Reach
                  </span>
                  <span
                    style={{
                      fontSize: "9.5px",
                      fontWeight: 700,
                      padding: "1px 6px",
                      borderRadius: "8px",
                      backgroundColor: "#EA580C",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                    }}
                  >
                    Important
                  </span>
                </div>
                <p style={{ fontSize: "11.5px", color: "#C2410C", margin: 0, lineHeight: 1.4 }}>
                  📍 <strong>Note:</strong> This exact GPS map pin is used to calculate delivery distance and show your kitchen to nearby customers.
                </p>
              </div>
            </div>

            {/* Interactive Kitchen Map Pin Picker */}
            <div className={styles.formGroup}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                <label className={styles.label} style={{ margin: 0 }}>
                  Kitchen Location on Map <span style={{ color: "#EA580C" }}>*</span>
                </label>
                {latitude && longitude ? (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#16A34A",
                      backgroundColor: "#F0FDF4",
                      padding: "2px 6px",
                      borderRadius: "10px",
                      border: "1px solid #BBF7D0",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "3px",
                    }}
                  >
                    <CheckCircle2 size={11} /> Pinned: {Number(latitude).toFixed(4)}, {Number(longitude).toFixed(4)}
                  </span>
                ) : (
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#EA580C",
                      backgroundColor: "#FFF7ED",
                      padding: "2px 6px",
                      borderRadius: "10px",
                      border: "1px solid #FED7AA",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "3px",
                    }}
                  >
                    <AlertTriangle size={11} /> Pin Required
                  </span>
                )}
              </div>

              <SellerMapPicker
                latitude={latitude}
                longitude={longitude}
                isPinned={isLocationPinned}
                onChange={(lat, lng, formattedAddress) => {
                  setLatitude(lat);
                  setLongitude(lng);
                  setIsLocationPinned(true);
                  if (formattedAddress) {
                    setRegisteredAddress(formattedAddress);
                  }
                }}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="registeredAddressInput" className={styles.label}>
                Registered Address &amp; Building Details <span style={{ color: "#EA580C" }}>*</span>
              </label>
              <textarea
                id="registeredAddressInput"
                className={styles.textarea}
                value={registeredAddress}
                onChange={(e) => setRegisteredAddress(e.target.value)}
                placeholder="Flat / Shop No., Building Name, Street / Road, Area, City, Pincode"
                rows={3}
              />
              <p className={styles.helperText} style={{ marginTop: "3px" }}>
                Shown on customer receipts and used by delivery riders for store pickup navigation.
              </p>
            </div>

            {/* Banking & UPI Payment Settings */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "4px" }}>
              <span className={styles.sectionTag} style={{ margin: 0 }}>PAYMENT &amp; SETTLEMENT (UPI)</span>
              {upiId && upiId.trim().includes("@") ? (
                <span className={styles.statusActive}>
                  <CheckCircle2 size={11} /> Active
                </span>
              ) : (
                <span className={styles.statusRequired}>
                  <AlertTriangle size={11} /> Required
                </span>
              )}
            </div>

            <div className={styles.formGroup}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                <label htmlFor="upiIdInput" className={styles.label} style={{ margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                  <span>Payment UPI ID (VPA)</span>
                  <span style={{ color: "#EA580C" }}>*</span>
                  {savedUpiId && !isEditingUpi && (
                    <span
                      style={{
                        fontSize: "10.5px",
                        fontWeight: 600,
                        color: "#64748B",
                        backgroundColor: "#F1F5F9",
                        padding: "1px 5px",
                        borderRadius: "4px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                      }}
                    >
                      <Lock size={10} color="#64748B" /> Saved
                    </span>
                  )}
                </label>

                {savedUpiId && !isEditingUpi && (
                  <button
                    type="button"
                    onClick={() => setIsEditingUpi(true)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "1px solid #FF5500",
                      backgroundColor: "#FFF1E8",
                      color: "#FF5500",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                    title="Edit and update saved UPI ID"
                    aria-label="Edit UPI ID"
                  >
                    <Edit3 size={12} />
                    <span>Edit</span>
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  id="upiIdInput"
                  type="text"
                  readOnly={Boolean(savedUpiId && !isEditingUpi)}
                  className={styles.input}
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  maxLength={50}
                  placeholder="e.g. merchant@okhdfcbank, 9876543210@paytm"
                  style={{
                    backgroundColor: savedUpiId && !isEditingUpi ? "#F1F5F9" : "#FFFFFF",
                    color: savedUpiId && !isEditingUpi ? "#334155" : "#0F172A",
                    fontWeight: savedUpiId && !isEditingUpi ? 600 : 400,
                    borderColor:
                      upiId && !validateUpiId(upiId).isValid
                        ? "#FCA5A5"
                        : savedUpiId && !isEditingUpi
                        ? "#CBD5E1"
                        : undefined,
                    cursor: savedUpiId && !isEditingUpi ? "not-allowed" : "text",
                    flex: 1,
                  }}
                />

                {isEditingUpi && savedUpiId && (
                  <button
                    type="button"
                    onClick={() => {
                      setUpiId(savedUpiId);
                      setIsEditingUpi(false);
                    }}
                    style={{
                      padding: "0 12px",
                      height: "44px",
                      borderRadius: "8px",
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#FFFFFF",
                      color: "#64748B",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      whiteSpace: "nowrap",
                    }}
                    title="Cancel editing"
                  >
                    <X size={13} />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              <p className={styles.helperText}>
                {savedUpiId && !isEditingUpi
                  ? "Saved UPI ID is locked for security. Tap Edit above to modify or update your payout handle."
                  : "Customer QR payments and automated daily payout settlements will be credited directly to this UPI address."}
              </p>
            </div>

            {/* Save & Logout Buttons */}
            <div className={styles.accountActionGroup}>
              <button
                type="button"
                className={styles.saveButton}
                onClick={handleSaveChanges}
              >
                Save Changes
              </button>

              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
              >
                Logout Account
              </button>
            </div>
          </section>

          {/* Card 2: Profile & Check-in QR */}
          <section className={styles.card}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 className={styles.cardTitle}>Store Profile &amp; Payment QR</h2>
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ fontSize: "11px", fontWeight: 600, padding: "3px 8px", borderRadius: "12px", backgroundColor: "#FFF1E8", color: "#EA580C" }}>
                  Store Front
                </span>
                <span style={{ fontSize: "11px", fontWeight: 600, padding: "3px 8px", borderRadius: "12px", backgroundColor: "#F0FDF4", color: "#16A34A" }}>
                  UPI
                </span>
              </div>
            </div>

            {/* Important Banking & Active UPI Notice Alert */}
            <div className={styles.noticeAlert}>
              <AlertTriangle size={20} color="#D97706" style={{ flexShrink: 0, marginTop: "2px" }} />
              <div className={styles.noticeContent}>
                <h4 className={styles.noticeTitle}>
                  Important Merchant UPI Notice
                </h4>
                <p className={styles.noticeText}>
                  Please ensure your UPI ID is active and linked to your bank account. All customer payments and payouts are routed directly to this UPI ID.
                </p>
                <div className={styles.noticeTip}>
                  💡 <strong>Test QR:</strong> Scan your QR with Google Pay, PhonePe, or Paytm before displaying at your counter.
                </div>
              </div>
            </div>

            {/* 1. Kitchen & Store Profile QR */}
            <div className={styles.qrSubSection}>
              <h3 className={styles.qrSectionTitle}>Store &amp; Kitchen Profile QR</h3>
              <p className={styles.qrSubtext}>
                Scan to open public storefront menu &amp; order food online
              </p>

              <div className={styles.qrBox}>
                <QRCodeCanvas
                  id="canvas-mobile-profile-qr"
                  value={shopUrl}
                  size={220}
                  style={{ width: "140px", height: "140px" }}
                  level="H"
                  includeMargin={false}
                />
              </div>

              {/* URL preview pill */}
              <div
                className={styles.urlPill}
                onClick={handleShareProfileQR}
                title="Click to copy store URL"
              >
                <Copy size={12} color="#EA580C" />
                <span>{shopUrl}</span>
              </div>

              <div className={styles.qrBtnRow}>
                <button
                  type="button"
                  className={styles.shareBtn}
                  onClick={handleShareProfileQR}
                >
                  <Share2 size={15} />
                  <span>Share Link</span>
                </button>

                <button
                  type="button"
                  className={styles.downloadBtn}
                  onClick={handleDownloadProfileQR}
                >
                  <Download size={15} />
                  <span>Download QR</span>
                </button>
              </div>
            </div>

            {/* 2. In-Store UPI & Payment QR */}
            <div className={styles.qrSubSection} style={{ marginTop: "12px", borderTop: "1px solid #F1F5F9", paddingTop: "14px" }}>
              <h3 className={styles.qrSectionTitle}>In-Store UPI &amp; Payment QR</h3>
              <p className={styles.qrSubtext}>
                Scan with GPay, PhonePe, Paytm for direct counter payment
              </p>

              {activeUpiId ? (
                <>
                  <div className={styles.qrBox}>
                    <QRCodeCanvas
                      id="canvas-mobile-payment-qr"
                      value={upiPaymentUri}
                      size={220}
                      style={{ width: "140px", height: "140px" }}
                      level="H"
                      includeMargin={false}
                    />
                  </div>

                  {/* Active UPI ID pill */}
                  <div
                    className={styles.upiPill}
                    onClick={handleCopyUPI}
                    title="Click to copy UPI ID"
                  >
                    <CheckCircle2 size={13} color="#16A34A" />
                    <span>UPI ID: {activeUpiId}</span>
                    <Copy size={11} color="#16A34A" style={{ marginLeft: "2px" }} />
                  </div>

                  <div className={styles.qrBtnRow}>
                    <button
                      type="button"
                      className={styles.testBtn}
                      onClick={handleTestUPIQR}
                    >
                      <ExternalLink size={15} />
                      <span>Test QR Link</span>
                    </button>

                    <button
                      type="button"
                      className={styles.downloadBtn}
                      onClick={handleDownloadPaymentQR}
                    >
                      <Download size={15} />
                      <span>Download QR</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className={styles.emptyQrState}>
                  <QrCode size={40} color="#94A3B8" strokeWidth={1.5} />
                  <p style={{ margin: 0, fontSize: "12px", color: "#64748B", fontWeight: 500 }}>
                    Enter and save your <strong>Payment UPI ID</strong> above to generate your counter payment QR code.
                  </p>
                </div>
              )}
            </div>

            {/* Experiences Section */}
            <div className={styles.experiencesRow}>
              <span className={styles.experiencesLabel}>Experiences</span>
              <div className={styles.experiencesPills}>
                <span className={styles.pillFood}>Food Services</span>
                <span className={styles.pillBookings}>Bookings</span>
              </div>
            </div>
          </section>

          {/* Card 3: Subscription & Plan */}
          <section className={styles.card}>
            <div className={styles.subHeaderRow} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <CreditCard size={20} color="#0F172A" />
                <h2 className={styles.subTitle}>Subscription &amp; Plan</h2>
              </div>
              <button
                type="button"
                onClick={() => loadStatus(true)}
                disabled={isRefreshingStatus || loadingStatus}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  backgroundColor: "#FFFFFF",
                  color: "#475569",
                  border: "1px solid #CBD5E1",
                  borderRadius: "14px",
                  padding: "4px 10px",
                  fontSize: "11.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <RefreshCw
                  size={12}
                  style={{
                    animation: isRefreshingStatus || loadingStatus ? "spin 1s linear infinite" : "none",
                  }}
                />
                <span>{isRefreshingStatus ? "Checking..." : "Refresh"}</span>
              </button>
            </div>

            {hasAnyActiveSub ? (
              <div className={styles.activeSubBadge}>
                <span className={styles.subDot} />
                <span>Active Subscription</span>
              </div>
            ) : (
              <div className={styles.inactiveSubBadge}>
                <span className={styles.subDotRed} />
                <span>No Active Subscription</span>
              </div>
            )}

            {/* Food Services Group */}
            <div className={styles.planGroup}>
              <div className={styles.planGroupHeader}>
                <span className={styles.planGroupTitle}>FOOD SERVICES</span>
                <span className={`${styles.categoryTag} ${stackedFood.length > 0 ? styles.categoryTagActiveFood : styles.categoryTagInactive}`}>
                  {stackedFood.length > 0 ? "FOOD ACTIVE" : isFoodVerified ? "NOT SUBSCRIBED" : "UNVERIFIED"}
                </span>
              </div>
              <p className={styles.planGroupSubtitle}>
                Cloud kitchen &amp; food management tools
              </p>

              {stackedFood.length > 0 ? (
                <>
                  {stackedFood.map((sub: any, idx: number) => (
                    <div key={sub.id || idx} className={styles.planItemBox}>
                      <div className={styles.planItemTop}>
                        <h3 className={styles.planItemName}>
                          {idx + 1}. {sub.plan?.name || "Food Subscription"}
                        </h3>
                        <button
                          type="button"
                          className={styles.renewSmallBtn}
                          onClick={() => router.push(`/seller/payment?category=FOOD&planId=${sub.planId || sub.plan?.id || ""}`)}
                        >
                          Renew
                        </button>
                      </div>
                      <div className={styles.planItemDetailRow}>
                        <span className={styles.planItemDetailKey}>Amount:</span>
                        <span className={styles.planItemDetailVal}>₹{sub.amount || sub.plan?.price} / {sub.plan?.durationMonths || 1} mo</span>
                      </div>
                      <div className={styles.planItemDetailRow}>
                        <span className={styles.planItemDetailKey}>Validity:</span>
                        <span className={styles.planItemDetailVal}>
                          {new Date(sub.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} –{" "}
                          {new Date(sub.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className={styles.expiryRow}>
                    <span className={styles.expiryKey}>Final Food Expiry</span>
                    <span className={styles.expiryValRed}>
                      {foodExpiry?.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                </>
              ) : (
                <div className={styles.noPlanBox}>
                  <p className={styles.noPlanText}>
                    {isFoodVerified
                      ? "No active food subscription. Subscribe to unlock kitchen orders and dispatch."
                      : "Food category not verified. Apply for food category verification to start selling."}
                  </p>
                  <button
                    type="button"
                    className={`${styles.categoryBtn} ${styles.foodBtn}`}
                    onClick={() => {
                      if (isFoodVerified) {
                        router.push(sellerRoute("/seller/payment?category=FOOD"));
                      } else {
                        window.dispatchEvent(new CustomEvent("open-category-upgrade", { detail: { category: "FOOD" } }));
                      }
                    }}
                  >
                    {isFoodVerified ? "Get Food Subscription" : "Upgrade Food Category"}
                  </button>
                </div>
              )}
            </div>

            {/* Property Bookings Group */}
            {isRoomEnabled && (
              <div className={styles.planGroup}>
                <div className={styles.planGroupHeader}>
                  <span className={styles.planGroupTitle}>PROPERTY BOOKINGS</span>
                  <span className={`${styles.categoryTag} ${stackedProperty.length > 0 ? styles.categoryTagActiveProperty : styles.categoryTagInactive}`}>
                    {stackedProperty.length > 0 ? "PROPERTY ACTIVE" : isPropertyVerified ? "NOT SUBSCRIBED" : "UNVERIFIED"}
                  </span>
                </div>
                <p className={styles.planGroupSubtitle}>
                  Listing, info &amp; reservation tools
                </p>

                {stackedProperty.length > 0 ? (
                  <>
                    {stackedProperty.map((sub: any, idx: number) => (
                      <div key={sub.id || idx} className={styles.planItemBox}>
                        <div className={styles.planItemTop}>
                          <h3 className={styles.planItemName}>
                            {idx + 1}. {sub.plan?.name || "Property Subscription"}
                          </h3>
                          <button
                            type="button"
                            className={styles.renewSmallBtn}
                            onClick={() => router.push(`/seller/payment?category=PROPERTY&planId=${sub.planId || sub.plan?.id || ""}`)}
                          >
                            Renew
                          </button>
                        </div>
                        <div className={styles.planItemDetailRow}>
                          <span className={styles.planItemDetailKey}>Amount:</span>
                          <span className={styles.planItemDetailVal}>₹{sub.amount || sub.plan?.price} / {sub.plan?.durationMonths || 1} mo</span>
                        </div>
                        <div className={styles.planItemDetailRow}>
                          <span className={styles.planItemDetailKey}>Validity:</span>
                          <span className={styles.planItemDetailVal}>
                            {new Date(sub.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} –{" "}
                            {new Date(sub.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>
                      </div>
                    ))}

                    <div className={styles.expiryRow}>
                      <span className={styles.expiryKey}>Final Property Expiry</span>
                      <span className={styles.expiryValBlue}>
                        {propertyExpiry?.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className={styles.noPlanBox}>
                    <p className={styles.noPlanText}>
                      {isPropertyVerified
                        ? "No active property subscription. Subscribe to unlock room listings and bookings."
                        : "Room & Property category not verified. Apply for property category verification."}
                    </p>
                    <button
                      type="button"
                      className={`${styles.categoryBtn} ${styles.propertyBtn}`}
                      onClick={() => {
                        if (isPropertyVerified) {
                          router.push(sellerRoute("/seller/payment?category=PROPERTY"));
                        } else {
                          window.dispatchEvent(new CustomEvent("open-category-upgrade", { detail: { category: "PROPERTY" } }));
                        }
                      }}
                    >
                      {isPropertyVerified ? "Get Property Subscription" : "Upgrade Rooms Category"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>


        {/* Toast Notification */}
        {toastMessage && (
          <div className={styles.toastNotification}>
            <CheckCircle2 size={18} color="#10B981" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 1. Share Store Profile Link Modal */}
        {isShareModalOpen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.65)",
              backdropFilter: "blur(4px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
            }}
            onClick={() => setIsShareModalOpen(false)}
          >
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "420px",
                padding: "20px",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                position: "relative",
                boxSizing: "border-box",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "10px",
                      backgroundColor: "#FFF7ED",
                      border: "1px solid #FFEDD5",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#EA580C",
                    }}
                  >
                    <Share2 size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0F172A" }}>
                      Share Store Profile
                    </h3>
                    <p style={{ margin: 0, fontSize: "11.5px", color: "#64748B" }}>
                      Customer ordering link for {businessTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: "#64748B",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* QR & URL Content */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "14px",
                  padding: "6px 0 14px 0",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    padding: "10px",
                    borderRadius: "12px",
                    border: "1.5px solid #E2E8F0",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}
                >
                  <QRCodeCanvas value={shopUrl} size={140} level="H" includeMargin={false} />
                </div>

                {/* URL Box */}
                <div style={{ width: "100%" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "5px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Public Store Link
                  </label>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #CBD5E1",
                      borderRadius: "10px",
                      padding: "8px 10px",
                      gap: "6px",
                    }}
                  >
                    <input
                      type="text"
                      readOnly
                      value={shopUrl}
                      style={{
                        border: "none",
                        background: "transparent",
                        flex: 1,
                        fontSize: "12px",
                        color: "#1E293B",
                        fontWeight: 600,
                        outline: "none",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          navigator.clipboard.writeText(shopUrl);
                          setCopiedLink(true);
                          showToast("Store link copied!");
                          setTimeout(() => setCopiedLink(false), 2500);
                        }
                      }}
                      style={{
                        backgroundColor: copiedLink ? "#16A34A" : "#0F172A",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "6px",
                        padding: "5px 10px",
                        fontSize: "11.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        transition: "background-color 0.2s",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedLink ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <a
                    href={shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      flex: 1,
                      height: "40px",
                      borderRadius: "10px",
                      backgroundColor: "#FF5500",
                      backgroundImage: "linear-gradient(135deg, #FF5500 0%, #F97316 100%)",
                      color: "#FFFFFF",
                      fontSize: "13px",
                      fontWeight: 700,
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      boxShadow: "0 2px 8px rgba(255, 85, 0, 0.25)",
                    }}
                  >
                    <ExternalLink size={15} />
                    <span>Open Store</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out our menu and order online from ${businessTitle}: ${shopUrl}`)}`;
                      window.open(whatsappUrl, "_blank");
                    }}
                    style={{
                      flex: 1,
                      height: "40px",
                      borderRadius: "10px",
                      backgroundColor: "#25D366",
                      color: "#FFFFFF",
                      border: "none",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      boxShadow: "0 2px 8px rgba(37, 211, 102, 0.25)",
                    }}
                  >
                    <span>WhatsApp</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  style={{
                    height: "36px",
                    borderRadius: "8px",
                    border: "1px solid #E2E8F0",
                    backgroundColor: "#F8FAFC",
                    color: "#64748B",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Test In-Store UPI Payment Modal */}
        {isUpiTestModalOpen && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.65)",
              backdropFilter: "blur(4px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
            }}
            onClick={() => setIsUpiTestModalOpen(false)}
          >
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "440px",
                padding: "20px",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                position: "relative",
                boxSizing: "border-box",
                maxHeight: "90vh",
                overflowY: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "10px",
                      backgroundColor: "#F0FDF4",
                      border: "1px solid #BBF7D0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#16A34A",
                    }}
                  >
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0F172A" }}>
                      Test In-Store UPI
                    </h3>
                    <p style={{ margin: 0, fontSize: "11.5px", color: "#64748B" }}>
                      Verify receiver parameters &amp; destination
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsUpiTestModalOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    color: "#64748B",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Status Banner */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#F0FDF4",
                  border: "1px solid #86EFAC",
                  borderRadius: "10px",
                  padding: "8px 12px",
                  marginBottom: "14px",
                }}
              >
                <CheckCircle2 size={16} color="#16A34A" />
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#166534" }}>
                  UPI Destination Configured &amp; Active
                </span>
              </div>

              {/* QR & Parameters */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    padding: "8px",
                    borderRadius: "12px",
                    border: "1.5px solid #CBD5E1",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}
                >
                  <QRCodeCanvas id="canvas-res-modal-payment-qr" value={upiPaymentUri} size={140} level="H" includeMargin={false} />
                </div>

                {/* Parameter Details Table */}
                <div
                  style={{
                    width: "100%",
                    backgroundColor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: "#64748B", fontWeight: 500 }}>Payee UPI ID:</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ color: "#0F172A", fontWeight: 700, fontFamily: "monospace" }}>{activeUpiId}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard) {
                            navigator.clipboard.writeText(activeUpiId);
                            setCopiedUpiId(true);
                            showToast("UPI ID copied!");
                            setTimeout(() => setCopiedUpiId(false), 2000);
                          }
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: copiedUpiId ? "#16A34A" : "#64748B",
                          padding: "2px",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {copiedUpiId ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: "#64748B", fontWeight: 500 }}>Payee Name:</span>
                    <span style={{ color: "#0F172A", fontWeight: 700 }}>{businessTitle}</span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: "#64748B", fontWeight: 500 }}>Note:</span>
                    <span style={{ color: "#0F172A", fontWeight: 600 }}>Counter Payment</span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: "#64748B", fontWeight: 500 }}>Currency:</span>
                    <span style={{ color: "#0F172A", fontWeight: 700 }}>INR (₹)</span>
                  </div>
                </div>

                {/* UPI Intent URI Box */}
                <div style={{ width: "100%" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    UPI Intent Link
                  </label>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      backgroundColor: "#F1F5F9",
                      border: "1px solid #CBD5E1",
                      borderRadius: "8px",
                      padding: "6px 8px",
                      gap: "6px",
                    }}
                  >
                    <input
                      type="text"
                      readOnly
                      value={upiPaymentUri}
                      style={{
                        border: "none",
                        background: "transparent",
                        flex: 1,
                        fontSize: "11px",
                        color: "#334155",
                        fontFamily: "monospace",
                        outline: "none",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          navigator.clipboard.writeText(upiPaymentUri);
                          setCopiedUpiUri(true);
                          showToast("UPI URI copied!");
                          setTimeout(() => setCopiedUpiUri(false), 2000);
                        }
                      }}
                      style={{
                        backgroundColor: copiedUpiUri ? "#16A34A" : "#334155",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "5px",
                        padding: "3px 6px",
                        fontSize: "11px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "3px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {copiedUpiUri ? <Check size={11} /> : <Copy size={11} />}
                      <span>{copiedUpiUri ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>

                {/* Verification Tip */}
                <div
                  style={{
                    backgroundColor: "#FEF3C7",
                    border: "1px solid #FDE68A",
                    borderRadius: "8px",
                    padding: "8px 10px",
                    fontSize: "11.5px",
                    color: "#92400E",
                    textAlign: "left",
                    lineHeight: 1.35,
                    width: "100%",
                    boxSizing: "border-box",
                  }}
                >
                  💡 <strong>Test Guide:</strong> Scan the QR with <strong>Google Pay, PhonePe, Paytm, BHIM</strong> or tap <strong>Open in UPI App</strong> below to complete a ₹1 test payment.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "14px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={handleOpenUpiApp}
                    style={{
                      flex: 1,
                      height: "38px",
                      borderRadius: "10px",
                      backgroundColor: openedUpiApp ? "#15803D" : "#16A34A",
                      color: "#FFFFFF",
                      fontSize: "13px",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      boxShadow: "0 2px 8px rgba(22, 163, 74, 0.25)",
                      transition: "all 0.15s ease",
                    }}
                    title="Open installed UPI payment app"
                  >
                    {openedUpiApp ? <Check size={15} /> : <ExternalLink size={15} />}
                    <span>{openedUpiApp ? "UPI Action Triggered" : "Open in UPI App"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPaymentQR}
                    style={{
                      flex: 1,
                      height: "38px",
                      borderRadius: "10px",
                      backgroundColor: "#FFFFFF",
                      color: "#0F172A",
                      border: "1px solid #CBD5E1",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <Download size={15} />
                    <span>Download QR</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsUpiTestModalOpen(false)}
                  style={{
                    height: "34px",
                    borderRadius: "8px",
                    border: "1px solid #E2E8F0",
                    backgroundColor: "#F8FAFC",
                    color: "#64748B",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResSellerProfile;
