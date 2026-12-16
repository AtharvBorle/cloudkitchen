import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Intellectual Property & User Content Policy | NeoCloudBites",
};

export default function IntellectualPropertyPage() {
  return <CustomerLegalPageShell slug="intellectual-property" />;
}
