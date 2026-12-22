import { db } from "@/lib/db";
import { unstable_cache } from "next/cache";
import { getPincodeCoordinates } from "@/lib/geo-distance";
import { ApiError } from "@/lib/api-error";
import { getAuthSession } from "@/lib/auth";
import {
    isCrossPlatformCouponCode,
    NeoPaceApiError,
    normalizeMobile,
    resolveFoodItemCategoryName,
    toMinorUnits,
    validateXpCoupon,
} from "@/lib/neopace-coupon-client";

export const getPublicCategories = unstable_cache(
    async () => {
        const roomSetting = await db.systemSettings.findUnique({
            where: { key: "ENABLE_ROOM_MODULE" }
        });
        const isRoomEnabled = roomSetting?.value === "true";

        let categories = await db.category.findMany({
            orderBy: { name: 'asc' }
        });

        if (!isRoomEnabled) {
            categories = categories.filter(c => 
                c.type !== 'ROOM' && 
                c.name.toLowerCase() !== 'room' && 
                c.name.toLowerCase() !== 'rooms'
            );
        }

        // Exclude general "Food" legacy category from category list
        categories = categories.filter(c => 
            c.name.toLowerCase() !== 'food'
        );

        let foodCategories = await db.foodCategory.findMany({
            include: {
                categories: true,
                subCategories: {
                    orderBy: { name: 'asc' }
                }
            },
            orderBy: { name: 'asc' }
        });

        // Exclude general "Food" and business category "Mess" from food categories
        foodCategories = foodCategories.filter(fc => 
            fc.name.toLowerCase() !== 'food' && 
            fc.name.toLowerCase() !== 'mess'
        );

        return { categories, foodCategories, isRoomEnabled };
    },
    ["public-categories"],
    { revalidate: 10, tags: ["categories"] }
);

