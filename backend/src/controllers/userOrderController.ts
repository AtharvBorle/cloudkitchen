import { restoreOrderAddonsStock } from "@/lib/addon-inventory";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { revalidateTag } from "next/cache";
import Razorpay from "razorpay";
import crypto from "crypto";
import { emitOrderCreated, emitOrderCancelled, emitOrderUpdated } from "@/lib/realtime-events";
import { calculateDistanceKm, getPincodeCoordinates, MAX_DELIVERY_RADIUS_KM } from "@/lib/geo-distance";
import { isItemAvailableNow } from "@/lib/item-timing";
import { cancelExpiredOrder, isOrderExpired, revertCouponUsageFloorZero } from "@/lib/order-expiry";
import { enrichOrderWithEta, getOrInitOrderTimer, OrderTimerData } from "@/lib/order-eta";
import { sendOrderPlacedNotification, sendOrderStatusNotification, sendRefundInitiatedEmail } from "@/lib/emailService";
import { sendCouponExpiryReport } from "@/lib/subscriptionNotificationService";
import { calculateOrderTax } from "@/lib/tax-calculator";
import {
    commitXpCoupon,
    emitAndSaveOrderPurchaseEvent,
    isCrossPlatformCouponCode,
    mergeNeoPaceMetaIntoTaxBreakdown,
    NeoPaceApiError,
    normalizeMobile,
    parseNeoPaceOrderMeta,
    releaseXpCoupon,
    reserveXpCoupon,
    resolveFoodItemCategoryName,
    toMinorUnits,
    validateXpCoupon,
} from "@/lib/neopace-coupon-client";

export const validateDeliveryCoverage = async ({
    sellerProfile,
    userId,
    addressId,
    deliveryAddress,
    latitude,
    longitude,
    pincode,
}: {
    sellerProfile: any;
    userId: string;
    addressId?: string | null;
    deliveryAddress?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    pincode?: string | null;
}) => {
    const sellerLat = sellerProfile.latitude ?? getPincodeCoordinates(sellerProfile.user?.pincode)?.lat ?? null;
    const sellerLng = sellerProfile.longitude ?? getPincodeCoordinates(sellerProfile.user?.pincode)?.lng ?? null;
    const maxRadiusKm = sellerProfile.deliveryRadiusKm || MAX_DELIVERY_RADIUS_KM; // 5.0 km default

    let customerLat: number | null = null;
    let customerLng: number | null = null;
    let userPincode: string | null = null;

    // 1. If explicit saved address ID provided, look up saved address
    if (addressId) {
        const savedAddress = await db.address.findFirst({
            where: { id: addressId, userId }
        });
        if (savedAddress) {
            userPincode = savedAddress.pincode ? savedAddress.pincode.trim() : null;
            if (savedAddress.latitude != null && savedAddress.longitude != null && !isNaN(Number(savedAddress.latitude)) && !isNaN(Number(savedAddress.longitude))) {
                customerLat = Number(savedAddress.latitude);
                customerLng = Number(savedAddress.longitude);
            } else if (userPincode) {
                const pinCoords = getPincodeCoordinates(userPincode);
                if (pinCoords) {
                    customerLat = pinCoords.lat;
                    customerLng = pinCoords.lng;
                }
            }
        }
    }

    // 2. If coordinates passed directly from client
    if (customerLat === null || customerLng === null) {
        if (latitude != null && longitude != null && !isNaN(Number(latitude)) && !isNaN(Number(longitude))) {
            customerLat = Number(latitude);
            customerLng = Number(longitude);
        }
    }

    // 3. If explicit pincode passed or found in deliveryAddress string
    if (!userPincode && pincode) {
        userPincode = String(pincode).replace(/\D/g, "").slice(0, 6);
    }
    if (!userPincode && deliveryAddress) {
        const pinMatch = deliveryAddress.match(/\b\d{6}\b/);
        if (pinMatch) {
            userPincode = pinMatch[0];
        }
    }

    // 4. Try matching user's saved addresses if deliveryAddress text is provided
    if ((customerLat === null || customerLng === null) && deliveryAddress && userId) {
        const userSavedAddresses = await db.address.findMany({
            where: { userId }
        });
        for (const addr of userSavedAddresses) {
            const cleanDelivery = deliveryAddress.toLowerCase();
            if (
                (addr.street && cleanDelivery.includes(addr.street.toLowerCase())) ||
                (addr.pincode && cleanDelivery.includes(addr.pincode))
            ) {
                if (addr.latitude != null && addr.longitude != null && !isNaN(Number(addr.latitude)) && !isNaN(Number(addr.longitude))) {
                    customerLat = Number(addr.latitude);
                    customerLng = Number(addr.longitude);
                    userPincode = addr.pincode;
                    break;
                } else if (addr.pincode) {
                    const pinCoords = getPincodeCoordinates(addr.pincode);
                    if (pinCoords) {
                        customerLat = pinCoords.lat;
                        customerLng = pinCoords.lng;
                        userPincode = addr.pincode;
                        break;
                    }
                }
            }
        }
    }

    // 5. If pincode is known and coordinates still null, get from PINCODE_COORDINATES
    if ((customerLat === null || customerLng === null) && userPincode) {
        const pinCoords = getPincodeCoordinates(userPincode);
        if (pinCoords) {
            customerLat = pinCoords.lat;
            customerLng = pinCoords.lng;
        }
    }

    // 6. Only fallback to defaultAddress / user profile pincode if NO delivery address or pincode was specified at all
    if (customerLat === null && customerLng === null && !userPincode && !deliveryAddress) {
        const defaultAddress = await db.address.findFirst({
            where: { userId, isDefault: true }
        });
        if (defaultAddress) {
            userPincode = defaultAddress.pincode ? defaultAddress.pincode.trim() : null;
            if (defaultAddress.latitude != null && defaultAddress.longitude != null && !isNaN(Number(defaultAddress.latitude)) && !isNaN(Number(defaultAddress.longitude))) {
                customerLat = Number(defaultAddress.latitude);
                customerLng = Number(defaultAddress.longitude);
            }
        }
        if (!userPincode) {
            const dbUser = await db.user.findUnique({ where: { id: userId }, select: { pincode: true } });
            userPincode = dbUser?.pincode ? dbUser.pincode.trim() : null;
        }
        if ((customerLat === null || customerLng === null) && userPincode) {
            const pinCoords = getPincodeCoordinates(userPincode);
            if (pinCoords) {
                customerLat = pinCoords.lat;
                customerLng = pinCoords.lng;
            }
        }
    }

    // Check Distance & Enforce Delivery Radius
    if (customerLat !== null && customerLng !== null && sellerLat !== null && sellerLng !== null) {
        const distanceKm = calculateDistanceKm(customerLat, customerLng, sellerLat, sellerLng);
        if (distanceKm > maxRadiusKm) {
            throw new ApiError(
                `This address is outside the delivery area. Your delivery location is ${distanceKm} km away, which exceeds the maximum delivery radius of ${maxRadiusKm} km. Please select a valid delivery address within the coverage area.`,
                400
            );
        }
    } else if (userPincode && sellerProfile.user?.pincode) {
        const userPinCoords = getPincodeCoordinates(userPincode);
        const sellerPinCoords = getPincodeCoordinates(sellerProfile.user.pincode);
        if (userPinCoords && sellerPinCoords) {
            const pinDistance = calculateDistanceKm(userPinCoords.lat, userPinCoords.lng, sellerPinCoords.lat, sellerPinCoords.lng);
            if (pinDistance > maxRadiusKm) {
                throw new ApiError(
                    `This address is outside the delivery area. Your delivery pincode (${userPincode}) is ${pinDistance} km away, which exceeds the maximum delivery radius of ${maxRadiusKm} km. Please select a valid delivery address within the coverage area.`,
                    400
                );
            }
        }
    }
};

