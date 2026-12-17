import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import Razorpay from "razorpay";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ApiError } from "@/lib/api-error";
import { sendSellerSubscriptionInvoiceEmail } from "@/lib/emailService";

const getSigningSecret = () =>
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only";

export interface OnboardingPaymentTokenPayload {
    type: "SELLER_ONBOARDING_SUB";
    planId: string;
    planName: string;
    planCategory: string;
    durationMonths: number;
    couponCode: string | null;
    amountPaid: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
}

async function resolvePlanPricingAndCoupon(planId: string, couponCode?: string | null) {
    if (!planId) {
        throw new ApiError("Subscription Plan ID is required.", 400);
    }

    let priceAmount = 0;
    let plan: any = null;
    try {
        plan = await db.subscriptionPlan.findUnique({
            where: { id: planId }
        });
        if (plan) {
            priceAmount = Number(plan.price) || 0;
        } else {
            throw new ApiError("The selected subscription plan could not be found.", 404);
        }
    } catch (e: any) {
        if (e instanceof ApiError) throw e;
        console.error("Could not fetch plan pricing details:", e);
        throw new ApiError("Unable to load plan details. Please try again.", 500);
    }

    let normalizedCouponCode: string | null = null;
    if (couponCode && String(couponCode).trim()) {
        normalizedCouponCode = String(couponCode).trim().toUpperCase();
        const coupon = await db.subscriptionCoupon.findUnique({
            where: { code: normalizedCouponCode }
        });

        if (!coupon) {
            throw new ApiError("The entered coupon code is invalid.", 404);
        }

        if (!coupon.isActive) {
            throw new ApiError("This coupon code has expired or is no longer active.", 400);
        }

        if (coupon.planId && coupon.planId !== planId) {
            throw new ApiError("This coupon is not applicable to the selected subscription plan.", 400);
        }

        const isCategoryMatch =
            !coupon.category ||
            coupon.category === "BOTH" ||
            plan.category === "BOTH" ||
            coupon.category === plan.category;

        if (!isCategoryMatch) {
            throw new ApiError(`This coupon is only valid for ${coupon.category} subscription plans.`, 400);
        }

        if (coupon.maxUsage > 0 && coupon.currentUsage >= coupon.maxUsage) {
            throw new ApiError("This coupon has reached its maximum usage limit.", 400);
        }

        let discount = 0;
        if (coupon.discountPercentage) {
            discount = (priceAmount * coupon.discountPercentage) / 100;
        } else if (coupon.discountAmount) {
            discount = coupon.discountAmount;
        }

        discount = Math.min(discount, priceAmount);
        priceAmount = Math.max(0, priceAmount - discount);
    }

    return { plan, priceAmount, normalizedCouponCode };
}

function signOnboardingPaymentToken(payload: OnboardingPaymentTokenPayload): string {
    return jwt.sign(payload, getSigningSecret(), {
        algorithm: "HS256",
        expiresIn: "7d",
    });
}

export function verifyOnboardingPaymentToken(token: string): OnboardingPaymentTokenPayload {
    const decoded = jwt.verify(token, getSigningSecret(), {
        algorithms: ["HS256"],
    }) as OnboardingPaymentTokenPayload;
    if (!decoded || decoded.type !== "SELLER_ONBOARDING_SUB" || !decoded.planId || !decoded.razorpayPaymentId) {
        throw new ApiError("Invalid or expired subscription payment token. Please complete Step 1 payment again.", 400);
    }
    return decoded;
}

