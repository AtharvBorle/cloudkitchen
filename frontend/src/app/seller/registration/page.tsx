"use client";

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import { SellerLayout, OnboardingPlanPayment } from "@/components/seller";
import { sellerRoute } from "@/lib/portal-urls";

function OnboardingPlanContent() {
  const router = useRouter();

  const handleContinue = () => {
    router.push(sellerRoute("/seller/account-information"));
  };

  return (
    <SellerLayout
      currentStep={1}
      totalSteps={6}
      activeSidebarItem="registration"
      pageTitle="Neo Cloud Room Onboarding"
      backHref={sellerRoute("/seller/login")}
    >
      <OnboardingPlanPayment onContinue={handleContinue} />
    </SellerLayout>
  );
}

export default function SellerRegistrationPage() {
  return (
    <Suspense fallback={<div style={{ padding: "40px", textAlign: "center" }}>Loading plans...</div>}>
      <OnboardingPlanContent />
    </Suspense>
  );
}
