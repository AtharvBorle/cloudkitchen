/**
 * Shared client for the external NeoPace Coupon & Offers Engine.
 *
 * Conventions:
 * - Platform scope: neocloudbites (e-commerce PRODUCT items with required category).
 * - All money amounts (*_minor) are integer paise in INR (₹1 = 100 paise).
 * - Customer identification (canonical_user_id) is normalized 10-digit mobile number.
 * - Cross-platform coupon codes carry the "XP-" prefix.
 * - Catalog sync and event emission failures are logged and never crash CRUD or checkout.
 */

import { db } from "@/lib/db";

export interface NeoPaceCatalogItem {
  external_item_id: string;
  item_type: "PRODUCT";
  display_name: string;
  category: string;
  currency: "INR";
  base_price_minor: number;
  is_active: boolean;
}

export interface NeoPaceCartItem {
  external_item_id: string;
  category: string;
  unit_price_minor: number;
  quantity: number;
}

export interface NeoPaceEventItem {
  external_item_id: string;
  category: string;
  amount_minor: number;
}

export interface NeoPaceIssuedCoupon {
  code: string;
  discount_type: string;
  discount_value: number;
  discount_label?: string | null;
  target_platform_slug: string;
  target_platform_name?: string | null;
  target_platform_url?: string | null;
  max_uses?: number | null;
  expires_at?: string | null;
}

export interface NeoPaceValidatePayload {
  code: string;
  platform_slug?: string;
  canonical_user_id: string;
  currency?: "INR";
  has_native_discount: boolean;
  cart_items: NeoPaceCartItem[];
}

export interface NeoPaceValidateResult {
  discountAmountMinor: number;
  remainingUses: number | null;
  raw?: any;
}

export interface NeoPaceReservePayload extends NeoPaceValidatePayload {
  external_order_id: string;
  idempotency_key: string;
}

export interface NeoPaceReserveResult {
  reservationId: string;
  discountAmountMinor: number;
  remainingUses: number | null;
  reservation: any;
}

export interface NeoPaceOrderMetadata {
  isCrossPlatform?: boolean;
  xpCouponCode?: string | null;
  xpDiscountAmount?: number;
  xpDiscountAmountMinor?: number;
  xpReservationId?: string | null;
  purchaseEventEmitted?: boolean;
  purchaseEventId?: string | null;
  issuedCoupons?: NeoPaceIssuedCoupon[];
}

export class NeoPaceApiError extends Error {
  statusCode: number;
  payload?: any;

  constructor(message: string, statusCode: number = 400, payload?: any) {
    super(message);
    this.name = "NeoPaceApiError";
    this.statusCode = statusCode;
    this.payload = payload;
  }
}

export function getNeoPaceConfig() {
  const engineUrl = (
    process.env.NEOPACE_ENGINE_URL ||
    "https://coupons.omkarjoshi.online/api/v1/engine"
  ).replace(/\/+$/, "");
  const platformSlug = (process.env.NEOPACE_PLATFORM_SLUG || "neocloudbites").trim();
  const platformKey = (process.env.NEOPACE_PLATFORM_KEY || "").trim();

  return {
    engineUrl,
    platformSlug,
    platformKey,
    isConfigured: Boolean(engineUrl && platformSlug && platformKey),
  };
}

/**
 * Normalizes an Indian mobile number to its last 10 digits.
 * Strips spaces, hyphens, parentheses, and +91/country code prefixes.
 */
export function normalizeMobile(phone?: string | null): string {
  if (!phone) return "";
  const digits = String(phone).replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function isCrossPlatformCouponCode(code?: string | null): boolean {
  if (!code) return false;
  return String(code).trim().toUpperCase().startsWith("XP-");
}

export function toMinorUnits(amountInRupees: number | string | null | undefined): number {
  const num = Number(amountInRupees ?? 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num * 100);
}

/**
 * Resolves a non-empty category string for a FoodItem record.
 */
export function resolveFoodItemCategoryName(item: any): string {
  const candidates = [
    item?.foodCategory?.name,
    item?.category?.name,
    typeof item?.categoryName === "string" ? item.categoryName : null,
    typeof item?.foodCategory === "string" ? item.foodCategory : null,
    typeof item?.category === "string" ? item.category : null,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) {
      return c.trim();
    }
  }
  return "Food";
}

