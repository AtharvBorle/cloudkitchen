"use client";

import React from "react";
import Link from "next/link";
import { COMPANY_LEGAL_DETAILS, CUSTOMER_LEGAL_POLICIES, findPolicyBySlug } from "@/lib/legal-policies";
import styles from "./TermsContent.module.css";

export interface TermSection {
  id: string;
  title: string;
  content: string;
  bullets?: string[];
}

const customerTermsPolicy = findPolicyBySlug("customer", "termsandcondition");

export const TERMS_DATA: TermSection[] = (customerTermsPolicy?.sections || []).map((sec, idx) => ({
  id: String(idx + 1),
  title: sec.heading,
  content: sec.paragraphs.join("\n\n"),
}));

export const TermsContent: React.FC = () => {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.metaRow}>
          <div className={styles.lastUpdatedBadge}>
            <span className={styles.badgeDot} />
            <span>
              Effective: {customerTermsPolicy?.effectiveDate || COMPANY_LEGAL_DETAILS.effectiveDate} | Last Updated:{" "}
              {customerTermsPolicy?.lastUpdated || COMPANY_LEGAL_DETAILS.lastUpdated}
            </span>
          </div>
        </div>

        <div className={styles.sectionsList}>
          {TERMS_DATA.map((section) => (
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

        <div
          style={{
            marginTop: "28px",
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
                  color: p.slug === "termsandcondition" ? "#EA580C" : "#334155",
                  backgroundColor: p.slug === "termsandcondition" ? "#FFF7ED" : "#F8FAFC",
                  border: `1px solid ${p.slug === "termsandcondition" ? "#FDBA74" : "#E2E8F0"}`,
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

export default TermsContent;
