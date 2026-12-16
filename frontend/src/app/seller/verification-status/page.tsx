"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SellerLayout } from "@/components/seller/seller-layout";
import { VerificationStatus } from "@/components/seller/verification-status";
import { sellerRoute } from "@/lib/portal-urls";

function VerificationStatusContent() {
  const searchParams = useSearchParams();
  const trackingId = searchParams?.get("trackingId") || undefined;
  return <VerificationStatus trackingId={trackingId} />;
}

export default function VerificationStatusPage() {
  return (
    <SellerLayout
      activeSidebarItem="verification"
      pageTitle="Verification Status"
      mobileTitle="Verification"
      backHref={sellerRoute("/seller/registration-submitted")}
    >
      <Suspense fallback={<div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>}>
        <VerificationStatusContent />
      </Suspense>
    </SellerLayout>
  );
}