export const initiateOrderPayment = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to proceed with payment.", 401);
    }
    if (session.user.role !== "USER") {
        throw new ApiError("Access denied. Customer account required to place orders.", 403);
    }

    const {
        totalAmount,
        sellerId,
        items,
        addressId,
        deliveryAddress,
        latitude,
        longitude,
        pincode,
        appliedCouponId,
        couponCode,
        customerPhone,
        hasNativeDiscount = false,
        checkoutSessionId,
    } = await req.json();
    if (!totalAmount || Number(totalAmount) <= 0) {
        throw new ApiError("Invalid total amount", 400);
    }

    let seller = null;
    if (sellerId) {
        seller = await db.sellerProfile.findFirst({
            where: {
                OR: [
                    { id: sellerId },
                    { trackingId: sellerId },
                    { userId: sellerId }
                ]
            },
            include: { user: true }
        });
        if (seller && (seller.isOnline === false || seller.user?.isActive === false)) {
            throw new ApiError("This kitchen is currently unavailable. Please try another kitchen.", 400);
        }
        if (seller) {
            await validateDeliveryCoverage({
                sellerProfile: seller,
                userId: session.user.id,
                addressId,
                deliveryAddress,
                latitude,
                longitude,
                pincode,
            });
        }
    }

    // Validate cart items availability and stock before initiating payment
    if (Array.isArray(items) && items.length > 0) {
        const aggregatedQuantities = new Map<string, { quantity: number; name: string }>();
        for (const cartItem of items) {
            const foodItemId = cartItem.foodItemId || (typeof cartItem.id === "string" && cartItem.id.includes("_") ? cartItem.id.split("_")[0] : cartItem.id);
            if (!foodItemId) continue;
            const current = aggregatedQuantities.get(foodItemId) || { quantity: 0, name: cartItem.name || "Item" };
            current.quantity += (cartItem.quantity || 1);
            aggregatedQuantities.set(foodItemId, current);
        }

        for (const [foodItemId, { quantity, name }] of aggregatedQuantities.entries()) {
            const foodItem = await db.foodItem.findUnique({ where: { id: foodItemId } }).catch(() => null);

            if (!foodItem) {
                throw new ApiError(`"${name}" is no longer available or has been removed by the kitchen. Please update your cart.`, 400);
            }

            if (seller && foodItem.sellerId !== seller.id && foodItem.sellerId !== seller.userId) {
                throw new ApiError(`"${name}" belongs to a different kitchen. Please update your cart.`, 400);
            }

            if (!foodItem.isAvailable) {
                throw new ApiError(`"${name}" is currently unavailable. Please update your cart.`, 400);
            }

            const availability = isItemAvailableNow(foodItem);
            if (!availability.isAvailable) {
                throw new ApiError(`"${name}" is currently outside available ordering hours (${availability.reason}). Please update your cart.`, 400);
            }

            if (foodItem.stockQuantity !== -1 && foodItem.stockQuantity < quantity) {
                throw new ApiError(`Not enough stock for "${name}". Only ${foodItem.stockQuantity} left.`, 400);
            }
        }
    }

    const key_id = process.env.RAZORPAY_KEY_ID || "";
    const key_secret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!key_id || !key_secret) {
        throw new ApiError("Payment gateway configuration missing", 500);
    }

    // PART 4.2 — If an XP-* cross-platform coupon is applied, reserve lock BEFORE creating Razorpay order.
    const pendingXpCode = String(couponCode || appliedCouponId || "").trim().toUpperCase();
    let xpReservationId: string | null = null;
    let xpDiscountAmount = 0;

    if (isCrossPlatformCouponCode(pendingXpCode)) {
        const dbUser = await db.user.findUnique({ where: { id: session.user.id }, select: { phone: true } }).catch(() => null);
        const canonicalUserId = normalizeMobile(customerPhone || dbUser?.phone);
        if (!canonicalUserId || canonicalUserId.length < 10) {
            throw new ApiError("A valid 10-digit mobile number is required to redeem a cross-platform coupon.", 400);
        }

        const rawItems: any[] = Array.isArray(items) ? items : [];
        const foodIds = Array.from(
            new Set(
                rawItems
                    .map((it) => {
                        const raw = String(it.foodItemId || it.id || "");
                        return raw.includes("_") ? raw.split("_")[0] : raw;
                    })
                    .filter(Boolean)
            )
        );
        const dbFoods = foodIds.length
            ? await db.foodItem.findMany({
                  where: { id: { in: foodIds } },
                  include: {
                      foodCategory: { select: { name: true } },
                      category: { select: { name: true } },
                  },
              })
            : [];
        const foodMap = new Map<string, any>();
        dbFoods.forEach((f) => foodMap.set(f.id, f));

        const cartItems = rawItems.map((it) => {
            const rawId = String(it.foodItemId || it.id || "");
            const baseId = rawId.includes("_") ? rawId.split("_")[0] : rawId;
            const dbItem = foodMap.get(baseId);
            const qty = Math.max(1, Math.floor(Number(it.quantity || it.qty || 1)));
            const unitPrice = Number(dbItem?.price ?? it.price ?? 0);
            return {
                external_item_id: baseId || rawId || "unknown",
                category: dbItem ? resolveFoodItemCategoryName(dbItem) : resolveFoodItemCategoryName(it),
                unit_price_minor: toMinorUnits(unitPrice),
                quantity: qty,
            };
        });

        const sessionKey = String(checkoutSessionId || `${session.user.id}_${Date.now()}`);
        try {
            const resv = await reserveXpCoupon({
                code: pendingXpCode,
                canonical_user_id: canonicalUserId,
                has_native_discount: Boolean(hasNativeDiscount),
                cart_items: cartItems,
                external_order_id: `pending_${sessionKey}`,
                idempotency_key: `neocloudbites_res_${sessionKey}`,
            });
            xpReservationId = resv.reservationId;
            xpDiscountAmount = Math.round((resv.discountAmountMinor / 100) * 100) / 100;
        } catch (err: any) {
            if (err instanceof NeoPaceApiError) {
                throw new ApiError(err.message, err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 400);
            }
            throw new ApiError(err?.message || "Failed to reserve cross-platform coupon.", 400);
        }
    }

    const razorpay = new Razorpay({ key_id, key_secret });

    try {
        const rzpOrder = await razorpay.orders.create({
            amount: Math.round(Number(totalAmount) * 100), // in paise
            currency: "INR",
            receipt: `rcpt_${Date.now().toString().slice(-10)}`,
            notes: {
                userId: session.user.id,
                sellerId: sellerId || "",
                ...(xpReservationId ? { xpReservationId, xpCouponCode: pendingXpCode } : {}),
            }
        });

        return {
            razorpayOrderId: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            keyId: key_id,
            ...(xpReservationId ? { xpReservationId, xpDiscountAmount, xpCouponCode: pendingXpCode } : {}),
        };
    } catch (error: any) {
        if (xpReservationId) {
            releaseXpCoupon(xpReservationId).catch(() => {});
        }
        console.error("Razorpay order creation error:", error);
        throw new ApiError("Failed to initiate online payment: " + (error?.message || ""), 500);
    }
};

