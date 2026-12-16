"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Bell } from "lucide-react";
import { SELLER_LEGAL_POLICIES, findPolicyBySlug } from "@/lib/legal-policies";
import { sellerRoute } from "@/lib/portal-urls";
import styles from "./TC.module.css";

export type TCTab = "terms" | "privacy";

export interface TCSection {
  title: string;
  content: string;
}

export interface TCProps {
  initialTab?: TCTab;
  termsTitle?: string;
  privacyTitle?: string;
  termsSections?: TCSection[];
  privacySections?: TCSection[];
  onBack?: () => void;
  onNotificationClick?: () => void;
  onTabChange?: (tab: TCTab) => void;
}

const sellerAgreementDoc = findPolicyBySlug("seller", "termsandcondition");
const sellerPrivacyDoc = findPolicyBySlug("seller", "privacypolicy");

const DEFAULT_TERMS_SECTIONS: TCSection[] = (sellerAgreementDoc?.sections || []).map((s) => ({
  title: s.heading,
  content: s.paragraphs.join("\n\n"),
}));

const DEFAULT_PRIVACY_SECTIONS: TCSection[] = (sellerPrivacyDoc?.sections || []).map((s) => ({
  title: s.heading,
  content: s.paragraphs.join("\n\n"),
}));

export const TC: React.FC<TCProps> = ({
  initialTab = "terms",
  termsTitle = "Seller Agreement (Terms & Conditions)",
  privacyTitle = "Privacy Policy - Seller App",
  termsSections = DEFAULT_TERMS_SECTIONS,
  privacySections = DEFAULT_PRIVACY_SECTIONS,
  onBack,
  onNotificationClick,
  onTabChange,
}) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TCTab>(initialTab);
  const [host, setHost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const handleBackClick = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(sellerRoute("/dashboard", host));
    }
  };

  const handleTabSelect = (tab: TCTab) => {
    setActiveTab(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const currentSections =
    activeTab === "terms" ? termsSections : privacySections;
  const currentHeaderTitle =
    activeTab === "terms" ? termsTitle : privacyTitle;

  return (
    <div className={styles.screenWrapper}>
      {/* 390px Mobile View Container */}
      <div className={styles.mobileContainer}>
        {/* Top Header Bar */}
        <header className={styles.topBar}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={handleBackClick}
            aria-label="Go Back"
            title="Back"
          >
            <ChevronLeft size={24} />
          </button>

          <h1 className={styles.pageTitle}>{currentHeaderTitle}</h1>

          <button
            type="button"
            className={styles.iconButton}
            onClick={() => {
              if (onNotificationClick) {
                onNotificationClick();
              } else {
                router.push(sellerRoute("/notifications", host));
              }
            }}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={22} />
          </button>
        </header>

        {/* Tabs Header Strip */}
        <nav
          className={styles.tabsStrip}
          role="tablist"
          aria-label="Terms and Privacy Tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "terms"}
            className={`${styles.tabButton} ${
              activeTab === "terms" ? styles.tabButtonActive : ""
            }`}
            onClick={() => handleTabSelect("terms")}
          >
            Seller Agreement
            {activeTab === "terms" && (
              <span className={styles.activeIndicator} />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "privacy"}
            className={`${styles.tabButton} ${
              activeTab === "privacy" ? styles.tabButtonActive : ""
            }`}
            onClick={() => handleTabSelect("privacy")}
          >
            Privacy Policy
            {activeTab === "privacy" && (
              <span className={styles.activeIndicator} />
            )}
          </button>
        </nav>

        {/* Content Section */}
        <main className={styles.contentArea}>
          {currentSections.map((section) => (
            <article key={section.title} className={styles.sectionBlock}>
              <h2 className={styles.sectionHeading}>{section.title}</h2>
              {section.content.split("\n\n").map((para, idx) => (
                <p key={idx} className={styles.sectionParagraph} style={{ marginBottom: idx < section.content.split("\n\n").length - 1 ? "8px" : 0 }}>
                  {para}
                </p>
              ))}
            </article>
          ))}

          <div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid #E2E8F0" }}>
            <p style={{ fontSize: "12px", fontWeight: 700, color: "#64748B", marginBottom: "8px", textTransform: "uppercase" }}>
              All Seller Legal Policies
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {SELLER_LEGAL_POLICIES.map((p) => (
                <Link
                  key={p.slug}
                  href={sellerRoute(`/${p.slug}`, host)}
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#EA580C",
                    backgroundColor: "#FFF7ED",
                    border: "1px solid #FED7AA",
                    borderRadius: "9999px",
                    padding: "4px 10px",
                    textDecoration: "none",
                  }}
                >
                  {p.shortTitle}
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TC;
