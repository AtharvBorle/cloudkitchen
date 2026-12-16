"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, ShieldCheck, Lock } from "lucide-react";
import { useSellerProfile } from "@/hooks/useSellerProfile";
import { normalizePortalPathname, sellerRoute } from "@/lib/portal-urls";
import styles from "./SellerSidebar.module.css";

export interface SellerSidebarProps {
  activeItem?: "registration" | "verification";
}

export const SellerSidebar: React.FC<SellerSidebarProps> = ({
  activeItem,
}) => {
  const pathname = usePathname();
  const seller = useSellerProfile();
  const isRejected = seller.profile?.verificationStatus === "REJECTED";
  const [host, setHost] = React.useState("");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const normPath = normalizePortalPathname(pathname, host);

  // Determine active item based on prop or pathname
  const isVerification =
    activeItem === "verification" ||
    (!activeItem &&
      (normPath?.includes("/seller/verification") ||
        normPath?.includes("/seller/revision")));

  const isRegistration =
    !isRejected &&
    (activeItem === "registration" ||
      (!isVerification &&
        (normPath?.includes("/seller/registration") ||
          normPath?.includes("/seller/account-information") ||
          normPath?.includes("/seller/business-information") ||
          normPath?.includes("/seller/legal-documents") ||
          normPath?.includes("/seller/legal-information") ||
          normPath?.includes("/seller/media-gallery") ||
          normPath?.includes("/seller/media-information") ||
          normPath?.includes("/seller/confirm-registration") ||
          normPath?.includes("/seller/confirm-information") ||
          normPath?.includes("/seller-onboarding") ||
          !normPath ||
          normPath === "/seller")));

  return (
    <aside className={styles.sidebar}>
      {/* Brand Header & Role Badge */}
      <div className={styles.brandContainer}>
        <div className={styles.logoSection}>
          <Image
            src="/images/logo-nav.png"
            alt="Neo Cloud Bite Logo"
            width={48}
            height={48}
            className={styles.logoImg}
            priority
          />
          <span className={styles.brandName}>Neo Cloud Bite</span>
        </div>

        <div className={styles.roleBadgeWrapper}>
          <span className={styles.roleBadge}>OWNER ROLE</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className={styles.navMenu}>
        {/* Registration Item */}
        {isRejected ? (
          <div
            className={`${styles.navItem} ${styles.navItemBlocked}`}
            title="Registration is blocked for rejected accounts"
            aria-disabled="true"
          >
            <ClipboardList className={styles.navIcon} />
            <span className={styles.navLabel}>Registration</span>
            <span className={styles.blockedBadge}>
              <Lock size={10} /> Blocked
            </span>
          </div>
        ) : (
          <Link
            href={sellerRoute("/registration", host)}
            className={`${styles.navItem} ${isRegistration ? styles.active : ""}`}
          >
            {isRegistration && <span className={styles.activeIndicator} />}
            <ClipboardList className={styles.navIcon} />
            <span className={styles.navLabel}>Registration</span>
          </Link>
        )}

        {/* Verification Item */}
        <Link
          href={sellerRoute("/verification", host)}
          className={`${styles.navItem} ${isVerification ? styles.active : ""}`}
        >
          {isVerification && <span className={styles.activeIndicator} />}
          <ShieldCheck className={styles.navIcon} />
          <span className={styles.navLabel}>Verification</span>
        </Link>
      </nav>
    </aside>
  );
};

export default SellerSidebar;
