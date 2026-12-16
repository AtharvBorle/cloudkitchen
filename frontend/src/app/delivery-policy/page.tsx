import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Delivery Policy - Customer | NeoCloudBites",
};

export default function CustomerDeliveryPolicyPage() {
  return <CustomerLegalPageShell slug="delivery-policy" />;
}