export const getPublicExploreData = unstable_cache(
    async () => {
        const sellers = await db.sellerProfile.findMany({
            where: {
                verificationStatus: "APPROVED",
                user: { isActive: true }
            },
            include: {
                user: {
                    select: { name: true, city: true, pincode: true, phone: true }
                },
                servedPincodes: true,
                reviews: {
                    select: { rating: true, comment: true }
                },
                foodItems: {
                    include: {
                        category: true,
                        foodCategory: true,
                        foodSubCategory: true,
                        itemRatings: true
                    }
                },
                addons: true,
                rooms: {
                    where: { isAvailable: true }
                },
                subscriptions: {
                    where: { status: "ACTIVE" },
                    include: { plan: true }
                }
            }
        });

        let foodCategories = await db.foodCategory.findMany({
            include: {
                subCategories: {
                    orderBy: { name: 'asc' }
                }
            },
            orderBy: { name: 'asc' }
        });
        foodCategories = foodCategories.filter(fc => 
            fc.name.toLowerCase() !== 'food' && 
            fc.name.toLowerCase() !== 'mess'
        );

        // Compute dish sales and popularity metric from all customer orders
        const nonCancelledOrders = await db.order.findMany({
            where: {
                status: { not: "CANCELLED" }
            },
            select: { items: true }
        });

        const itemSalesCount = new Map<string, number>();
        const itemNameSalesCount = new Map<string, number>();
        nonCancelledOrders.forEach((ord: any) => {
            try {
                const parsedItems = typeof ord.items === "string" ? JSON.parse(ord.items) : ord.items;
                if (Array.isArray(parsedItems)) {
                    parsedItems.forEach((ci: any) => {
                        const rawId = ci.foodItemId || (typeof ci.id === "string" && ci.id.includes("_") ? ci.id.split("_")[0] : ci.id);
                        const qty = Math.max(1, Number(ci.quantity) || 1);
                        if (rawId) {
                            itemSalesCount.set(rawId, (itemSalesCount.get(rawId) || 0) + qty);
                        }
                        if (ci.name) {
                            const normName = String(ci.name).trim().toLowerCase();
                            itemNameSalesCount.set(normName, (itemNameSalesCount.get(normName) || 0) + qty);
                        }
                    });
                }
            } catch {}
        });

        const now = new Date();

        const activeSellersList: any[] = [];

        const foodItems = sellers.flatMap(seller => {
            const hasActiveFoodSub = seller.verificationStatus === "APPROVED" || seller.subscriptions.some(sub => 
                sub.status === "ACTIVE" && 
                (sub.validUntil === null || new Date(sub.validUntil) > now) &&
                (sub.plan?.category === "FOOD" || sub.plan?.category === "BOTH")
            );
            if (!hasActiveFoodSub) return [];

            const reviewsCount = seller.reviews.length;
            const avgRating = reviewsCount > 0
                ? Number((seller.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewsCount).toFixed(1))
                : 0;

            let parsedKitchenImages: string[] = [];
            try {
                parsedKitchenImages = typeof seller.kitchenImages === "string" ? JSON.parse(seller.kitchenImages) : seller.kitchenImages;
            } catch {
                parsedKitchenImages = [];
            }

            const effectiveSellerPincode = seller.user.pincode || seller.servedPincodes?.[0]?.pincode || "";
            const defaultCoords = effectiveSellerPincode ? getPincodeCoordinates(effectiveSellerPincode) : null;
            const resolvedLat = seller.latitude ?? defaultCoords?.lat ?? null;
            const resolvedLng = seller.longitude ?? defaultCoords?.lng ?? null;

            const sellerAddonsMap = new Map<string, any>();
            if (Array.isArray((seller as any).addons)) {
                (seller as any).addons.forEach((a: any) => {
                    if (a && a.id) sellerAddonsMap.set(String(a.id), a);
                    if (a && a.name) sellerAddonsMap.set(String(a.name).trim().toLowerCase(), a);
                });
            }

            const availableDishes = (seller.foodItems || []).filter((i: any) => i.isAvailable !== false);
            if (availableDishes.length > 0) {
                activeSellersList.push({
                id: seller.id,
                name: seller.businessName || seller.user.name,
                trackingId: seller.trackingId,
                type: seller.type,
                city: seller.user.city,
                pincode: effectiveSellerPincode,
                locality: seller.addressLocality,
                landmark: seller.addressLandmark,
                latitude: resolvedLat,
                longitude: resolvedLng,
                isLocationPinned: seller.isLocationPinned,
                rating: avgRating,
                averageRating: avgRating,
                reviewsCount,
                totalReviews: reviewsCount,
                imageUrl: seller.cardImageUrl || "/images/places/place-pizza.png",
                isOnline: seller.isOnline,
                foodType: seller.foodType,
                deliveryRadiusKm: seller.deliveryRadiusKm ?? 5.0,
                servedPincodes: seller.servedPincodes.map(p => p.pincode),
            });
            }

            return seller.foodItems.map(item => {
                const itemRatingsList = item.itemRatings || [];
                const itemRatingCount = itemRatingsList.length;
                const itemAvgRating = itemRatingCount > 0
                    ? Number((itemRatingsList.reduce((acc: number, r: any) => acc + r.rating, 0) / itemRatingCount).toFixed(1))
                    : (avgRating > 0 ? avgRating : 0);

                const sales = itemSalesCount.get(item.id) || (item.name ? itemNameSalesCount.get(item.name.trim().toLowerCase()) : 0) || 0;

                let enrichedAddonsStr = item.addons;
                if (item.addons) {
                    try {
                        const parsed = typeof item.addons === "string" ? JSON.parse(item.addons) : item.addons;
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            const enriched = parsed.map((a: any, idx: number) => {
                                const cleanId = String(a.id || `addon_${idx + 1}`);
                                const cleanName = String(a.name || "").trim().toLowerCase();
                                const live = sellerAddonsMap.get(cleanId) || sellerAddonsMap.get(cleanName);
                                return {
                                    id: live ? live.id : cleanId,
                                    name: live ? String(live.name).trim() : String(a.name || "").trim(),
                                    price: live ? Number(live.price) : (Number(a.price) || 0),
                                    stockQuantity: live ? Number(live.stockQuantity) : (a.stockQuantity !== undefined ? Number(a.stockQuantity) : 0),
                                    lowStockThreshold: live ? Number(live.lowStockThreshold) : (Number(a.lowStockThreshold) || 5),
                                    isActive: live ? Boolean(live.isActive) : (a.isActive !== false),
                                    imageUrl: (live && live.imageUrl) ? live.imageUrl : (a.imageUrl || null),
                                    description: (live && live.description !== undefined) ? live.description : (a.description || "")
                                };
                            });
                            enrichedAddonsStr = JSON.stringify(enriched);
                        }
                    } catch {}
                }

                return {
                    ...item,
                    addons: enrichedAddonsStr,
                    rating: itemAvgRating,
                    averageRating: itemAvgRating,
                    totalRatings: itemRatingCount,
                    reviewsCount: itemRatingCount > 0 ? itemRatingCount : reviewsCount,
                    totalSales: sales,
                    orderCount: sales,
                    sellerName: seller.businessName || seller.user.name,
                    sellerCity: seller.user.city,
                    sellerPincode: effectiveSellerPincode,
                    sellerLocality: seller.addressLocality,
                    sellerLandmark: seller.addressLandmark,
                    sellerTrackingId: seller.trackingId,
                    sellerIsOnline: seller.isOnline,
                    sellerFoodType: seller.foodType,
                    sellerLatitude: resolvedLat,
                    sellerLongitude: resolvedLng,
                    sellerIsLocationPinned: seller.isLocationPinned,
                    sellerDeliveryRadiusKm: seller.deliveryRadiusKm ?? 5.0,
                    servedPincodes: seller.servedPincodes.map(p => p.pincode),
                };
            });
        });

        const roomSetting = await db.systemSettings.findUnique({
            where: { key: "ENABLE_ROOM_MODULE" }
        });
        const isRoomEnabled = roomSetting?.value === "true";

        const availableRooms = isRoomEnabled ? sellers.flatMap(seller => {
            const hasActivePropertySub = seller.verificationStatus === "APPROVED" || seller.subscriptions.some(sub => 
                sub.status === "ACTIVE" && 
                (sub.validUntil === null || new Date(sub.validUntil) > now) &&
                (sub.plan?.category === "PROPERTY" || sub.plan?.category === "BOTH")
            );
            if (!hasActivePropertySub) return [];
            const defaultCoords = getPincodeCoordinates(seller.user.pincode);
            const resolvedLat = seller.latitude ?? defaultCoords?.lat ?? null;
            const resolvedLng = seller.longitude ?? defaultCoords?.lng ?? null;

            return seller.rooms.map(room => ({
                ...room,
                sellerName: seller.businessName || seller.user.name,
                sellerCity: seller.user.city,
                sellerPincode: seller.user.pincode,
                sellerLocality: seller.addressLocality,
                sellerLandmark: seller.addressLandmark,
                sellerTrackingId: seller.trackingId,
                sellerIsOnline: seller.isOnline,
                sellerLatitude: resolvedLat,
                sellerLongitude: resolvedLng,
                sellerIsLocationPinned: seller.isLocationPinned,
                sellerDeliveryRadiusKm: seller.deliveryRadiusKm ?? 5.0,
            }));
        }) : [];

        return { foodItems, availableRooms, foodCategories, kitchens: activeSellersList, isRoomEnabled };
    },
    ["public-explore-data"],
    { revalidate: 30, tags: ["explore"] }
);

