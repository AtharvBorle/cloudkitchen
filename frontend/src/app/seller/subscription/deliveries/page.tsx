import { redirect } from "next/navigation";
import { sellerRoute } from "@/lib/portal-urls";

export const dynamic = "force-dynamic";

export default function DeliveriesPage() {
  redirect(sellerRoute("/seller/subscription"));
}
