import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { uploadImage } from "@/lib/upload";
import { getCategoryExpiries } from "@/lib/subscription";
import { revalidateTag } from "next/cache";
import { emitMenuUpdated } from "@/lib/realtime-events";
import {
    deleteCatalogItem,
    mapFoodItemToNeoPaceCatalogItem,
    syncCatalogItems,
} from "@/lib/neopace-coupon-client";

const MAX_DISH_DESCRIPTION_WORDS = 50;

const validateDishDescriptionWords = (rawDescription: string) => {
    const cleanDesc = rawDescription
        .replace(/^\(Serves\s*[1-4]\)\s*/i, '')
        .replace(/^\[Serves:\s*[1-4]\]\s*/i, '')
        .trim();
    const descWords = cleanDesc ? cleanDesc.split(/\s+/).filter(Boolean).length : 0;
    if (descWords > MAX_DISH_DESCRIPTION_WORDS) {
        throw new ApiError(`Description must not exceed ${MAX_DISH_DESCRIPTION_WORDS} words`, 400);
    }
};

const checkFoodCategoryActive = async (userId: string) => {
    const sellerProfile = await db.sellerProfile.findUnique({
        where: { userId }
    });

    if (!sellerProfile) {
        throw new ApiError("Seller profile not found", 404);
    }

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
        }
    });

    const { foodExpiry } = getCategoryExpiries(activeSubs);
    const isFoodActive = (foodExpiry ? foodExpiry > new Date() : false) && sellerProfile.foodVerificationStatus === "APPROVED";

    if (!isFoodActive && sellerProfile.verificationStatus !== "APPROVED") {
        throw new ApiError("Food subscription not active or approved", 403);
    }

    return sellerProfile;
};

