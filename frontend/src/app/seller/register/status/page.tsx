import { redirect } from "next/navigation";
import { sellerRoute } from "@/lib/portal-urls";

export default function SellerRegisterStatusPage() {
    redirect(sellerRoute("/seller/login"));
}