export const createOrder = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to place your order.", 401);
    }
    if (session.user.role !== "USER") {
        throw new ApiError("Access denied. Customer account required to place orders.", 403);
    }

    const {
        sellerId,
        items,
        totalAmount,
        deliveryAddress,
        customerPhone,
        paymentMethod,
        appliedCouponId,
        addressId,
        addressType,
        latitude,
        longitude,
        pincode,
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        xpReservationId: incomingXpReservationId,
        checkoutSessionId: incomingCheckoutSessionId,
        hasNativeDiscount: incomingHasNativeDiscount = false,
    } = await req.json();

    if (!sellerId || !items || !Array.isArray(items) || items.length === 0 || totalAmount === undefined) {
        throw new ApiError("Missing required fields", 400);
    }

    const parsedTotal = Number(totalAmount);
    if (!Number.isFinite(parsedTotal) || parsedTotal < 0) {
        throw new ApiError("Invalid order total amount provided.", 400);
    }

    for (const item of items) {
        const qty = Number(item.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
            throw new ApiError("Invalid item quantity provided.", 400);
        }
        if (typeof item.price === "number" && (!Number.isFinite(item.price) || item.price < 0)) {
            throw new ApiError("Invalid item price provided.", 400);
        }
    }

    // For online payments: validate Razorpay transaction signature BEFORE creating order in DB (when totalAmount > 0)
    const isOnlinePayment = paymentMethod === "ONLINE";
    if (isOnlinePayment && Number(totalAmount) > 0) {
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            throw new ApiError("Missing online payment verification details", 400);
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
            throw new ApiError("Payment verification failed: Invalid transaction signature", 400);
        }

        // Idempotency / transaction recovery check if order was already created before a browser refresh
        const existingOrder = await db.order.findFirst({
            where: {
                OR: [
                    { razorpayPaymentId: razorpay_payment_id },
                    { razorpayOrderId: razorpay_order_id }
                ]
            },
            include: {
                seller: true
            }
        });

        if (existingOrder) {
            return {
                order: existingOrder,
                alreadyCreated: true,
                recovered: true
            };
        }
    }

    const dbUser = await db.user.findUnique({ where: { id: session.user.id } });
    if (!dbUser) throw new ApiError("User not found", 404);

    let sellerProfile = await db.sellerProfile.findFirst({
        where: {
            OR: [
                { id: sellerId },
                { trackingId: sellerId },
                { userId: sellerId }
            ]
        },
        include: {
            user: true,
            servedPincodes: true,
            subscriptions: {
                where: { status: "ACTIVE" },
                include: { plan: true }
            }
        }
    });

    if (!sellerProfile) {
        sellerProfile = await db.sellerProfile.findFirst({
            where: { verificationStatus: "APPROVED" },
            include: {
                user: true,
                servedPincodes: true,
                subscriptions: {
                    where: { status: "ACTIVE" },
                    include: { plan: true }
                }
            }
        }) || await db.sellerProfile.findFirst({
            include: {
                user: true,
                servedPincodes: true,
                subscriptions: {
                    where: { status: "ACTIVE" },
                    include: { plan: true }
                }
            }
        });
    }

    if (!sellerProfile || sellerProfile.user?.isActive === false) throw new ApiError("This kitchen is currently unavailable. Please try another kitchen.", 404);
    if (sellerProfile.isOnline === false) {
        throw new ApiError("This kitchen is currently unavailable. Please try another kitchen.", 400);
    }

    const now = new Date();
    const hasActiveFoodSub = sellerProfile.subscriptions?.some((sub: any) => 
        sub.status === "ACTIVE" && 
        (sub.validUntil === null || new Date(sub.validUntil) > now) &&
        (sub.plan?.category === "FOOD" || sub.plan?.category === "BOTH")
    );

    if (!hasActiveFoodSub && sellerProfile.verificationStatus !== "APPROVED") {
        throw new ApiError("This store is currently not accepting orders (No active subscription).", 400);
    }

    // --- Coupon Validation Logic (XP-* routed to NeoPace, native coupons 100% unchanged) ---
    let validatedCoupon: any = null;
    let effectiveCouponDiscount = 0;
    const isXpCouponOrder = isCrossPlatformCouponCode(appliedCouponId);
    const normalizedXpCode = isXpCouponOrder ? String(appliedCouponId).trim().toUpperCase() : "";
    let activeXpReservationId: string | null = incomingXpReservationId ? String(incomingXpReservationId).trim() : null;
    let xpDiscountMinor = 0;

    if (isXpCouponOrder) {
        const canonicalUserId = normalizeMobile(
            (customerPhone && customerPhone !== "N/A" ? customerPhone : null) || dbUser.phone
        );
        if (!canonicalUserId || canonicalUserId.length < 10) {
            throw new ApiError("A valid 10-digit mobile number is required to apply this cross-platform coupon.", 400);
        }

        const xpFoodIds = Array.from(
            new Set(
                items
                    .map((it: any) => {
                        const raw = String(it.foodItemId || it.id || "");
                        return raw.includes("_") ? raw.split("_")[0] : raw;
                    })
                    .filter(Boolean)
            )
        ) as string[];
        const xpDbFoods = xpFoodIds.length
            ? await db.foodItem.findMany({
                  where: { id: { in: xpFoodIds } },
                  include: {
                      foodCategory: { select: { name: true } },
                      category: { select: { name: true } },
                  },
              })
            : [];
        const xpFoodMap = new Map<string, any>();
        xpDbFoods.forEach((f) => xpFoodMap.set(f.id, f));

        const xpCartItems = items.map((it: any) => {
            const rawId = String(it.foodItemId || it.id || "");
            const baseId = rawId.includes("_") ? rawId.split("_")[0] : rawId;
            const dbItem = xpFoodMap.get(baseId);
            const qty = Math.max(1, Math.floor(Number(it.quantity || it.qty || 1)));
            const unitPrice = Number(dbItem?.price ?? it.price ?? 0);
            return {
                external_item_id: baseId || rawId || "unknown",
                category: dbItem ? resolveFoodItemCategoryName(dbItem) : resolveFoodItemCategoryName(it),
                unit_price_minor: toMinorUnits(unitPrice),
                quantity: qty,
            };
        });

        try {
            if (!activeXpReservationId) {
                // COD / 100%-off flow without prior initiateOrderPayment reservation
                const sessionKey = String(incomingCheckoutSessionId || `${session.user.id}_${Date.now()}`);
                const resv = await reserveXpCoupon({
                    code: normalizedXpCode,
                    canonical_user_id: canonicalUserId,
                    has_native_discount: Boolean(incomingHasNativeDiscount),
                    cart_items: xpCartItems,
                    external_order_id: `pending_${sessionKey}`,
                    idempotency_key: `neocloudbites_res_${sessionKey}`,
                });
                activeXpReservationId = resv.reservationId;
                xpDiscountMinor = resv.discountAmountMinor;
            } else {
                // Online flow already holds a reservation lock; compute authoritative discount
                const valRes = await validateXpCoupon({
                    code: normalizedXpCode,
                    canonical_user_id: canonicalUserId,
                    has_native_discount: Boolean(incomingHasNativeDiscount),
                    cart_items: xpCartItems,
                });
                xpDiscountMinor = valRes.discountAmountMinor;
            }
            effectiveCouponDiscount = Math.round((xpDiscountMinor / 100) * 100) / 100;
        } catch (err: any) {
            if (activeXpReservationId && !incomingXpReservationId) {
                releaseXpCoupon(activeXpReservationId).catch(() => {});
            }
            if (err instanceof NeoPaceApiError) {
                throw new ApiError(err.message, err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 400);
            }
            throw new ApiError(err?.message || "Failed to apply cross-platform coupon.", 400);
        }
    } else if (appliedCouponId) {
        validatedCoupon = await db.coupon.findFirst({
            where: {
                OR: [
                    { id: appliedCouponId },
                    { code: { equals: appliedCouponId.trim(), mode: "insensitive" } }
                ]
            }
        });
        if (!validatedCoupon) throw new ApiError("Invalid coupon selected", 400);
        if (!validatedCoupon.isActive) throw new ApiError("This coupon is no longer active", 400);

        // Expiry check
        if (!validatedCoupon.noExpiry && validatedCoupon.validUntil && new Date(validatedCoupon.validUntil) < new Date()) {
            throw new ApiError("This coupon has expired", 400);
        }

        // Seller match check
        if (validatedCoupon.appliesToSellerId && validatedCoupon.appliesToSellerId !== sellerProfile.id && validatedCoupon.appliesToSellerId !== sellerProfile.trackingId && validatedCoupon.appliesToSellerId !== sellerProfile.userId) {
            const couponSeller = await db.sellerProfile.findFirst({
                where: { OR: [{ id: validatedCoupon.appliesToSellerId }, { trackingId: validatedCoupon.appliesToSellerId }, { userId: validatedCoupon.appliesToSellerId }] },
                select: { businessName: true }
            });
            const couponKitchenName = couponSeller?.businessName ? `"${couponSeller.businessName}"` : "its specific kitchen";
            const currentKitchenName = sellerProfile.businessName ? `"${sellerProfile.businessName}"` : "this kitchen";
            throw new ApiError(`Coupon "${validatedCoupon.code}" is exclusive to ${couponKitchenName} and cannot be applied to ${currentKitchenName}.`, 400);
        }

        // Specific Item or Category check
        if (validatedCoupon.appliesToProductId) {
            const allowedKeys = String(validatedCoupon.appliesToProductId)
                .split(",")
                .map((s: string) => s.trim().toLowerCase())
                .filter(Boolean);

            if (validatedCoupon.appliesTo === "CATEGORY") {
                const itemIds = items.map((it: any) => {
                    const rawId = String(it.foodItemId || it.id || "");
                    return rawId.includes("_") ? rawId.split("_")[0] : rawId;
                }).filter(Boolean);

                const matchingFoodItems = await db.foodItem.findMany({
                    where: {
                        id: { in: itemIds },
                        OR: [
                            { foodCategoryId: { in: allowedKeys } },
                            { categoryId: { in: allowedKeys } },
                            { foodCategory: { name: { in: allowedKeys, mode: "insensitive" } } },
                            { category: { name: { in: allowedKeys, mode: "insensitive" } } }
                        ]
                    }
                });

                const matchingItemIds = new Set(matchingFoodItems.map(f => f.id.toLowerCase()));
                items.forEach((it: any) => {
                    const itemId = String(it.id || "").toLowerCase();
                    const foodItemId = String(it.foodItemId || "").toLowerCase();
                    const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
                    const catId = String(it.foodCategoryId || it.categoryId || "").toLowerCase();
                    const catName = String(it.categoryName || it.foodCategory?.name || it.category?.name || it.foodCategory || it.category || "").toLowerCase().trim();
                    const itemName = String(it.name || "").toLowerCase().trim();

                    if (allowedKeys.some(k => k === catId || k === catName || (catName && catName.includes(k)) || (k && catName && k.includes(catName)) || (itemName && itemName.includes(k)))) {
                        if (itemId) matchingItemIds.add(itemId);
                        if (foodItemId) matchingItemIds.add(foodItemId);
                        if (baseId) matchingItemIds.add(baseId);
                    }
                });

                if (matchingItemIds.size === 0) {
                    throw new ApiError(`Coupon "${validatedCoupon.code}" is only valid for items in specific categories not found in your cart.`, 400);
                }
            } else {
                // Specific Items Scope (appliesTo === "ITEMS" or specific product configured)
                const matchingFoodItemsInDb = await db.foodItem.findMany({
                    where: {
                        OR: [
                            { id: { in: allowedKeys } },
                            { name: { in: allowedKeys, mode: "insensitive" } }
                        ]
                    },
                    select: { id: true, name: true, sellerId: true }
                });

                const expandedAllowedKeys = new Set<string>(allowedKeys);
                matchingFoodItemsInDb.forEach((fi: any) => {
                    expandedAllowedKeys.add(fi.id.toLowerCase());
                    expandedAllowedKeys.add(fi.name.toLowerCase().trim());
                });

                const cartItemIds = items.map((it: any) => {
                    const raw = String(it.foodItemId || it.id || "");
                    return raw.includes("_") ? raw.split("_")[0] : raw;
                }).filter(Boolean);

                const cartFoodItemsInDb = await db.foodItem.findMany({
                    where: { id: { in: cartItemIds } },
                    select: { id: true, name: true, sellerId: true }
                });

                const cartItemNamesMap = new Map<string, string>();
                cartFoodItemsInDb.forEach((fi: any) => {
                    cartItemNamesMap.set(fi.id.toLowerCase(), fi.name.toLowerCase().trim());
                });

                const hasProduct = items.some((it: any) => {
                    const itemId = String(it.id || "").toLowerCase();
                    const foodItemId = String(it.foodItemId || "").toLowerCase();
                    const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
                    const name = String(it.name || "").toLowerCase().trim();
                    const dbName = cartItemNamesMap.get(foodItemId) || cartItemNamesMap.get(baseId) || cartItemNamesMap.get(itemId) || "";

                    return (
                        (itemId && expandedAllowedKeys.has(itemId)) ||
                        (foodItemId && expandedAllowedKeys.has(foodItemId)) ||
                        (baseId && expandedAllowedKeys.has(baseId)) ||
                        (name && expandedAllowedKeys.has(name)) ||
                        (dbName && expandedAllowedKeys.has(dbName)) ||
                        allowedKeys.some((k: string) =>
                            k === itemId ||
                            k === foodItemId ||
                            k === baseId ||
                            (name && (k === name || name.includes(k) || k.includes(name))) ||
                            (dbName && (k === dbName || dbName.includes(k) || k.includes(dbName)))
                        )
                    );
                });

                if (!hasProduct) {
                    throw new ApiError(`Coupon "${validatedCoupon.code}" is only valid on specific items not found in your cart`, 400);
                }
            }
        }

        // Customer Eligibility check (NEW_ONLY)
        if (validatedCoupon.customerEligibility === "NEW_ONLY") {
            const previousOrdersCount = await db.order.count({
                where: {
                    userId: session.user.id,
                    status: { not: "CANCELLED" }
                }
            });
            if (previousOrdersCount > 0) {
                throw new ApiError(`Coupon "${validatedCoupon.code}" is exclusively for new users on their first order.`, 400);
            }
        }

        // 1. Minimum Cart Value check
        let baseTotal = 0;
        for (const item of items) {
            baseTotal += (item.price || 0) * (item.quantity || 1);
        }

        const minCart = Number(validatedCoupon.minimumCartValue ?? (validatedCoupon as any).minOrderAmount ?? 0);
        if (minCart > 0 && baseTotal < minCart) {
            throw new ApiError(`This coupon requires a minimum cart value of ₹${minCart}. (Your cart is ₹${baseTotal})`, 400);
        }

        // 2. Max Usages Per User check
        const userLimit = validatedCoupon.perUserLimit || validatedCoupon.maxUsagesPerUser;
        if (userLimit) {
            const usageCount = await db.order.count({
                where: {
                    userId: session.user.id,
                    OR: [
                        { appliedCouponId: validatedCoupon.id },
                        { appliedCouponId: validatedCoupon.code }
                    ],
                    status: { not: "CANCELLED" }
                }
            });
            if (usageCount >= userLimit) {
                throw new ApiError(`You have already used coupon "${validatedCoupon.code}".`, 400);
            }
        }

        // 3. Max Users check
        const totalLimit = validatedCoupon.usageLimit || validatedCoupon.maxUsers;
        if (totalLimit) {
            if (validatedCoupon.currentUsersCount >= totalLimit) {
                throw new ApiError(`This coupon has reached its maximum users limit across the platform.`, 400);
            }
        }

        // 4. Category check
        if (validatedCoupon.category && validatedCoupon.category !== "BOTH" && validatedCoupon.category !== sellerProfile.businessCategory) {
            throw new ApiError(`This coupon is only valid for stores in the ${validatedCoupon.category} category.`, 400);
        }

        // 5. Flat discount amount vs eligible cart/item value check
        const isPercentage = validatedCoupon.discountType === "PERCENTAGE" || (validatedCoupon.discountPercentage && !validatedCoupon.discountAmount);
        const flatAmt = Number(validatedCoupon.discountAmount || 0);
        let eligibleSubtotal = baseTotal;
        if (validatedCoupon.appliesToProductId) {
            let matchingSubtotal = 0;
            const allowedKeys = String(validatedCoupon.appliesToProductId)
                .split(",")
                .map((s: string) => s.trim().toLowerCase())
                .filter(Boolean);

            if (validatedCoupon.appliesTo === "CATEGORY") {
                for (const it of items) {
                    const itemId = String(it.id || "").toLowerCase();
                    const foodItemId = String(it.foodItemId || "").toLowerCase();
                    const catId = String(it.foodCategoryId || it.categoryId || "").toLowerCase();
                    const catName = String(it.categoryName || it.foodCategory?.name || it.category?.name || it.foodCategory || it.category || "").toLowerCase().trim();
                    const itemName = String(it.name || "").toLowerCase().trim();

                    if (allowedKeys.some((k: string) => k === catId || k === catName || (catName && catName.includes(k)) || (k && catName && k.includes(catName)) || (itemName && itemName.includes(k)))) {
                        matchingSubtotal += (Number(it.price) || 0) * (Number(it.quantity || it.qty || 1));
                    }
                }
            } else {
                for (const it of items) {
                    const itemId = String(it.id || "").toLowerCase();
                    const foodItemId = String(it.foodItemId || "").toLowerCase();
                    const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
                    const name = String(it.name || "").toLowerCase().trim();

                    if (allowedKeys.some((k: string) => k === itemId || k === foodItemId || k === baseId || (name && (k === name || name.includes(k) || k.includes(name))))) {
                        matchingSubtotal += (Number(it.price) || 0) * (Number(it.quantity || it.qty || 1));
                    }
                }
            }
            if (matchingSubtotal > 0) {
                eligibleSubtotal = matchingSubtotal;
            }
        }

        // Calculate effective coupon discount and cap at baseTotal (allowing up to 100% discount)
        if (isPercentage) {
            const pct = Number(validatedCoupon.discountPercentage || 0);
            effectiveCouponDiscount = Math.round((eligibleSubtotal * pct) / 100);
            if (validatedCoupon.maxDiscountAmount && effectiveCouponDiscount > validatedCoupon.maxDiscountAmount) {
                effectiveCouponDiscount = validatedCoupon.maxDiscountAmount;
            }
        } else {
            effectiveCouponDiscount = flatAmt;
        }

        effectiveCouponDiscount = Math.min(effectiveCouponDiscount, baseTotal);
    }
    // --- End Coupon Validation Logic ---

    // --- Delivery Coverage & Distance Validation ---
    await validateDeliveryCoverage({
        sellerProfile,
        userId: session.user.id,
        addressId,
        deliveryAddress,
        latitude,
        longitude,
        pincode,
    });

    // 1. Aggregate item quantities by base foodItemId
    const aggregatedQuantities = new Map<string, { quantity: number; name: string }>();
    for (const cartItem of items) {
        const foodItemId = cartItem.foodItemId || (typeof cartItem.id === "string" && cartItem.id.includes("_") ? cartItem.id.split("_")[0] : cartItem.id);
        if (!foodItemId) continue;
        const current = aggregatedQuantities.get(foodItemId) || { quantity: 0, name: cartItem.name };
        current.quantity += (cartItem.quantity || 1);
        aggregatedQuantities.set(foodItemId, current);
    }

    // 2. Aggregate add-on quantities across all cart items
    const aggregatedAddons = new Map<string, { quantity: number; name: string }>();
    for (const cartItem of items) {
        const itemQty = Number(cartItem.quantity || cartItem.qty || 1);
        const addons = cartItem.selectedAddons || cartItem.addons;
        if (Array.isArray(addons)) {
            for (const addon of addons) {
                if (!addon || !addon.id) continue;
                const addonId = String(addon.id);
                const addonQty = (Number(addon.quantity) || 1) * itemQty;
                const cur = aggregatedAddons.get(addonId) || { quantity: 0, name: addon.name || "Add-on" };
                cur.quantity += addonQty;
                aggregatedAddons.set(addonId, cur);
            }
        }
    }

    // 3. Validate add-ons and cache their authoritative DB records
    const dbAddonsMap = new Map<string, any>();
    for (const [addonId, { quantity, name }] of aggregatedAddons.entries()) {
        const dbAddon = await db.addon.findUnique({ where: { id: addonId } }).catch(() => null);
        if (!dbAddon) {
            throw new ApiError(`Add-on "${name}" is no longer available. Please update your cart.`, 400);
        }
        if (dbAddon.sellerId !== sellerProfile.id && dbAddon.sellerId !== sellerProfile.userId) {
            throw new ApiError(`Add-on "${name}" belongs to a different kitchen. Please update your cart.`, 400);
        }
        if (!dbAddon.isActive) {
            throw new ApiError(`Add-on "${name}" is currently inactive. Please update your cart.`, 400);
        }
        if (dbAddon.stockQuantity === 0) {
            throw new ApiError(`Add-on "${name}" is out of stock. Please update your cart.`, 400);
        }
        if (dbAddon.stockQuantity < quantity) {
            throw new ApiError(`Not enough stock for add-on "${name}". Only ${dbAddon.stockQuantity} left.`, 400);
        }
        dbAddonsMap.set(addonId, dbAddon);
    }

    // 4. Validate FoodItems and cache their DB records
    const dbFoodItemsMap = new Map<string, any>();
    const itemUpdates: Array<{ id: string; newStock: number; isAvailable: boolean }> = [];
    for (const [foodItemId, { quantity, name }] of aggregatedQuantities.entries()) {
        const foodItem = await db.foodItem.findUnique({ where: { id: foodItemId } }).catch(() => null);

        if (!foodItem) {
            throw new ApiError(`"${name}" is no longer available or has been removed by the kitchen. Please update your cart.`, 400);
        }

        if (foodItem.sellerId !== sellerProfile.id && foodItem.sellerId !== sellerProfile.userId) {
            throw new ApiError(`"${name}" belongs to a different kitchen. Please update your cart.`, 400);
        }

        if (!foodItem.isAvailable) {
            throw new ApiError(`"${name}" is currently unavailable. Please update your cart.`, 400);
        }

        const availability = isItemAvailableNow(foodItem);
        if (!availability.isAvailable) {
            throw new ApiError(`"${name}" is currently outside available ordering hours (${availability.reason}). Please update your cart.`, 400);
        }

        if (foodItem.stockQuantity !== -1) {
            if (foodItem.stockQuantity < quantity) {
                throw new ApiError(`Not enough stock for "${name}". Only ${foodItem.stockQuantity} left.`, 400);
            }
            const newStock = Math.max(0, foodItem.stockQuantity - quantity);
            itemUpdates.push({
                id: foodItem.id,
                newStock,
                isAvailable: newStock > 0
            });
        }
        dbFoodItemsMap.set(foodItemId, foodItem);
    }

    // 5. Reconstruct items with authoritative price snapshots (never trusting client-submitted prices)
    const itemsWithAuthoritativeSnapshots = items.map((cartItem: any) => {
        const rawId = cartItem.foodItemId || (typeof cartItem.id === "string" && cartItem.id.includes("_") ? cartItem.id.split("_")[0] : cartItem.id);
        const dbFoodItem = dbFoodItemsMap.get(rawId);
        const itemQty = Number(cartItem.quantity || cartItem.qty || 1);
        const authoritativeBasePrice = dbFoodItem ? Number(dbFoodItem.price) : Number(cartItem.basePrice || cartItem.price || 0);

        const rawAddons = cartItem.selectedAddons || cartItem.addons;
        const itemAddonSnapshots: any[] = [];
        let addonsTotalPerUnit = 0;

        if (Array.isArray(rawAddons)) {
            for (const a of rawAddons) {
                if (!a || !a.id) continue;
                const dbAddon = dbAddonsMap.get(String(a.id));
                const addonPrice = dbAddon ? Number(dbAddon.price) : (Number(a.price) || 0);
                const addonQty = Math.max(1, Number(a.quantity) || 1);
                const lineTotal = addonPrice * addonQty;
                addonsTotalPerUnit += lineTotal;
                itemAddonSnapshots.push({
                    id: String(a.id),
                    name: dbAddon ? dbAddon.name : String(a.name || "Add-on"),
                    price: addonPrice,
                    quantity: addonQty,
                    lineTotal: lineTotal
                });
            }
        }

        const authoritativeUnitPrice = authoritativeBasePrice + addonsTotalPerUnit;

        return {
            ...cartItem,
            foodItemId: rawId,
            name: dbFoodItem ? dbFoodItem.name : (cartItem.name || "Item"),
            basePrice: authoritativeBasePrice,
            price: authoritativeUnitPrice,
            addonsTotal: addonsTotalPerUnit,
            selectedAddons: itemAddonSnapshots,
            quantity: itemQty
        };
    });

    const authoritativeSubtotal = itemsWithAuthoritativeSnapshots.reduce((acc: number, it: any) => acc + (it.price * it.quantity), 0);

    const productTaxSetting = await db.systemSettings.findUnique({ where: { key: "PRODUCT_TAX_RATE" } });
    const productTaxRate = productTaxSetting ? parseFloat(productTaxSetting.value) || 5.0 : 5.0;

    const deliveryTaxSetting = await db.systemSettings.findUnique({ where: { key: "DELIVERY_TAX_RATE" } });
    const deliveryTaxRate = deliveryTaxSetting ? parseFloat(deliveryTaxSetting.value) || 18.0 : 18.0;

    const sellerTaxMode = (sellerProfile as any).taxMode || "TAX_INCLUSIVE";
    const sellerDeliveryCharge = typeof (sellerProfile as any).deliveryCharge === "number"
        ? (sellerProfile as any).deliveryCharge
        : 50.0;

    const taxCalculation = calculateOrderTax({
        items: itemsWithAuthoritativeSnapshots,
        sellerTaxMode,
        productTaxRate,
        deliveryTaxRate,
        deliveryCharge: sellerDeliveryCharge,
        enableFreeDelivery: Boolean((sellerProfile as any).enableFreeDelivery),
        freeDeliveryThreshold: typeof (sellerProfile as any).freeDeliveryThreshold === "number"
            ? (sellerProfile as any).freeDeliveryThreshold
            : 500.0,
        orderCouponDiscount: effectiveCouponDiscount,
    });

    const finalStoredTotal = !isOnlinePayment ? taxCalculation.grandTotal : Number(totalAmount);

    const shortOrderId = crypto.randomBytes(4).toString("hex");
    const serializedTaxBreakdown = isXpCouponOrder
        ? mergeNeoPaceMetaIntoTaxBreakdown(JSON.stringify(taxCalculation), {
              isCrossPlatform: true,
              xpCouponCode: normalizedXpCode,
              xpDiscountAmount: effectiveCouponDiscount,
              xpDiscountAmountMinor: xpDiscountMinor,
              xpReservationId: activeXpReservationId,
          })
        : JSON.stringify(taxCalculation);

    let order: any;
    try {
        order = await db.$transaction(async (tx) => {
        // A. Deduct food items stock
        for (const update of itemUpdates) {
            await tx.foodItem.update({
                where: { id: update.id },
                data: {
                    stockQuantity: update.newStock,
                    isAvailable: update.isAvailable
                }
            });
        }

        // B. Atomic conditional stock deduction for add-ons (prevents overselling)
        for (const [addonId, { quantity, name }] of aggregatedAddons.entries()) {
            const updatedAddon = await tx.addon.updateMany({
                where: {
                    id: addonId,
                    sellerId: sellerProfile.id,
                    isActive: true,
                    stockQuantity: { gte: quantity }
                },
                data: {
                    stockQuantity: { decrement: quantity }
                }
            });

            if (updatedAddon.count === 0) {
                throw new ApiError(`Not enough stock remaining for add-on "${name}". It may have just been ordered by another customer.`, 400);
            }

            const currentAddon = await tx.addon.findUnique({ where: { id: addonId } });
            const currentStock = currentAddon?.stockQuantity ?? 0;

            await tx.addonInventoryLog.create({
                data: {
                    addonId: addonId,
                    orderId: shortOrderId,
                    action: "ORDER_DEDUCTION",
                    quantityDelta: -quantity,
                    previousStock: currentStock + quantity,
                    newStock: currentStock,
                    note: `Deducted ${quantity} units for order #${shortOrderId}`
                }
            });
        }

        // Resolve address type: from request payload, saved address, or address string
        let resolvedAddressType = addressType;
        if (!resolvedAddressType && addressId) {
            const savedAddress = await tx.address.findFirst({ where: { id: addressId, userId: session.user.id } });
            if (savedAddress?.type) {
                resolvedAddressType = savedAddress.type;
            }
        }
        if (!resolvedAddressType && deliveryAddress) {
            const bracketMatch = deliveryAddress.match(/^\[(Home|Workplace|Work|Other)\]/i);
            if (bracketMatch) {
                resolvedAddressType = bracketMatch[1];
            }
        }
        if (resolvedAddressType && (resolvedAddressType.toUpperCase() === "WORK" || resolvedAddressType.toUpperCase() === "WORKPLACE")) {
            resolvedAddressType = "Workplace";
        } else if (resolvedAddressType && resolvedAddressType.toUpperCase() === "OTHER") {
            resolvedAddressType = "Other";
        } else {
            resolvedAddressType = "Home";
        }

        // C. Create Order with authoritative snapshot items
        const createdOrder = await tx.order.create({
            data: {
                id: shortOrderId,
                userId: session.user.id,
                sellerId: sellerProfile.id,
                status: "PENDING",
                items: JSON.stringify(itemsWithAuthoritativeSnapshots),
                deliveryAddress: deliveryAddress || dbUser.city || "Delivery Address",
                addressType: resolvedAddressType,
                customerPhone: customerPhone || dbUser.phone || "N/A",
                paymentMethod: isOnlinePayment ? "ONLINE" : "COD",
                totalAmount: finalStoredTotal,
                isPaid: isOnlinePayment || Number(finalStoredTotal) === 0,
                appliedCouponId: isXpCouponOrder
                    ? normalizedXpCode
                    : (validatedCoupon ? validatedCoupon.id : (appliedCouponId || null)),
                razorpayOrderId: isOnlinePayment ? razorpay_order_id : null,
                razorpayPaymentId: isOnlinePayment ? razorpay_payment_id : null,
                taxMode: sellerTaxMode,
                productTaxRate: productTaxRate,
                deliveryTaxRate: deliveryTaxRate,
                deliveryCharge: taxCalculation.deliveryGross,
                taxBreakdown: serializedTaxBreakdown,
            }
        });

        // D. Update native coupon usage if applicable (never touch local db.coupon for XP-* codes)
        const couponRecordId = isXpCouponOrder ? null : (validatedCoupon ? validatedCoupon.id : appliedCouponId);
        if (couponRecordId) {
            const baseCount = validatedCoupon ? Number(validatedCoupon.currentUsersCount) || 0 : 0;
            await tx.coupon.update({
                where: { id: couponRecordId },
                data: baseCount < 0
                    ? { currentUsersCount: 1 }
                    : { currentUsersCount: { increment: 1 } }
            });
        }

        return createdOrder;
        });
    } catch (txError) {
        if (activeXpReservationId) {
            releaseXpCoupon(activeXpReservationId).catch(() => {});
        }
        throw txError;
    }

    // PART 4.3a — Commit XP-* coupon reservation after order is persisted successfully
    if (isXpCouponOrder && activeXpReservationId) {
        commitXpCoupon(activeXpReservationId, order.id).catch((err) => {
            console.error("[NeoPace] Background coupon commit error:", err);
        });
    }

    // PART 3 — Emit order.completed event when order is already paid (ONLINE or 100%-off)
    let issuedCoupons: any[] = [];
    if (order.isPaid) {
        issuedCoupons = await emitAndSaveOrderPurchaseEvent(order.id).catch((err) => {
            console.error("[NeoPace] Background order.completed event error:", err);
            return [];
        });
    }

    // Initialize and persist order ETA timer anchored to createdAt
    let initialTimer: OrderTimerData | null = null;
    try {
        initialTimer = await getOrInitOrderTimer({
            id: order.id,
            status: order.status,
            createdAt: order.createdAt,
        });
    } catch (err) {
        console.error("[OrderETA] Failed to initialize timer for created order:", err);
    }

    try {
        emitOrderCreated({
            ...order,
            deliveryTimerStartedAt: initialTimer?.startedAt || new Date(order.createdAt).toISOString(),
            deliveryDelayMinutes: initialTimer?.delayMinutes || 0,
            user: {
                id: dbUser.id,
                name: dbUser.name,
                phone: dbUser.phone,
                email: dbUser.email
            }
        });
    } catch (e) {
        console.error("Realtime event emission error:", e);
    }

    // Send confirmation email asynchronously (failsafe)
    sendOrderPlacedNotification(order, dbUser, sellerProfile).catch((err) => {
        console.error("[EmailService] Failed to send order placed notification:", err);
    });

    if (validatedCoupon && validatedCoupon.maxUsers) {
        const newUsage = (Number(validatedCoupon.currentUsersCount) || 0) + 1;
        if (newUsage >= Number(validatedCoupon.maxUsers)) {
            sendCouponExpiryReport(validatedCoupon.id, "Reached maximum usage limit").catch((err) => {
                console.error("[EmailService] Failed to send coupon max usage report:", err);
            });
        }
    }

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
    } catch (e) {
        // Fallback
    }

    const enrichedOrder = await enrichOrderWithEta(order);

    return {
        order: {
            ...enrichedOrder,
            ...(issuedCoupons.length > 0 ? { issuedCoupons } : {}),
        },
        issuedCoupons,
    };
};

