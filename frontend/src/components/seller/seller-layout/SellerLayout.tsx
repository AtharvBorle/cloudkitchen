"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { SellerSidebar } from "../seller-sidebar";
import { SellerNavbar } from "../seller-navbar";
import { SellerStepper } from "../seller-stepper";
import { DEFAULT_SELLER_STEPS } from "../seller-stepper/SellerStepper";
import styles from "./SellerLayout.module.css";

import { useSellerProfile, computeInitials, isGenericFallbackName } from "@/hooks/useSellerProfile";
import { sellerRoute } from "@/lib/portal-urls";

export interface SellerLayoutProps {
  children: React.ReactNode;
  activeSidebarItem?: "registration" | "verification";
  pageTitle?: string;
  mobileTitle?: string;
  hideMobileHeader?: boolean;
  userName?: string;
  userRole?: string;
  userInitials?: string;
  currentStep?: number;
  totalSteps?: number;
  onBack?: () => void;
  backHref?: string;
}

const STEP_TITLES: Record<number, string> = {
  1: "Create account",
  2: "Business",
  3: "Documents",
  4: "Photos",
  5: "Review & submit",
};

export const SellerLayout: React.FC<SellerLayoutProps> = ({
  children,
  activeSidebarItem = "registration",
  pageTitle = "Neo Cloud Room Onboarding",
  mobileTitle,
  hideMobileHeader = false,
  userName,
  userRole,
  userInitials,
  currentStep,
  totalSteps = 5,
  onBack,
  backHref,
}) => {
  const router = useRouter();
  const seller = useSellerProfile();
  const [host, setHost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  // Guard: if rejected seller attempts to access registration flow, redirect to verification status
  useEffect(() => {
    if (
      seller.authStatus === "authenticated" &&
      seller.profile?.verificationStatus === "REJECTED" &&
      activeSidebarItem === "registration"
    ) {
      router.replace(sellerRoute("/verification-status"));
    }
  }, [seller.authStatus, seller.profile?.verificationStatus, activeSidebarItem, router]);

  const effectiveUserName =
    userName && !isGenericFallbackName(userName)
      ? userName
      : (seller.businessName || seller.ownerName);
  const effectiveUserRole = userRole || seller.partnerRole;
  const effectiveUserInitials =
    userInitials && !isGenericFallbackName(userInitials) && userInitials !== "JD" && userInitials !== "KP" && userInitials !== "SE"
      ? userInitials
      : (seller.avatarInitials || computeInitials(effectiveUserName));

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      router.push(backHref);
    } else if (currentStep && currentStep > 1) {
      router.back();
    } else {
      router.push(sellerRoute("/registration"));
    }
  };

  const resolvedMobileTitle =
    mobileTitle || (currentStep ? STEP_TITLES[currentStep] || pageTitle : pageTitle);

  return (
    <div className={styles.layoutContainer}>
      {/* 1. LEFTSIDEBAR (Desktop only) */}
      <div className={styles.sidebarColumn}>
        <SellerSidebar activeItem={activeSidebarItem} />
      </div>

      {/* 2. RIGHT MAIN CONTENT COLUMN */}
      <div className={styles.mainColumn}>
        {/* Top Navbar (Desktop only) */}
        <div className={styles.desktopNavbar}>
          <SellerNavbar
            title={pageTitle}
            userName={effectiveUserName}
            userRole={effectiveUserRole}
            userInitials={effectiveUserInitials}
          />
        </div>


        {/* Mobile Top Header (Mobile only) */}
        {!hideMobileHeader && (
          <header className={styles.mobileTopBar}>
            <button
              type="button"
              onClick={handleBack}
              className={styles.mobileBackBtn}
              aria-label="Go back"
            >
              <ChevronLeft size={22} strokeWidth={2.4} />
            </button>
            <h1 className={styles.mobilePageTitle}>{resolvedMobileTitle}</h1>
          </header>
        )}


        {/* Unified Centered Main Content Area */}
        <main className={styles.pageContent}>
          <div className={styles.contentInnerFrame}>
            {/* Desktop Stepper (Desktop only) */}
            {currentStep !== undefined && (
              <div className={styles.desktopStepperWrapper}>
                <SellerStepper currentStep={currentStep} />
              </div>
            )}


            {/* Mobile Labeled Stepper (Mobile only) */}
            {currentStep !== undefined && (
              <nav
                className={styles.mobileStepper}
                aria-label={`Onboarding progress: Step ${currentStep} of ${totalSteps}`}
              >
                {Array.from({ length: totalSteps }).map((_, index) => {
                  const stepNum = index + 1;
                  const meta = DEFAULT_SELLER_STEPS.find((s) => s.id === stepNum);
                  const stepLabel = meta?.label || `Step ${stepNum}`;
                  const stepHref = meta ? sellerRoute(meta.href, host) : "#";
                  const isActive = stepNum === currentStep;
                  const isCompleted = stepNum < currentStep;

                  const content = (
                    <>
                      <span
                        className={`${styles.mobileStepCircle} ${
                          isActive
                            ? styles.mobileStepCircleActive
                            : isCompleted
                            ? styles.mobileStepCircleCompleted
                            : styles.mobileStepCircleInactive
                        }`}
                      >
                        {isCompleted ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          stepNum
                        )}
                      </span>
                      <span
                        className={`${styles.mobileStepLabel} ${
                          isActive
                            ? styles.mobileStepLabelActive
                            : isCompleted
                            ? styles.mobileStepLabelCompleted
                            : styles.mobileStepLabelInactive
                        }`}
                      >
                        {stepLabel}
                      </span>
                    </>
                  );

                  return (
                    <div key={stepNum} className={styles.mobileStepSlot}>
                      {index > 0 && (
                        <span
                          className={`${styles.mobileStepConnector} ${
                            stepNum <= currentStep ? styles.mobileStepConnectorActive : ""
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      {meta ? (
                        <Link
                          href={stepHref}
                          className={styles.mobileStepLink}
                          aria-current={isActive ? "step" : undefined}
                        >
                          {content}
                        </Link>
                      ) : (
                        <div className={styles.mobileStepLink} aria-current={isActive ? "step" : undefined}>
                          {content}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            )}


            {/* Form Step Content */}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
