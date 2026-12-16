import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Legal Policies & Privacy | NeoCloudBites",
  description: "Customer-facing legal policies, terms, privacy, refunds, food safety, and data rights for NeoCloudBites.",
};

export default function CustomerLegalHubPage() {
  return <CustomerLegalPageShell />;
}
