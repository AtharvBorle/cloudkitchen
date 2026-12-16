"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Shield,
  Calendar,
  ArrowLeft,
  ChevronRight,
  Building2,
  Bike,
  Store,
  User,
} from "lucide-react";
import {
  COMPANY_LEGAL_DETAILS,
  LegalPolicyDoc,
  LegalRole,
  getPoliciesForRole,
} from "@/lib/legal-policies";
import { riderRoute, sellerRoute } from "@/lib/portal-urls";
import styles from "./LegalPolicyViewer.module.css";

export interface LegalPolicyViewerProps {
  policy: LegalPolicyDoc;
  embedded?: boolean;
}

function getRoleMeta(role: LegalRole) {
  switch (role) {
    case "rider":
      return {
        label: "Rider Portal Legal",
        badge: "Rider App Policies",
        icon: Bike,
      };
    case "seller":
      return {
        label: "Seller Portal Legal",
        badge: "Seller App Policies",
        icon: Store,
      };
    case "customer":
    default:
      return {
        label: "Customer App Legal",
        badge: "Customer Policies",
        icon: User,
      };
  }
}

export const LegalPolicyViewer: React.FC<LegalPolicyViewerProps> = ({
  policy,
  embedded = false,
}) => {
  const [host, setHost] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const allPolicies = getPoliciesForRole(policy.role);
  const roleMeta = getRoleMeta(policy.role);
  const RoleIcon = roleMeta.icon;

  const resolvePolicyHref = (slug: string): string => {
    if (policy.role === "seller") {
      return sellerRoute(`/${slug}`, host);
    }
    if (policy.role === "rider") {
      return riderRoute(`/${slug}`, host);
    }
    return `/${slug}`;
  };

  const resolveHubHref = (): string => {
    if (policy.role === "seller") {
      return sellerRoute("/legal", host);
    }
    if (policy.role === "rider") {
      return riderRoute("/legal", host);
    }
    return "/legal";
  };

  const resolvePortalHomeHref = (): string => {
    if (policy.role === "seller") {
      return sellerRoute("/login", host);
    }
    if (policy.role === "rider") {
      return riderRoute("/login", host);
    }
    return "/";
  };

  const cardContent = (
    <article className={styles.policyCard}>
      <header className={styles.policyHeader}>
        <div className={styles.rolePill}>
          <RoleIcon size={13} />
          <span>{roleMeta.badge}</span>
        </div>
        <h1 className={styles.policyTitle}>{policy.title}</h1>
        <p className={styles.policyDescription}>{policy.description}</p>
        <div className={styles.metaBadgesRow}>
          <span className={styles.metaBadge}>
            <Calendar size={14} color="#EA580C" />
            <span>Effective Date: {policy.effectiveDate}</span>
          </span>
          <span className={styles.metaBadge}>
            <Shield size={14} color="#059669" />
            <span>Last Updated: {policy.lastUpdated}</span>
          </span>
        </div>
      </header>

      <div className={styles.sectionsList}>
        {policy.sections.map((section, idx) => (
          <section key={`${section.heading}-${idx}`} className={styles.sectionBlock}>
            <h2 className={styles.sectionHeading}>{section.heading}</h2>
            {section.paragraphs.map((para, pIdx) => (
              <p key={pIdx} className={styles.sectionParagraph}>
                {para}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className={styles.entityBox}>
        <h3 className={styles.entityTitle}>
          <Building2 size={15} style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
          Official Legal Entity &amp; Contact Details
        </h3>
        <p className={styles.entityLine}>
          <strong>Legal Entity:</strong> {COMPANY_LEGAL_DETAILS.entityName}
        </p>
        <p className={styles.entityLine}>
          <strong>Website:</strong>{" "}
          <a href={COMPANY_LEGAL_DETAILS.website} target="_blank" rel="noopener noreferrer">
            {COMPANY_LEGAL_DETAILS.website}
          </a>
        </p>
        <p className={styles.entityLine}>
          <strong>Contact Email:</strong>{" "}
          <a href={`mailto:${COMPANY_LEGAL_DETAILS.email}`}>{COMPANY_LEGAL_DETAILS.email}</a>
        </p>
        <p className={styles.entityLine}>
          <strong>Registered Office:</strong> {COMPANY_LEGAL_DETAILS.address}
        </p>
      </div>
    </article>
  );

  if (embedded) {
    return (
      <div className={styles.embeddedContainer}>
        {cardContent}
        <div className={styles.quickLinksBar}>
          <h3 className={styles.quickLinksTitle}>All {roleMeta.badge}</h3>
          <div className={styles.quickLinksWrap}>
            {allPolicies.map((p) => {
              const active = p.slug === policy.slug;
              return (
                <Link
                  key={p.slug}
                  href={resolvePolicyHref(p.slug)}
                  className={`${styles.quickLinkChip} ${active ? styles.quickLinkChipActive : ""}`}
                >
                  {p.shortTitle}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <header className={styles.portalHeader}>
        <div className={styles.portalHeaderInner}>
          <Link href={resolveHubHref()} className={styles.brandGroup}>
            <div className={styles.brandIconBox}>
              <RoleIcon size={20} />
            </div>
            <div>
              <div className={styles.brandTitle}>NeoCloudBites</div>
              <span className={styles.brandBadge}>{roleMeta.label}</span>
            </div>
          </Link>

          <div className={styles.headerActions}>
            <Link href={resolveHubHref()} className={styles.headerLink}>
              <FileText size={15} />
              <span>All Policies</span>
            </Link>
            <Link href={resolvePortalHomeHref()} className={styles.headerPrimaryLink}>
              <ArrowLeft size={15} />
              <span>{policy.role === "customer" ? "Back to Home" : "Portal Home / Login"}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className={styles.mainContainer}>
        {/* Mobile Horizontal Policy Switcher */}
        <div className={styles.mobilePolicyScroller} aria-label="Policy navigation">
          {allPolicies.map((p) => {
            const active = p.slug === policy.slug;
            return (
              <Link
                key={p.slug}
                href={resolvePolicyHref(p.slug)}
                className={`${styles.mobilePolicyPill} ${active ? styles.mobilePolicyPillActive : ""}`}
              >
                {p.shortTitle}
              </Link>
            );
          })}
        </div>

        <div className={styles.layoutGrid}>
          {/* Desktop Left Sidebar Index */}
          <aside className={styles.sideNavCard} aria-label="Legal documents navigation">
            <h2 className={styles.sideNavTitle}>{roleMeta.badge}</h2>
            <nav className={styles.sideNavList}>
              {allPolicies.map((p) => {
                const active = p.slug === policy.slug;
                return (
                  <Link
                    key={p.slug}
                    href={resolvePolicyHref(p.slug)}
                    className={`${styles.sideNavItem} ${active ? styles.sideNavItemActive : ""}`}
                  >
                    <span>{p.shortTitle}</span>
                    <ChevronRight size={14} style={{ flexShrink: 0, opacity: active ? 1 : 0.45 }} />
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Policy Card */}
          <div>{cardContent}</div>
        </div>
      </main>
    </div>
  );
};

export default LegalPolicyViewer;
