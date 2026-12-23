import { fetchApi } from "@/lib/fetch-api";

export interface FavouriteItem {
  id: string;
  title: string;
  badge?: string;
  image: string;
  link: string;
  kitchenId?: string;
  source?: "collection" | "dish" | "kitchen";
  addedAt: string;
}

const ITEMS_KEY = "cloudkitchen_favourites_items_v1";
const IDS_KEY = "cloudkitchen_favorites";
const OWNER_KEY = "cloudkitchen_favourites_owner_id_v1";
export const FAVOURITES_UPDATED_EVENT = "cloudkitchen-favourites-updated";

let inFlightSync: Promise<FavouriteItem[]> | null = null;
let lastSyncAt = 0;

function emitUpdated() {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent(FAVOURITES_UPDATED_EVENT));
    } catch {}
  }
}

export function getFavouriteItems(): FavouriteItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getFavouriteIdsMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  const map: Record<string, boolean> = {};
  try {
    const rawIds = localStorage.getItem(IDS_KEY);
    if (rawIds) {
      const parsedIds = JSON.parse(rawIds);
      if (parsedIds && typeof parsedIds === "object") {
        Object.keys(parsedIds).forEach((k) => {
          if (parsedIds[k]) map[k] = true;
        });
      }
    }
    const items = getFavouriteItems();
    items.forEach((it) => {
      if (it?.id) map[it.id] = true;
    });
  } catch {}
  return map;
}

function buildIdsMap(items: FavouriteItem[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  items.forEach((it) => {
    if (it?.id) map[it.id] = true;
  });
  return map;
}

function saveState(items: FavouriteItem[], idsMap?: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    localStorage.setItem(IDS_KEY, JSON.stringify(idsMap ?? buildIdsMap(items)));
  } catch {}
  emitUpdated();
}

export function clearFavouritesCache(): void {
  lastSyncAt = 0;
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ITEMS_KEY);
    localStorage.removeItem(IDS_KEY);
    localStorage.removeItem(OWNER_KEY);
  } catch {}
  emitUpdated();
}

/**
 * Syncs favourites with the signed-in customer's account on the backend so
 * desktop web and mobile responsive views always show the exact same list.
 */
export async function syncFavouritesFromBackend(force = false): Promise<FavouriteItem[]> {
  if (typeof window === "undefined") return [];
  if (inFlightSync) return inFlightSync;
  if (!force && Date.now() - lastSyncAt < 3000) {
    return getFavouriteItems();
  }

  inFlightSync = (async () => {
    try {
      const res = await fetchApi("/api/user/favourites");
      if (!res.ok) {
        // Guest user (401) or temporary offline state: keep local cache intact
        return getFavouriteItems();
      }
      const json = await res.json().catch(() => null);
      const serverUserId = String(json?.data?.userId || json?.userId || "");
      const serverItems: FavouriteItem[] = Array.isArray(json?.data?.items)
        ? json.data.items
        : Array.isArray(json?.items)
          ? json.items
          : [];

      const storedOwnerId = localStorage.getItem(OWNER_KEY) || "";
      const localItems = getFavouriteItems();

      // If switching accounts on the same browser, strictly replace with the new account's server list
      let finalItems = serverItems;

      // If user had guest items saved BEFORE logging in (no owner id recorded), merge them once into the account
      if (!storedOwnerId && localItems.length > 0) {
        const seen = new Set(serverItems.map((i) => i.id));
        const merged = [
          ...serverItems,
          ...localItems.filter((i) => i?.id && !seen.has(i.id)),
        ];
        if (merged.length > serverItems.length) {
          finalItems = merged;
          fetchApi("/api/user/favourites", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: merged }),
          }).catch(() => {});
        }
      }

      if (serverUserId) {
        localStorage.setItem(OWNER_KEY, serverUserId);
      }
      lastSyncAt = Date.now();
      saveState(finalItems);
      return finalItems;
    } catch {
      return getFavouriteItems();
    } finally {
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}

export function toggleFavouriteItem(item: Omit<FavouriteItem, "addedAt">): boolean {
  const currentItems = getFavouriteItems();
  const idsMap = getFavouriteIdsMap();
  const exists = currentItems.some((it) => it.id === item.id) || Boolean(idsMap[item.id]);

  let nextItems: FavouriteItem[];
  let nextIds: Record<string, boolean>;
  let added: boolean;

  const fullItem: FavouriteItem = {
    ...item,
    addedAt: new Date().toISOString(),
  };

  if (exists) {
    nextItems = currentItems.filter((it) => it.id !== item.id);
    nextIds = { ...idsMap };
    delete nextIds[item.id];
    added = false;
  } else {
    nextItems = [fullItem, ...currentItems.filter((it) => it.id !== item.id)];
    nextIds = { ...idsMap, [item.id]: true };
    added = true;
  }

  saveState(nextItems, nextIds);

  // Sync change to customer account on backend (non-blocking; guests simply receive 401 and keep local copy)
  if (typeof window !== "undefined") {
    fetchApi("/api/user/favourites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: fullItem }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        const serverUserId = String(json?.data?.userId || "");
        const serverItems = json?.data?.items;
        if (serverUserId) localStorage.setItem(OWNER_KEY, serverUserId);
        if (Array.isArray(serverItems)) {
          lastSyncAt = Date.now();
          saveState(serverItems);
        }
      })
      .catch(() => {});
  }

  return added;
}

export function removeFavouriteItem(id: string): void {
  const currentItems = getFavouriteItems().filter((it) => it.id !== id);
  const nextIds = getFavouriteIdsMap();
  delete nextIds[id];
  saveState(currentItems, nextIds);

  if (typeof window !== "undefined") {
    fetchApi(`/api/user/favourites?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
      .then(async (res) => {
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        const serverItems = json?.data?.items;
        if (Array.isArray(serverItems)) {
          lastSyncAt = Date.now();
          saveState(serverItems);
        }
      })
      .catch(() => {});
  }
}

export function clearAllFavourites(): void {
  saveState([], {});

  if (typeof window !== "undefined") {
    fetchApi("/api/user/favourites", {
      method: "DELETE",
    })
      .then((res) => {
        if (res.ok) lastSyncAt = Date.now();
      })
      .catch(() => {});
  }
}
