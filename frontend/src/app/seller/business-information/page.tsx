"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SellerLayout,
  BusinessInformation,
  BusinessInformationData,
} from "@/components/seller";
import { getSellerDraft, saveSellerDraft, ensureSubscriptionStepCompleted } from "@/lib/seller-registration-store";
import { sellerRoute } from "@/lib/portal-urls";

function BusinessInfoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isFromReview = searchParams?.get("from") === "review";

  const [businessData, setBusinessData] = useState<BusinessInformationData>({
    businessName: "",
    sellerType: "FOOD",
    categories: [],
    foodType: "BOTH",
    address: "",
    locationCoordinates: { lat: 18.5204, lng: 73.8567 },
    isLocationPinned: false,
  });

  useEffect(() => {
    ensureSubscriptionStepCompleted().then(({ completed, draft }) => {
      if (!completed) {
        router.replace(sellerRoute("/seller/registration"));
        return;
      }
      setBusinessData({
        businessName: draft.businessName || "",
        sellerType: draft.sellerType || "FOOD",
        categories: Array.isArray(draft.categories) ? draft.categories : [],
        foodType: draft.foodType || "BOTH",
        address: draft.address || "",
        city: draft.city || "Pune",
        pincode: draft.pincode || "411038",
        locationCoordinates: draft.locationCoordinates || { lat: 18.5204, lng: 73.8567 },
        isLocationPinned: draft.isLocationPinned ?? true,
      });
    });
  }, [router]);

  const handleContinue = (data: BusinessInformationData) => {
    saveSellerDraft({
      businessName: data.businessName,
      sellerType: data.sellerType as any,
      categories: data.categories,
      foodType: data.foodType as any,
      address: data.address,
      city: data.city,
      pincode: data.pincode,
      locationCoordinates: data.locationCoordinates,
      isLocationPinned: data.isLocationPinned,
    });
    if (isFromReview) {
      router.push(sellerRoute("/seller/confirm-registration"));
    } else {
      router.push(sellerRoute("/seller/legal-documents"));
    }
  };

  const handleBack = () => {
    router.push(sellerRoute("/seller/account-information"));
  };

  return (
    <SellerLayout
      currentStep={3}
      totalSteps={6}
      backHref={sellerRoute("/seller/account-information")}
      activeSidebarItem="registration"
      pageTitle="Neo Cloud Room Onboarding"
    >
      <BusinessInformation
        key={businessData.businessName || "business-init"}
        initialData={businessData}
        onContinue={handleContinue}
        onBack={handleBack}
      />
    </SellerLayout>
  );
}

export default function BusinessInformationPage() {
  return (
    <Suspense fallback={<div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>}>
      <BusinessInfoContent />
    </Suspense>
  );
}