export const createOnboardingSubscriptionOrder = async (req: Request) => {
    const body = await req.json();
    const { planId, couponCode } = body;

    const { plan, priceAmount, normalizedCouponCode } = await resolvePlanPricingAndCoupon(planId, couponCode);
    const planSummary = {
        id: plan.id,
        name: plan.name,
        price: Number(plan.price),
        durationMonths: Number(plan.durationMonths) || 1,
        category: plan.category || "BOTH",
    };

    if (priceAmount <= 0) {
        const shortFreeId = crypto.randomBytes(6).toString("hex");
        const orderId = `free_pre_${shortFreeId}`;
        const paymentId = `free_pay_pre_${shortFreeId}`;
        const preRegPaymentToken = signOnboardingPaymentToken({
            type: "SELLER_ONBOARDING_SUB",
            planId: plan.id,
            planName: plan.name,
            planCategory: plan.category || "BOTH",
            durationMonths: Number(plan.durationMonths) || 1,
            couponCode: normalizedCouponCode,
            amountPaid: 0,
            razorpayOrderId: orderId,
            razorpayPaymentId: paymentId,
        });

        return {
            isFree: true,
            orderId,
            paymentId,
            amount: 0,
            plan: planSummary,
            preRegPaymentToken,
            message: "100% discount applied! Proceed to complete your seller profile.",
        };
    }

    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID || "",
        key_secret: process.env.RAZORPAY_KEY_SECRET || "",
    });

    const receiptId = `onb_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`.substring(0, 39);
    const order = await razorpay.orders.create({
        amount: Math.round(priceAmount * 100),
        currency: "INR",
        receipt: receiptId,
        notes: {
            flow: "SELLER_ONBOARDING",
            planId: plan.id,
            couponCode: normalizedCouponCode || "",
        },
    });

    if (!order) {
        throw new ApiError("Failed to initiate payment gateway order. Please try again.", 500);
    }

    return {
        orderId: order.id,
        amount: priceAmount,
        key: process.env.RAZORPAY_KEY_ID,
        plan: planSummary,
    };
};

export const verifyOnboardingSubscriptionPayment = async (req: Request) => {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw new ApiError("Payment verification details are incomplete.", 400);
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
        throw new ApiError("Payment gateway configuration error.", 500);
    }

    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "hex");
    const receivedBuf = Buffer.from(String(razorpay_signature), "hex");
    if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
        throw new ApiError("Payment signature verification failed. Please try again.", 400);
    }

    const existingSub = await db.subscription.findFirst({
        where: {
            OR: [
                { razorpayOrderId: razorpay_order_id },
                { razorpayPaymentId: razorpay_payment_id },
            ],
        },
    });
    if (existingSub) {
        throw new ApiError("This payment has already been linked to a seller account.", 409);
    }

    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID || "",
        key_secret: secret,
    });
    const order: any = await razorpay.orders.fetch(razorpay_order_id);
    const planId = order?.notes?.planId;
    const couponCode = order?.notes?.couponCode || null;

    if (!planId) {
        throw new ApiError("Invalid payment format: Subscription Plan ID missing.", 400);
    }

    const plan = await db.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) {
        throw new ApiError("The requested subscription plan is no longer available.", 404);
    }

    const amountPaid = order?.amount ? Number(order.amount) / 100 : Number(plan.price);
    const durationMonths = Number(plan.durationMonths) || 1;
    const planCategory = plan.category || "BOTH";

    const preRegPaymentToken = signOnboardingPaymentToken({
        type: "SELLER_ONBOARDING_SUB",
        planId: plan.id,
        planName: plan.name,
        planCategory,
        durationMonths,
        couponCode: couponCode ? String(couponCode).toUpperCase() : null,
        amountPaid,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
    });

    return {
        verified: true,
        preRegPaymentToken,
        paymentSummary: {
            planId: plan.id,
            planName: plan.name,
            planCategory,
            durationMonths,
            amountPaid,
            couponCode: couponCode ? String(couponCode).toUpperCase() : null,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
        },
    };
};

