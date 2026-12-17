import { db } from "@/lib/db";
import { validateUpiId } from "@/lib/upi-validation";

export interface SellerReadinessResult {
  isReadinessCompleted: boolean;
  completedCount: number;
  totalCount: number;
  hasActiveSub: boolean;
  activeSubs: any[];
  deliveryPersonsCount: number;
  foodItemsCount: number;
  checklist: Array<{
    id:
      | "platform_subscription"
      | "card_photo"
      | "cover_image"
      | "delivery_radius"
      | "operating_hours"
      | "upi_payment"
      | "delivery_person"
      | "menu_items";
    step: number;
    title: string;
    isCompleted: boolean;
    value?: any;
    count?: number;
  }>;
}

export async function computeSellerReadiness(
  sellerProfile: any,
  preloadedActiveSubs?: any[]
): Promise<SellerReadinessResult> {
  const [activeSubs, deliveryPersonsCount, foodItemsCount] = await Promise.all([
    preloadedActiveSubs
      ? Promise.resolve(preloadedActiveSubs)
      : db.subscription.findMany({
          where: {
            sellerId: sellerProfile.id,
            status: "ACTIVE",
            validUntil: { gt: new Date() },
          },
          include: { plan: true },
          orderBy: { validUntil: "desc" },
        }),
    db.deliveryPerson.count({ where: { sellerId: sellerProfile.id } }),
    db.foodItem.count({ where: { sellerId: sellerProfile.id } }),
  ]);

  const hasActiveSub = activeSubs.length > 0;
  const activePlanName = activeSubs[0]?.plan?.name || (hasActiveSub ? "Active Partner Plan" : null);

  const hasCardImage = Boolean(sellerProfile.cardImageUrl && sellerProfile.cardImageUrl.trim() !== "");
  const hasBannerImage = Boolean(sellerProfile.bannerImageUrl && sellerProfile.bannerImageUrl.trim() !== "");
  const hasDeliveryRadius = Boolean(sellerProfile.deliveryRadiusReviewed);
  const hasOperatingHours = Boolean(sellerProfile.operatingHoursReviewed);
  const hasUpi = Boolean(sellerProfile.upiId && validateUpiId(sellerProfile.upiId).isValid);
  const hasDeliveryPerson = deliveryPersonsCount > 0;
  const hasMenuItems = foodItemsCount > 0;

  const checklist: SellerReadinessResult["checklist"] = [
    {
      id: "platform_subscription",
      step: 1,
      title: "Choose platform subscription & pay",
      isCompleted: hasActiveSub,
      value: activePlanName,
    },
    {
      id: "card_photo",
      step: 2,
      title: "Kitchen card grid photo upload",
      isCompleted: hasCardImage,
      value: sellerProfile.cardImageUrl || null,
    },
    {
      id: "cover_image",
      step: 3,
      title: "Storefront cover image upload",
      isCompleted: hasBannerImage,
      value: sellerProfile.bannerImageUrl || null,
    },
    {
      id: "delivery_radius",
      step: 4,
      title: "Review delivery radius",
      isCompleted: hasDeliveryRadius,
      value: sellerProfile.deliveryRadiusKm ?? 5.0,
    },
    {
      id: "operating_hours",
      step: 5,
      title: "Review operating hrs",
      isCompleted: hasOperatingHours,
      value: sellerProfile.operatingHours || "[]",
    },
    {
      id: "upi_payment",
      step: 6,
      title: "Add upi to get payments",
      isCompleted: hasUpi,
      value: sellerProfile.upiId || null,
    },
    {
      id: "delivery_person",
      step: 7,
      title: "Add delivery person",
      isCompleted: hasDeliveryPerson,
      count: deliveryPersonsCount,
    },
    {
      id: "menu_items",
      step: 8,
      title: "Add Items in Menu",
      isCompleted: hasMenuItems,
      count: foodItemsCount,
    },
  ];

  const completedCount = checklist.filter((c) => c.isCompleted).length;
  const totalCount = checklist.length;
  const isReadinessCompleted =
    completedCount === totalCount || Boolean(sellerProfile.isReadinessCompleted);

  if (completedCount === totalCount && !sellerProfile.isReadinessCompleted) {
    await db.sellerProfile.update({
      where: { id: sellerProfile.id },
      data: { isReadinessCompleted: true },
    });
    sellerProfile.isReadinessCompleted = true;
  }

  return {
    isReadinessCompleted,
    completedCount,
    totalCount,
    hasActiveSub,
    activeSubs,
    deliveryPersonsCount,
    foodItemsCount,
    checklist,
  };
}
