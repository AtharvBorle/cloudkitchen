import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Contact, Grievance & Privacy Complaints | NeoCloudBites",
};

export default function ContactGrievancePage() {
  return <CustomerLegalPageShell slug="contact-grievance" />;
}