export const createSubscriptionOrder = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to purchase a subscription.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    const sellerProfile = await db.sellerProfile.findUnique({
        where: { userId: session.user.id }
    });

    if (!sellerProfile) {
        throw new ApiError("Seller profile could not be found. Please complete your registration.", 404);
    }

    if (sellerProfile.verificationStatus !== "APPROVED") {
        throw new ApiError("Your seller profile must be approved by admin before purchasing a subscription.", 403);
    }

    const body = await req.json();
    const { planId, couponCode } = body;

    const { plan, priceAmount, normalizedCouponCode } = await resolvePlanPricingAndCoupon(planId, couponCode);

    // When 100% coupon is applied (amount is 0), bypass Razorpay and activate directly
    if (priceAmount <= 0) {
        const durationMonths = plan.durationMonths || 1;
        const planCategory = plan.category || "BOTH";

        const latestActiveSub = await db.subscription.findFirst({
            where: {
                sellerId: sellerProfile.id,
                status: "ACTIVE",
                validUntil: {
                    gt: new Date()
                },
                plan: {
                    category: {
                        in: planCategory === "BOTH" ? ["FOOD", "PROPERTY", "BOTH"] : [planCategory, "BOTH"]
                    }
                }
            },
            orderBy: {
                validUntil: "desc"
            }
        });

        const baseDate = latestActiveSub ? new Date(latestActiveSub.validUntil) : new Date();
        const validUntil = new Date(baseDate);
        validUntil.setMonth(validUntil.getMonth() + durationMonths);

        const shortFreeId = crypto.randomBytes(6).toString("hex");
        const newSubscription = await (db as any).subscription.create({
            data: {
                sellerId: sellerProfile.id,
                planId: planId,
                status: "ACTIVE",
                amount: 0,
                validUntil: validUntil,
                razorpayOrderId: `free_${shortFreeId}`,
                razorpayPaymentId: `free_pay_${shortFreeId}`,
                appliedCoupon: couponCode ? couponCode.toUpperCase() : null
            }
        });

        // Update seller businessCategory and verification statuses if applicable
        let targetCategory = sellerProfile.businessCategory;

        if (planCategory === "BOTH") {
            targetCategory = "BOTH";
        } else if (planCategory === "FOOD" && sellerProfile.businessCategory === "PROPERTY") {
            targetCategory = "BOTH";
        } else if (planCategory === "PROPERTY" && sellerProfile.businessCategory === "FOOD") {
            targetCategory = "BOTH";
        }

        const updateData: any = {};
        if (targetCategory !== sellerProfile.businessCategory) {
            updateData.businessCategory = targetCategory;
        }

        if (sellerProfile.verificationStatus === "APPROVED") {
            if ((planCategory === "FOOD" || planCategory === "BOTH") && sellerProfile.foodVerificationStatus !== "APPROVED") {
                updateData.foodVerificationStatus = "APPROVED";
            }
            if ((planCategory === "PROPERTY" || planCategory === "BOTH") && sellerProfile.propertyVerificationStatus !== "APPROVED") {
                updateData.propertyVerificationStatus = "APPROVED";
            }
        }

        if (Object.keys(updateData).length > 0) {
            await db.sellerProfile.update({
                where: { id: sellerProfile.id },
                data: updateData
            });
        }

        // If a coupon was used, safely increment its usage count
        if (couponCode) {
            try {
                await db.subscriptionCoupon.update({
                    where: { code: couponCode.toUpperCase() },
                    data: { currentUsage: { increment: 1 } }
                });
            } catch (e) {
                console.error("Failed to increment coupon usage:", e);
            }
        }

        try {
            if (session.user.email) {
                sendSellerSubscriptionInvoiceEmail({
                    sellerName: session.user.name,
                    sellerEmail: session.user.email,
                    businessName: sellerProfile.businessName || "Your Kitchen",
                    planName: plan.name,
                    planCategory: plan.category || "General",
                    amountPaid: 0,
                    invoiceNumber: `INV-${newSubscription.id.substring(0, 8).toUpperCase()}`,
                    invoiceDate: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                    validUntil: validUntil.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                    paymentId: "100% Coupon (Free)",
                }).catch((err) => console.error("[EmailService] Failed to send subscription invoice email:", err));
            }
        } catch (e) {
            console.error("Error dispatching subscription invoice email:", e);
        }

        return {
            isFree: true,
            orderId: `free_${shortFreeId}`,
            amount: 0,
            message: "100% discount applied! Subscription activated successfully.",
            subscription: newSubscription
        };
    }

    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID || "",
        key_secret: process.env.RAZORPAY_KEY_SECRET || "",
    });

    const receiptId = `r_${sellerProfile.id.substring(0, 8)}_${Date.now()}`.substring(0, 39);
    const options = {
        amount: Math.round(priceAmount * 100),
        currency: "INR",
        receipt: receiptId,
        notes: { planId: planId, couponCode: couponCode ? couponCode.toUpperCase() : "" }
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
        throw new ApiError("Failed to initiate payment gateway order. Please try again.", 500);
    }

    return {
        orderId: order.id,
        amount: priceAmount,
        key: process.env.RAZORPAY_KEY_ID
    };
};