export function mapFoodItemToNeoPaceCatalogItem(item: any): NeoPaceCatalogItem {
  return {
    external_item_id: String(item.id),
    item_type: "PRODUCT",
    display_name: String(item.name || "Dish").trim() || "Dish",
    category: resolveFoodItemCategoryName(item),
    currency: "INR",
    base_price_minor: toMinorUnits(item.price),
    is_active: Boolean(item.isAvailable !== false),
  };
}

async function neopaceRequest<T = any>(
  path: string,
  options: { method: "GET" | "POST" | "PUT" | "DELETE"; body?: any; timeoutMs?: number }
): Promise<T> {
  const cfg = getNeoPaceConfig();
  if (!cfg.isConfigured) {
    throw new NeoPaceApiError(
      "Cross-platform coupon engine is not configured (missing NEOPACE_PLATFORM_KEY).",
      503
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 8000);

  try {
    const res = await fetch(`${cfg.engineUrl}${path}`, {
      method: options.method,
      headers: {
        "Content-Type": "application/json",
        "x-platform-key": cfg.platformKey,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const json = await res.json().catch(() => null);

    if (!res.ok) {
      const message =
        json?.error?.message ||
        (typeof json?.error === "string" ? json.error : null) ||
        json?.message ||
        `NeoPace request failed with status ${res.status}`;
      throw new NeoPaceApiError(message, res.status, json);
    }

    return json as T;
  } catch (err: any) {
    if (err instanceof NeoPaceApiError) throw err;
    const isAbort = err?.name === "AbortError";
    throw new NeoPaceApiError(
      isAbort
        ? "NeoPace coupon engine request timed out."
        : err?.message || "Failed to connect to NeoPace coupon engine.",
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * PART 2.1 — Upsert product catalog item(s) in NeoPace (max 500 per call).
 */
export async function syncCatalogItems(
  items: NeoPaceCatalogItem[],
  replaceAll: boolean = false
): Promise<{ success: boolean; synced: number; error?: string }> {
  const cfg = getNeoPaceConfig();
  if (!cfg.isConfigured) {
    console.warn("[NeoPace] Skipping catalog sync: NEOPACE_PLATFORM_KEY is not configured.");
    return { success: false, synced: 0, error: "NEOPACE_PLATFORM_KEY not configured" };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { success: true, synced: 0 };
  }

  try {
    await neopaceRequest(
      `/catalog/${encodeURIComponent(cfg.platformSlug)}/items`,
      {
        method: "PUT",
        body: {
          replace_all: replaceAll,
          items,
        },
      }
    );
    return { success: true, synced: items.length };
  } catch (err: any) {
    console.error("[NeoPace] Catalog sync failed:", err?.message || err);
    return { success: false, synced: 0, error: err?.message || String(err) };
  }
}

/**
 * PART 2.2 — Delete / archive a product item from NeoPace catalog.
 */
export async function deleteCatalogItem(
  externalItemId: string
): Promise<{ success: boolean; error?: string }> {
  const cfg = getNeoPaceConfig();
  if (!cfg.isConfigured) {
    console.warn("[NeoPace] Skipping catalog delete: NEOPACE_PLATFORM_KEY is not configured.");
    return { success: false, error: "NEOPACE_PLATFORM_KEY not configured" };
  }
  if (!externalItemId) return { success: false, error: "Missing externalItemId" };

  try {
    await neopaceRequest(
      `/catalog/${encodeURIComponent(cfg.platformSlug)}/items/${encodeURIComponent(String(externalItemId))}`,
      { method: "DELETE" }
    );
    return { success: true };
  } catch (err: any) {
    console.error("[NeoPace] Catalog delete failed for item", externalItemId, ":", err?.message || err);
    return { success: false, error: err?.message || String(err) };
  }
}

/**
 * PART 3 — Emit order.completed purchase event to NeoPace to issue cross-platform coupons.
 * Never throws: logs failure and returns empty issuedCoupons.
 */
export async function emitPurchaseEvent(input: {
  orderId: string;
  canonicalUserId: string;
  netPaidAmountMinor: number;
  nativeCouponUsed?: string | null;
  items: NeoPaceEventItem[];
}): Promise<{ success: boolean; eventId: string; issuedCoupons: NeoPaceIssuedCoupon[]; error?: string }> {
  const cfg = getNeoPaceConfig();
  const eventId = `${cfg.platformSlug}_evt_${input.orderId}`;

  if (!cfg.isConfigured) {
    console.warn("[NeoPace] Skipping purchase event: NEOPACE_PLATFORM_KEY is not configured.");
    return { success: false, eventId, issuedCoupons: [], error: "NEOPACE_PLATFORM_KEY not configured" };
  }

  const normalizedPhone = normalizeMobile(input.canonicalUserId);
  if (!normalizedPhone || normalizedPhone.length < 10) {
    console.warn("[NeoPace] Skipping purchase event: missing valid 10-digit mobile for order", input.orderId);
    return { success: false, eventId, issuedCoupons: [], error: "Missing valid 10-digit mobile" };
  }

  try {
    const res = await neopaceRequest<any>("/events", {
      method: "POST",
      body: {
        event_id: eventId,
        event_type: "order.completed",
        platform_slug: cfg.platformSlug,
        order_id: String(input.orderId),
        canonical_user_id: normalizedPhone,
        net_paid_amount_minor: Math.max(0, Math.round(input.netPaidAmountMinor)),
        native_coupon_used: input.nativeCouponUsed || null,
        currency: "INR",
        items: input.items.map((it) => ({
          external_item_id: String(it.external_item_id),
          category: String(it.category || "Food").trim() || "Food",
          amount_minor: Math.max(0, Math.round(it.amount_minor)),
        })),
      },
    });

    const issuedCoupons: NeoPaceIssuedCoupon[] = Array.isArray(res?.data?.issuedCoupons)
      ? res.data.issuedCoupons
      : Array.isArray(res?.issuedCoupons)
        ? res.issuedCoupons
        : [];

    return { success: true, eventId, issuedCoupons };
  } catch (err: any) {
    console.error("[NeoPace] Purchase event emission failed for order", input.orderId, ":", err?.message || err);
    return { success: false, eventId, issuedCoupons: [], error: err?.message || String(err) };
  }
}

/**
 * PART 4.1 — Validate an XP-* cross-platform coupon at checkout.
 */
export async function validateXpCoupon(
  payload: NeoPaceValidatePayload
): Promise<NeoPaceValidateResult> {
  const cfg = getNeoPaceConfig();
  const res = await neopaceRequest<any>("/coupons/validate", {
    method: "POST",
    body: {
      code: payload.code.trim().toUpperCase(),
      platform_slug: payload.platform_slug || cfg.platformSlug,
      canonical_user_id: normalizeMobile(payload.canonical_user_id),
      currency: payload.currency || "INR",
      has_native_discount: Boolean(payload.has_native_discount),
      cart_items: payload.cart_items.map((it) => ({
        external_item_id: String(it.external_item_id),
        category: String(it.category || "Food").trim() || "Food",
        unit_price_minor: Math.max(0, Math.round(it.unit_price_minor)),
        quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
      })),
    },
  });

  const data = res?.data || res || {};
  return {
    discountAmountMinor: Math.max(0, Math.round(Number(data.discountAmountMinor ?? data.discount_amount_minor ?? 0))),
    remainingUses: data.remainingUses ?? data.remaining_uses ?? null,
    raw: data,
  };
}

/**
 * PART 4.2 — Reserve an XP-* coupon lock before charging payment gateway.
 */
export async function reserveXpCoupon(
  payload: NeoPaceReservePayload
): Promise<NeoPaceReserveResult> {
  const cfg = getNeoPaceConfig();
  const res = await neopaceRequest<any>("/coupons/reserve", {
    method: "POST",
    body: {
      code: payload.code.trim().toUpperCase(),
      platform_slug: payload.platform_slug || cfg.platformSlug,
      canonical_user_id: normalizeMobile(payload.canonical_user_id),
      currency: payload.currency || "INR",
      has_native_discount: Boolean(payload.has_native_discount),
      cart_items: payload.cart_items.map((it) => ({
        external_item_id: String(it.external_item_id),
        category: String(it.category || "Food").trim() || "Food",
        unit_price_minor: Math.max(0, Math.round(it.unit_price_minor)),
        quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
      })),
      external_order_id: String(payload.external_order_id),
      idempotency_key: String(payload.idempotency_key),
    },
  });

  const data = res?.data || res || {};
  const reservation = data.reservation || data;
  const reservationId = String(reservation?.id || data.reservationId || data.reservation_id || "");

  if (!reservationId) {
    throw new NeoPaceApiError("Coupon reservation response did not include a reservation ID.", 502, data);
  }

  return {
    reservationId,
    discountAmountMinor: Math.max(0, Math.round(Number(data.discountAmountMinor ?? reservation?.discount_amount_minor ?? 0))),
    remainingUses: data.remainingUses ?? data.remaining_uses ?? null,
    reservation,
  };
}

/**
 * PART 4.3a — Commit a reserved XP-* coupon after payment succeeds.
 */
export async function commitXpCoupon(
  reservationId: string,
  externalOrderId: string
): Promise<{ success: boolean; error?: string }> {
  if (!reservationId) return { success: false, error: "Missing reservationId" };
  try {
    await neopaceRequest("/coupons/commit", {
      method: "POST",
      body: {
        reservation_id: String(reservationId),
        external_order_id: String(externalOrderId),
      },
    });
    return { success: true };
  } catch (err: any) {
    console.error("[NeoPace] Coupon commit failed for reservation", reservationId, ":", err?.message || err);
    return { success: false, error: err?.message || String(err) };
  }
}

/**
 * PART 4.3b — Release a reserved XP-* coupon if payment fails or is cancelled.
 */
export async function releaseXpCoupon(
  reservationId: string
): Promise<{ success: boolean; error?: string }> {
  if (!reservationId) return { success: false, error: "Missing reservationId" };
  try {
    await neopaceRequest("/coupons/release", {
      method: "POST",
      body: {
        reservation_id: String(reservationId),
      },
    });
    return { success: true };
  } catch (err: any) {
    console.error("[NeoPace] Coupon release failed for reservation", reservationId, ":", err?.message || err);
    return { success: false, error: err?.message || String(err) };
  }
}

/**
 * PART 4.4 — Fetch active cross-platform coupons targeted to neocloudbites for a customer mobile.
 */
export async function getUserXpCoupons(phoneOrCanonicalId: string): Promise<NeoPaceIssuedCoupon[]> {
  const cfg = getNeoPaceConfig();
  if (!cfg.isConfigured) return [];
  const normalized = normalizeMobile(phoneOrCanonicalId);
  if (!normalized || normalized.length < 10) return [];

  try {
    const res = await neopaceRequest<any>(
      `/coupons/user/${encodeURIComponent(normalized)}`,
      { method: "GET" }
    );
    const rawList =
      (Array.isArray(res?.data?.coupons) && res.data.coupons) ||
      (Array.isArray(res?.data) && res.data) ||
      (Array.isArray(res?.coupons) && res.coupons) ||
      [];
    return rawList.filter(
      (c: any) =>
        String(c?.target_platform_slug || "").toLowerCase() === cfg.platformSlug.toLowerCase() &&
        String(c?.status || "").toUpperCase() === "ACTIVE"
    );
  } catch (err: any) {
    console.error("[NeoPace] Failed to fetch user coupons:", err?.message || err);
    return [];
  }
}

/**
 * Safely reads `_neopace` metadata stored inside `Order.taxBreakdown` JSON
 * (keeps existing Prisma schema 100% untouched).
 */
export function parseNeoPaceOrderMeta(taxBreakdownRaw?: string | null): NeoPaceOrderMetadata {
  if (!taxBreakdownRaw) return {};
  try {
    const parsed = typeof taxBreakdownRaw === "string" ? JSON.parse(taxBreakdownRaw) : taxBreakdownRaw;
    if (parsed && typeof parsed === "object" && parsed._neopace && typeof parsed._neopace === "object") {
      return parsed._neopace as NeoPaceOrderMetadata;
    }
  } catch {}
  return {};
}

export function mergeNeoPaceMetaIntoTaxBreakdown(
  taxBreakdownRaw: string | null | undefined,
  metaPatch: Partial<NeoPaceOrderMetadata>
): string {
  let base: Record<string, any> = {};
  if (taxBreakdownRaw) {
    try {
      const parsed = typeof taxBreakdownRaw === "string" ? JSON.parse(taxBreakdownRaw) : taxBreakdownRaw;
      if (parsed && typeof parsed === "object") base = { ...parsed };
    } catch {}
  }
  const existingMeta: NeoPaceOrderMetadata =
    base._neopace && typeof base._neopace === "object" ? base._neopace : {};
  base._neopace = {
    ...existingMeta,
    ...metaPatch,
  };
  return JSON.stringify(base);
}

/**
 * Emits `order.completed` event once (idempotently) for a paid/completed Order
 * and attaches any returned `issuedCoupons` inside `Order.taxBreakdown._neopace`.
 * Never throws.
 */
export async function emitAndSaveOrderPurchaseEvent(orderId: string): Promise<NeoPaceIssuedCoupon[]> {
  try {
    const cfg = getNeoPaceConfig();
    if (!cfg.isConfigured) return [];

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { phone: true } },
      },
    });
    if (!order) return [];

    const existingMeta = parseNeoPaceOrderMeta(order.taxBreakdown);
    if (existingMeta.purchaseEventEmitted) {
      return Array.isArray(existingMeta.issuedCoupons) ? existingMeta.issuedCoupons : [];
    }

    const phone = normalizeMobile(
      (order.customerPhone && order.customerPhone !== "N/A" ? order.customerPhone : null) ||
        order.user?.phone
    );
    if (!phone || phone.length < 10) {
      console.warn("[NeoPace] Cannot emit purchase event: no valid phone for order", orderId);
      return [];
    }

    let parsedItems: any[] = [];
    try {
      parsedItems = JSON.parse(order.items || "[]");
    } catch {}

    const foodItemIds = Array.from(
      new Set(
        parsedItems
          .map((it) => {
            const raw = String(it.foodItemId || it.id || "");
            return raw.includes("_") ? raw.split("_")[0] : raw;
          })
          .filter(Boolean)
      )
    );

    const dbFoodItems = foodItemIds.length
      ? await db.foodItem.findMany({
          where: { id: { in: foodItemIds } },
          include: {
            foodCategory: { select: { name: true } },
            category: { select: { name: true } },
          },
        })
      : [];
    const foodItemMap = new Map<string, any>();
    dbFoodItems.forEach((fi) => foodItemMap.set(fi.id, fi));

    const eventItems: NeoPaceEventItem[] = parsedItems.map((it) => {
      const rawId = String(it.foodItemId || it.id || "");
      const baseId = rawId.includes("_") ? rawId.split("_")[0] : rawId;
      const dbItem = foodItemMap.get(baseId);
      const qty = Math.max(1, Number(it.quantity || it.qty || 1));
      const unitPrice = Number(it.price ?? dbItem?.price ?? 0);
      return {
        external_item_id: baseId || rawId,
        category: dbItem ? resolveFoodItemCategoryName(dbItem) : resolveFoodItemCategoryName(it),
        amount_minor: toMinorUnits(unitPrice * qty),
      };
    });

    // Only report native/local coupon codes (never XP- cross-platform codes)
    let nativeCouponUsed: string | null = null;
    if (order.appliedCouponId && !isCrossPlatformCouponCode(order.appliedCouponId)) {
      const nativeCoupon = await db.coupon
        .findFirst({
          where: {
            OR: [{ id: order.appliedCouponId }, { code: order.appliedCouponId }],
          },
          select: { code: true },
        })
        .catch(() => null);
      nativeCouponUsed = nativeCoupon?.code || order.appliedCouponId;
    }

    const result = await emitPurchaseEvent({
      orderId: order.id,
      canonicalUserId: phone,
      netPaidAmountMinor: toMinorUnits(order.totalAmount),
      nativeCouponUsed,
      items: eventItems,
    });

    if (result.success) {
      const updatedTaxBreakdown = mergeNeoPaceMetaIntoTaxBreakdown(order.taxBreakdown, {
        purchaseEventEmitted: true,
        purchaseEventId: result.eventId,
        issuedCoupons: result.issuedCoupons,
      });
      await db.order.update({
        where: { id: order.id },
        data: { taxBreakdown: updatedTaxBreakdown },
      });
      return result.issuedCoupons;
    }

    return [];
  } catch (err: any) {
    console.error("[NeoPace] emitAndSaveOrderPurchaseEvent error for order", orderId, ":", err?.message || err);
    return [];
  }
}

export const neopaceCouponClient = {
  normalizeMobile,
  isCrossPlatformCouponCode,
  toMinorUnits,
  getNeoPaceConfig,
  resolveFoodItemCategoryName,
  mapFoodItemToNeoPaceCatalogItem,
  syncCatalogItems,
  deleteCatalogItem,
  emitPurchaseEvent,
  validateXpCoupon,
  reserveXpCoupon,
  commitXpCoupon,
  releaseXpCoupon,
  getUserXpCoupons,
  parseNeoPaceOrderMeta,
  mergeNeoPaceMetaIntoTaxBreakdown,
  emitAndSaveOrderPurchaseEvent,
};

export default neopaceCouponClient;
