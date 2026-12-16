import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Account Deletion & Data Rights | NeoCloudBites",
};

export default function AccountDeletionPage() {
  return <CustomerLegalPageShell slug="account-deletion" />;
}