export const cancelOrder = async (
    id: string, 
    ticketId?: string, 
    userReason?: string, 
    userComment?: string
) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to cancel an order.", 401);
    }
    if (session.user.role !== "USER" && session.user.role !== "SUPERADMIN" && session.user.role !== "ADMIN" && session.user.role !== "SUPPORT" && session.user.role !== "AGENT") {
        throw new ApiError("Access denied. You do not have permission to cancel orders.", 403);
    }

    const order = await db.order.findUnique({
        where: { id: id },
        select: {
            userId: true,
            status: true,
            isPaid: true,
            totalAmount: true,
            items: true,
            appliedCouponId: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                }
            }
        }
    });

    if (!order) {
        throw new ApiError("Order not found.", 404);
    }

    const isAdmin = session.user.role === "SUPERADMIN" || session.user.role === "ADMIN" || session.user.role === "SUPPORT" || session.user.role === "AGENT";
    if (order.userId !== session.user.id && !isAdmin) {
        throw new ApiError("Access denied. You can only cancel orders placed from your own account.", 403);
    }

    if (order.status === "CANCELLED" || order.status === "DELIVERED") {
        throw new ApiError(`Cannot cancel order in ${order.status} state`, 400);
    }

    if (order.status !== "PENDING" && order.status !== "PLACED" && !isAdmin) {
        throw new ApiError("Order has already been confirmed or processed by the seller and cannot be cancelled", 400);
    }

    const fullCancellationReason = userComment 
        ? `${userReason || "Cancelled by user"}: ${userComment}` 
        : userReason || "Cancelled by user";

    const txResult = await db.$transaction(async (tx) => {
        const claim = await tx.order.updateMany({
            where: {
                id: id,
                status: { notIn: ["CANCELLED", "DELIVERED"] }
            },
            data: { 
                status: "CANCELLED",
                cancelledBy: isAdmin ? "ADMIN" : "USER",
                cancellationReason: fullCancellationReason
            }
        });

        const newlyCancelled = claim.count > 0;

        if (newlyCancelled) {
            // Restore inventory stock for food items in the order
            if (order.items) {
                try {
                    const itemsList = typeof order.items === "string" ? JSON.parse(order.items) : order.items;
                    if (Array.isArray(itemsList)) {
                        for (const item of itemsList) {
                            const itemId = item.foodItemId || item.id;
                            if (itemId && item.quantity) {
                                const foodItem = await tx.foodItem.findUnique({
                                    where: { id: itemId }
                                });
                                if (foodItem && foodItem.stockQuantity !== -1) {
                                    const newStock = foodItem.stockQuantity + Number(item.quantity);
                                    await tx.foodItem.update({
                                        where: { id: itemId },
                                        data: {
                                            stockQuantity: newStock,
                                            isAvailable: true
                                        }
                                    });
                                }
                            }
                        }
                    }
                } catch (error) {
                    console.error("Failed to restore inventory on cancelOrder:", error);
                }
            }

            // Restore inventory stock for add-ons in the order
            if (order.items) {
                try {
                    await restoreOrderAddonsStock(tx, id, order.items, fullCancellationReason);
                } catch (addonErr) {
                    console.error("Failed to restore addon inventory on cancelOrder:", addonErr);
                }
            }

            // Revert coupon usage count by 1 (floored at 0) if coupon was applied
            if (order.appliedCouponId) {
                try {
                    await revertCouponUsageFloorZero(tx, order.appliedCouponId);
                } catch (err) {
                    console.error("Failed to decrement coupon usage on cancelOrder:", err);
                }
            }
        }

        let refundRecord = null;
        if (order.isPaid || order.totalAmount === 0) {
            const existingRefund = await tx.refund.findUnique({
                where: { orderId: id }
            });
            const refundAmount = Number(order.totalAmount ?? 0);
            let baseReason = isAdmin 
                ? `Order #${id} was cancelled by Admin/Superadmin prior to preparation.` 
                : `Order #${id} was cancelled by customer prior to preparation.`;
            if (userReason) {
                baseReason += ` Reason: ${userReason}${userComment ? ` (${userComment})` : ""}.`;
            }
            if (refundAmount === 0) {
                baseReason += ` 100% discount coupon applied (₹0 paid by customer). No refund required.`;
            } else {
                baseReason += ` Auto-submitted for refund processing.`;
            }
            if (ticketId) {
                baseReason = `[Ticket Ref: #${ticketId}] ${baseReason}`;
            }

            if (!existingRefund) {
                refundRecord = await tx.refund.create({
                    data: {
                        userId: order.userId,
                        orderId: id,
                        amount: refundAmount,
                        reason: baseReason,
                        status: refundAmount === 0 ? "PROCESSED" : "PENDING"
                    }
                });
            } else {
                refundRecord = existingRefund;
            }
        }

        const cancelledOrder = await tx.order.findUnique({
            where: { id: id }
        });

        return {
            cancelledOrder: cancelledOrder!,
            refundRecord,
            newlyCancelled
        };
    });

    if (txResult.newlyCancelled) {
        try {
            emitOrderCancelled(txResult.cancelledOrder);
        } catch (e) {
            console.error("Realtime event emission error:", e);
        }

        // Send order cancellation email asynchronously (failsafe)
        sendOrderStatusNotification(
            txResult.cancelledOrder,
            "CANCELLED",
            order.user || session.user,
            isAdmin
                ? "Your order was cancelled by support/admin. Any payment has been processed for refund."
                : "Your order was cancelled upon your request. Any payment has been processed for refund."
        ).catch((err) => {
            console.error("[EmailService] Failed to send order cancelled notification:", err);
        });

        if (txResult.refundRecord && txResult.refundRecord.amount > 0) {
            const customerUser = order.user || session.user;
            if (customerUser?.email) {
                sendRefundInitiatedEmail({
                    customerName: customerUser.name || "Customer",
                    customerEmail: customerUser.email,
                    orderId: txResult.cancelledOrder.id,
                    refundAmount: txResult.refundRecord.amount,
                    paymentMethod: txResult.cancelledOrder.paymentMethod || "Online",
                    estimatedDays: "3–5 business days",
                }).catch((err) => {
                    console.error("[EmailService] Failed to send refund initiated notification:", err);
                });
            }
        }
    }

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
    } catch (e) {}

    return {
        ...txResult.cancelledOrder,
        refund: txResult.refundRecord
    };
};

