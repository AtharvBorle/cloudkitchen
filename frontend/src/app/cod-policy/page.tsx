import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Cash-On-Delivery Policy - Customer | NeoCloudBites",
};

export default function CodPolicyPage() {
  return <CustomerLegalPageShell slug="cod-policy" />;
}
