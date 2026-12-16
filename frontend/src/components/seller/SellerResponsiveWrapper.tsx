"use client";

import React, { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/fetch-api";
import { normalizePortalPathname, sellerRoute, SELLER_LEGAL_SLUGS } from "@/lib/portal-urls";
import styles from "./SellerResponsiveWrapper.module.css";

export interface SellerResponsiveWrapperProps {
  desktop: ReactNode;
  mobile: ReactNode;
}

export default function SellerResponsiveWrapper({
  desktop,
  mobile,
}: SellerResponsiveWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const host = typeof window !== "undefined" ? window.location.host : "";
    const normPath = normalizePortalPathname(pathname, host);
    const cleanSlug = (pathname || "").replace(/^\/+|\/+$/g, "").toLowerCase();

    // Routes that are ALWAYS permitted even when onboarding readiness is incomplete
    const isExempt =
      !normPath ||
      SELLER_LEGAL_SLUGS.has(cleanSlug) ||
      normPath === "/seller/settings" ||
      normPath.startsWith("/seller/settings") ||
      normPath.startsWith("/seller/res/settings") ||
      normPath === "/seller/profile" ||
      normPath.startsWith("/seller/profile") ||
      normPath.startsWith("/seller/res/profile") ||
      normPath === "/seller/readiness" ||
      normPath === "/seller/menu/item" ||
      normPath.startsWith("/seller/menu/item") ||
      normPath.startsWith("/seller/res/menu/item") ||
      normPath === "/seller/edit-menu" ||
      normPath.startsWith("/seller/edit-menu") ||
      normPath.startsWith("/seller/res/menu") ||
      normPath === "/seller/login" ||
      normPath.startsWith("/seller/res/login") ||
      normPath === "/seller" ||
      normPath.startsWith("/seller/registration") ||
      normPath.startsWith("/seller/confirm") ||
      normPath.startsWith("/seller/account") ||
      normPath.startsWith("/seller/business") ||
      normPath.startsWith("/seller/legal") ||
      normPath.startsWith("/seller/media") ||
      normPath.startsWith("/seller/verification") ||
      normPath === "/seller/revision" ||
      normPath.startsWith("/seller/revision") ||
      normPath === "/seller/register" ||
      normPath.startsWith("/seller/register") ||
      normPath === "/seller/reapply" ||
      normPath.startsWith("/seller/reapply") ||
      normPath.startsWith("/seller/faq") ||
      normPath.startsWith("/seller/res/faq") ||
      normPath.startsWith("/seller/tc") ||
      normPath.startsWith("/seller/res/tc");

    if (isExempt) {
      setIsBlocked(false);
      return;
    }

    let isMounted = true;
    async function checkReadiness() {
      try {
        const res = await fetchApi("/api/seller/dashboard/status");
        if (res.ok && isMounted) {
          const json = await res.json();
          const status = json.data || json;
          // If seller has an account and readiness is not completed, lock non-settings/profile pages
          if (status && !status.isReadinessCompleted) {
            setIsBlocked(true);
            router.replace(sellerRoute("/readiness", host));
          } else {
            setIsBlocked(false);
          }
        }
      } catch (err) {
        // fail gracefully
      }
    }

    checkReadiness();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  if (isBlocked) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#F8FAFC" }}>
        <div style={{ textAlign: "center", padding: "32px", maxWidth: "420px" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "24px", backgroundColor: "#FFF1E8", color: "#FF5500", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "16px", fontSize: "20px" }}>
            🔒
          </div>
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#0F172A", marginBottom: "8px" }}>Section Locked</h2>
          <p style={{ fontSize: "0.88rem", color: "#64748B", marginBottom: "16px", lineHeight: 1.5 }}>
            Please complete your onboarding readiness checklist to unlock this section.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.desktopView}>{desktop}</div>
      <div className={styles.mobileView}>{mobile}</div>
    </div>
  );
}
