"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Shield, Bike, Store, User, Building2 } from "lucide-react";
import {
  COMPANY_LEGAL_DETAILS,
  LegalRole,
  getPoliciesForRole,
} from "@/lib/legal-policies";
import { riderRoute, sellerRoute } from "@/lib/portal-urls";
import styles from "./LegalPolicyViewer.module.css";

export interface LegalPoliciesHubProps {
  role: LegalRole;
  embedded?: boolean;
}

export const LegalPoliciesHub: React.FC<LegalPoliciesHubProps> = ({
  role,
  embedded = false,
}) => {
  const [host, setHost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const policies = getPoliciesForRole(role);

  const meta =
    role === "rider"
      ? {
          title: "Rider App Legal Documentation",
          subtitle:
            "Rider-facing policies for delivery duties, road safety, customer-data confidentiality, COD collection & settlement, chatbot attachments, privacy, and account deletion.",
          badge: "Rider Portal Legal",
          Icon: Bike,
        }
      : role === "seller"
      ? {
          title: "Seller App Legal Documentation",
          subtitle:
            "Seller-facing agreements and policies for kitchen verification, food listings, subscriptions & billing, delivery & rider management, COD settlement, privacy, and direct account deletion.",
          badge: "Seller Portal Legal",
          Icon: Store,
        }
      : {
          title: "Customer App Legal Documentation",
          subtitle:
            "Customer-facing legal policies for food ordering, payments, cancellation & refunds, delivery, food safety & allergens, cash-on-delivery, privacy, and account deletion.",
          badge: "Customer Legal Center",
          Icon: User,
        };

  const RoleIcon = meta.Icon;

  const resolvePolicyHref = (slug: string) => {
    if (role === "seller") return sellerRoute(`/${slug}`, host);
    if (role === "rider") return riderRoute(`/${slug}`, host);
    return `/${slug}`;
  };

  const resolveHomeHref = () => {
    if (role === "seller") return sellerRoute("/login", host);
    if (role === "rider") return riderRoute("/login", host);
    return "/";
  };

  const hubBody = (
    <>
      <div className={styles.hubHeaderCard}>
        <div className={styles.rolePill}>
          <Shield size={13} />
          <span>{meta.badge}</span>
        </div>
        <h1 className={styles.policyTitle}>{meta.title}</h1>
        <p className={styles.policyDescription}>{meta.subtitle}</p>
        <div className={styles.metaBadgesRow}>
          <span className={styles.metaBadge}>
            Effective Date: {COMPANY_LEGAL_DETAILS.effectiveDate}
          </span>
          <span className={styles.metaBadge}>
            Last Updated: {COMPANY_LEGAL_DETAILS.lastUpdated}
          </span>
        </div>
      </div>

      <div className={styles.hubGrid}>
        {policies.map((p) => (
          <Link key={p.slug} href={resolvePolicyHref(p.slug)} className={styles.hubCard}>
            <div>
              <h2 className={styles.hubCardTitle}>{p.title}</h2>
              <p className={styles.hubCardDesc}>{p.description}</p>
            </div>
            <span className={styles.hubCardAction}>
              <span>Read Policy</span>
              <ChevronRight size={15} />
            </span>
          </Link>
        ))}
      </div>

      <div className={styles.entityBox}>
        <h3 className={styles.entityTitle}>
          <Building2 size={15} style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
          {COMPANY_LEGAL_DETAILS.entityName}
        </h3>
        <p className={styles.entityLine}>
          <strong>Website:</strong>{" "}
          <a href={COMPANY_LEGAL_DETAILS.website} target="_blank" rel="noopener noreferrer">
            {COMPANY_LEGAL_DETAILS.website}
          </a>{" "}
          &bull; <strong>Email:</strong>{" "}
          <a href={`mailto:${COMPANY_LEGAL_DETAILS.email}`}>{COMPANY_LEGAL_DETAILS.email}</a>
        </p>
        <p className={styles.entityLine}>{COMPANY_LEGAL_DETAILS.address}</p>
      </div>
    </>
  );

  if (embedded) {
    return <div>{hubBody}</div>;
  }

  return (
    <div className={styles.pageWrapper}>
      <header className={styles.portalHeader}>
        <div className={styles.portalHeaderInner}>
          <div className={styles.brandGroup}>
            <div className={styles.brandIconBox}>
              <RoleIcon size={20} />
            </div>
            <div>
              <div className={styles.brandTitle}>NeoCloudBites</div>
              <span className={styles.brandBadge}>{meta.badge}</span>
            </div>
          </div>
          <div className={styles.headerActions}>
            <Link href={resolveHomeHref()} className={styles.headerPrimaryLink}>
              <ArrowLeft size={15} />
              <span>{role === "customer" ? "Back to Home" : "Portal Home / Login"}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className={styles.mainContainer}>{hubBody}</main>
    </div>
  );
};

export default LegalPoliciesHub;
