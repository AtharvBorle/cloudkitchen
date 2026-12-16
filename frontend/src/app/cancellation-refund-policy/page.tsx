import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | NeoCloudBites",
};

export default function CancellationRefundPolicyPage() {
  return <CustomerLegalPageShell slug="cancellation-refund-policy" />;
}
