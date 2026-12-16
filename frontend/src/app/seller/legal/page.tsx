import type { Metadata } from "next";
import { LegalPoliciesHub } from "@/components/legal";

export const metadata: Metadata = {
  title: "Seller Legal Policies | NeoCloudBites Seller",
  description: "Seller Agreement, privacy policy, subscription billing, food listing, COD settlement, and data rights for NeoCloudBites Sellers.",
};

export default function SellerLegalHubPage() {
  return <LegalPoliciesHub role="seller" />;
}
