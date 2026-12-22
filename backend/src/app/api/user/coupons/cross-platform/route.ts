import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { errorResponse, successResponse } from "@/lib/api-response";
import { getUserXpCoupons, normalizeMobile } from "@/lib/neopace-coupon-client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      throw new ApiError("Please log in first to view cross-platform coupons.", 401);
    }

    const { searchParams } = new URL(req.url);
    const queryPhone = searchParams.get("phone");

    let phone = normalizeMobile(queryPhone);
    if (!phone || phone.length < 10) {
      const dbUser = await db.user.findUnique({
        where: { id: session.user.id },
        select: { phone: true },
      });
      phone = normalizeMobile(dbUser?.phone);
    }

    if (!phone || phone.length < 10) {
      return successResponse({ coupons: [] }, "No mobile number linked to fetch coupons");
    }

    const coupons = await getUserXpCoupons(phone);
    return successResponse({ coupons }, "Cross-platform coupons loaded");
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("Fetch cross-platform coupons error:", error);
    return errorResponse("Failed to load cross-platform coupons", 500);
  }
}
