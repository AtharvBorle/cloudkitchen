"use client";

import React from "react";
import Link from "next/link";
import { COMPANY_LEGAL_DETAILS, CUSTOMER_LEGAL_POLICIES, findPolicyBySlug } from "@/lib/legal-policies";
import styles from "./PrivacyContent.module.css";

export interface PrivacySection {
  id: string;
  title: string;
  content: string;
  bullets?: string[];
}

const customerPrivacyPolicy = findPolicyBySlug("customer", "privacypolicy");

export const PRIVACY_DATA: PrivacySection[] = (customerPrivacyPolicy?.sections || []).map((sec, idx) => ({
  id: String(idx + 1),
  title: sec.heading,
  content: sec.paragraphs.join("\n\n"),
}));

export const PrivacyContent: React.FC = () => {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.metaRow}>
          <div className={styles.lastUpdatedBadge}>
            <span className={styles.badgeDot} />
            <span>
              Effective: {customerPrivacyPolicy?.effectiveDate || COMPANY_LEGAL_DETAILS.effectiveDate} | Last Updated:{" "}
              {customerPrivacyPolicy?.lastUpdated || COMPANY_LEGAL_DETAILS.lastUpdated}
            </span>
          </div>
        </div>

        <div className={styles.sectionsList}>
          {PRIVACY_DATA.map((section) => (
            <article key={section.id} className={styles.sectionBlock}>
              <h2 className={styles.sectionHeading}>{section.title}</h2>
              {section.content.split("\n\n").map((para, pIdx) => (
                <p key={pIdx} className={styles.sectionParagraph}>
                  {para}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className={styles.bulletList}>
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx} className={styles.bulletItem}>
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        <div className={styles.contactBox}>
          <h3 className={styles.contactTitle}>Data Privacy &amp; Grievance Support</h3>
          <p className={styles.contactText}>
            For privacy, access, correction, or deletion requests, submit a ticket through app support or email{" "}
            <strong>{COMPANY_LEGAL_DETAILS.email}</strong>. Operated by{" "}
            <strong>{COMPANY_LEGAL_DETAILS.entityName}</strong>, {COMPANY_LEGAL_DETAILS.address}.
          </p>
        </div>

        <div
          style={{
            marginTop: "24px",
            paddingTop: "20px",
            borderTop: "1px solid #E2E8F0",
          }}
        >
          <p
            style={{
              fontSize: "0.82rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              color: "#64748B",
              marginBottom: "10px",
            }}
          >
            All Customer Legal Policies
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {CUSTOMER_LEGAL_POLICIES.map((p) => (
              <Link
                key={p.slug}
                href={`/${p.slug}`}
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  color: p.slug === "privacypolicy" ? "#EA580C" : "#334155",
                  backgroundColor: p.slug === "privacypolicy" ? "#FFF7ED" : "#F8FAFC",
                  border: `1px solid ${p.slug === "privacypolicy" ? "#FDBA74" : "#E2E8F0"}`,
                  padding: "6px 12px",
                  borderRadius: "9999px",
                  textDecoration: "none",
                }}
              >
                {p.shortTitle}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyContent;
