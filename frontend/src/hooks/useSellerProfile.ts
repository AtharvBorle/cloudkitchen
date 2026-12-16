"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { fetchApi } from "@/lib/fetch-api";
import {
  normalizePortalPathname,
  sellerRoute,
  SELLER_LEGAL_SLUGS,
} from "@/lib/portal-urls";

export interface SellerProfileData {
  id?: string;
  trackingId?: string;
  upiId?: string;
  ownerName: string;
  businessName: string;
  userFullName: string;
  email: string;
  phone: string;
  city: string;
  pincode: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  isLocationPinned?: boolean;
  deliveryRadiusKm?: number;
  taxMode?: "TAX_INCLUSIVE" | "TAX_EXCLUSIVE";
  deliveryCharge?: number;
  enableFreeDelivery?: boolean;
  freeDeliveryThreshold?: number;
  bannerImageUrl?: string;
  cardImageUrl?: string;
  kitchenImages?: string[];
  avatarInitials: string;
  partnerRole: string;
  isOnline: boolean;
  isLoading: boolean;
  authStatus: "loading" | "authenticated" | "unauthenticated";
  user: any;
  profile: any;
}

let cachedProfile: Partial<SellerProfileData> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((l) => l());
}

export function isGenericFallbackName(name?: string): boolean {
  if (!name || !name.trim()) return true;
  const lower = name.trim().toLowerCase();
  return (
    lower === "john doe" ||
    lower === "rahul sharma" ||
    lower === "rahul" ||
    lower === "siddharth sharma" ||
    lower === "siddharth" ||
    lower === "aman sharma" ||
    lower === "aman" ||
    lower === "aarav mehta" ||
    lower === "aarav" ||
    lower === "kitchen owner" ||
    lower === "guest user" ||
    lower === "user" ||
    lower === "seller" ||
    lower === "seller partner" ||
    lower === "seller role" ||
    lower === "owner role" ||
    lower === "cloud kitchen"
  );
}

export function computeInitials(name?: string): string {
  if (!name || !name.trim()) return "SK";
  const clean = name.trim().replace(/[^a-zA-Z0-9\s]/g, "");
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return "SK";
}

export function updateCachedProfile(partial: Partial<SellerProfileData>) {
  if (!cachedProfile) {
    cachedProfile = {};
  }
  cachedProfile = { ...cachedProfile, ...partial };
  notifyListeners();
}

export function clearCachedProfile() {
  cachedProfile = null;
  notifyListeners();
}

export async function toggleSellerOnlineStatus(newStatus?: boolean): Promise<boolean> {
  const currentStatus = cachedProfile?.isOnline ?? true;
  const targetStatus = typeof newStatus === "boolean" ? newStatus : !currentStatus;
  
  // Optimistically update
  updateCachedProfile({ isOnline: targetStatus });

  try {
    const res = await fetchApi("/api/seller/profile/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOnline: targetStatus }),
    });

    if (res.ok) {
      const json = await res.json();
      const confirmedStatus = json.data?.isOnline ?? targetStatus;
      updateCachedProfile({ isOnline: confirmedStatus });
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("seller_is_online", String(confirmedStatus));
          window.dispatchEvent(new CustomEvent("seller-status-updated", { detail: { isOnline: confirmedStatus } }));
          if ("BroadcastChannel" in window) {
            const bc = new BroadcastChannel("cloudkitchen_seller_status_bc");
            bc.postMessage({ type: "SELLER_STATUS_CHANGED", isOnline: confirmedStatus });
            bc.close();
          }
        } catch {}
      }
      return confirmedStatus;
    } else {
      // Revert if error
      updateCachedProfile({ isOnline: currentStatus });
      return currentStatus;
    }
  } catch (err) {
    console.error("Failed to update seller online status:", err);
    updateCachedProfile({ isOnline: currentStatus });
    return currentStatus;
  }
}

