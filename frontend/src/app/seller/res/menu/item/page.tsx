"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ResponsiveMenuItems from "@/components/seller/seller-menu/responsive/ResponsiveMenuItems";
import { fetchApi } from "@/lib/fetch-api";
import { parseOperationalHours, serializeSchedules } from "@/lib/item-timing";
import { sellerRoute } from "@/lib/portal-urls";

function MenuItemContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const itemId = searchParams.get("id");
  const [categories, setCategories] = useState<any[]>([]);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchApi(`/api/seller/menu?t=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
          const menuData = await res.json();
          const dataPayload = menuData.data || menuData;
          if (dataPayload.foodCategories) {
            setCategories(dataPayload.foodCategories);
          }
          if (itemId && dataPayload.items) {
            const found = dataPayload.items.find((it: any) => it.id === itemId);
            if (found) {
              setInitialData(found);
            }
          }
        }
      } catch (err) {
        console.error("Error loading menu item metadata:", err);
      }
    }
    loadData();
  }, [itemId]);

  const handleSave = async (data: any) => {
    try {
      const formData = new FormData();
      formData.append("name", data.itemName);
      formData.append("price", data.price);
      formData.append("description", data.description || "");
      if (data.serves) {
        formData.append("serves", String(data.serves));
      }

      let itemType = "VEG";
      const types = data.selectedFoodTypes || (data.type ? [data.type] : ["Veg"]);
      if (types.includes("Non-Veg") || types.includes("Non Veg") || types.includes("NON_VEG")) {
        itemType = "NON_VEG";
      } else {
        const mappedList: string[] = [];
        if (types.includes("Veg")) mappedList.push("VEG");
        if (types.includes("Vegan")) mappedList.push("VEGAN");
        if (types.includes("Jain")) mappedList.push("JAIN");
        itemType = mappedList.length > 0 ? mappedList.join(",") : "VEG";
      }
      formData.append("itemType", itemType);

      const cleanStock = data.stockQty !== undefined && data.stockQty !== null && data.stockQty !== "" && !isNaN(parseInt(data.stockQty, 10))
        ? Math.max(0, parseInt(data.stockQty, 10))
        : 0;
      formData.append("stockQuantity", String(cleanStock));
      formData.append("isAvailable", String(cleanStock > 0));

      if (data.variants && Array.isArray(data.variants) && data.variants.length > 0) {
        const validVariants = data.variants
          .filter((v: any) => v.name && String(v.name).trim().length > 0)
          .map((v: any) => ({
            id: String(v.id),
            name: String(v.name).trim(),
            price: Math.max(0, Number(v.price) || 0),
            imageUrl: v.imageUrl || null
          }));
        formData.append("addons", JSON.stringify(validVariants));
        formData.append("variants", JSON.stringify(validVariants));
      } else {
        formData.append("addons", "[]");
        formData.append("variants", "[]");
      }

      let foodCatId = categories[0]?.id || "";
      let matchedCategoryObj: any = null;
      if (data.category && categories.length > 0) {
        matchedCategoryObj = categories.find(
          (c) => c.name.toLowerCase() === data.category.toLowerCase()
        );
        if (matchedCategoryObj) foodCatId = matchedCategoryObj.id;
      }
      if (foodCatId) {
        formData.append("foodCategoryId", foodCatId);
      }
      if (data.subCategory && matchedCategoryObj?.subCategories) {
        const matchedSub = matchedCategoryObj.subCategories.find(
          (sc: any) => sc.name.toLowerCase() === data.subCategory.toLowerCase()
        );
        if (matchedSub) {
          formData.append("foodSubCategoryId", matchedSub.id);
        }
      }

      if (data.schedules && Array.isArray(data.schedules)) {
        const serialized = serializeSchedules(data.schedules);
        formData.append("operationalHours", serialized.operationalHours);
        formData.append("availableDays", serialized.availableDays);
        formData.append("openTime", serialized.openTime);
        formData.append("closeTime", serialized.closeTime);
      }

      if (data.imageFile) {
        formData.append("image", data.imageFile);
      } else if (initialData?.imageUrl) {
        formData.append("imageUrl", initialData.imageUrl);
      }

      if (itemId) {
        const res = await fetchApi(`/api/seller/menu/${itemId}`, {
          method: "PATCH",
          body: formData,
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert(err.message || "Failed to update item");
          return;
        }
      } else {
        const res = await fetchApi("/api/seller/menu", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          alert(err.message || "Failed to create item");
          return;
        }
      }
      if (searchParams.get("from") === "readiness") {
        router.push(sellerRoute("/seller/readiness"));
      } else {
        router.push(sellerRoute("/seller/menu"));
      }
    } catch (err: any) {
      console.error("Error saving menu item:", err);
      alert(err.message || "Error saving menu item");
    }
  };

  let parsedVariants: any[] = [];
  const rawAddons = initialData?.addons || initialData?.variants;
  if (rawAddons) {
    try {
      const p = typeof rawAddons === "string" ? JSON.parse(rawAddons) : rawAddons;
      if (Array.isArray(p)) {
        parsedVariants = p.map((v: any, idx: number) => ({
          id: v.id ? String(v.id) : String(idx + 1),
          name: v.name || "",
          price: v.price !== undefined ? v.price : "",
          imageUrl: v.imageUrl || null,
          stockQuantity: v.stockQuantity !== undefined ? Number(v.stockQuantity) : undefined,
          isActive: v.isActive !== undefined ? Boolean(v.isActive) : true,
        }));
      }
    } catch {}
  }

  const parsedFoodTypes: string[] = (() => {
    if (!initialData?.itemType) return ["Veg"];
    const raw = String(initialData.itemType).split(",").map((s: string) => s.trim().toUpperCase());
    if (raw.includes("NON_VEG") || raw.includes("NON-VEG") || raw.includes("NON VEG")) {
      return ["Non-Veg"];
    }
    const res: string[] = [];
    if (raw.includes("VEG")) res.push("Veg");
    if (raw.includes("VEGAN")) res.push("Vegan");
    if (raw.includes("JAIN")) res.push("Jain");
    return res.length > 0 ? res : ["Veg"];
  })();

  const mappedType = parsedFoodTypes[0] || "Veg";
  const initialSchedules = initialData?.operationalHours
    ? parseOperationalHours(initialData.operationalHours)
    : undefined;

  return (
    <ResponsiveMenuItems
      initialSchedules={initialSchedules}
      key={initialData ? initialData.id : "new-item"}
      initialItemName={initialData?.name}
      initialPrice={initialData ? String(initialData.price) : undefined}
      initialCategory={initialData?.foodCategory?.name}
      initialSubCategory={initialData?.foodSubCategory?.name}
      categories={categories}
      initialType={mappedType}
      initialSelectedFoodTypes={parsedFoodTypes}
      initialDescription={initialData?.description}
      initialStockQty={initialData?.stockQuantity}
      initialIsInStock={initialData?.isAvailable}
      initialVariants={parsedVariants}
      initialImageUrl={initialData?.imageUrl}
      onSave={handleSave}
      onBack={() => {
        if (searchParams.get("from") === "readiness") {
          router.push(sellerRoute("/seller/readiness"));
        } else if (typeof window !== "undefined" && window.history.length > 1) {
          router.back();
        } else {
          router.push(sellerRoute("/seller/menu"));
        }
      }}
    />
  );
}

export default function ResponsiveMenuItemPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 24, textAlign: "center", color: "#64748B" }}>
          Loading Menu Item...
        </div>
      }
    >
      <MenuItemContent />
    </Suspense>
  );
}

