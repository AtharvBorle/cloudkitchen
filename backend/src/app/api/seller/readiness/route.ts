import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { validateUpiId } from "@/lib/upi-validation";
import { computeSellerReadiness } from "@/lib/seller-readiness";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const session = await getAuthSession();
        if (!session?.user) {
            throw new ApiError("Please log in first to view readiness checklist.", 401);
        }
        if (session.user.role !== "SELLER") {
            throw new ApiError("Access denied. Seller account required.", 403);
        }

        const sellerProfile = await db.sellerProfile.findUnique({
            where: { userId: session.user.id }
        });

        if (!sellerProfile) {
            throw new ApiError("Seller profile not found. Please complete registration.", 404);
        }

        const readiness = await computeSellerReadiness(sellerProfile);

        return successResponse({
            isReadinessCompleted: readiness.isReadinessCompleted,
            completedCount: readiness.completedCount,
            totalCount: readiness.totalCount,
            hasActiveSub: readiness.hasActiveSub,
            checklist: readiness.checklist,
            sellerProfile: {
                id: sellerProfile.id,
                businessName: sellerProfile.businessName,
                trackingId: sellerProfile.trackingId,
                cardImageUrl: sellerProfile.cardImageUrl,
                bannerImageUrl: sellerProfile.bannerImageUrl,
                deliveryRadiusKm: sellerProfile.deliveryRadiusKm,
                deliveryRadiusReviewed: sellerProfile.deliveryRadiusReviewed,
                operatingHours: sellerProfile.operatingHours,
                operatingHoursReviewed: sellerProfile.operatingHoursReviewed,
                upiId: sellerProfile.upiId,
                deliveryPersonsCount: readiness.deliveryPersonsCount,
                foodItemsCount: readiness.foodItemsCount,
                isReadinessCompleted: readiness.isReadinessCompleted,
            }
        });
    } catch (error: any) {
        if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
        console.error("Seller readiness fetch error:", error);
        return errorResponse("Internal server error", 500);
    }
}

export async function POST(req: Request) {
    try {
        const session = await getAuthSession();
        if (!session?.user) {
            throw new ApiError("Please log in first to update readiness.", 401);
        }
        if (session.user.role !== "SELLER") {
            throw new ApiError("Access denied. Seller account required.", 403);
        }

        const sellerProfile = await db.sellerProfile.findUnique({
            where: { userId: session.user.id }
        });

        if (!sellerProfile) {
            throw new ApiError("Seller profile not found.", 404);
        }

        // Enforce Step 1 (Platform Subscription & Payment) before completing readiness steps
        if (!sellerProfile.isReadinessCompleted) {
            const activeSubCount = await db.subscription.count({
                where: {
                    sellerId: sellerProfile.id,
                    status: "ACTIVE",
                    validUntil: { gt: new Date() },
                },
            });
            if (activeSubCount === 0) {
                throw new ApiError("Please choose a platform subscription plan and complete payment (Step 1) first.", 403);
            }
        }

        const body = await req.json();
        const updateData: any = {};

        if (body.step === "delivery_radius" || body.deliveryRadiusKm !== undefined) {
            const rawRadius = parseFloat(String(body.deliveryRadiusKm));
            if (!isNaN(rawRadius)) {
                updateData.deliveryRadiusKm = Math.min(15, Math.max(1, rawRadius));
            }
            updateData.deliveryRadiusReviewed = true;
        }

        if (body.step === "operating_hours" || body.operatingHours !== undefined) {
            updateData.operatingHours = typeof body.operatingHours === "string" ? body.operatingHours : JSON.stringify(body.operatingHours);
            updateData.operatingHoursReviewed = true;
        }

        if (body.step === "upi_payment" || body.upiId !== undefined) {
            const cleanUpi = String(body.upiId || "").trim();
            const validation = validateUpiId(cleanUpi);
            if (!validation.isValid) {
                throw new ApiError(validation.error || "Please enter a valid UPI ID (e.g. cloudbites@okhdfcbank or 9876543210@paytm)", 400);
            }
            updateData.upiId = validation.normalizedUpi || validation.cleanUpi || cleanUpi;
        }

        if (body.isReadinessCompleted !== undefined) {
            updateData.isReadinessCompleted = Boolean(body.isReadinessCompleted);
        }

        const updated = await db.sellerProfile.update({
            where: { id: sellerProfile.id },
            data: updateData
        });

        const readiness = await computeSellerReadiness(updated);

        return successResponse({
            isReadinessCompleted: readiness.isReadinessCompleted,
            completedCount: readiness.completedCount,
            totalCount: readiness.totalCount,
            hasActiveSub: readiness.hasActiveSub,
            checklist: readiness.checklist,
            sellerProfile: {
                id: updated.id,
                businessName: updated.businessName,
                trackingId: updated.trackingId,
                cardImageUrl: updated.cardImageUrl,
                bannerImageUrl: updated.bannerImageUrl,
                deliveryRadiusKm: updated.deliveryRadiusKm,
                deliveryRadiusReviewed: updated.deliveryRadiusReviewed,
                operatingHours: updated.operatingHours,
                operatingHoursReviewed: updated.operatingHoursReviewed,
                upiId: updated.upiId,
                deliveryPersonsCount: readiness.deliveryPersonsCount,
                foodItemsCount: readiness.foodItemsCount,
                isReadinessCompleted: readiness.isReadinessCompleted,
            }
        }, "Readiness status updated successfully");
    } catch (error: any) {
        if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
        console.error("Seller readiness update error:", error);
        return errorResponse("Internal server error", 500);
    }
}
