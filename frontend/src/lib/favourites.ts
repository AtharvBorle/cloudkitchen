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
export const FAVOURITES_UPDATED_EVENT = "cloudkitchen-favourites-updated";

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

function saveState(items: FavouriteItem[], idsMap: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
    localStorage.setItem(IDS_KEY, JSON.stringify(idsMap));
  } catch {}
  emitUpdated();
}

export function toggleFavouriteItem(item: Omit<FavouriteItem, "addedAt">): boolean {
  const currentItems = getFavouriteItems();
  const idsMap = getFavouriteIdsMap();
  const exists = currentItems.some((it) => it.id === item.id) || Boolean(idsMap[item.id]);

  if (exists) {
    const nextItems = currentItems.filter((it) => it.id !== item.id);
    const nextIds = { ...idsMap };
    delete nextIds[item.id];
    saveState(nextItems, nextIds);
    return false;
  }

  const nextItem: FavouriteItem = {
    ...item,
    addedAt: new Date().toISOString(),
  };
  const nextItems = [nextItem, ...currentItems.filter((it) => it.id !== item.id)];
  const nextIds = { ...idsMap, [item.id]: true };
  saveState(nextItems, nextIds);
  return true;
}

export function removeFavouriteItem(id: string): void {
  const currentItems = getFavouriteItems().filter((it) => it.id !== id);
  const nextIds = getFavouriteIdsMap();
  delete nextIds[id];
  saveState(currentItems, nextIds);
}

export function clearAllFavourites(): void {
  saveState([], {});
}