export function isPublicSellerRoute(pathname?: string): boolean {
  if (!pathname) return false;
  const host = typeof window !== "undefined" ? window.location.host : "";
  const norm = normalizePortalPathname(pathname, host);
  const cleanSlug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  return (
    SELLER_LEGAL_SLUGS.has(cleanSlug) ||
    norm === "/seller/login" ||
    norm === "/seller/res/login" ||
    norm === "/auth/login/seller" ||
    norm === "/seller-onboarding" ||
    norm.startsWith("/seller-onboarding") ||
    norm.startsWith("/seller/registration") ||
    norm.startsWith("/seller/registration-submitted") ||
    norm.startsWith("/seller/account-information") ||
    norm.startsWith("/seller/business-information") ||
    norm.startsWith("/seller/confirm-information") ||
    norm.startsWith("/seller/confirm-registration") ||
    norm.startsWith("/seller/legal-documents") ||
    norm.startsWith("/seller/legal-information") ||
    norm.startsWith("/seller/media-gallery") ||
    norm.startsWith("/seller/media-information") ||
    norm.startsWith("/seller/verification") ||
    norm.startsWith("/seller/reapply") ||
    norm.startsWith("/seller/faq") ||
    norm.startsWith("/seller/res/faq") ||
    norm.startsWith("/seller/tc") ||
    norm.startsWith("/seller/res/tc") ||
    norm.startsWith("/seller/legal")
  );
}

