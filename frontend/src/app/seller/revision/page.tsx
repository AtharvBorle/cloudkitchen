"use client";

import React from "react";
import { SellerLayout } from "@/components/seller/seller-layout";
import { RevisionActionRequired } from "@/components/seller/revision-action-required";
import { sellerRoute } from "@/lib/portal-urls";

export default function RevisionPage() {
  return (
    <SellerLayout
      activeSidebarItem="verification"
      pageTitle="Document Revision"
      mobileTitle="Correct & resubmit"
      backHref={sellerRoute("/seller/verification-status")}
    >
      <RevisionActionRequired />
    </SellerLayout>
  );
}