export const normalizeFoodItemType = (raw: string | null | undefined): string => {
    if (!raw) return "VEG";
    const valid = ["VEG", "NON_VEG", "JAIN", "VEGAN"];
    const parts = String(raw)
        .split(",")
        .map(s => s.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_'))
        .map(s => (s === "NON-VEG" || s === "NON_VEG" || s === "NON VEG") ? "NON_VEG" : s)
        .filter(s => valid.includes(s));

    const unique = Array.from(new Set(parts));
    if (unique.includes("NON_VEG")) return "NON_VEG";
    return unique.length > 0 ? unique.join(",") : "VEG";
};

export const extractCategoryNames = (typeStr?: string | null, businessCategoryStr?: string | null): string[] => {
    const rawList: string[] = [];
    
    const processStr = (str?: string | null) => {
        if (!str || !str.trim()) return;
        let cleaned = str.trim();
        if (cleaned.startsWith("[") && cleaned.endsWith("]")) {
            try {
                const parsed = JSON.parse(cleaned);
                if (Array.isArray(parsed)) {
                    parsed.forEach(p => {
                        if (typeof p === "string" && p.trim()) rawList.push(p.trim());
                    });
                    return;
                }
            } catch {
                cleaned = cleaned.slice(1, -1);
            }
        }
        cleaned.split(",").forEach(part => {
            const clean = part.replace(/^['"\s]+|['"\s]+$/g, "").trim();
            if (clean && clean.toUpperCase() !== "FOOD" && clean.toUpperCase() !== "PROPERTY" && clean.toUpperCase() !== "BOTH") {
                rawList.push(clean);
            }
        });
    };

    processStr(typeStr);
    if (rawList.length === 0) {
        processStr(businessCategoryStr);
    }

    return Array.from(new Set(rawList));
};

export const getMenuItems = async () => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to manage your kitchen menu.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required to manage menu.", 403);
    }

    const sellerProfile = await checkFoodCategoryActive(session.user.id);

    const items = await db.foodItem.findMany({
        where: { sellerId: sellerProfile.id },
        include: {
            foodCategory: true,
            foodSubCategory: true
        },
        orderBy: { name: 'asc' }
    });

    const servedPincodes = await db.servedPincode.findMany({
        where: { sellerId: sellerProfile.id },
        orderBy: { pincode: 'asc' }
    });

    // Find FoodCategory records associated with seller's selected business categories or any FOOD category
    const categoryNames = extractCategoryNames(sellerProfile.type, sellerProfile.businessCategory);
    let matchingCategoryIds: string[] = [];

    if (categoryNames.length > 0) {
        const matchingCategories = await db.category.findMany({
            where: {
                OR: categoryNames.map(name => ({
                    name: { equals: name, mode: "insensitive" }
                }))
            }
        });
        matchingCategoryIds = matchingCategories.map(c => c.id);
    }

    const foodCategories = await db.foodCategory.findMany({
        where: matchingCategoryIds.length > 0 ? {
            OR: [
                { categories: { some: { id: { in: matchingCategoryIds } } } },
                { categories: { some: { type: "FOOD" } } },
                { categories: { none: {} } }
            ]
        } : {
            OR: [
                { categories: { some: { type: "FOOD" } } },
                { categories: { none: {} } }
            ]
        },
        include: {
            subCategories: {
                orderBy: { name: 'asc' }
            },
            categories: true
        },
        orderBy: { name: 'asc' }
    });

    const addons = await db.addon.findMany({
        where: { sellerId: sellerProfile.id },
        orderBy: { name: "asc" }
    });

    const addonsMap = new Map<string, any>();
    addons.forEach((a: any) => {
        if (a && a.id) addonsMap.set(String(a.id), a);
        if (a && a.name) addonsMap.set(String(a.name).trim().toLowerCase(), a);
    });

    const enrichedItems = items.map((item) => {
        let enrichedAddonsStr = item.addons;
        let enrichedVariantsStr = item.variants;

        const enrichField = (fieldVal: string | null) => {
            if (!fieldVal) return fieldVal;
            try {
                const parsed = typeof fieldVal === "string" ? JSON.parse(fieldVal) : fieldVal;
                if (!Array.isArray(parsed) || parsed.length === 0) return fieldVal;

                const enriched = parsed.map((a: any, idx: number) => {
                    const cleanId = String(a.id || `addon_${idx + 1}`);
                    const cleanName = String(a.name || "").trim().toLowerCase();
                    const live = addonsMap.get(cleanId) || addonsMap.get(cleanName);
                    return {
                        id: live ? live.id : cleanId,
                        name: live ? live.name : String(a.name || "").trim(),
                        price: live ? Number(live.price) : (Number(a.price) || 0),
                        stockQuantity: live ? Number(live.stockQuantity) : (a.stockQuantity !== undefined ? Number(a.stockQuantity) : 0),
                        lowStockThreshold: live ? Number(live.lowStockThreshold) : (Number(a.lowStockThreshold) || 5),
                        isActive: live ? Boolean(live.isActive) : (a.isActive !== false),
                        imageUrl: (live && live.imageUrl) ? live.imageUrl : (a.imageUrl || null),
                        description: (live && live.description !== undefined) ? live.description : (a.description || "")
                    };
                });
                return JSON.stringify(enriched);
            } catch {
                return fieldVal;
            }
        };

        if (item.addons) enrichedAddonsStr = enrichField(item.addons);
        if (item.variants) enrichedVariantsStr = enrichField(item.variants);

        return {
            ...item,
            addons: enrichedAddonsStr,
            variants: enrichedVariantsStr,
        };
    });

    return { 
        items: enrichedItems, 
        addons,
        servedPincodes, 
        foodType: sellerProfile.foodType, 
        foodCategories,
        seller: {
            id: sellerProfile.id,
            businessName: sellerProfile.businessName,
            isOnline: sellerProfile.isOnline,
            trackingId: sellerProfile.trackingId,
            type: sellerProfile.type,
            addressLocality: sellerProfile.addressLocality,
        }
    };
};

export const createMenuItem = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to create a menu item.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required to create menu items.", 403);
    }

    const sellerProfile = await checkFoodCategoryActive(session.user.id);

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const price = parseFloat(formData.get("price") as string);
    const description = formData.get("description") as string;
    const availableDays = formData.get("availableDays") as string;
    const stockQuantityStr = formData.get("stockQuantity") as string;
    const stockQuantity = stockQuantityStr !== undefined && stockQuantityStr !== null && stockQuantityStr !== '' && !isNaN(parseInt(stockQuantityStr)) ? Math.max(0, parseInt(stockQuantityStr)) : 0;
    const deliveryPincodes = formData.get("deliveryPincodes") as string | null;
    const openTime = formData.get("openTime") as string | null;
    const closeTime = formData.get("closeTime") as string | null;
    const operationalHours = formData.get("operationalHours") as string | null;
    let foodCategoryId = (formData.get("foodCategoryId") as string | null) || null;
    const foodSubCategoryId = (formData.get("foodSubCategoryId") as string | null) || null;
    const imageFile = formData.get("image") as File | null;
    const rawItemType = formData.get("itemType") as string | null;
    if (!rawItemType || !rawItemType.trim()) {
        throw new ApiError("Food type is required", 400);
    }
    const itemType = normalizeFoodItemType(rawItemType);

    if (!name || !name.trim()) {
        throw new ApiError("Item Name is required", 400);
    }
    const cleanName = name.trim();

    // Prevent duplicate dishes with identical names for the same seller
    const existingDish = await db.foodItem.findFirst({
        where: {
            sellerId: sellerProfile.id,
            name: { equals: cleanName, mode: "insensitive" }
        }
    });
    if (existingDish) {
        throw new ApiError(`A dish with the name "${cleanName}" already exists in your kitchen menu. Please choose a unique name.`, 400);
    }

    if (isNaN(price) || price <= 0) {
        throw new ApiError("Valid Price (greater than 0) is required", 400);
    }
    if (!description || !description.trim()) {
        throw new ApiError("Description is required", 400);
    }
    validateDishDescriptionWords(description);

    const rawAddons = (formData.get("addons") as string | null) || (formData.get("variants") as string | null);
    let addonsStr = "[]";
    if (rawAddons) {
        try {
            const parsed = typeof rawAddons === "string" ? JSON.parse(rawAddons) : rawAddons;
            if (Array.isArray(parsed) && parsed.length > 0) {
                const seenAddonNames = new Set<string>();
                for (let i = 0; i < parsed.length; i++) {
                    const a = parsed[i];
                    if (!a || !a.name || !String(a.name).trim()) {
                        throw new ApiError(`Add-on #${i + 1} name is required`, 400);
                    }
                    const addonName = String(a.name).trim();
                    const lowerAddonName = addonName.toLowerCase();
                    if (seenAddonNames.has(lowerAddonName)) {
                        throw new ApiError(`Duplicate add-on "${addonName}" is not allowed. Each add-on must have a unique name.`, 400);
                    }
                    seenAddonNames.add(lowerAddonName);

                    const addonPrice = parseFloat(a.price);
                    if (isNaN(addonPrice) || addonPrice <= 0) {
                        throw new ApiError(`Add-on "${addonName}" price must be greater than ₹0`, 400);
                    }
                }
                const cleaned = parsed.map((a: any, idx: number) => ({
                    id: String(a.id || `addon_${idx + 1}`),
                    name: String(a.name || "").trim(),
                    price: Math.max(0, parseFloat(a.price) || 0),
                    imageUrl: a.imageUrl ? String(a.imageUrl) : null
                }));
                addonsStr = JSON.stringify(cleaned);
            }
        } catch (e: any) {
            if (e instanceof ApiError) throw e;
            console.error("Failed to parse addons JSON in createMenuItem:", e);
        }
    }

    if (!foodCategoryId) {
        const categoryNames = extractCategoryNames(sellerProfile.type, sellerProfile.businessCategory);
        if (categoryNames.length > 0) {
            const matchingCategories = await db.category.findMany({
                where: {
                    OR: categoryNames.map(catName => ({
                        name: { equals: catName, mode: "insensitive" }
                    }))
                }
            });
            const matchingCategoryIds = matchingCategories.map(c => c.id);
            if (matchingCategoryIds.length > 0) {
                const anyCat = await db.foodCategory.findFirst({
                    where: {
                        categories: {
                            some: { id: { in: matchingCategoryIds } }
                        }
                    }
                });
                if (anyCat) {
                    foodCategoryId = anyCat.id;
                }
            }
        }
        if (!foodCategoryId) {
            const anyCat = await db.foodCategory.findFirst();
            if (anyCat) {
                foodCategoryId = anyCat.id;
            }
        }
    }

    if (!foodCategoryId) {
        throw new ApiError("Category is required", 400);
    }

    const providedImgUrl = formData.get("imageUrl") as string | null;
    if ((!imageFile || imageFile.size === 0) && (!providedImgUrl || !providedImgUrl.trim())) {
        throw new ApiError("Dish image is mandatory. Please upload an image.", 400);
    }

    let imageUrl = providedImgUrl && providedImgUrl.trim() ? providedImgUrl.trim() : "";
    if (imageFile && imageFile.size > 0) {
        if (imageFile.size > 10 * 1024 * 1024) {
            throw new ApiError("Dish image size must not exceed 10MB.", 400);
        }
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        imageUrl = await uploadImage(buffer, imageFile.type, imageFile.name, "menu");
    }

    if (!imageUrl) {
        throw new ApiError("Dish image is mandatory. Please upload an image.", 400);
    }

    const foodItem = await db.foodItem.create({
        data: {
            sellerId: sellerProfile.id,
            name,
            price,
            description: description || "",
            availableDays: availableDays || "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
            stockQuantity,
            deliveryPincodes: deliveryPincodes || null,
            openTime: openTime || null,
            closeTime: closeTime || null,
            operationalHours: operationalHours || null,
            imageUrl,
            itemType,
            variants: addonsStr,
            addons: addonsStr,
            foodCategoryId: foodCategoryId || null,
            foodSubCategoryId: foodSubCategoryId || null
        },
        include: {
            foodCategory: { select: { name: true } },
            category: { select: { name: true } }
        }
    });

    // Non-blocking catalog sync to NeoPace Coupon & Offers Engine
    syncCatalogItems([mapFoodItemToNeoPaceCatalogItem(foodItem)], false).catch((err) => {
        console.error("[NeoPace] Background create sync failed:", err);
    });

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
    } catch (e) {}

    try {
        emitMenuUpdated(sellerProfile.id);
    } catch (emErr) {
        console.error("Live menu emit error:", emErr);
    }

    return { foodItem };
};

