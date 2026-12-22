import { getAuthSession } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { errorResponse, successResponse } from "@/lib/api-response";
import { releaseXpCoupon } from "@/lib/neopace-coupon-client";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      throw new ApiError("Please log in first.", 401);
    }

    const body = await req.json().catch(() => ({}));
    const reservationId = String(body?.reservationId || body?.reservation_id || "").trim();
    if (!reservationId) {
      throw new ApiError("Missing reservationId", 400);
    }

    const result = await releaseXpCoupon(reservationId);
    return successResponse(
      { released: result.success, reservationId },
      result.success ? "Coupon reservation released" : result.error || "Release logged"
    );
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("Release XP coupon error:", error);
    return errorResponse("Failed to release coupon reservation", 500);
  }
}
