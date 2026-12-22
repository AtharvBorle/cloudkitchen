/**
 * One-time / idempotent backfill script to sync all existing active FoodItem
 * products from neocloudbites into the NeoPace Coupon & Offers Engine catalog.
 *
 * Usage:
 *   cd backend
 *   npx tsx scripts/sync-neopace-catalog.ts
 *   npx tsx scripts/sync-neopace-catalog.ts --replace-all   # only when <= 500 items
 */

import { db } from "../src/lib/db";
import {
  getNeoPaceConfig,
  mapFoodItemToNeoPaceCatalogItem,
  syncCatalogItems,
} from "../src/lib/neopace-coupon-client";

const BATCH_SIZE = 500;

async function main() {
  const replaceAllFlag = process.argv.includes("--replace-all");
  const cfg = getNeoPaceConfig();

  if (!cfg.isConfigured) {
    console.error(
      "Missing NEOPACE_PLATFORM_KEY in environment. Set NEOPACE_ENGINE_URL, NEOPACE_PLATFORM_SLUG, and NEOPACE_PLATFORM_KEY before running."
    );
    process.exit(1);
  }

  console.log(`[NeoPace Backfill] Target: ${cfg.engineUrl}/catalog/${cfg.platformSlug}/items`);

  const activeItems = await db.foodItem.findMany({
    where: { isAvailable: true },
    include: {
      foodCategory: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  console.log(`[NeoPace Backfill] Found ${activeItems.length} active product(s).`);

  if (activeItems.length === 0) {
    console.log("[NeoPace Backfill] Nothing to sync.");
    return;
  }

  const catalogItems = activeItems.map(mapFoodItemToNeoPaceCatalogItem);
  const canReplaceAll = replaceAllFlag && catalogItems.length <= BATCH_SIZE;

  if (replaceAllFlag && !canReplaceAll) {
    console.warn(
      `[NeoPace Backfill] --replace-all ignored because ${catalogItems.length} items exceed single-batch limit (${BATCH_SIZE}). Syncing in batches with replace_all: false.`
    );
  }

  let totalSynced = 0;
  let failedBatches = 0;

  for (let i = 0; i < catalogItems.length; i += BATCH_SIZE) {
    const batch = catalogItems.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(catalogItems.length / BATCH_SIZE);

    console.log(
      `[NeoPace Backfill] Syncing batch ${batchNum}/${totalBatches} (${batch.length} items, replace_all=${canReplaceAll})...`
    );

    const res = await syncCatalogItems(batch, canReplaceAll);
    if (res.success) {
      totalSynced += res.synced;
      console.log(`[NeoPace Backfill] Batch ${batchNum}/${totalBatches} synced OK.`);
    } else {
      failedBatches += 1;
      console.error(`[NeoPace Backfill] Batch ${batchNum}/${totalBatches} failed: ${res.error}`);
    }
  }

  console.log(
    `[NeoPace Backfill] Done. Synced ${totalSynced}/${catalogItems.length} item(s). Failed batches: ${failedBatches}.`
  );

  if (failedBatches > 0) {
    process.exit(1);
  }
}

main()
  .catch((err) => {
    console.error("[NeoPace Backfill] Fatal error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect().catch(() => {});
  });