export const updateMenuItem = async (req: Request, id: string) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to update this menu item.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    await checkFoodCategoryActive(session.user.id);

    const existingItem = await db.foodItem.findUnique({
        where: { id },
        include: { seller: true }
    });

    if (!existingItem || existingItem.seller.userId !== session.user.id) {
        throw new ApiError("Access denied. You do not have permission to modify this menu item.", 403);
    }

    const contentType = req.headers.get("content-type") || "";
    const dataToUpdate: any = {};
    const validItemTypes = ["VEG", "NON_VEG", "JAIN", "VEGAN"];

    if (contentType.includes("multipart/form-data")) {
        const formData = await req.formData();
        const name = formData.get("name") as string | null;
        const price = formData.get("price") as string | null;
        const description = formData.get("description") as string | null;
        const stockQuantity = formData.get("stockQuantity") as string | null;
        const deliveryPincodes = formData.get("deliveryPincodes") as string | null;
        const openTime = formData.get("openTime") as string | null;
        const closeTime = formData.get("closeTime") as string | null;
        const operationalHours = formData.get("operationalHours") as string | null;
        const availableDays = formData.get("availableDays") as string | null;
        const itemType = formData.get("itemType") as string | null;
        const rawAddons = (formData.get("addons") as string | null) || (formData.get("variants") as string | null);
        const isAvailable = formData.get("isAvailable") as string | null;
        const imageFile = formData.get("image") as File | null;
        const foodCategoryId = formData.get("foodCategoryId") as string | null;
        const foodSubCategoryId = formData.get("foodSubCategoryId") as string | null;

        if (name !== null) dataToUpdate.name = name.trim();
        if (description !== null) {
            validateDishDescriptionWords(description);
            dataToUpdate.description = description;
        }
        if (price !== null && !isNaN(parseFloat(price))) dataToUpdate.price = parseFloat(price);
        if (isAvailable !== null) dataToUpdate.isAvailable = isAvailable === "true";
        if (stockQuantity !== null && !isNaN(parseInt(stockQuantity))) dataToUpdate.stockQuantity = Math.max(0, parseInt(stockQuantity));
        if (deliveryPincodes !== null) {
            dataToUpdate.deliveryPincodes = deliveryPincodes.trim() || null;
        }
        if (openTime !== null) dataToUpdate.openTime = openTime;
        if (closeTime !== null) dataToUpdate.closeTime = closeTime;
        if (operationalHours !== null) dataToUpdate.operationalHours = operationalHours;
        if (availableDays !== null) dataToUpdate.availableDays = availableDays;
        if (itemType !== null) {
            dataToUpdate.itemType = normalizeFoodItemType(itemType);
        }
        if (rawAddons !== null) {
            try {
                const parsed = typeof rawAddons === "string" ? JSON.parse(rawAddons) : rawAddons;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const seenAddonNames = new Set<string>();
                    for (let i = 0; i < parsed.length; i++) {
                        const a = parsed[i];
                        if (!a || !a.name || !String(a.name).trim()) {
                            throw new ApiError(`Add-on #${i + 1} name is required`, 400);
                        }
                        const addonName = String(a.name).trim();
                        const lowerAddonName = addonName.toLowerCase();
                        if (seenAddonNames.has(lowerAddonName)) {
                            throw new ApiError(`Duplicate add-on "${addonName}" is not allowed. Each add-on must have a unique name.`, 400);
                        }
                        seenAddonNames.add(lowerAddonName);

                        const addonPrice = parseFloat(a.price);
                        if (isNaN(addonPrice) || addonPrice <= 0) {
                            throw new ApiError(`Add-on "${addonName}" price must be greater than ₹0`, 400);
                        }
                    }
                    const cleaned = parsed.map((a: any, idx: number) => ({
                        id: String(a.id || `addon_${idx + 1}`),
                        name: String(a.name || "").trim(),
                        price: Math.max(0, parseFloat(a.price) || 0),
                        imageUrl: a.imageUrl ? String(a.imageUrl) : null
                    }));
                    dataToUpdate.addons = JSON.stringify(cleaned);
                    dataToUpdate.variants = JSON.stringify(cleaned);
                } else if (Array.isArray(parsed) && parsed.length === 0) {
                    dataToUpdate.addons = "[]";
                    dataToUpdate.variants = "[]";
                }
            } catch (e: any) {
                if (e instanceof ApiError) throw e;
                console.error("Failed to parse addons in updateMenuItem:", e);
            }
        }
        if (foodCategoryId !== null) dataToUpdate.foodCategoryId = foodCategoryId || null;
        if (foodSubCategoryId !== null) dataToUpdate.foodSubCategoryId = foodSubCategoryId || null;

        if (imageFile && imageFile.size > 0) {
            if (imageFile.size > 10 * 1024 * 1024) {
                throw new ApiError("Dish image size must not exceed 10MB.", 400);
            }
            const bytes = await imageFile.arrayBuffer();
            const buffer = Buffer.from(bytes);
            dataToUpdate.imageUrl = await uploadImage(buffer, imageFile.type, imageFile.name, "menu");
        }
    } else {
        const body = await req.json();
        if (body.name !== undefined) dataToUpdate.name = String(body.name).trim();
        if (body.description !== undefined) {
            const rawDesc = body.comment !== undefined ? body.comment : body.description;
            if (typeof rawDesc === "string") {
                validateDishDescriptionWords(rawDesc);
            }
            dataToUpdate.description = rawDesc;
        }
        if (body.price !== undefined) dataToUpdate.price = parseFloat(body.price);
        if (body.isAvailable !== undefined) dataToUpdate.isAvailable = body.isAvailable;
        if (body.stockQuantity !== undefined) dataToUpdate.stockQuantity = Math.max(0, parseInt(body.stockQuantity));
        if (body.deliveryPincodes !== undefined) {
            dataToUpdate.deliveryPincodes = body.deliveryPincodes ? body.deliveryPincodes.trim() || null : null;
        }
        if (body.openTime !== undefined) dataToUpdate.openTime = body.openTime;
        if (body.closeTime !== undefined) dataToUpdate.closeTime = body.closeTime;
        if (body.operationalHours !== undefined) dataToUpdate.operationalHours = body.operationalHours;
        if (body.availableDays !== undefined) dataToUpdate.availableDays = body.availableDays;
        if (body.itemType !== undefined) {
            dataToUpdate.itemType = normalizeFoodItemType(body.itemType);
        }
        const rawAddonsBody = body.addons !== undefined ? body.addons : body.variants;
        if (rawAddonsBody !== undefined) {
            try {
                const parsed = typeof rawAddonsBody === "string" ? JSON.parse(rawAddonsBody) : rawAddonsBody;
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const seenAddonNames = new Set<string>();
                    for (let i = 0; i < parsed.length; i++) {
                        const a = parsed[i];
                        if (!a || !a.name || !String(a.name).trim()) {
                            throw new ApiError(`Add-on #${i + 1} name is required`, 400);
                        }
                        const addonName = String(a.name).trim();
                        const lowerAddonName = addonName.toLowerCase();
                        if (seenAddonNames.has(lowerAddonName)) {
                            throw new ApiError(`Duplicate add-on "${addonName}" is not allowed. Each add-on must have a unique name.`, 400);
                        }
                        seenAddonNames.add(lowerAddonName);

                        const addonPrice = parseFloat(a.price);
                        if (isNaN(addonPrice) || addonPrice <= 0) {
                            throw new ApiError(`Add-on "${addonName}" price must be greater than ₹0`, 400);
                        }
                    }
                    const cleaned = parsed.map((a: any, idx: number) => ({
                        id: String(a.id || `addon_${idx + 1}`),
                        name: String(a.name || "").trim(),
                        price: Math.max(0, parseFloat(a.price) || 0),
                        imageUrl: a.imageUrl ? String(a.imageUrl) : null
                    }));
                    dataToUpdate.addons = JSON.stringify(cleaned);
                    dataToUpdate.variants = JSON.stringify(cleaned);
                } else if (Array.isArray(parsed) && parsed.length === 0) {
                    dataToUpdate.addons = "[]";
                    dataToUpdate.variants = "[]";
                }
            } catch (e: any) {
                if (e instanceof ApiError) throw e;
                console.error("Failed to parse addons JSON in updateMenuItem:", e);
            }
        }
        if (body.foodCategoryId !== undefined) dataToUpdate.foodCategoryId = body.foodCategoryId || null;
        if (body.foodSubCategoryId !== undefined) dataToUpdate.foodSubCategoryId = body.foodSubCategoryId || null;
    }

    if (dataToUpdate.name && dataToUpdate.name.toLowerCase() !== existingItem.name.toLowerCase()) {
        const duplicateDish = await db.foodItem.findFirst({
            where: {
                sellerId: existingItem.sellerId,
                name: { equals: dataToUpdate.name, mode: "insensitive" },
                id: { not: id }
            }
        });
        if (duplicateDish) {
            throw new ApiError(`A dish with the name "${dataToUpdate.name}" already exists in your kitchen menu. Please choose a unique name.`, 400);
        }
    }

    const updatedItem = await db.foodItem.update({
        where: { id },
        data: dataToUpdate,
        include: {
            foodCategory: { select: { name: true } },
            category: { select: { name: true } }
        }
    });

    // Non-blocking catalog sync to NeoPace Coupon & Offers Engine
    syncCatalogItems([mapFoodItemToNeoPaceCatalogItem(updatedItem)], false).catch((err) => {
        console.error("[NeoPace] Background update sync failed:", err);
    });

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
    } catch (e) {}

    try {
        emitMenuUpdated(existingItem.sellerId);
    } catch (emErr) {
        console.error("Live menu emit error:", emErr);
    }

    return { item: updatedItem };
};

