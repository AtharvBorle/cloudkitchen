import type { Metadata } from "next";
import { CustomerLegalPageShell } from "@/components/legal";

export const metadata: Metadata = {
  title: "Food Safety & Allergen Disclaimer | NeoCloudBites",
};

export default function FoodSafetyPage() {
  return <CustomerLegalPageShell slug="food-safety" />;
}
