import { verifyOnboardingSubscriptionPayment } from "@/controllers/sellerSubscriptionController";
import { successResponse, errorResponse } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { getCorsHeaders } from "@/lib/cors";

export async function OPTIONS(req: Request) {
    return new Response(null, { status: 204, headers: getCorsHeaders(req) });
}

export async function POST(req: Request) {
    try {
        const data = await verifyOnboardingSubscriptionPayment(req);
        return successResponse(data);
    } catch (error: any) {
        if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
        console.error("Error verifying onboarding subscription payment:", error);
        return errorResponse("Internal server error", 500);
    }
}
