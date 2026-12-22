import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { getCategoryExpiries } from "@/lib/subscription";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    try {
        const session = await getAuthSession();
        if (!session?.user) {
            throw new ApiError("Please log in first to view dashboard overview.", 401);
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

        // Support date query params: ?from=YYYY-MM-DD&to=YYYY-MM-DD, ?from=ISO&to=ISO, or ?date=YYYY-MM-DD
        const { searchParams } = new URL(req.url);
        const dateQuery = searchParams.get("date");
        const fromQuery = searchParams.get("from");
        const toQuery = searchParams.get("to");

        const parseBoundDate = (value: string, isEnd: boolean): Date | null => {
            const trimmed = value.trim();
            if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
                const [y, m, d] = trimmed.split("-").map(Number);
                return isEnd
                    ? new Date(y, m - 1, d, 23, 59, 59, 999)
                    : new Date(y, m - 1, d, 0, 0, 0, 0);
            }
            const parsed = new Date(trimmed);
            return isNaN(parsed.getTime()) ? null : parsed;
        };

        const formatLocalYMD = (d: Date): string =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

        const now = new Date();
        const todayYMD = formatLocalYMD(now);
        let startDate: Date;
        let endDate: Date;

        if (fromQuery || toQuery) {
            const parsedFrom = fromQuery ? parseBoundDate(fromQuery, false) : null;
            const parsedTo = toQuery ? parseBoundDate(toQuery, true) : null;

            if (parsedFrom && parsedTo) {
                startDate = parsedFrom;
                endDate = parsedTo;
            } else if (parsedFrom) {
                startDate = parsedFrom;
                const endFallback = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
                endDate = parsedFrom > endFallback
                    ? new Date(parsedFrom.getFullYear(), parsedFrom.getMonth(), parsedFrom.getDate(), 23, 59, 59, 999)
                    : endFallback;
            } else if (parsedTo) {
                startDate = new Date(parsedTo.getFullYear(), parsedTo.getMonth(), parsedTo.getDate(), 0, 0, 0, 0);
                endDate = parsedTo;
            } else {
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
                endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            }

            if (startDate.getTime() > endDate.getTime()) {
                const origStartYMD = formatLocalYMD(startDate);
                const origEndYMD = formatLocalYMD(endDate);
                startDate = parseBoundDate(origEndYMD, false) || startDate;
                endDate = parseBoundDate(origStartYMD, true) || endDate;
            }
        } else if (dateQuery && /^\d{4}-\d{2}-\d{2}$/.test(dateQuery)) {
            const [y, m, d] = dateQuery.split("-").map(Number);
            startDate = new Date(y, m - 1, d, 0, 0, 0, 0);
            endDate = new Date(y, m - 1, d, 23, 59, 59, 999);
        } else {
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
            endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        }

        const formattedFromDate = formatLocalYMD(startDate);
        const formattedToDate = formatLocalYMD(endDate);
        const isRange = formattedFromDate !== formattedToDate;
        const isToday = !isRange && formattedFromDate === todayYMD;

        const roomSetting = await db.systemSettings.findUnique({
            where: { key: "ENABLE_ROOM_MODULE" }
        });
        const isRoomEnabled = roomSetting?.value === "true";

        const menuItemsCount = await db.foodItem.count({ where: { sellerId: sellerProfile.id } });
        const roomsCount = isRoomEnabled ? await db.room.count({ where: { sellerId: sellerProfile.id } }) : 0;
        const pendingBookingsCount = isRoomEnabled ? await db.booking.count({
            where: {
                room: { sellerId: sellerProfile.id },
                status: "PENDING"
            }
        }) : 0;
        const activeBookingsCount = isRoomEnabled ? await db.booking.count({
            where: {
                room: { sellerId: sellerProfile.id },
                status: { in: ["PENDING", "CONFIRMED"] }
            }
        }) : 0;

        // Day's orders (created between startDate and endDate)
        const dayOrders = await db.order.findMany({
            where: {
                sellerId: sellerProfile.id,
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            }
        });

        const nonCancelledOrders = dayOrders.filter((o) => o.status !== "CANCELLED");
        const completedOrders = dayOrders.filter(
            (o) => o.status === "DELIVERED" || o.status === "COMPLETED"
        );
        const todayOrdersCount = completedOrders.length;

        // Day's completed/paid revenue (sum of completed orders and non-cancelled paid orders on this day)
        const dayDeliveredOrders = nonCancelledOrders.filter(
            (o) => o.status === "DELIVERED" || o.status === "COMPLETED" || o.isPaid
        );
        const todayRevenue = dayDeliveredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        // All time completed orders and revenue
        const allCompletedOrders = await db.order.findMany({
            where: {
                sellerId: sellerProfile.id,
                status: { in: ["DELIVERED", "COMPLETED"] }
            },
            select: { totalAmount: true }
        });
        const allTimeRevenue = allCompletedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const allTimeOrdersCount = allCompletedOrders.length;

        // Active orders currently in kitchen / delivery pipeline
        const activeOrdersCount = await db.order.count({
            where: {
                sellerId: sellerProfile.id,
                status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "ON_THE_WAY"] }
            }
        });

        // 2. Riders of this seller & active COD wallet balances (amount currently in rider's hand)
        const riders = await db.deliveryPerson.findMany({
            where: { sellerId: sellerProfile.id },
            select: { id: true, outstandingBalance: true }
        });
        const riderIds = riders.map((r) => r.id);
        const riderTotalCodOutstanding = riders.reduce(
            (sum, r) => sum + Math.max(0, r.outstandingBalance || 0),
            0
        );

        // 3. Settlements recorded by seller from delivery riders on this day
        const daySettlements = await db.deliveryTransaction.findMany({
            where: {
                deliveryPersonId: { in: riderIds },
                type: "SETTLEMENT",
                status: "COMPLETED",
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            }
        });
        const todaySettledCod = daySettlements.reduce((sum, tx) => sum + (tx.amount || 0), 0);

        // 4. Day's COD orders placed and delivered
        const codOrders = nonCancelledOrders.filter((o) => o.paymentMethod === "COD");
        const todayCodAmount = codOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const todayCodDelivered = codOrders
            .filter((o) => o.status === "DELIVERED" || o.status === "COMPLETED" || o.isPaid)
            .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        // Unsettled COD from this day's completed orders cannot exceed the actual COD still in the rider's hand.
        // Once the rider hands over the cash to the kitchen owner, riderTotalCodOutstanding is 0, so unsettled is 0.
        const unsettledDayCod = Math.min(
            riderTotalCodOutstanding,
            Math.max(0, todayCodDelivered - todaySettledCod)
        );

        const activeSubs = await db.subscription.findMany({
            where: {
                sellerId: sellerProfile.id,
                status: "ACTIVE",
                validUntil: {
                    gt: new Date()
                }
            },
            include: {
                plan: true
            },
            orderBy: {
                createdAt: "asc"
            }
        });

        const isFoodCategoryApproved =
            sellerProfile.verificationStatus === "APPROVED" &&
            (sellerProfile.businessCategory === "FOOD" ||
                sellerProfile.businessCategory === "BOTH" ||
                sellerProfile.foodVerificationStatus === "APPROVED");

        const isPropertyCategoryApproved =
            isRoomEnabled &&
            sellerProfile.verificationStatus === "APPROVED" &&
            (sellerProfile.businessCategory === "PROPERTY" ||
                sellerProfile.businessCategory === "BOTH" ||
                sellerProfile.propertyVerificationStatus === "APPROVED");

        const { foodExpiry, propertyExpiry } = getCategoryExpiries(activeSubs);
        const isFoodActive = (foodExpiry ? foodExpiry > new Date() : false) && isFoodCategoryApproved;
        const isPropertyActive = isRoomEnabled && (propertyExpiry ? propertyExpiry > new Date() : false) && isPropertyCategoryApproved;

        const newestActiveSub = activeSubs.sort((a, b) => b.validUntil.getTime() - a.validUntil.getTime())[0];

        // COD Outstanding only shows COD amount currently still in the hand of the rider.
        // Once the rider hands over the cash to the kitchen owner, codOutstandingVal is 0.
        const codOutstandingVal = isToday
            ? riderTotalCodOutstanding
            : unsettledDayCod;

        const formattedSelectedDate = formattedFromDate;

        return successResponse({
            sellerProfile,
            todayOrdersCount,
            todayRevenue,
            totalRevenue: allTimeRevenue,
            allTimeRevenue,
            allTimeOrdersCount,
            activeOrdersCount,
            todayCodAmount,
            todayCodDelivered,
            todaySettledCod,
            riderTotalCodOutstanding,
            codOutstanding: codOutstandingVal,
            selectedDate: formattedSelectedDate,
            fromDate: formattedFromDate,
            toDate: formattedToDate,
            isRange,
            isToday,
            menuItemsCount,
            roomsCount,
            pendingBookingsCount,
            activeBookingsCount,
            validUntilDate: newestActiveSub?.validUntil || null,
            isFoodActive,
            isPropertyActive,
            isRoomEnabled
        });
    } catch (error: any) {
        if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
        console.error("Dashboard overview stats error:", error);
        return errorResponse("Internal server error", 500);
    }
}
