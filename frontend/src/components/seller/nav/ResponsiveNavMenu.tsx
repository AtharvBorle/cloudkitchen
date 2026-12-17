"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  X,
  LayoutGrid,
  ShoppingBag,
  BookOpen,
  Bed,
  CalendarCheck,
  Truck,
  CreditCard,
  UserCircle,
  Settings,
  Bell,
  ChevronRight,
  LogOut,
  Percent,
  Star,
  Headphones,
  Lock,
  Sparkles,
} from "lucide-react";
import { performLogout } from "@/lib/logout";
import { useRoomModule } from "@/context/RoomModuleContext";
import { normalizePortalPathname, sellerRoute } from "@/lib/portal-urls";
import styles from "./ResponsiveNavMenu.module.css";

export interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; className?: string }>;
  href: string;
}

export const RESPONSIVE_SELLER_NAV_ITEMS: NavItemConfig[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, href: sellerRoute("/seller/dashboard") },
  { id: "orders", label: "Orders", icon: ShoppingBag, href: sellerRoute("/seller/orders") },
  { id: "menu", label: "Menu Management", icon: BookOpen, href: sellerRoute("/seller/menu") },
  { id: "rooms", label: "Rooms Config", icon: Bed, href: sellerRoute("/seller/rooms") },
  { id: "bookings", label: "Bookings", icon: CalendarCheck, href: sellerRoute("/seller/booking") },
  { id: "delivery", label: "Delivery & Riders", icon: Truck, href: sellerRoute("/seller/delivery") },
  { id: "reviews", label: "Reviews & Feedback", icon: Star, href: sellerRoute("/seller/reviews") },
  // { id: "subscription", label: "Meal Subscriptions", icon: CreditCard, href: sellerRoute("/seller/subscription") }, // Commented out meal subscriptions
  { id: "support", label: "Support Tickets", icon: Headphones, href: sellerRoute("/seller/support") },
  { id: "profile", label: "Seller Profile", icon: UserCircle, href: sellerRoute("/seller/profile") },
  { id: "offers", label: "Offers & Coupons", icon: Percent, href: sellerRoute("/seller/offers") },
  { id: "notifications", label: "Notifications", icon: Bell, href: sellerRoute("/seller/notifications") },
  { id: "settings", label: "Settings", icon: Settings, href: sellerRoute("/seller/settings") },
];



import { useSellerProfile, computeInitials, isGenericFallbackName } from "@/hooks/useSellerProfile";
import { useSellerNotifications } from "@/hooks/useSellerNotifications";
import { fetchApi } from "@/lib/fetch-api";

export interface ResponsiveNavMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activeItemId?: string;
  ownerName?: string;
  roleTagText?: string;
  onSyncDevices?: () => void;
}