export const verifyOrderPayment = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to verify your payment.", 401);
    }
    if (session.user.role !== "USER") {
        throw new ApiError("Access denied. Customer account required.", 403);
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
        throw new ApiError("Missing payment verification details", 400);
    }

    const order = await db.order.findUnique({
        where: { id: orderId }
    });

    if (!order) {
        throw new ApiError("Order not found", 404);
    }

    if (order.userId !== session.user.id) {
        throw new ApiError("Access denied. You can only verify payments for your own orders.", 403);
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
        throw new ApiError("Order ID mismatch", 400);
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
        throw new ApiError("Invalid payment signature", 400);
    }

    if (order.isPaid) {
        return { order, alreadyVerified: true };
    }

    const updatedOrder = await db.order.update({
        where: { id: orderId },
        data: {
            isPaid: true,
            razorpayPaymentId: razorpay_payment_id
        }
    });

    try {
        emitOrderUpdated(updatedOrder);
    } catch (e) {
        console.error("Realtime event emission error:", e);
    }

    // PART 4.3a + PART 3 — Commit XP reservation (if any) and emit order.completed event
    const npMeta = parseNeoPaceOrderMeta(updatedOrder.taxBreakdown);
    if (npMeta.xpReservationId) {
        commitXpCoupon(npMeta.xpReservationId, orderId).catch(() => {});
    }
    const issuedCoupons = await emitAndSaveOrderPurchaseEvent(orderId).catch(() => []);

    return {
        order: {
            ...updatedOrder,
            ...(issuedCoupons.length > 0 ? { issuedCoupons } : {}),
        },
        issuedCoupons,
    };
};

