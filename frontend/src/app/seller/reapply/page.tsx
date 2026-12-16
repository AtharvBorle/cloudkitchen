import { redirect } from "next/navigation";
import { sellerRoute } from "@/lib/portal-urls";

export default function SellerReapplyPage() {
    redirect(sellerRoute("/seller/revision"));
}