export const deleteMenuItem = async (id: string) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to delete this menu item.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    await checkFoodCategoryActive(session.user.id);

    const existingItem = await db.foodItem.findUnique({
        where: { id },
        include: { seller: true }
    });

    if (!existingItem || existingItem.seller.userId !== session.user.id) {
        throw new ApiError("Access denied. You do not have permission to delete this menu item.", 403);
    }

    await db.foodItem.delete({
        where: { id }
    });

    // Non-blocking catalog delete in NeoPace Coupon & Offers Engine
    deleteCatalogItem(id).catch((err) => {
        console.error("[NeoPace] Background delete sync failed:", err);
    });

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
    } catch (e) {}

    try {
        emitMenuUpdated(existingItem.sellerId);
    } catch (emErr) {
        console.error("Live menu emit error:", emErr);
    }

    return null;
};

export const addServedPincode = async (req: Request) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to manage delivery pincodes.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    const sellerProfile = await checkFoodCategoryActive(session.user.id);

    const body = await req.json();
    const { pincode, name } = body;

    if (!pincode || !name || !name.toString().trim()) {
        throw new ApiError("Address is required.", 400);
    }

    const cleanedPincode = pincode.toString().trim();
    const cleanedName = name.toString().trim();

    const existing = await db.servedPincode.findUnique({
        where: {
            sellerId_pincode: {
                sellerId: sellerProfile.id,
                pincode: cleanedPincode
            }
        }
    });

    if (existing) {
        const updated = await db.servedPincode.update({
            where: { id: existing.id },
            data: { name: cleanedName }
        });

        try {
            revalidateTag("explore", {});
            revalidateTag("public-explore-data", {});
            revalidateTag("categories", {});
            revalidateTag("public-categories", {});
        } catch (e) {}

        return { pincode: updated };
    }

    const created = await db.servedPincode.create({
        data: {
            sellerId: sellerProfile.id,
            pincode: cleanedPincode,
            name: cleanedName
        }
    });

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
        revalidateTag("categories", {});
        revalidateTag("public-categories", {});
    } catch (e) {}

    return { pincode: created };
};

export const deleteServedPincode = async (id: string) => {
    const session = await getAuthSession();
    if (!session?.user) {
        throw new ApiError("Please log in first to delete delivery pincode.", 401);
    }
    if (session.user.role !== "SELLER") {
        throw new ApiError("Access denied. Seller account required.", 403);
    }

    const sellerProfile = await checkFoodCategoryActive(session.user.id);

    const existing = await db.servedPincode.findUnique({
        where: { id }
    });

    if (!existing || existing.sellerId !== sellerProfile.id) {
        throw new ApiError("Access denied. You do not have permission to delete this pincode.", 403);
    }

    await db.servedPincode.delete({
        where: { id }
    });

    try {
        revalidateTag("explore", {});
        revalidateTag("public-explore-data", {});
        revalidateTag("categories", {});
        revalidateTag("public-categories", {});
    } catch (e) {}

    return null;
};