export const getOrderDetails = async (id: string, allowGuest: boolean = true) => {
    const session = await getAuthSession();
    if (!session?.user && !allowGuest) {
        throw new ApiError("Please log in first to view order details.", 401);
    }

    const cleanId = (id || "").trim();
    if (!cleanId) {
        throw new ApiError("Order ID is required", 400);
    }
    const sanitizedId = cleanId.replace(/^#/, "").replace(/^(?:ord|ncr)-/i, "").trim();

    const order = await db.order.findFirst({
        where: {
            OR: [
                { id: cleanId },
                { id: sanitizedId },
                { id: { startsWith: sanitizedId, mode: 'insensitive' } },
                { id: { endsWith: sanitizedId, mode: 'insensitive' } }
            ]
        },
        include: {
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true
                }
            },
            seller: {
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                            phone: true
                        }
                    }
                }
            },
            deliveryPerson: {
                select: {
                    id: true,
                    userId: true,
                    name: true,
                    phone: true,
                    vehicleType: true,
                    vehicleNumber: true
                }
            },
            refund: true,
            review: {
                include: {
                    itemRatings: true
                }
            }
        }
    });

    if (!order) {
        throw new ApiError("Order not found", 404);
    }

    // Auto-cancel if pending and 5-minute acceptance window has elapsed
    if (order.status === "PENDING" && isOrderExpired(order.createdAt)) {
        await cancelExpiredOrder(order);
        order.status = "CANCELLED";
    }

    if (session?.user) {
        const isBuyer = order.userId === session.user.id;
        const isSeller = order.seller?.userId === session.user.id;
        const isDeliveryBoy = order.deliveryPerson && order.deliveryPerson.userId === session.user.id;
        const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPERADMIN" || session.user.role === "SUPPORT" || session.user.role === "AGENT";

        if (!isBuyer && !isSeller && !isDeliveryBoy && !isAdmin && !allowGuest) {
            throw new ApiError("Access denied. You do not have permission to view this order.", 403);
        }
    }

    let appliedCoupon = null;
    const npOrderMeta = parseNeoPaceOrderMeta(order.taxBreakdown);
    if (order.appliedCouponId) {
        if (isCrossPlatformCouponCode(order.appliedCouponId)) {
            appliedCoupon = {
                code: order.appliedCouponId.toUpperCase(),
                discountPercentage: 0,
                discountAmount: npOrderMeta.xpDiscountAmount || 0,
                isCrossPlatform: true,
            };
        } else {
            appliedCoupon = await db.coupon.findUnique({
                where: { id: order.appliedCouponId },
                select: {
                    code: true,
                    discountPercentage: true,
                    discountAmount: true
                }
            });
        }
    }

    const enriched = await enrichOrderWithEta(order);
    let finalAddressType = (enriched as any).addressType;
    if (!finalAddressType && enriched.deliveryAddress) {
        const bracketMatch = enriched.deliveryAddress.match(/^\[(Home|Workplace|Work|Other)\]/i);
        if (bracketMatch) {
            finalAddressType = bracketMatch[1];
        }
    }
    if (finalAddressType && (finalAddressType.toUpperCase() === "WORK" || finalAddressType.toUpperCase() === "WORKPLACE")) {
        finalAddressType = "Workplace";
    } else if (finalAddressType && finalAddressType.toUpperCase() === "OTHER") {
        finalAddressType = "Other";
    } else if (!finalAddressType) {
        finalAddressType = "Home";
    }

    return {
        ...enriched,
        addressType: finalAddressType,
        appliedCoupon,
        issuedCoupons: Array.isArray(npOrderMeta.issuedCoupons) ? npOrderMeta.issuedCoupons : [],
    };
};