export const verifySubscriptionPayment = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to verify your subscription payment.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amountPaid } = body;

    const sellerProfile = await db.sellerProfile.findUnique({
        where: { userId: session.user.id }
    });

    if (!sellerProfile) {
        throw new ApiError("Seller profile could not be found.", 404);
    }

    // If order was a free order (100% coupon)
    if (razorpay_order_id && razorpay_order_id.startsWith("free_")) {
        const existingSub = await db.subscription.findFirst({
            where: {
                sellerId: sellerProfile.id,
                razorpayOrderId: razorpay_order_id
            }
        });
        if (existingSub) {
            return { subscription: existingSub, message: "Subscription activated successfully." };
        }
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        throw new ApiError("Payment verification details are incomplete.", 400);
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
        throw new ApiError("Payment gateway configuration error.", 500);
    }
    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "hex");
    const receivedBuf = Buffer.from(razorpay_signature, "hex");
    if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
        throw new ApiError("Payment signature verification failed. Please try again.", 400);
    }

    const razorpay = new (require("razorpay"))({
        key_id: process.env.RAZORPAY_KEY_ID || "",
        key_secret: process.env.RAZORPAY_KEY_SECRET || "",
    });
    const order = await razorpay.orders.fetch(razorpay_order_id);
    const planId = order?.notes?.planId;
    const couponCode = order?.notes?.couponCode;

    if (!planId) {
        throw new ApiError("Invalid payment format: Subscription Plan ID missing.", 400);
    }

    const plan = await db.subscriptionPlan.findUnique({
        where: { id: planId }
    });
    if (!plan) {
        throw new ApiError("The requested subscription plan is no longer available.", 404);
    }

    const durationMonths = plan.durationMonths || 1;
    const planCategory = plan.category || "BOTH";

    // Find the latest active subscription for the same category to stack/extend validity
    const latestActiveSub = await db.subscription.findFirst({
        where: {
            sellerId: sellerProfile.id,
            status: "ACTIVE",
            validUntil: {
                gt: new Date()
            },
            plan: {
                category: {
                    in: planCategory === "BOTH" ? ["FOOD", "PROPERTY", "BOTH"] : [planCategory, "BOTH"]
                }
            }
        },
        orderBy: {
            validUntil: "desc"
        }
    });

    const baseDate = latestActiveSub ? new Date(latestActiveSub.validUntil) : new Date();
    const validUntil = new Date(baseDate);
    validUntil.setMonth(validUntil.getMonth() + durationMonths);

    const newSubscription = await (db as any).subscription.create({
        data: {
            sellerId: sellerProfile.id,
            planId: planId,
            status: "ACTIVE",
            amount: parseFloat(amountPaid) || plan.price,
            validUntil: validUntil,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            appliedCoupon: couponCode || null
        }
    });

    // Update seller businessCategory and verification statuses if applicable
    let targetCategory = sellerProfile.businessCategory;

    if (planCategory === "BOTH") {
        targetCategory = "BOTH";
    } else if (planCategory === "FOOD" && sellerProfile.businessCategory === "PROPERTY") {
        targetCategory = "BOTH";
    } else if (planCategory === "PROPERTY" && sellerProfile.businessCategory === "FOOD") {
        targetCategory = "BOTH";
    }

    const updateData: any = {};
    if (targetCategory !== sellerProfile.businessCategory) {
        updateData.businessCategory = targetCategory;
    }

    if (sellerProfile.verificationStatus === "APPROVED") {
        if ((planCategory === "FOOD" || planCategory === "BOTH") && sellerProfile.foodVerificationStatus !== "APPROVED") {
            updateData.foodVerificationStatus = "APPROVED";
        }
        if ((planCategory === "PROPERTY" || planCategory === "BOTH") && sellerProfile.propertyVerificationStatus !== "APPROVED") {
            updateData.propertyVerificationStatus = "APPROVED";
        }
    }

    if (Object.keys(updateData).length > 0) {
        await db.sellerProfile.update({
            where: { id: sellerProfile.id },
            data: updateData
        });
    }

    // If a coupon was used, safely increment its usage count
    if (couponCode) {
        try {
            await db.subscriptionCoupon.update({
                where: { code: couponCode.toUpperCase() },
                data: { currentUsage: { increment: 1 } }
            });
        } catch (e) {
            console.error("Failed to increment coupon usage:", e);
        }
    }

    try {
        if (session.user.email) {
            sendSellerSubscriptionInvoiceEmail({
                sellerName: session.user.name,
                sellerEmail: session.user.email,
                businessName: sellerProfile.businessName || "Your Kitchen",
                planName: plan.name,
                planCategory: plan.category || "General",
                amountPaid: parseFloat(amountPaid) || plan.price,
                invoiceNumber: `INV-${newSubscription.id.substring(0, 8).toUpperCase()}`,
                invoiceDate: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                validUntil: validUntil.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
                paymentId: razorpay_payment_id,
            }).catch((err) => console.error("[EmailService] Failed to send subscription invoice email:", err));
        }
    } catch (e) {
        console.error("Error dispatching subscription invoice email:", e);
    }

    return { subscription: newSubscription };
};