export const ResponsiveNavMenu: React.FC<ResponsiveNavMenuProps> = ({
  isOpen,
  onClose,
  activeItemId,
  ownerName,
  roleTagText = "OWNER ROLE",
  onSyncDevices,
}) => {
  const { isRoomEnabled } = useRoomModule();
  const seller = useSellerProfile();
  const { unreadCount } = useSellerNotifications();

  const visibleResponsiveItems = RESPONSIVE_SELLER_NAV_ITEMS.filter(
    (item) => isRoomEnabled || (item.id !== "rooms" && item.id !== "bookings")
  );

  const effectiveOwnerName =
    ownerName && !isGenericFallbackName(ownerName)
      ? ownerName
      : (seller.businessName && !isGenericFallbackName(seller.businessName)
          ? seller.businessName
          : (seller.ownerName && !isGenericFallbackName(seller.ownerName) ? seller.ownerName : ""));
  const router = useRouter();
  const pathname = usePathname();
  const [host, setHost] = React.useState("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);
  const normPath = normalizePortalPathname(pathname, host);
  const [statusData, setStatusData] = React.useState<any>(null);

  useEffect(() => {
    async function loadStatus() {
      try {
        const res = await fetchApi("/api/seller/dashboard/status");
        if (res.ok) {
          const data = await res.json();
          setStatusData(data.data || data);
        }
      } catch (err) {
        // ignore
      }
    }
    loadStatus();
    const handleSubUpdated = () => {
      loadStatus();
    };
    window.addEventListener("subscription-updated", handleSubUpdated);
    return () => {
      window.removeEventListener("subscription-updated", handleSubUpdated);
    };
  }, []);

  const handleNavItemClick = (e: React.MouseEvent, item: NavItemConfig) => {
    // Readiness gate: If onboarding readiness is incomplete, lock everything except Settings and Profile
    if (statusData && !statusData.isReadinessCompleted) {
      if (item.id !== "settings" && item.id !== "profile") {
        e.preventDefault();
        router.push(sellerRoute("/readiness", host));
        onClose();
        return;
      }
    }

    const isFoodTab =
      item.id === "orders" ||
      item.id === "menu" ||
      item.id === "delivery" ||
      item.id === "subscription" ||
      item.id === "offers" ||
      item.id === "reviews";
    const isPropertyTab = item.id === "rooms" || item.id === "rooms-seller" || item.id === "bookings";

    if (statusData) {
      const hasActiveSub = Boolean(statusData.hasActiveSub);
      const isFoodActive = Boolean(statusData.isFoodActive);
      const isPropertyActive = Boolean(statusData.isPropertyActive);

      if (isFoodTab) {
        if (!hasActiveSub) {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("open-subscription-modal", { detail: { category: "FOOD" } }));
          onClose();
          return;
        }
        if (!isFoodActive) {
          e.preventDefault();
          const foodVerification = statusData?.sellerProfile?.foodVerificationStatus;
          if (foodVerification === "APPROVED") {
            window.dispatchEvent(new CustomEvent("open-subscription-modal", { detail: { category: "FOOD" } }));
          } else {
            window.dispatchEvent(new CustomEvent("open-category-upgrade", { detail: { category: "FOOD" } }));
          }
          onClose();
          return;
        }
      } else if (isPropertyTab) {
        if (!isRoomEnabled) {
          e.preventDefault();
          onClose();
          return;
        }
        if (!hasActiveSub) {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("open-subscription-modal", { detail: { category: "PROPERTY" } }));
          onClose();
          return;
        }
        if (!isPropertyActive) {
          e.preventDefault();
          const propVerification = statusData?.sellerProfile?.propertyVerificationStatus;
          if (propVerification === "APPROVED") {
            window.dispatchEvent(new CustomEvent("open-subscription-modal", { detail: { category: "PROPERTY" } }));
          } else {
            window.dispatchEvent(new CustomEvent("open-category-upgrade", { detail: { category: "PROPERTY" } }));
          }
          onClose();
          return;
        }
      }
    }

    if (item.id === "orders" && typeof window !== "undefined") {
      sessionStorage.setItem("neo_seller_orders_active_section", "orders");
    }

    onClose();
  };

  // Close drawer on Esc key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const isItemActive = (item: NavItemConfig) => {
    if (activeItemId) {
      return activeItemId === item.id;
    }
    if (item.id === "dashboard") {
      return (
        normPath === "/seller/res/dashboard" ||
        normPath?.startsWith("/seller/dashboard") ||
        normPath === "/seller"
      );
    }
    if (item.id === "orders") {
      return (
        normPath === "/seller/res/orders" ||
        normPath?.startsWith("/seller/res/orders") ||
        normPath?.startsWith("/seller/orders") ||
        normPath?.startsWith("/seller/order-default")
      );
    }
    if (item.id === "menu") {
      return (
        normPath === "/seller/res/menu" ||
        normPath?.startsWith("/seller/res/menu") ||
        normPath?.startsWith("/seller/menu") ||
        normPath?.startsWith("/seller/edit-menu")
      );
    }
    if (item.id === "rooms") {
      return (
        normPath === "/seller/res/rooms" ||
        normPath?.startsWith("/seller/res/rooms") ||
        normPath?.startsWith("/seller/rooms")
      );
    }
    if (item.id === "bookings") {
      return (
        normPath === "/seller/res/booking" ||
        normPath?.startsWith("/seller/res/booking") ||
        normPath?.startsWith("/seller/booking")
      );
    }
    if (item.id === "delivery") {
      return (
        normPath === "/seller/res/delivery" ||
        normPath?.startsWith("/seller/res/delivery") ||
        normPath?.startsWith("/seller/delivery") ||
        normPath?.startsWith("/seller/riderMng")
      );
    }
    if (item.id === "subscription") {
      return (
        normPath === "/seller/res/subscription" ||
        normPath?.startsWith("/seller/res/subscription") ||
        normPath?.startsWith("/seller/payment") ||
        normPath?.startsWith("/seller/res/payment") ||
        normPath?.startsWith("/seller/subscription")
      );
    }
    if (item.id === "profile") {
      return (
        normPath === "/seller/res/profile" ||
        normPath?.startsWith("/seller/res/profile") ||
        normPath?.startsWith("/seller/profile")
      );
    }
    if (item.id === "support") {
      return (
        normPath === "/seller/res/support" ||
        normPath?.startsWith("/seller/res/support") ||
        normPath?.startsWith("/seller/support")
      );
    }
    if (item.id === "offers") {
      return (
        normPath === "/seller/res/offers" ||
        normPath?.startsWith("/seller/res/offers") ||
        normPath?.startsWith("/seller/offers")
      );
    }
    if (item.id === "reviews") {
      return (
        normPath === "/seller/res/reviews" ||
        normPath?.startsWith("/seller/res/reviews") ||
        normPath?.startsWith("/seller/reviews")
      );
    }
    if (item.id === "notifications") {
      return (
        normPath === "/seller/res/notifications" ||
        normPath?.startsWith("/seller/res/notifications") ||
        normPath?.startsWith("/seller/notifications")
      );
    }
    if (item.id === "settings") {
      return (
        normPath === "/seller/res/settings" ||
        normPath?.startsWith("/seller/res/settings") ||
        normPath?.startsWith("/seller/settings")
      );
    }

    return Boolean(normPath?.startsWith(item.href));
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className={`${styles.overlay} ${styles.open}`}
          onClick={onClose}
          aria-hidden="false"
        />
      )}

      {/* Drawer */}
      <aside
        className={`${styles.drawer} ${isOpen ? styles.open : ""}`}
        aria-label="Navigation Menu"
      >
        {/* Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.brandGroup}>
            <div className={styles.logoIcon}>
              <Image
                src="/images/logo-nav.png"
                alt="Neo Cloud Bites Logo"
                width={36}
                height={36}
                className={styles.logoImage}
                priority
              />
            </div>
            <div className={styles.brandInfo}>
              <span className={styles.brandName}>NEO CLOUD BITES</span>
              <span className={styles.roleTag}>{roleTagText}</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Profile Info Card */}
        <div className={styles.profileCard}>
          <div className={styles.avatar}>{effectiveOwnerName ? computeInitials(effectiveOwnerName) : "SP"}</div>
          <div className={styles.profileDetails}>
            <span className={styles.profileName}>{effectiveOwnerName || "Seller Partner"}</span>
            <span className={styles.profileStatus}>
              <span className={styles.statusDot} />
              Store Online
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className={styles.navList}>
          <span className={styles.sectionLabel}>Operations Menu</span>
          {statusData && !statusData.isReadinessCompleted && (
            <Link
              href={sellerRoute("/readiness", host)}
              onClick={onClose}
              className={styles.navItem}
              style={{
                backgroundColor: normPath === "/seller/readiness" ? "#EA580C" : "#FFF7ED",
                color: normPath === "/seller/readiness" ? "#FFFFFF" : "#EA580C",
                border: "1px solid #FED7AA",
                fontWeight: 700,
                marginBottom: "6px",
              }}
            >
              <Sparkles size={18} color={normPath === "/seller/readiness" ? "#FFFFFF" : "#EA580C"} />
              <span style={{ flex: 1 }}>Complete Readiness</span>
              <ChevronRight size={16} className={styles.navArrow} />
            </Link>
          )}
          {visibleResponsiveItems.map((item) => {
            const active = isItemActive(item);
            const IconComponent = item.icon;
            const isFood =
              item.id === "orders" ||
              item.id === "menu" ||
              item.id === "delivery" ||
              item.id === "subscription" ||
              item.id === "offers" ||
              item.id === "reviews";
            const isProp = item.id === "rooms" || item.id === "rooms-seller" || item.id === "bookings";
            const isReadinessIncomplete = Boolean(statusData && !statusData.isReadinessCompleted);
            const isReadinessLocked = isReadinessIncomplete && item.id !== "settings" && item.id !== "profile";
            const isSubscriptionLocked = Boolean(
              statusData &&
                ((isFood && !statusData.isFoodActive) ||
                  (isProp && !statusData.isPropertyActive))
            );
            const isLocked = isReadinessLocked || isSubscriptionLocked;

            return (
              <Link
                key={item.id}
                href={sellerRoute(item.href, host)}
                className={`${styles.navItem} ${active ? styles.active : ""}`}
                onClick={(e) => handleNavItemClick(e, item)}
                style={isLocked ? { color: "#94A3B8" } : undefined}
              >
                <IconComponent size={19} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.id === "notifications" && unreadCount > 0 && (
                  <span
                    style={{
                      backgroundColor: "#EF4444",
                      color: "#FFFFFF",
                      fontSize: "11px",
                      fontWeight: 700,
                      borderRadius: "10px",
                      padding: "1px 7px",
                      lineHeight: "16px",
                      minWidth: "18px",
                      textAlign: "center",
                      marginRight: "4px",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
                {isLocked && <Lock size={14} color="#CBD5E1" style={{ marginLeft: "auto" }} />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={styles.drawerFooter} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            type="button"
            onClick={() => {
              onClose();
              performLogout({ role: "SELLER" });
            }}
            style={{
              width: "100%",
              height: "40px",
              borderRadius: "8px",
              padding: "8px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              border: "1px solid #FEE2E2",
              background: "#FEF2F2",
              color: "#EF4444",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.18s ease",
            }}
          >
            <LogOut size={16} color="#EF4444" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default ResponsiveNavMenu;
