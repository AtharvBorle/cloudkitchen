"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Menu,
  Bell,
  TrendingUp,
  ShoppingBag,
  Calendar,
  DollarSign,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import ResponsiveNavMenu from "../../nav/ResponsiveNavMenu";
import { fetchApi } from "@/lib/fetch-api";
import SellerReadinessChecklist from "../../readiness/SellerReadinessChecklist";
import PaginationControls from "@/components/seller/common/PaginationControls";
import styles from "./ResponsiveSellerDashboard.module.css";

import { useSellerProfile, isGenericFallbackName } from "@/hooks/useSellerProfile";
import { useSellerNotifications } from "@/hooks/useSellerNotifications";
import { useRoomModule } from "@/context/RoomModuleContext";
import { sellerRoute } from "@/lib/portal-urls";

export interface ResponsiveOrderSummary {
  id: string;
  orderNumber: string;
  customerName: string;
  amount: string;
  timeAgo: string;
  status: "New" | "Preparing" | "Delivered" | "Cancelled" | string;
  href?: string;
}

export interface ResponsiveDashboardMetrics {
  todayRevenue?: string;
  ordersToday?: string | number;
  pendingBookings?: string | number;
  codOutstanding?: string;
  allTimeRevenue?: string;
}

export interface ResponsiveSellerDashboardProps {
  ownerName?: string;
  greetingSubtitle?: string;
  metrics?: ResponsiveDashboardMetrics;
  recentOrders?: ResponsiveOrderSummary[];
  hasUnreadNotifications?: boolean;
  onNotificationClick?: () => void;
  onOrderClick?: (order: ResponsiveOrderSummary) => void;
  onSyncDevices?: () => void;
  selectedDate?: string;
  fromDate?: string;
  toDate?: string;
  onFromDateChange?: (val: string) => void;
  onToDateChange?: (val: string) => void;
  onOpenCalendar?: () => void;
  onResetToday?: () => void;
}

const DEFAULT_METRICS: ResponsiveDashboardMetrics = {
  todayRevenue: "₹0",
  ordersToday: 0,
  pendingBookings: 0,
  codOutstanding: "₹0",
  allTimeRevenue: "₹0",
};

