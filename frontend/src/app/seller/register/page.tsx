import { redirect } from "next/navigation";
import { sellerRoute } from "@/lib/portal-urls";

export default function SellerRegisterPage() {
    redirect(sellerRoute("/seller/revision"));
}
