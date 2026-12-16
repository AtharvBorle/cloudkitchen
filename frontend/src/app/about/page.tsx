import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "About NeoCloudBites & Legal Entity Details | NeoCloudBites",
};

export default function AboutPage() {
  return <CustomerLegalPageShell slug="about" />;
}