export const ResponsiveSellerDashboard: React.FC<ResponsiveSellerDashboardProps> = ({
  ownerName,
  greetingSubtitle = "Here is your business summary today",
  metrics = DEFAULT_METRICS,
  recentOrders = [],
  hasUnreadNotifications,
  onNotificationClick,
  onOrderClick,
  onSyncDevices,
  selectedDate,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onOpenCalendar,
  onResetToday,
}) => {
  const todayLocalYMD = new Date().toLocaleDateString("en-CA");
  const effectiveFrom = fromDate || selectedDate || todayLocalYMD;
  const effectiveTo = toDate || fromDate || selectedDate || todayLocalYMD;
  const isRangeActive = effectiveFrom !== effectiveTo;
  const isFiltered = effectiveFrom !== todayLocalYMD || effectiveTo !== todayLocalYMD;
  const activePeriodLabel = isRangeActive ? `${effectiveFrom} – ${effectiveTo}` : effectiveFrom;
  const router = useRouter();
  const seller = useSellerProfile();
  const { isRoomEnabled } = useRoomModule();
  const { unreadCount } = useSellerNotifications();
  const isNotificationActive =
    hasUnreadNotifications !== undefined ? hasUnreadNotifications : unreadCount > 0;
  const effectiveOwnerName =
    ownerName && !isGenericFallbackName(ownerName)
      ? ownerName
      : (!isGenericFallbackName(seller.ownerName) ? seller.ownerName : "");
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);

  // Verification status routing protection:
  // If seller is PENDING, REVISION, or REJECTED, redirect them to the verification status page.
  useEffect(() => {
    if (seller.authStatus === "authenticated") {
      const vStatus = seller.profile?.verificationStatus;
      if (vStatus === "PENDING" || vStatus === "REVISION" || vStatus === "REJECTED") {
        router.replace(sellerRoute("/seller/verification-status"));
      }
    }
  }, [seller.authStatus, seller.profile?.verificationStatus, router]);

  // Lock browser back-button at root dashboard so seller stays on dashboard until explicit logout
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stateObj = window.history.state || {};
      window.history.pushState(stateObj, "", window.location.href);

      const handlePopState = () => {
        window.history.pushState(stateObj, "", window.location.href);
      };

      window.addEventListener("popstate", handlePopState);
      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, []);


  const getStatusBadgeStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "new":
        return styles.statusNew;
      case "preparing":
        return styles.statusPreparing;
      case "delivered":
      case "completed":
        return styles.statusDelivered;
      case "cancelled":
        return styles.statusCancelled;
      default:
        return styles.statusDefault;
    }
  };

  const handleOrderClick = (order: ResponsiveOrderSummary, e: React.MouseEvent) => {
    if (onOrderClick) {
      onOrderClick(order);
    }
  };

  const handleNotificationClick = () => {
    if (onNotificationClick) {
      onNotificationClick();
    } else {
      router.push(sellerRoute("/seller/notifications"));
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | "All">(5);

  const [statusData, setStatusData] = useState<any>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetchApi("/api/seller/dashboard/status");
      if (res.ok) {
        const json = await res.json();
        setStatusData(json.data || json);
      }
    } catch {}
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const displayedRecentOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return recentOrders;
    return recentOrders.filter(
      (order) =>
        (order.customerName || "").toLowerCase().includes(q) ||
        (order.orderNumber || "").toLowerCase().includes(q) ||
        (order.id || "").toLowerCase().includes(q) ||
        (order.status || "").toLowerCase().includes(q)
    );
  }, [recentOrders, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, effectiveFrom, effectiveTo]);

  const totalOrderPages = useMemo(() => {
    if (pageSize === "All") return 1;
    const size = Number(pageSize) || 5;
    return Math.max(1, Math.ceil(displayedRecentOrders.length / size));
  }, [displayedRecentOrders.length, pageSize]);

  useEffect(() => {
    if (currentPage > totalOrderPages) {
      setCurrentPage(totalOrderPages);
    }
  }, [currentPage, totalOrderPages]);

  const paginatedRecentOrders = useMemo(() => {
    if (pageSize === "All") return displayedRecentOrders;
    const size = Number(pageSize) || 5;
    const start = (currentPage - 1) * size;
    return displayedRecentOrders.slice(start, start + size);
  }, [displayedRecentOrders, currentPage, pageSize]);

  return (
    <div className={styles.screenWrapper}>
      {/* Drawer Navigation Menu */}
      <ResponsiveNavMenu
        isOpen={isNavMenuOpen}
        onClose={() => setIsNavMenuOpen(false)}
        activeItemId="dashboard"
        ownerName={effectiveOwnerName}
        onSyncDevices={onSyncDevices}
      />

      {/* Main Responsive Mobile View Container */}
      <div className={styles.mobileContainer}>
        {/* Top Header with Hamburger, Logo and Notification */}
        <header className={styles.topBar}>
          {/* Top-Left Hamburger Menu + Logo */}
          <div className={styles.headerLeftGroup}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={(e) => {
                e.stopPropagation();
                setIsNavMenuOpen(true);
              }}
              aria-label="Open Navigation Menu"
              title="Menu"
            >
              <Menu size={24} />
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

          {/* Centered Page Title */}
          <h1 className={styles.pageTitle}>Dashboard</h1>

          {/* Top-Right Notification Bell */}
          <button
            type="button"
            className={styles.iconButton}
            onClick={handleNotificationClick}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={22} />
            {isNotificationActive && <span className={styles.notificationDot} />}
          </button>
        </header>

        {/* Content Area */}
        <main className={styles.contentArea}>
          {statusData && !statusData.isReadinessCompleted ? (
            <SellerReadinessChecklist onCompleted={fetchStatus} onSubscriptionActivated={fetchStatus} />
          ) : (
            <>
              {/* Greeting Section */}
              <section className={styles.greetingSection}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" }}>
              <div>
                <h2 className={styles.greetingTitle}>{effectiveOwnerName ? `Hi, ${effectiveOwnerName}` : "Dashboard"}</h2>
                <p className={styles.greetingSubtitle}>
                  {!isFiltered
                    ? greetingSubtitle
                    : isRangeActive
                      ? `Business operations from ${effectiveFrom} to ${effectiveTo}`
                      : `Business operations summary for ${effectiveFrom}`}
                </p>
              </div>
              {onOpenCalendar && (
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: !isFiltered ? "#FFFFFF" : "#FFF7ED",
                    border: `1.5px solid ${!isFiltered ? "#FED7AA" : "#EA580C"}`,
                    color: !isFiltered ? "#0F172A" : "#EA580C",
                    padding: "7px 12px",
                    borderRadius: "10px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                    flexShrink: 0,
                  }}
                  aria-label="Pick date filter"
                >
                  <Calendar size={14} color="#EA580C" />
                  <span>{!isFiltered ? "Presets" : isRangeActive ? "Range" : effectiveFrom}</span>
                </button>
              )}
            </div>

            {onFromDateChange && onToDateChange && (
              <div
                style={{
                  marginTop: "10px",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  padding: "8px 10px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: 0 }}>
                  <label htmlFor="res-dash-from" style={{ fontSize: "10px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                    From Date
                  </label>
                  <input
                    id="res-dash-from"
                    type="date"
                    value={effectiveFrom}
                    max={effectiveTo || undefined}
                    onChange={(e) => onFromDateChange(e.target.value)}
                    style={{
                      width: "100%",
                      border: "1px solid #CBD5E1",
                      borderRadius: "8px",
                      padding: "6px 8px",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#0F172A",
                      backgroundColor: "#F8FAFC",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: 0 }}>
                  <label htmlFor="res-dash-to" style={{ fontSize: "10px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                    To Date
                  </label>
                  <input
                    id="res-dash-to"
                    type="date"
                    value={effectiveTo}
                    min={effectiveFrom || undefined}
                    onChange={(e) => onToDateChange(e.target.value)}
                    style={{
                      width: "100%",
                      border: "1px solid #CBD5E1",
                      borderRadius: "8px",
                      padding: "6px 8px",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#0F172A",
                      backgroundColor: "#F8FAFC",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>
            )}

            {isFiltered && onResetToday && (
              <div
                style={{
                  marginTop: "10px",
                  backgroundColor: "#FFF7ED",
                  border: "1px solid #FED7AA",
                  borderRadius: "10px",
                  padding: "8px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "12px",
                  color: "#9A3412",
                }}
              >
                <span>📅 {isRangeActive ? "Range" : "Date"}: <strong>{activePeriodLabel}</strong></span>
                <button
                  type="button"
                  onClick={onResetToday}
                  style={{
                    background: "#EA580C",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "6px",
                    padding: "4px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Reset Today
                </button>
              </div>
            )}
          </section>

          {/* 2x2 Metric Cards Grid */}
          <section className={styles.metricsGrid} aria-label="Business Metrics Summary">
            {/* 1. Today's Revenue */}
            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <TrendingUp size={22} strokeWidth={2.5} />
              </div>
              <h3 className={styles.metricValue}>
                {metrics.todayRevenue ?? DEFAULT_METRICS.todayRevenue}
              </h3>
              <p className={styles.metricLabel}>
                {!isFiltered
                  ? "Today's Revenue"
                  : `Revenue (${activePeriodLabel})`}
              </p>
            </div>

            {/* 2. Completed Orders Today */}
            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <ShoppingBag size={22} strokeWidth={2.3} />
              </div>
              <h3 className={styles.metricValue}>
                {metrics.ordersToday ?? DEFAULT_METRICS.ordersToday}
              </h3>
              <p className={styles.metricLabel}>
                {!isFiltered
                  ? "Completed Orders Today"
                  : `Completed Orders (${activePeriodLabel})`}
              </p>
            </div>

            {/* 3. Pending Bookings (if rooms enabled) OR Lifetime Revenue (if pure food kitchen) */}
            {isRoomEnabled ? (
              <div className={styles.metricCard}>
                <div className={styles.metricIconWrapper}>
                  <Calendar size={22} strokeWidth={2.3} />
                </div>
                <h3 className={styles.metricValue}>
                  {metrics.pendingBookings ?? DEFAULT_METRICS.pendingBookings}
                </h3>
                <p className={styles.metricLabel}>Pending Bookings</p>
              </div>
            ) : (
              <div className={styles.metricCard}>
                <div className={styles.metricIconWrapper}>
                  <DollarSign size={22} strokeWidth={2.5} />
                </div>
                <h3 className={styles.metricValue}>
                  {metrics.allTimeRevenue ?? DEFAULT_METRICS.allTimeRevenue}
                </h3>
                <p className={styles.metricLabel}>Lifetime Revenue</p>
              </div>
            )}

            {/* 4. COD Outstanding */}
            <div className={styles.metricCard}>
              <div className={styles.metricIconWrapper}>
                <DollarSign size={22} strokeWidth={2.5} />
              </div>
              <h3 className={styles.metricValue}>
                {metrics.codOutstanding ?? DEFAULT_METRICS.codOutstanding}
              </h3>
              <p className={styles.metricLabel}>
                {!isFiltered
                  ? "COD Outstanding"
                  : `COD (${activePeriodLabel})`}
              </p>
            </div>
          </section>

          {/* Search Bar for Orders */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              padding: "9px 14px",
              gap: "10px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
            }}
          >
            <Search size={17} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search by customer name or order ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                width: "100%",
                fontSize: "13.5px",
                color: "#0F172A",
                backgroundColor: "transparent",
              }}
              aria-label="Search orders"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#94A3B8",
                  cursor: "pointer",
                  padding: "2px",
                  display: "flex",
                  alignItems: "center",
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Section Header: RECENT ORDERS */}
          <div className={styles.sectionHeader}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className={styles.sectionTitle}>RECENT ORDERS</span>
              {searchQuery.trim() && (
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#EA580C",
                    backgroundColor: "#FFF7ED",
                    padding: "2px 8px",
                    borderRadius: "6px",
                  }}
                >
                  {displayedRecentOrders.length} found
                </span>
              )}
            </div>
            <Link href={sellerRoute("/seller/orders")} className={styles.viewAllLink}>
              View all
              <ChevronRight size={14} />
            </Link>
          </div>

          {/* Recent Orders List */}
          <section className={styles.ordersList} aria-label="Recent Orders List">
            {displayedRecentOrders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 16px", color: "#64748b", backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <Search size={24} color="#94A3B8" style={{ marginBottom: "6px" }} />
                <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 600, color: "#1E293B" }}>
                  {searchQuery.trim()
                    ? `No orders matching "${searchQuery}"`
                    : "No recent orders yet"}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "0.75rem", color: "#94a3b8" }}>
                  {searchQuery.trim()
                    ? "Try searching with a different customer name or order ID."
                    : "New orders from customers will appear here."}
                </p>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    style={{
                      marginTop: "10px",
                      backgroundColor: "#FFF7ED",
                      border: "1px solid #FED7AA",
                      color: "#EA580C",
                      padding: "5px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              paginatedRecentOrders.map((order) => {
                const badgeClass = getStatusBadgeStyle(order.status);
                const cardContent = (
                  <>
                    <div className={styles.orderLeft}>
                      <div className={styles.orderHeaderLine}>
                        <span className={styles.orderNumber}>{order.orderNumber}</span>
                        <span className={styles.customerName}>{order.customerName}</span>
                      </div>
                      <div className={styles.orderMetaLine}>
                        <span className={styles.orderAmount}>{order.amount}</span>
                        <span className={styles.metaDot}>•</span>
                        <span className={styles.orderTime}>{order.timeAgo}</span>
                      </div>
                    </div>

                    <div className={styles.orderRight}>
                      <span className={`${styles.statusBadge} ${badgeClass}`}>
                        {order.status}
                      </span>
                      <ChevronRight size={18} className={styles.chevronIcon} />
                    </div>
                  </>
                );

                if (order.href) {
                  return (
                    <Link
                      key={order.id}
                      href={order.href}
                      className={styles.orderCard}
                      onClick={(e) => handleOrderClick(order, e)}
                    >
                      {cardContent}
                    </Link>
                  );
                }

                return (
                  <div
                    key={order.id}
                    className={styles.orderCard}
                    onClick={(e) => handleOrderClick(order, e)}
                    role="button"
                    tabIndex={0}
                  >
                    {cardContent}
                  </div>
                );
              })
            )}
          </section>

          {displayedRecentOrders.length > 0 && (
            <div
              style={{
                marginTop: "10px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: "12px",
                overflow: "visible",
              }}
            >
              <PaginationControls
                currentPage={currentPage}
                totalItems={displayedRecentOrders.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
                itemLabel="orders"
                pageSizeOptions={[5, 10, 20, "All"]}
              />
            </div>
          )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ResponsiveSellerDashboard;
