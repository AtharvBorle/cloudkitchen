"use client";

import React from "react";
import { Navbar } from "@/components/navbar";
import { SettingsSidebar } from "@/components/settings-desktop/settings-sidebar";
import { Footer } from "@/components/explore-desktop/footer";
import { LegalPolicyViewer, LegalPoliciesHub } from "./index";
import { findPolicyBySlug } from "@/lib/legal-policies";

export interface CustomerLegalPageShellProps {
  slug?: string;
  sidebarTabId?: string;
}

export const CustomerLegalPageShell: React.FC<CustomerLegalPageShellProps> = ({
  slug,
  sidebarTabId,
}) => {
  const policy = slug ? findPolicyBySlug("customer", slug) : undefined;
  const resolvedTab =
    sidebarTabId ||
    (policy?.slug === "termsandcondition"
      ? "terms"
      : policy?.slug === "privacypolicy"
      ? "privacy"
      : "terms");

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F8FAFC",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Navbar initialActiveItem="Settings" />

      <main
        style={{
          maxWidth: "1280px",
          width: "100%",
          margin: "0 auto",
          padding: "28px 20px 56px 20px",
          flex: 1,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "28px",
            alignItems: "flex-start",
          }}
        >
          <div className="customer-legal-sidebar" style={{ flexShrink: 0 }}>
            <SettingsSidebar activeTabId={resolvedTab} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {policy ? (
              <LegalPolicyViewer policy={policy} embedded />
            ) : (
              <LegalPoliciesHub role="customer" embedded />
            )}
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        @media (max-width: 992px) {
          .customer-legal-sidebar {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerLegalPageShell;