export function useSellerProfile() {
  const { data: session, status } = useSession();
  const sessionName = session?.user?.name || "";
  const sessionEmail = session?.user?.email || "";
  const sessionRole = session?.user?.role;

  const [profileState, setProfileState] = useState<SellerProfileData>(() => {
    const isSeller = sessionRole === "SELLER";
    const rawName = (isSeller && cachedProfile?.ownerName) || (!isGenericFallbackName(sessionName) ? sessionName : "") || "";
    const busName = (isSeller && cachedProfile?.businessName) || rawName;
    const name = busName || rawName;
    return {
      ownerName: isSeller ? name : "",
      businessName: isSeller ? busName : "",
      userFullName: (isSeller && cachedProfile?.userFullName) || sessionName || name,
      email: (isSeller && cachedProfile?.email) || sessionEmail || "",
      phone: (isSeller && cachedProfile?.phone) || "",
      city: (isSeller && cachedProfile?.city) || "",
      pincode: (isSeller && cachedProfile?.pincode) || "",
      address: (isSeller && cachedProfile?.address) || "",
      latitude: isSeller ? (cachedProfile?.latitude ?? null) : null,
      longitude: isSeller ? (cachedProfile?.longitude ?? null) : null,
      isLocationPinned: isSeller ? (cachedProfile?.isLocationPinned ?? false) : false,
      deliveryRadiusKm: isSeller ? (cachedProfile?.deliveryRadiusKm ?? 5) : 5,
      deliveryCharge: isSeller ? (cachedProfile?.deliveryCharge !== undefined ? cachedProfile.deliveryCharge : 50) : 50,
      bannerImageUrl: isSeller ? (cachedProfile?.bannerImageUrl || cachedProfile?.profile?.bannerImageUrl || "") : "",
      cardImageUrl: isSeller ? (cachedProfile?.cardImageUrl || "") : "",
      kitchenImages: isSeller ? (cachedProfile?.kitchenImages || []) : [],
      avatarInitials: isSeller ? (cachedProfile?.avatarInitials || computeInitials(name)) : "SK",
      partnerRole: isSeller ? (cachedProfile?.partnerRole || "Neo Cloud Partner") : "",
      isOnline: isSeller ? (cachedProfile?.isOnline ?? true) : true,
      isLoading: isSeller ? !cachedProfile : false,
      authStatus: status,
      user: isSeller ? (cachedProfile?.user || null) : null,
      profile: isSeller ? (cachedProfile?.profile || null) : null,
    };
  });

  useEffect(() => {
    setProfileState((prev) => ({ ...prev, authStatus: status }));

    if (typeof window === "undefined") return;

    const pathname = window.location.pathname;
    const host = window.location.host;
    const normPath = normalizePortalPathname(pathname, host);
    const isPublicSellerPath = isPublicSellerRoute(pathname);
    const hasToken =
      Boolean(new URLSearchParams(window.location.search).get("token")) ||
      Boolean(localStorage.getItem("token"));

    const isSellerRoute =
      normPath === "/seller" ||
      normPath.startsWith("/seller/") ||
      normPath === "/dashboard/seller" ||
      normPath.startsWith("/dashboard/seller/");

    if (
      isSellerRoute &&
      !isPublicSellerPath &&
      !hasToken &&
      (status === "unauthenticated" || (status === "authenticated" && sessionRole !== "SELLER"))
    ) {
      const callbackUrl = encodeURIComponent(pathname + window.location.search);
      window.location.href = sellerRoute(`/login?callbackUrl=${callbackUrl}`, host);
    }
  }, [status, sessionRole]);

  useEffect(() => {
    const handleUpdate = () => {
      if (cachedProfile && (sessionRole === "SELLER" || cachedProfile.ownerName || cachedProfile.businessName)) {
        setProfileState((prev) => ({
          ...prev,
          ...cachedProfile,
          authStatus: status,
          isLoading: false,
        }));
      }
    };
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, [status, sessionRole]);

  useEffect(() => {
    let isMounted = true;

    async function fetchProfile() {
      const hasToken =
        typeof window !== "undefined" &&
        (Boolean(new URLSearchParams(window.location.search).get("token")) ||
          Boolean(localStorage.getItem("token")));

      // Only make authenticated profile request when the user has an active SELLER session or a valid mobile token
      if ((status !== "authenticated" || sessionRole !== "SELLER") && !hasToken) {
        if (isMounted) {
          setProfileState((prev) => ({
            ...prev,
            authStatus: status,
            isLoading: false,
            ownerName: sessionRole === "SELLER" ? prev.ownerName : "",
            businessName: sessionRole === "SELLER" ? prev.businessName : "",
            user: sessionRole === "SELLER" ? prev.user : null,
            profile: sessionRole === "SELLER" ? prev.profile : null,
          }));
        }
        return;
      }

      try {
        const res = await fetchApi("/api/seller/profile");
        if (res.ok) {
          const json = await res.json();
          const user = json.data?.user || json.user;
          const profile = json.data?.profile || json.profile;

          const validUserName = user?.name && !isGenericFallbackName(user.name) ? user.name : "";
          const validSessionName = sessionName && !isGenericFallbackName(sessionName) ? sessionName : "";
          const rawBusinessName =
            profile?.businessName || validUserName || validSessionName || (!isGenericFallbackName(user?.name) ? user?.name : "") || "";
          const rawOwnerName = rawBusinessName;
          const rawFullName = validUserName || validSessionName || user?.name || rawBusinessName;
          const rawEmail = user?.email || sessionEmail || "";
          const rawPhone = user?.phone || "";
          const rawCity = user?.city || "";
          const rawPincode = user?.pincode || "";
          const rawAddress =
            profile?.addressLocality ||
            `${profile?.addressFlat ? profile.addressFlat + ", " : ""}${profile?.addressLocality || ""}` ||
            user?.city ||
            "";
          const rawLat = profile?.latitude !== undefined && profile?.latitude !== null ? Number(profile.latitude) : null;
          const rawLng = profile?.longitude !== undefined && profile?.longitude !== null ? Number(profile.longitude) : null;
          const rawPinned = profile?.isLocationPinned ?? Boolean(rawLat && rawLng);
          const rawInitials = computeInitials(rawBusinessName);
          const rawOnline = typeof profile?.isOnline === "boolean" ? profile.isOnline : true;
          const rawTrackingId = profile?.trackingId || "";
          const rawUpiId = profile?.upiId || "";
          const rawBannerImageUrl = profile?.bannerImageUrl || "";
          const rawDeliveryRadiusKm = profile?.deliveryRadiusKm !== undefined && profile?.deliveryRadiusKm !== null ? Number(profile.deliveryRadiusKm) : 5;

          let rawKitchenImages: string[] = [];
          if (profile?.kitchenImages) {
            try {
              rawKitchenImages = typeof profile.kitchenImages === "string" ? JSON.parse(profile.kitchenImages) : profile.kitchenImages;
            } catch {
              rawKitchenImages = [];
            }
          }
          const rawCardImageUrl = profile?.cardImageUrl || "";

          cachedProfile = {
            id: profile?.id || user?.sellerProfile?.id || user?.id || "",
            trackingId: rawTrackingId,
            upiId: rawUpiId,
            ownerName: rawOwnerName,
            businessName: rawBusinessName,
            userFullName: rawFullName,
            email: rawEmail,
            phone: rawPhone,
            city: rawCity,
            pincode: rawPincode,
            address: rawAddress,
            latitude: rawLat,
            longitude: rawLng,
            isLocationPinned: rawPinned,
            deliveryRadiusKm: rawDeliveryRadiusKm,
            taxMode: profile?.taxMode || "TAX_INCLUSIVE",
            deliveryCharge: profile?.deliveryCharge !== undefined ? Number(profile.deliveryCharge) : 50,
            enableFreeDelivery: typeof profile?.enableFreeDelivery === "boolean" ? profile.enableFreeDelivery : false,
            freeDeliveryThreshold: profile?.freeDeliveryThreshold !== null && profile?.freeDeliveryThreshold !== undefined ? Number(profile.freeDeliveryThreshold) : 500,
            bannerImageUrl: rawBannerImageUrl,
            cardImageUrl: rawCardImageUrl,
            kitchenImages: rawKitchenImages,
            avatarInitials: rawInitials,
            partnerRole: "Neo Cloud Partner",
            isOnline: rawOnline,
            user,
            profile,
          };

          notifyListeners();

          if (isMounted) {
            setProfileState({
              id: profile?.id || user?.sellerProfile?.id || user?.id || "",
              trackingId: rawTrackingId,
              upiId: rawUpiId,
              ownerName: rawOwnerName,
              businessName: rawBusinessName,
              userFullName: rawFullName,
              email: rawEmail,
              phone: rawPhone,
              city: rawCity,
              pincode: rawPincode,
              address: rawAddress,
              latitude: rawLat,
              longitude: rawLng,
              isLocationPinned: rawPinned,
              deliveryRadiusKm: rawDeliveryRadiusKm,
              taxMode: profile?.taxMode || "TAX_INCLUSIVE",
              deliveryCharge: profile?.deliveryCharge !== undefined ? Number(profile.deliveryCharge) : 50,
            enableFreeDelivery: typeof profile?.enableFreeDelivery === "boolean" ? profile.enableFreeDelivery : false,
            freeDeliveryThreshold: profile?.freeDeliveryThreshold !== null && profile?.freeDeliveryThreshold !== undefined ? Number(profile.freeDeliveryThreshold) : 500,
              bannerImageUrl: rawBannerImageUrl,
              cardImageUrl: rawCardImageUrl,
              kitchenImages: rawKitchenImages,
              avatarInitials: rawInitials,
              partnerRole: "Neo Cloud Partner",
              isOnline: rawOnline,
              isLoading: false,
              authStatus: status,
              user,
              profile,
            });
          }
        } else if (res.status === 401) {
          if (typeof window !== "undefined") {
            const pathname = window.location.pathname;
            const host = window.location.host;
            const normPath = normalizePortalPathname(pathname, host);
            const isPublicSellerPath = isPublicSellerRoute(pathname);

            if (!isPublicSellerPath && (normPath.startsWith("/seller") || normPath.startsWith("/dashboard/seller"))) {
              const callbackUrl = encodeURIComponent(pathname + window.location.search);
              window.location.href = sellerRoute(`/login?callbackUrl=${callbackUrl}`, host);
            }
          }
        }
      } catch (e) {
        console.error("useSellerProfile fetch error:", e);
      } finally {
        if (isMounted) {
          setProfileState((prev) => ({ ...prev, authStatus: status, isLoading: false }));
        }
      }
    }

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [sessionName, sessionEmail, status]);

  return profileState;
}
