import type { Metadata } from "next";
import { LegalPoliciesHub } from "@/components/legal";

export const metadata: Metadata = {
  title: "Rider Legal Policies | NeoCloudBites Rider",
  description: "Legal policies, terms, privacy, operational agreement, safety, and COD rules for NeoCloudBites Riders.",
};

export default function RiderLegalHubPage() {
  return <LegalPoliciesHub role="rider" />;
}