export const validateReorder = async (orderId: string) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to reorder.", 401);
    }

    if (!orderId) {
        throw new ApiError("Order ID is required", 400);
    }

    const order = await db.order.findUnique({
        where: { id: orderId },
        include: {
            seller: {
                include: {
                    user: {
                        select: {
                            name: true,
                            city: true
                        }
                    }
                }
            }
        }
    });

    if (!order) {
        throw new ApiError("Order not found", 404);
    }

    if (order.userId !== session.user.id && session.user.role !== "ADMIN" && session.user.role !== "SUPERADMIN") {
        throw new ApiError("You do not have permission to reorder from this order.", 403);
    }

    const seller = order.seller;
    const sellerName = seller?.businessName || seller?.user?.name || "Cloud Kitchen";
    const isSellerOnline = seller ? seller.isOnline !== false : false;

    // Parse order items
    let rawItems: any[] = [];
    try {
        const parsed = typeof order.items === "string" ? JSON.parse(order.items) : order.items;
        if (Array.isArray(parsed)) {
            rawItems = parsed;
        }
    } catch (e) {
        rawItems = [];
    }

    if (rawItems.length === 0) {
        return {
            orderId: order.id,
            sellerId: seller?.id || order.sellerId,
            sellerName,
            sellerOnline: isSellerOnline,
            canReorderFull: false,
            canReorderPartial: false,
            totalItemsCount: 0,
            availableItemsCount: 0,
            unavailableItemsCount: 0,
            availableItems: [],
            unavailableItems: [],
            allItems: [],
            message: "This order contains no items to reorder."
        };
    }

    if (!isSellerOnline) {
        return {
            orderId: order.id,
            sellerId: seller?.id || order.sellerId,
            sellerName,
            sellerOnline: false,
            canReorderFull: false,
            canReorderPartial: false,
            totalItemsCount: rawItems.length,
            availableItemsCount: 0,
            unavailableItemsCount: rawItems.length,
            availableItems: [],
            unavailableItems: rawItems.map((item: any) => ({
                id: item.id || item.foodItemId,
                name: item.name || "Meal Item",
                reason: `The kitchen (${sellerName}) is currently offline.`
            })),
            allItems: [],
            message: `${sellerName} is currently offline and not accepting orders.`
        };
    }

    const availableItems: any[] = [];
    const unavailableItems: any[] = [];
    const allUnavailableAddons: any[] = [];
    const allItems: any[] = [];

    // Query seller's live add-ons directly from db.addon table (authoritative inventory and pricing)
    const sellerIds = Array.from(new Set([order.sellerId, seller?.id, seller?.userId, seller?.trackingId].filter(Boolean))) as string[];
    const liveSellerAddons = await db.addon.findMany({
        where: {
            sellerId: { in: sellerIds }
        }
    });

    const liveAddonsById = new Map<string, any>();
    const liveAddonsByName = new Map<string, any>();
    for (const addon of liveSellerAddons) {
        if (addon.id) {
            liveAddonsById.set(String(addon.id).trim().toLowerCase(), addon);
        }
        if (addon.name) {
            liveAddonsByName.set(String(addon.name).trim().toLowerCase(), addon);
        }
    }

    const parseItemAddons = (itemObj: any): Array<{ id: string; name: string; price: number; isActive?: boolean; stockQuantity?: number; imageUrl?: string | null }> => {
        const raw = itemObj?.addons || itemObj?.variants;
        if (!raw) return [];
        try {
            const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (Array.isArray(parsed)) {
                return parsed
                    .map((a: any, idx: number) => {
                        const rawId = String(a.id || `addon_${idx + 1}`).trim();
                        const rawName = String(a.name || "").trim();

                        const dbMatch = (rawId ? liveAddonsById.get(rawId.toLowerCase()) : null)
                            || (rawName ? liveAddonsByName.get(rawName.toLowerCase()) : null);

                        const livePrice = dbMatch !== undefined && dbMatch !== null
                            ? Number(dbMatch.price)
                            : Math.max(0, typeof a.price === "number" ? a.price : parseFloat(String(a.price).replace(/[^0-9.]/g, "")) || 0);

                        return {
                            id: dbMatch ? String(dbMatch.id) : rawId,
                            name: dbMatch ? String(dbMatch.name) : rawName,
                            price: livePrice,
                            isActive: dbMatch ? Boolean(dbMatch.isActive) : (a.isActive !== undefined ? Boolean(a.isActive) : true),
                            stockQuantity: dbMatch ? Number(dbMatch.stockQuantity) : (a.stockQuantity !== undefined ? Number(a.stockQuantity) : undefined),
                            imageUrl: dbMatch?.imageUrl || a.imageUrl || null,
                        };
                    })
                    .filter(a => Boolean(a.name));
            }
        } catch (e) {
            // ignore parse error
        }
        return [];
    };

    for (const item of rawItems) {
        const rawItemId = item.foodItemId || item.id;
        const foodItemId = typeof rawItemId === "string" && rawItemId.includes("_") ? rawItemId.split("_")[0] : rawItemId;
        let foodItem = null;

        if (foodItemId) {
            foodItem = await db.foodItem.findUnique({
                where: { id: foodItemId }
            }).catch(() => null);
        }

        if (!foodItem && item.name) {
            foodItem = await db.foodItem.findFirst({
                where: {
                    sellerId: { in: sellerIds },
                    name: item.name
                }
            }).catch(() => null);
        }

        const requestedQty = Math.max(1, Number(item.quantity || item.qty || 1));
        const itemImage = foodItem?.imageUrl || item.imageUrl || item.image || "/images/places/place-biryani.png";

        if (!foodItem) {
            const unItem = {
                id: foodItemId || item.id || `unavail-${item.name}`,
                foodItemId: foodItemId || item.id,
                name: item.name || "Food Item",
                quantity: requestedQty,
                price: item.price || 0,
                imageUrl: itemImage,
                isAvailable: false,
                inStock: false,
                stockQuantity: 0,
                reason: "This item is no longer on the kitchen menu."
            };
            unavailableItems.push(unItem);
            allItems.push(unItem);
            continue;
        }

        if (!foodItem.isAvailable) {
            const unItem = {
                id: foodItem.id,
                foodItemId: foodItem.id,
                name: foodItem.name,
                quantity: requestedQty,
                price: foodItem.price !== undefined ? foodItem.price : (item.price || 0),
                imageUrl: itemImage,
                isAvailable: false,
                inStock: foodItem.stockQuantity !== 0,
                stockQuantity: foodItem.stockQuantity,
                reason: "This item is currently unavailable."
            };
            unavailableItems.push(unItem);
            allItems.push(unItem);
            continue;
        }

        if (foodItem.stockQuantity !== -1 && foodItem.stockQuantity <= 0) {
            const unItem = {
                id: foodItem.id,
                foodItemId: foodItem.id,
                name: foodItem.name,
                quantity: requestedQty,
                price: foodItem.price !== undefined ? foodItem.price : (item.price || 0),
                imageUrl: itemImage,
                isAvailable: true,
                inStock: false,
                stockQuantity: 0,
                reason: "This item is currently out of stock."
            };
            unavailableItems.push(unItem);
            allItems.push(unItem);
            continue;
        }

        const timingCheck = isItemAvailableNow(foodItem);
        if (!timingCheck.isAvailable) {
            const unItem = {
                id: foodItem.id,
                foodItemId: foodItem.id,
                name: foodItem.name,
                quantity: requestedQty,
                price: foodItem.price !== undefined ? foodItem.price : (item.price || 0),
                imageUrl: itemImage,
                isAvailable: false,
                inStock: foodItem.stockQuantity !== 0,
                stockQuantity: foodItem.stockQuantity,
                reason: `${foodItem.name} is outside ordering hours (${timingCheck.reason}).`
            };
            unavailableItems.push(unItem);
            allItems.push(unItem);
            continue;
        }

        let finalQty = requestedQty;
        let stockWarning: string | null = null;
        if (foodItem.stockQuantity !== -1 && foodItem.stockQuantity < requestedQty) {
            finalQty = foodItem.stockQuantity;
            stockWarning = `Only ${foodItem.stockQuantity} item(s) available in stock (you previously ordered ${requestedQty}).`;
        }

        // Validate add-ons against live menu and authoritative db.addon inventory
        const liveAddons = parseItemAddons(foodItem);
        const validSelectedAddons: Array<{ id: string; name: string; price: number; quantity?: number }> = [];
        const itemUnavailableAddons: Array<{ id?: string; name: string; price: number; itemName: string; reason?: string }> = [];

        // Extract historical add-ons from previous order
        let prevItemAddons: any[] = [];
        if (Array.isArray(item.selectedAddons) && item.selectedAddons.length > 0) {
            prevItemAddons = item.selectedAddons;
        } else if (typeof item.selectedAddons === "string") {
            try {
                const parsed = JSON.parse(item.selectedAddons);
                if (Array.isArray(parsed)) prevItemAddons = parsed;
            } catch {}
        } else if (Array.isArray(item.addons) && item.addons.length > 0) {
            prevItemAddons = item.addons;
        } else if (typeof item.addons === "string") {
            try {
                const parsed = JSON.parse(item.addons);
                if (Array.isArray(parsed)) prevItemAddons = parsed;
            } catch {}
        } else if (Array.isArray(item.variants) && item.variants.length > 0) {
            prevItemAddons = item.variants;
        } else if (typeof item.variants === "string") {
            try {
                const parsed = JSON.parse(item.variants);
                if (Array.isArray(parsed)) prevItemAddons = parsed;
            } catch {}
        }

        if (prevItemAddons.length > 0) {
            for (const prevAddon of prevItemAddons) {
                if (!prevAddon) continue;
                const prevName = String(prevAddon.name || "").toLowerCase().trim();
                const prevId = prevAddon.id ? String(prevAddon.id).trim().toLowerCase() : null;
                const addonQty = Math.max(1, Number(prevAddon.quantity) || 1);

                // 1. Primary check: live seller add-ons from db.addon table
                const dbMatch = (prevId ? liveAddonsById.get(prevId) : null)
                    || (prevName ? liveAddonsByName.get(prevName) : null);

                // 2. Secondary check: parsed live foodItem add-ons
                const dishMatch = liveAddons.find((la) => 
                    (prevId && String(la.id).toLowerCase().trim() === prevId) ||
                    (la.name && String(la.name).toLowerCase().trim() === prevName)
                );

                const matchedLiveAddon = dbMatch || dishMatch;

                if (matchedLiveAddon) {
                    const isAddonActive = matchedLiveAddon.isActive !== false;
                    const isAddonInStock = matchedLiveAddon.stockQuantity === undefined || matchedLiveAddon.stockQuantity > 0;

                    if (!isAddonActive || !isAddonInStock) {
                        const reason = !isAddonActive 
                            ? "This add-on has been deactivated by the kitchen." 
                            : "This add-on is currently out of stock.";
                        const unAddon = {
                            id: matchedLiveAddon.id || prevAddon.id,
                            name: matchedLiveAddon.name || prevAddon.name || "Add-on",
                            price: Number(matchedLiveAddon.price !== undefined ? matchedLiveAddon.price : prevAddon.price) || 0,
                            itemName: foodItem.name,
                            reason
                        };
                        itemUnavailableAddons.push(unAddon);
                        allUnavailableAddons.push(unAddon);
                    } else {
                        // Live add-on is available and active: take latest authoritative price updated by seller
                        const latestPrice = Number(matchedLiveAddon.price);
                        validSelectedAddons.push({
                            id: String(matchedLiveAddon.id),
                            name: String(matchedLiveAddon.name),
                            price: latestPrice,
                            quantity: addonQty,
                        });
                    }
                } else {
                    const unAddon = {
                        id: prevAddon.id,
                        name: prevAddon.name || "Add-on",
                        price: Number(prevAddon.price) || 0,
                        itemName: foodItem.name,
                        reason: "Deleted by seller (No longer available)"
                    };
                    itemUnavailableAddons.push(unAddon);
                    allUnavailableAddons.push(unAddon);
                }
            }
        }

        const validAddonsTotal = validSelectedAddons.reduce((sum, a) => sum + ((Number(a.price) || 0) * (Number(a.quantity) || 1)), 0);
        const currentBasePrice = foodItem.price !== undefined 
            ? Number(foodItem.price) 
            : (item.basePrice !== undefined ? Number(item.basePrice) : (Number(item.price) || 0));
        const finalUnitPrice = currentBasePrice + validAddonsTotal;

        // Calculate previous unit price from order history
        let prevUnitPrice = 0;
        if (item.price !== undefined && Number(item.price) > 0) {
            prevUnitPrice = Number(item.price);
        } else if (item.basePrice !== undefined && Number(item.basePrice) > 0) {
            const prevAddonsSum = prevItemAddons.reduce((sum, a) => sum + ((Number(a.price) || 0) * (Number(a.quantity) || 1)), 0);
            prevUnitPrice = Number(item.basePrice) + prevAddonsSum;
        } else {
            prevUnitPrice = finalUnitPrice;
        }

        const priceChanged = prevUnitPrice > 0 && Math.abs(prevUnitPrice - finalUnitPrice) > 0.01;
        const availItem = {
            id: foodItem.id,
            foodItemId: foodItem.id,
            name: foodItem.name,
            price: finalUnitPrice,
            previousPrice: prevUnitPrice > 0 ? prevUnitPrice : finalUnitPrice,
            priceChanged,
            basePrice: currentBasePrice,
            quantity: finalQty,
            sellerId: seller?.id || order.sellerId,
            sellerName,
            image: itemImage,
            imageUrl: itemImage,
            stockQuantity: foodItem.stockQuantity,
            maxStock: foodItem.stockQuantity,
            itemType: foodItem.itemType || item.itemType || "VEG",
            selectedAddons: validSelectedAddons,
            addonsTotal: validAddonsTotal,
            addons: liveAddons,
            isAvailable: true,
            inStock: true,
            warning: stockWarning,
            unavailableAddons: itemUnavailableAddons.length > 0 ? itemUnavailableAddons : undefined
        };

        availableItems.push(availItem);
        allItems.push(availItem);
    }

    const hasUnavailableAddons = allUnavailableAddons.length > 0;
    const hasUnavailableItems = unavailableItems.length > 0;

    const canReorderFull = isSellerOnline && !hasUnavailableItems && !hasUnavailableAddons && availableItems.length > 0;
    const canReorderPartial = isSellerOnline && availableItems.length > 0 && (hasUnavailableItems || hasUnavailableAddons);

    return {
        orderId: order.id,
        sellerId: seller?.id || order.sellerId,
        sellerName,
        sellerOnline: isSellerOnline,
        canReorderFull,
        canReorderPartial,
        hasUnavailableAddons,
        totalItemsCount: rawItems.length,
        availableItemsCount: availableItems.length,
        unavailableItemsCount: unavailableItems.length,
        unavailableAddonsCount: allUnavailableAddons.length,
        availableItems,
        unavailableItems,
        unavailableAddons: allUnavailableAddons,
        allItems,
        message: canReorderFull 
            ? "All items from this order are available for reorder."
            : hasUnavailableAddons && !hasUnavailableItems
            ? `Some add-ons are no longer available (${allUnavailableAddons.length} deleted add-on${allUnavailableAddons.length > 1 ? "s" : ""}).`
            : canReorderPartial
            ? `Some items or add-ons are unavailable (${unavailableItems.length} item(s), ${allUnavailableAddons.length} add-on(s)).`
            : "None of the items from this order are currently available."
    };
};


