import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Cookie & Similar Technology Policy | NeoCloudBites",
};

export default function CookiePolicyPage() {
  return <CustomerLegalPageShell slug="cookie-policy" />;
}