export const getPublicRoomAvailability = (id: string) => unstable_cache(
    async () => {
        if (!id) {
            throw new Error("Room ID is required");
        }

        const bookings = await db.booking.findMany({
            where: {
                roomId: id,
                status: { in: ["CONFIRMED", "PENDING"] },
                endDate: { gte: new Date() }
            },
            select: {
                startDate: true,
                endDate: true
            },
            orderBy: {
                startDate: 'asc'
            }
        });

        return bookings;
    },
    [`room-availability-${id}`],
    { revalidate: 10, tags: ["bookings", `room-${id}`] }
)();

export const getPublicCoupons = async (sellerId: string | null, userId?: string | null) => {
    try {
        const cleanSellerId = (sellerId && sellerId !== "none" && sellerId !== "all" && sellerId !== "null" && sellerId !== "undefined" && sellerId.trim() !== "") ? sellerId.trim() : null;
        let resolvedSellerId = cleanSellerId;
        let sellerCategory = "BOTH";
        let matchedSeller: any = null;
        if (cleanSellerId) {
            try {
                matchedSeller = await db.sellerProfile.findFirst({
                    where: {
                        OR: [
                            { id: cleanSellerId },
                            { trackingId: cleanSellerId },
                            { userId: cleanSellerId }
                        ]
                    }
                });
                if (matchedSeller) {
                    resolvedSellerId = matchedSeller.id;
                    sellerCategory = matchedSeller.businessCategory || "BOTH";
                }
            } catch (err) {
                console.error("Error finding matched seller in getPublicCoupons:", err);
            }
        }

        const activeCoupons = await db.coupon.findMany({
            where: {
                isActive: true,
                NOT: {
                    approvalStatus: { in: ["DRAFT", "REJECTED", "PENDING_APPROVAL", "Draft", "Rejected"] }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        const now = new Date();

        const filteredCoupons = activeCoupons.filter((c: any) => {
            // 1. Seller match
            const cSid = c.appliesToSellerId;
            if (cSid && cSid !== "GLOBAL" && cSid !== "ALL" && cSid !== "null" && cSid !== "undefined" && String(cSid).trim() !== "") {
                if (cleanSellerId || resolvedSellerId) {
                    const targetKeys = [
                        cleanSellerId,
                        resolvedSellerId,
                        matchedSeller?.id,
                        matchedSeller?.trackingId,
                        matchedSeller?.userId,
                        matchedSeller?.businessName,
                        matchedSeller?.user?.name
                    ].filter(Boolean).map((s: string) => String(s).toLowerCase().trim());

                    if (!targetKeys.includes(String(cSid).toLowerCase().trim())) {
                        return false;
                    }
                }
            }

            // 2. Date validity (with 24h timezone tolerance for validFrom)
            if (!c.noExpiry) {
                if (c.validFrom) {
                    const fromDate = new Date(c.validFrom);
                    if (fromDate.getTime() > now.getTime() + 24 * 60 * 60 * 1000) {
                        return false;
                    }
                }
                if (c.validUntil) {
                    const untilDate = new Date(c.validUntil);
                    const endOfDay = new Date(untilDate.getFullYear(), untilDate.getMonth(), untilDate.getDate(), 23, 59, 59, 999);
                    if (endOfDay.getTime() < now.getTime()) {
                        return false;
                    }
                }
            }

            // 3. Category match
            const cat = String(c.category || "BOTH").toUpperCase().trim();
            if (cat && cat !== "BOTH" && cat !== "FOOD" && cat !== "ALL") {
                if (sellerCategory && cat !== sellerCategory.toUpperCase().trim() && sellerCategory !== "BOTH") {
                    return false;
                }
            }

            return true;
        });

        // Resolve effective user context for eligibility checks
        const cleanUserId = (userId && userId !== "none" && userId !== "all" && userId !== "null" && userId !== "undefined" && userId.trim() !== "") ? userId.trim() : null;
        let effectiveUserId: string | null = cleanUserId;
        if (!effectiveUserId) {
            try {
                const session = await getAuthSession();
                effectiveUserId = session?.user?.id || null;
            } catch {
                effectiveUserId = null;
            }
        }

        let userOrderCount = 0;
        const userCouponUsageCounts = new Map<string, number>();

        if (effectiveUserId) {
            try {
                const userOrders = await db.order.findMany({
                    where: {
                        userId: effectiveUserId,
                        status: { not: "CANCELLED" }
                    },
                    select: { appliedCouponId: true }
                });
                userOrderCount = userOrders.length;
                userOrders.forEach((o: any) => {
                    if (o.appliedCouponId) {
                        const key = String(o.appliedCouponId).trim().toUpperCase();
                        userCouponUsageCounts.set(key, (userCouponUsageCounts.get(key) || 0) + 1);
                    }
                });
            } catch (err) {
                console.error("Error checking user coupon history:", err);
            }
        }

        const safeCoupons = filteredCoupons.map((c: any) => {
            let isEligible = true;
            let ineligibilityReason: string | null = null;

            if (effectiveUserId) {
                if (c.customerEligibility === "NEW_ONLY" && userOrderCount > 0) {
                    isEligible = false;
                    ineligibilityReason = "Exclusively for new users on their first order.";
                }

                const perUserLimit = c.perUserLimit || c.maxUsagesPerUser;
                if (perUserLimit && isEligible) {
                    const idKey = String(c.id).trim().toUpperCase();
                    const codeKey = String(c.code).trim().toUpperCase();
                    const usedCount = (userCouponUsageCounts.get(idKey) || 0) + (userCouponUsageCounts.get(codeKey) || 0);
                    if (usedCount >= perUserLimit) {
                        isEligible = false;
                        ineligibilityReason = "You have already used this coupon.";
                    }
                }
            }

            return {
                id: c.id,
                code: c.code,
                description: c.description,
                discountType: c.discountType || (c.discountPercentage ? "PERCENTAGE" : "FLAT"),
                discountPercentage: c.discountPercentage,
                discountAmount: c.discountAmount,
                minimumCartValue: c.minimumCartValue,
                maxDiscountAmount: c.maxDiscountAmount,
                customerEligibility: c.customerEligibility || "ALL",
                appliesTo: c.appliesTo || "ALL",
                appliesToSellerId: c.appliesToSellerId || null,
                appliesToProductId: c.appliesToProductId || null,
                maxUsagesPerUser: c.maxUsagesPerUser || c.perUserLimit || 1,
                maxUsers: c.maxUsers || c.usageLimit || null,
                currentUsersCount: Math.max(0, Number(c.currentUsersCount) || 0),
                noExpiry: c.noExpiry,
                validUntil: c.validUntil,
                isAutoApply: Boolean(c.isAutoApply),
                isEligible,
                ineligibilityReason
            };
        });

        return safeCoupons;
    } catch (err) {
        console.error("Error fetching public coupons:", err);
        return [];
    }
};

export const getPublicPopupBanners = (sellerId: string | null) => unstable_cache(
    async () => {
        const banners = await db.popupBanner.findMany({
            where: {
                isActive: true,
                OR: [
                    { appliesToSellerId: null },
                    ...(sellerId ? [{ appliesToSellerId: sellerId }] : [])
                ]
            },
            orderBy: { createdAt: 'desc' },
        });

        return { banners };
    },
    [`public-popup-banners-${sellerId || 'global'}`],
    { revalidate: 60, tags: ["popup-banners"] }
)();

export const validateCouponForCart = async (req: Request) => {
    const body = await req.json();
    const { code, sellerId, subtotal = 0, items = [], userId, customerPhone, phone, hasNativeDiscount = false } = body;

    if (!code || typeof code !== "string" || !code.trim()) {
        throw new ApiError("Please enter a valid coupon code.", 400);
    }

    const cleanCode = code.trim().toUpperCase();

    // PART 4.1 — Route XP-* cross-platform coupons to external NeoPace engine; leave native logic 100% intact.
    if (isCrossPlatformCouponCode(cleanCode)) {
        let canonicalUserId = normalizeMobile(customerPhone || phone);

        if ((!canonicalUserId || canonicalUserId.length < 10) && userId) {
            const dbUser = await db.user
                .findUnique({ where: { id: String(userId) }, select: { phone: true } })
                .catch(() => null);
            canonicalUserId = normalizeMobile(dbUser?.phone);
        }

        if (!canonicalUserId || canonicalUserId.length < 10) {
            const session = await getAuthSession().catch(() => null);
            if (session?.user?.id) {
                const dbUser = await db.user
                    .findUnique({ where: { id: session.user.id }, select: { phone: true } })
                    .catch(() => null);
                canonicalUserId = normalizeMobile(dbUser?.phone);
            }
        }

        if (!canonicalUserId || canonicalUserId.length < 10) {
            throw new ApiError(
                "Please enter a valid 10-digit mobile number or log in with a linked mobile number to apply this cross-platform coupon.",
                400
            );
        }

        const rawItems: any[] = Array.isArray(items) ? items : [];
        const foodItemIds = Array.from(
            new Set(
                rawItems
                    .map((it) => {
                        const raw = String(it.foodItemId || it.id || "");
                        return raw.includes("_") ? raw.split("_")[0] : raw;
                    })
                    .filter(Boolean)
            )
        );

        const dbFoodItems = foodItemIds.length
            ? await db.foodItem
                  .findMany({
                      where: { id: { in: foodItemIds } },
                      include: {
                          foodCategory: { select: { name: true } },
                          category: { select: { name: true } },
                      },
                  })
                  .catch(() => [])
            : [];
        const foodItemMap = new Map<string, any>();
        dbFoodItems.forEach((fi) => foodItemMap.set(fi.id, fi));

        const cartItems = rawItems.map((it) => {
            const rawId = String(it.foodItemId || it.id || "");
            const baseId = rawId.includes("_") ? rawId.split("_")[0] : rawId;
            const dbItem = foodItemMap.get(baseId);
            const qty = Math.max(1, Math.floor(Number(it.quantity || it.qty || 1)));
            const unitPrice = Number(it.price ?? dbItem?.price ?? 0);
            return {
                external_item_id: baseId || rawId || "unknown",
                category: dbItem ? resolveFoodItemCategoryName(dbItem) : resolveFoodItemCategoryName(it),
                unit_price_minor: toMinorUnits(unitPrice),
                quantity: qty,
            };
        });

        try {
            const xpRes = await validateXpCoupon({
                code: cleanCode,
                canonical_user_id: canonicalUserId,
                has_native_discount: Boolean(hasNativeDiscount),
                cart_items: cartItems,
            });
            const discountInRupees = Math.round((xpRes.discountAmountMinor / 100) * 100) / 100;
            return {
                id: cleanCode,
                code: cleanCode,
                isCrossPlatform: true,
                discountType: "FLAT",
                discountAmount: discountInRupees,
                discountAmountMinor: xpRes.discountAmountMinor,
                discountPercentage: 0,
                calculatedDiscount: discountInRupees,
                remainingUses: xpRes.remainingUses,
                appliesTo: "ALL",
                message: `Cross-platform coupon "${cleanCode}" applied! Saved ₹${discountInRupees.toLocaleString("en-IN")}.`,
            };
        } catch (err: any) {
            if (err instanceof NeoPaceApiError) {
                throw new ApiError(err.message, err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 400);
            }
            throw new ApiError(err?.message || `Failed to validate coupon "${cleanCode}".`, 400);
        }
    }

    if (cleanCode.length > 20) {
        throw new ApiError("Coupon code cannot exceed 20 characters.", 400);
    }
    if (!/^[A-Z0-9_-]+$/.test(cleanCode)) {
        throw new ApiError("Coupon code can only contain letters, numbers, hyphens, and underscores.", 400);
    }

    const now = new Date();

    const coupon = await db.coupon.findFirst({
        where: {
            code: { equals: cleanCode, mode: "insensitive" },
            isActive: true,
            NOT: {
                approvalStatus: { in: ["DRAFT", "REJECTED", "PENDING_APPROVAL", "Draft", "Rejected"] }
            }
        }
    });

    if (!coupon) {
        throw new ApiError(`Coupon "${cleanCode}" is invalid or does not exist.`, 404);
    }

    // Check validity dates (with 24h timezone leeway for validFrom)
    if (coupon.validFrom) {
        const fromDate = new Date(coupon.validFrom);
        if (fromDate.getTime() > now.getTime() + 24 * 60 * 60 * 1000) {
            throw new ApiError(`Coupon "${coupon.code}" is not active yet.`, 400);
        }
    }
    if (!coupon.noExpiry && coupon.validUntil) {
        const untilDate = new Date(coupon.validUntil);
        const endOfDay = new Date(untilDate.getFullYear(), untilDate.getMonth(), untilDate.getDate(), 23, 59, 59, 999);
        if (endOfDay.getTime() < now.getTime()) {
            throw new ApiError(`Coupon "${coupon.code}" has expired.`, 400);
        }
    }

    // Check usage limits
    const totalLimit = coupon.usageLimit || coupon.maxUsers;
    if (totalLimit && coupon.currentUsersCount >= totalLimit) {
        throw new ApiError(`Coupon "${coupon.code}" has reached its maximum usage limit.`, 400);
    }

    // Check seller store restriction
    const cSid = coupon.appliesToSellerId;
    if (cSid && cSid !== "GLOBAL" && cSid !== "ALL" && cSid !== "null" && cSid !== "undefined" && String(cSid).trim() !== "") {
        const couponSeller = await db.sellerProfile.findFirst({
            where: {
                OR: [
                    { id: cSid },
                    { trackingId: cSid },
                    { userId: cSid }
                ]
            },
            select: { id: true, businessName: true, trackingId: true, userId: true }
        });

        // Resolve cart's seller
        let cartSeller: { id: string; businessName: string; trackingId?: string | null; userId?: string | null } | null = null;
        if (sellerId && sellerId !== "seller" && sellerId !== "k-1") {
            cartSeller = await db.sellerProfile.findFirst({
                where: {
                    OR: [
                        { id: sellerId },
                        { trackingId: sellerId },
                        { userId: sellerId }
                    ]
                },
                select: { id: true, businessName: true, trackingId: true, userId: true }
            });
        }

        // If cartSeller not found yet, check from cart items
        if (!cartSeller && Array.isArray(items) && items.length > 0) {
            const rawFirstId = String(items[0].foodItemId || items[0].id || "");
            const firstItemId = rawFirstId.includes("_") ? rawFirstId.split("_")[0] : rawFirstId;
            if (firstItemId) {
                const fi = await db.foodItem.findUnique({
                    where: { id: firstItemId },
                    include: { seller: { select: { id: true, businessName: true, trackingId: true } } }
                });
                if (fi?.seller) cartSeller = fi.seller;
            }
        }

        const couponKitchenName = couponSeller?.businessName ? `"${couponSeller.businessName}"` : "its specific kitchen";
        const cartKitchenName = cartSeller?.businessName ? `"${cartSeller.businessName}"` : "another kitchen";

        if (cartSeller && couponSeller && cartSeller.id !== couponSeller.id) {
            throw new ApiError(`Coupon "${coupon.code}" is exclusive to ${couponKitchenName} and cannot be applied to orders from ${cartKitchenName}.`, 400);
        }

        if (!cartSeller && sellerId && sellerId !== "seller" && couponSeller && sellerId !== couponSeller.id && sellerId !== couponSeller.trackingId) {
            throw new ApiError(`Coupon "${coupon.code}" is exclusive to ${couponKitchenName} and cannot be applied to orders from ${cartKitchenName}.`, 400);
        }
    }

    // Check minimum cart value
    const minCart = coupon.minimumCartValue ?? 0;
    const numSubtotal = Number(subtotal) || 0;
    if (minCart > 0 && numSubtotal < minCart) {
        throw new ApiError(`Coupon "${coupon.code}" requires a minimum order of ₹${minCart}. (Your cart is ₹${numSubtotal})`, 400);
    }

    // Check specific item or category restrictions
    let matchingProductSubtotal = 0;
    let applicableCategoryName: string | null = null;
    let matchingItemIdsList: string[] = [];

    if (coupon.appliesToProductId) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new ApiError(`Coupon "${coupon.code}" is only valid on specific items not present in your cart.`, 400);
        }
        const allowedKeys = coupon.appliesToProductId.split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean);
        if (allowedKeys.length > 0) {
            if (coupon.appliesTo === "CATEGORY") {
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
                    },
                    include: {
                        foodCategory: true,
                        category: true
                    }
                });

                // Find human-readable category name
                const matchedCategories = await db.foodCategory.findMany({
                    where: {
                        OR: [
                            { id: { in: allowedKeys } },
                            { name: { in: allowedKeys, mode: "insensitive" } }
                        ]
                    }
                });
                const matchedGeneralCategories = await db.category.findMany({
                    where: {
                        OR: [
                            { id: { in: allowedKeys } },
                            { name: { in: allowedKeys, mode: "insensitive" } }
                        ]
                    }
                });

                applicableCategoryName = matchedCategories[0]?.name || matchedGeneralCategories[0]?.name || allowedKeys[0];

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
                    throw new ApiError(`Coupon "${coupon.code}" is only valid for items in "${applicableCategoryName || "specific"}" category not present in your cart.`, 400);
                }

                matchingProductSubtotal = items.reduce((sum: number, it: any) => {
                    const itemId = String(it.id || "").toLowerCase();
                    const foodItemId = String(it.foodItemId || "").toLowerCase();
                    const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
                    if (matchingItemIds.has(itemId) || matchingItemIds.has(foodItemId) || matchingItemIds.has(baseId)) {
                        return sum + (Number(it.price) || 0) * (Number(it.quantity || it.qty || 1));
                    }
                    return sum;
                }, 0);

                if (matchingProductSubtotal <= 0) {
                    throw new ApiError(`Coupon "${coupon.code}" is only valid for items in "${applicableCategoryName || "specific"}" category not present in your cart.`, 400);
                }

                matchingItemIdsList = Array.from(matchingItemIds);
            } else {
                // Specific Items Scope (appliesTo === "ITEMS" or specific product configured)
                // 1. Resolve all food items in database matching allowedKeys by ID or by name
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

                // 2. Resolve database names and details for cart items if available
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

                const matchingItems = items.filter((it: any) => {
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

                if (matchingItems.length === 0) {
                    throw new ApiError(`Coupon "${coupon.code}" is only valid on specific items not present in your cart.`, 400);
                }

                matchingProductSubtotal = matchingItems.reduce((sum: number, it: any) => {
                    const price = Number(it.price) || 0;
                    const qty = Number(it.quantity || it.qty || 1);
                    return sum + price * qty;
                }, 0);

                matchingItemIdsList = matchingItems.map((it: any) => {
                    const base = String(it.foodItemId || it.id || "").toLowerCase();
                    return base.includes("_") ? base.split("_")[0] : base;
                });
            }
        }
    }

    // Resolve effective user context
    const cleanUserId = (userId && userId !== "none" && userId !== "all" && userId !== "null" && userId !== "undefined" && userId.trim() !== "") ? userId.trim() : null;
    let effectiveUserId: string | null = cleanUserId;
    if (!effectiveUserId) {
        try {
            const session = await getAuthSession();
            effectiveUserId = session?.user?.id || null;
        } catch {
            effectiveUserId = null;
        }
    }

    // Check customer eligibility (NEW_ONLY)
    if (coupon.customerEligibility === "NEW_ONLY" && effectiveUserId) {
        const previousOrdersCount = await db.order.count({
            where: {
                userId: effectiveUserId,
                status: { not: "CANCELLED" }
            }
        });
        if (previousOrdersCount > 0) {
            throw new ApiError(`Coupon "${coupon.code}" is exclusively for new users on their first order.`, 400);
        }
    }

    // Check per-user limit
    const userLimit = coupon.perUserLimit || coupon.maxUsagesPerUser;
    if (userLimit && effectiveUserId) {
        const usageCount = await db.order.count({
            where: {
                userId: effectiveUserId,
                OR: [
                    { appliedCouponId: coupon.id },
                    { appliedCouponId: coupon.code }
                ],
                status: { not: "CANCELLED" }
            }
        });
        if (usageCount >= userLimit) {
            throw new ApiError(`You have already used coupon "${coupon.code}".`, 400);
        }
    }

    // Calculate discount
    const isPercentage = coupon.discountType === "PERCENTAGE" || (coupon.discountPercentage && !coupon.discountAmount);
    let calculatedDiscount = 0;
    let discountLabel = "";
    const baseDiscountSubtotal = (coupon.appliesToProductId && matchingProductSubtotal > 0) ? matchingProductSubtotal : numSubtotal;

    if (isPercentage) {
        const pct = coupon.discountPercentage || 0;
        calculatedDiscount = Math.round((baseDiscountSubtotal * pct) / 100);
        if (coupon.maxDiscountAmount && calculatedDiscount > coupon.maxDiscountAmount) {
            calculatedDiscount = coupon.maxDiscountAmount;
        }
        discountLabel = `${pct}% OFF`;
    } else {
        const flatAmt = coupon.discountAmount || 0;
        calculatedDiscount = flatAmt;
        discountLabel = `₹${flatAmt} OFF`;
    }

    // Cap discount at subtotal, allowing up to 100% discount
    calculatedDiscount = Math.min(calculatedDiscount, numSubtotal);

    return {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discountType: isPercentage ? "PERCENTAGE" : "FLAT",
        discountPercentage: isPercentage ? (coupon.discountPercentage || 0) : null,
        discountAmount: !isPercentage ? (coupon.discountAmount || 0) : null,
        maxDiscountAmount: coupon.maxDiscountAmount,
        minimumCartValue: coupon.minimumCartValue || 0,
        appliesToProductId: coupon.appliesToProductId || null,
        appliesTo: coupon.appliesTo || (coupon.appliesToProductId ? "ITEMS" : "ALL"),
        appliesToSellerId: coupon.appliesToSellerId || null,
        applicableCategoryName,
        matchingProductSubtotal,
        matchingItemIds: matchingItemIdsList,
        calculatedDiscount,
        discountLabel,
        isAutoApply: Boolean(coupon.isAutoApply),
        message: `Coupon "${coupon.code}" applied! (${discountLabel})`
    };
};
