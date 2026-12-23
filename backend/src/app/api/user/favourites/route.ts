import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { errorResponse, successResponse } from "@/lib/api-response";

export const dynamic = "force-dynamic";

interface StoredFavouriteItem {
  id: string;
  title: string;
  badge?: string;
  image: string;
  link: string;
  kitchenId?: string;
  source?: "collection" | "dish" | "kitchen";
  addedAt: string;
}

const MAX_FAVOURITES = 200;

function getStorageKey(userId: string): string {
  return `user_favourites_${userId}`;
}

function sanitizeFavouriteItem(raw: any): StoredFavouriteItem | null {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id || "").trim();
  if (!id) return null;
  const title = String(raw.title || "Item").trim().slice(0, 140) || "Item";
  const image = String(raw.image || "/images/places/place-pizza.png").trim().slice(0, 1000);
  const link = String(raw.link || "/explore-desktop").trim().slice(0, 500);
  const badge = raw.badge ? String(raw.badge).trim().slice(0, 60) : undefined;
  const kitchenId = raw.kitchenId ? String(raw.kitchenId).trim().slice(0, 120) : undefined;
  const rawSource = String(raw.source || "").toLowerCase();
  const source: StoredFavouriteItem["source"] =
    rawSource === "dish" || rawSource === "kitchen" || rawSource === "collection"
      ? rawSource
      : "collection";
  const addedAt = raw.addedAt ? String(raw.addedAt) : new Date().toISOString();

  return {
    id,
    title,
    ...(badge ? { badge } : {}),
    image,
    link,
    ...(kitchenId ? { kitchenId } : {}),
    source,
    addedAt,
  };
}

function deduplicateItems(items: StoredFavouriteItem[]): StoredFavouriteItem[] {
  const seen = new Set<string>();
  const out: StoredFavouriteItem[] = [];
  for (const it of items) {
    if (!seen.has(it.id)) {
      seen.add(it.id);
      out.push(it);
    }
    if (out.length >= MAX_FAVOURITES) break;
  }
  return out;
}

async function readUserFavourites(userId: string): Promise<StoredFavouriteItem[]> {
  const key = getStorageKey(userId);
  const rec = await db.systemSettings.findUnique({ where: { key } });
  if (!rec?.value) return [];
  try {
    const parsed = JSON.parse(rec.value);
    if (!Array.isArray(parsed)) return [];
    return deduplicateItems(
      parsed.map(sanitizeFavouriteItem).filter((x): x is StoredFavouriteItem => x !== null)
    );
  } catch {
    return [];
  }
}

async function writeUserFavourites(userId: string, items: StoredFavouriteItem[]): Promise<StoredFavouriteItem[]> {
  const key = getStorageKey(userId);
  const cleaned = deduplicateItems(items);
  await db.systemSettings.upsert({
    where: { key },
    create: { id: key, key, value: JSON.stringify(cleaned) },
    update: { value: JSON.stringify(cleaned) },
  });
  return cleaned;
}

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      throw new ApiError("Please log in first to view your favourites.", 401);
    }
    const items = await readUserFavourites(session.user.id);
    return successResponse({ userId: session.user.id, items }, "Favourites loaded");
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("GET /api/user/favourites error:", error);
    return errorResponse("Failed to load favourites", 500);
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      throw new ApiError("Please log in first to sync favourites.", 401);
    }
    const body = await req.json().catch(() => ({}));
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const sanitized = rawItems
      .map(sanitizeFavouriteItem)
      .filter((x: StoredFavouriteItem | null): x is StoredFavouriteItem => x !== null);
    const saved = await writeUserFavourites(session.user.id, sanitized);
    return successResponse({ userId: session.user.id, items: saved }, "Favourites synced");
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("PUT /api/user/favourites error:", error);
    return errorResponse("Failed to save favourites", 500);
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      throw new ApiError("Please log in first to update favourites.", 401);
    }
    const body = await req.json().catch(() => ({}));
    const item = sanitizeFavouriteItem(body?.item || body);
    if (!item) {
      throw new ApiError("Invalid favourite item payload.", 400);
    }

    const current = await readUserFavourites(session.user.id);
    const exists = current.some((it) => it.id === item.id);
    const next = exists
      ? current.filter((it) => it.id !== item.id)
      : [item, ...current];
    const saved = await writeUserFavourites(session.user.id, next);

    return successResponse(
      { userId: session.user.id, isFavourite: !exists, items: saved },
      exists ? "Removed from favourites" : "Added to favourites"
    );
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("POST /api/user/favourites error:", error);
    return errorResponse("Failed to toggle favourite", 500);
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      throw new ApiError("Please log in first to update favourites.", 401);
    }
    const { searchParams } = new URL(req.url);
    const id = (searchParams.get("id") || "").trim();

    if (id) {
      const current = await readUserFavourites(session.user.id);
      const next = current.filter((it) => it.id !== id);
      const saved = await writeUserFavourites(session.user.id, next);
      return successResponse({ userId: session.user.id, items: saved }, "Removed from favourites");
    }

    const saved = await writeUserFavourites(session.user.id, []);
    return successResponse({ userId: session.user.id, items: saved }, "Favourites cleared");
  } catch (error: any) {
    if (error instanceof ApiError) return errorResponse(error.message, error.statusCode);
    console.error("DELETE /api/user/favourites error:", error);
    return errorResponse("Failed to delete favourites", 500);
  }
}
