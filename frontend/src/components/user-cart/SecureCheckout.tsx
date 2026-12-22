"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  MapPin,
  User,
  Phone,
  MessageSquare,
  CreditCard,
  Banknote,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ShoppingBag,
  Clock,
  Home,
  Briefcase,
  Navigation,
  Check,
  Plus,
  X,
  Tag,
  Loader2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Navbar } from "@/components/navbar";
import { fetchApi } from "@/lib/fetch-api";
import { useLocation } from "@/components/location-provider";
import { Footer } from "@/components/explore-desktop/footer";
import { PhoneInput } from "@/components/common/PhoneInput/PhoneInput";
import { broadcastOrderToSellerNotifications } from "@/hooks/useSellerNotifications";
import { calculateDistanceKm, getPincodeCoordinates, MAX_DELIVERY_RADIUS_KM, resolveUserCoordinates, resolveSellerCoordinates } from "@/lib/geo-distance";
import { HouseMapPicker } from "@/components/house-map-picker";
import { useLiveShopStream } from "@/hooks/useLiveShopStream";
import { calculateOrderTax, TaxCalculationResult } from "@/lib/tax-calculator";
import styles from "./SecureCheckout.module.css";

export interface SavedAddressItem {
  id: string;
  type: string;
  houseNumber: string;
  street: string;
  landmark?: string | null;
  pincode: string;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isDefault: boolean;
  recipientName?: string;
  recipientPhone?: string;
}

export interface CheckoutSummaryItem {
  id: string;
  foodItemId?: string;
  sellerId?: string;
  name: string;
  variant: string;
  selectedAddons?: Array<{ id?: string; name: string; price: number; quantity?: number; lineTotal?: number }>;
  basePrice?: number;
  addonsTotal?: number;
  qty: number;
  price: number;
  image: string;
  categoryId?: string;
  foodCategoryId?: string;
  category?: any;
  foodCategory?: any;
  categoryName?: string;
}

export interface PendingOrderTransaction {
  id: string;
  status: "INITIATED" | "PAID_PENDING_CONFIRMATION" | "PAYMENT_FAILED" | "CONFIRMED";
  razorpayOrderId?: string;
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
  amount: number;
  sellerId: string;
  orderItems: any[];
  deliveryAddress: string;
  addressType?: string;
  addressId?: string | null;
  customerPhone: string;
  appliedCouponId?: string | null;
  checkoutItems: CheckoutSummaryItem[];
  fullName: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
  failureReason?: string;
  timestamp: number;
}

export interface SecureCheckoutProps {
  defaultLocation?: string;
  initialName?: string;
  initialPhone?: string;
  initialAddress?: string;
  initialCity?: string;
  initialPincode?: string;
  items?: CheckoutSummaryItem[];
  onPlaceOrder?: () => void;
}

export const SecureCheckout: React.FC<SecureCheckoutProps> = ({
  defaultLocation = "Powai, Mumbai",
  initialName = "",
  initialPhone = "",
  initialAddress = "",
  initialCity = "",
  initialPincode = "",
  items = [],
  onPlaceOrder,
}) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { cartItems, cartTotal, clearCart, syncCartWithLiveMenu } = useCart();
  const {
    defaultAddress,
    savedAddresses: locationSavedAddresses,
    isLoading: isLocationLoading,
    openLocationModal,
    selectAddress,
    setGuestLocation,
    detectGpsLocation,
  } = useLocation();
  const lastSyncedLocationSigRef = useRef<string>("");

  // Sync with live seller prices on mount
  useEffect(() => {
    syncCartWithLiveMenu();
  }, [syncCartWithLiveMenu]);

  // Authentication redirect guard
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/checkout")}`);
    }
  }, [status, router]);

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressItem[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [selectedAddressType, setSelectedAddressType] = useState<string>("Home");
  const [loadingAddresses, setLoadingAddresses] = useState<boolean>(true);
  const [addressMode, setAddressMode] = useState<"saved" | "manual">("saved");

  // Form States
  const [fullName, setFullName] = useState<string>(initialName || session?.user?.name || "");
  const [phoneNumber, setPhoneNumber] = useState<string>(initialPhone);
  const [streetAddress, setStreetAddress] = useState<string>(initialAddress);
  const [city, setCity] = useState<string>(initialCity);
  const [postalCode, setPostalCode] = useState<string>(initialPincode);
  const [deliveryInstructions, setDeliveryInstructions] = useState<string>("");
  const [manualLat, setManualLat] = useState<number | null>(null);
  const [manualLng, setManualLng] = useState<number | null>(null);
  const [hasPinnedLocation, setHasPinnedLocation] = useState<boolean>(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    phoneNumber?: string;
    streetAddress?: string;
    city?: string;
    postalCode?: string;
    mapPin?: string;
  }>({});
  const [isSellerClosed, setIsSellerClosed] = useState<boolean>(false);
  const [sellerDetails, setSellerDetails] = useState<any>(null);

  const buildLocationSig = (addr: any): string => {
    if (!addr) return "";
    const latStr = addr.latitude != null && !isNaN(Number(addr.latitude)) ? Number(addr.latitude).toFixed(5) : "";
    const lngStr = addr.longitude != null && !isNaN(Number(addr.longitude)) ? Number(addr.longitude).toFixed(5) : "";
    return [
      addr.id || "",
      addr.pincode || "",
      latStr,
      lngStr,
      addr.street || "",
      addr.locality || "",
      addr.formattedAddress || "",
      addr.houseNumber || "",
    ].join("|");
  };

  const formatStreetFromLocation = (addr: any): string => {
    const rawParts = [addr.houseNumber, addr.street, addr.locality, addr.landmark]
      .map((p) => (typeof p === "string" ? p.trim() : ""))
      .filter(Boolean);
    const uniqueParts: string[] = [];
    for (const part of rawParts) {
      const lower = part.toLowerCase();
      if (!uniqueParts.some((u) => u.toLowerCase() === lower || u.toLowerCase().includes(lower))) {
        uniqueParts.push(part);
      }
    }
    return uniqueParts.join(", ") || addr.formattedAddress || addr.city || "";
  };

  const mapRawSavedAddress = (a: any): SavedAddressItem => ({
    id: a.id,
    type: a.type || "Home",
    houseNumber: a.houseNumber || "",
    street: a.street || "",
    landmark: a.landmark || "",
    pincode: a.pincode || "",
    city: a.city || "Pune",
    latitude: a.latitude != null ? Number(a.latitude) : (getPincodeCoordinates(a.pincode)?.lat ?? null),
    longitude: a.longitude != null ? Number(a.longitude) : (getPincodeCoordinates(a.pincode)?.lng ?? null),
    isDefault: Boolean(a.isDefault),
    recipientName: a.recipientName || session?.user?.name || "Registered User",
    recipientPhone: a.recipientPhone || (session?.user as any)?.phone || "",
  });

  // Fetch Saved Addresses from User Settings
  useEffect(() => {
    let isMounted = true;

    async function fetchUserAddresses() {
      if (status !== "authenticated") {
        setLoadingAddresses(false);
        return;
      }
      try {
        setLoadingAddresses(true);
        const res = await fetchApi("/api/user/addresses");
        if (res.ok && isMounted) {
          const data = await res.json();
          const list = data.data?.addresses || data.addresses || data.data || [];
          if (Array.isArray(list) && list.length > 0) {
            const mapped: SavedAddressItem[] = list.map(mapRawSavedAddress);
            const sortedMapped = [...mapped].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
            setSavedAddresses(sortedMapped);
          } else {
            setSavedAddresses([]);
            setAddressMode("manual");
          }
        }
      } catch (err) {
        console.error("Failed to load user saved addresses for checkout:", err);
      } finally {
        if (isMounted) setLoadingAddresses(false);
      }
    }

    fetchUserAddresses();

    return () => {
      isMounted = false;
    };
  }, [status, session]);

  // Keep Checkout savedAddresses synced whenever LocationProvider updates savedAddresses (e.g. after adding in LocationModal)
  useEffect(() => {
    if (status === "authenticated" && Array.isArray(locationSavedAddresses) && locationSavedAddresses.length > 0) {
      const mapped = locationSavedAddresses.map(mapRawSavedAddress);
      const sorted = [...mapped].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
      setSavedAddresses(sorted);
    }
  }, [locationSavedAddresses, status, session]);

  const applySavedAddressToForm = (addr: SavedAddressItem) => {
    setAddressMode("saved");
    setSelectedSavedAddressId(addr.id);
    setSelectedAddressType(addr.type || "Home");
    const formatted = `${addr.houseNumber ? addr.houseNumber + ", " : ""}${addr.street}${addr.landmark ? ", Near " + addr.landmark : ""}`;
    setStreetAddress(formatted);
    setCity(addr.city || "Pune");
    setPostalCode(addr.pincode);
    if (addr.recipientName) setFullName(addr.recipientName);
    if (addr.recipientPhone) setPhoneNumber(addr.recipientPhone);

    const pinInfo = getPincodeCoordinates(addr.pincode);
    const latVal = addr.latitude != null && !isNaN(Number(addr.latitude)) ? Number(addr.latitude) : (pinInfo?.lat ?? null);
    const lngVal = addr.longitude != null && !isNaN(Number(addr.longitude)) ? Number(addr.longitude) : (pinInfo?.lng ?? null);
    setManualLat(latVal);
    setManualLng(lngVal);
    setHasPinnedLocation(Boolean(latVal !== null && lngVal !== null));

    setErrors((prev) => ({
      ...prev,
      streetAddress: undefined,
      city: undefined,
      postalCode: undefined,
      fullName: undefined,
      phoneNumber: undefined,
      mapPin: undefined,
    }));
  };

  // Automatically continue Home Page / Cart delivery location by default and sync whenever LocationModal changes it
  useEffect(() => {
    if (loadingAddresses || isLocationLoading) return;

    if (defaultAddress) {
      const sig = buildLocationSig(defaultAddress);
      if (sig === lastSyncedLocationSigRef.current) return;
      lastSyncedLocationSigRef.current = sig;

      const isCustomHomeOrModalLocation = ["guest-location", "gps-location", "default-user-location"].includes(defaultAddress.id || "");
      const matchedSaved = !isCustomHomeOrModalLocation
        ? savedAddresses.find((a) => a.id === defaultAddress.id)
        : undefined;

      if (matchedSaved) {
        applySavedAddressToForm(matchedSaved);
        return;
      }

      if (defaultAddress.pincode || (defaultAddress.latitude != null && defaultAddress.longitude != null)) {
        setAddressMode("manual");
        setSelectedSavedAddressId(null);
        const resolvedStreet = formatStreetFromLocation(defaultAddress);
        const resolvedPin = (defaultAddress.pincode || "").replace(/\D/g, "").slice(0, 6);
        const pinInfo = resolvedPin ? getPincodeCoordinates(resolvedPin) : null;
        const resolvedLat =
          defaultAddress.latitude != null && !isNaN(Number(defaultAddress.latitude))
            ? Number(defaultAddress.latitude)
            : (pinInfo?.lat ?? null);
        const resolvedLng =
          defaultAddress.longitude != null && !isNaN(Number(defaultAddress.longitude))
            ? Number(defaultAddress.longitude)
            : (pinInfo?.lng ?? null);

        if (resolvedStreet) setStreetAddress(resolvedStreet);
        setCity(defaultAddress.city || pinInfo?.city || "Pune");
        if (resolvedPin) setPostalCode(resolvedPin);
        setManualLat(resolvedLat);
        setManualLng(resolvedLng);
        setHasPinnedLocation(Boolean(resolvedLat !== null && resolvedLng !== null));

        setErrors((prev) => ({
          ...prev,
          streetAddress: undefined,
          city: undefined,
          postalCode: undefined,
          mapPin: undefined,
        }));
        return;
      }
    }

    // Fallback when no active home/cart location is set yet
    if (savedAddresses.length > 0 && !selectedSavedAddressId && lastSyncedLocationSigRef.current === "") {
      const defaultItem = savedAddresses.find((m) => m.isDefault) || savedAddresses[0];
      if (defaultItem) {
        lastSyncedLocationSigRef.current = buildLocationSig(defaultItem);
        applySavedAddressToForm(defaultItem);
      }
    }
  }, [defaultAddress, savedAddresses, loadingAddresses, isLocationLoading]);

  const selectSavedAddress = (addr: SavedAddressItem) => {
    lastSyncedLocationSigRef.current = buildLocationSig(addr);
    applySavedAddressToForm(addr);
    // Sync selection back to LocationProvider so Cart reflects the same active address
    selectAddress(addr.id);
  };

  const handleSwitchToManualAddress = () => {
    setAddressMode("manual");
    setSelectedSavedAddressId(null);
    setSelectedAddressType("Home");
    setStreetAddress("");
    setCity("");
    setPostalCode("");
    setDeliveryInstructions("");
    setManualLat(null);
    setManualLng(null);
    setHasPinnedLocation(false);
    setErrors((prev) => ({
      ...prev,
      streetAddress: undefined,
      city: undefined,
      postalCode: undefined,
      mapPin: undefined,
    }));
  };

  const handleSwitchToSavedAddress = () => {
    setAddressMode("saved");
    const target = (selectedSavedAddressId && savedAddresses.find((a) => a.id === selectedSavedAddressId)) || savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
    if (target) {
      selectSavedAddress(target);
    }
  };

  const checkoutSellerId = cartItems.find((ci) => ci.sellerId)?.sellerId;

  const checkSellerStatus = React.useCallback(async () => {
    if (!checkoutSellerId) {
      setSellerDetails(null);
      return;
    }

    try {
      const res = await fetchApi(`/api/public/shop/${encodeURIComponent(checkoutSellerId as string)}`);
      if (res.ok) {
        const json = await res.json();
        const sellerObj = json.data || json;
        setSellerDetails(sellerObj);
        if (
          !sellerObj ||
          sellerObj.isOnline === false ||
          sellerObj.user?.isActive === false ||
          (sellerObj.verificationStatus && sellerObj.verificationStatus !== "APPROVED")
        ) {
          setIsSellerClosed(true);
        } else {
          setIsSellerClosed(false);
        }
      } else if (res.status === 404 || !res.ok) {
        setIsSellerClosed(true);
        setSellerDetails(null);
      }
    } catch (e) {
      // Silently continue
    }
  }, [checkoutSellerId]);

  useEffect(() => {
    checkSellerStatus();
  }, [checkSellerStatus]);

  // Delivery coverage & distance validation for selected delivery address
  const { isOutsideCoverage, shopDistanceKm, maxDeliveryRadius } = React.useMemo(() => {
    if (!sellerDetails) {
      return { isOutsideCoverage: false, shopDistanceKm: null, maxDeliveryRadius: MAX_DELIVERY_RADIUS_KM };
    }

    const sellerCoords = resolveSellerCoordinates(sellerDetails);

    let userCoords: { lat: number; lng: number } | null = null;
    let activePin: string | null = null;

    if (addressMode === "saved" && selectedSavedAddressId) {
      const selectedAddr = savedAddresses.find((a) => a.id === selectedSavedAddressId);
      if (selectedAddr) {
        userCoords = resolveUserCoordinates(selectedAddr);
        activePin = selectedAddr.pincode ? selectedAddr.pincode.trim() : null;
      }
    } else if (addressMode === "manual" && manualLat !== null && manualLng !== null && !isNaN(manualLat) && !isNaN(manualLng)) {
      userCoords = { lat: manualLat, lng: manualLng };
      activePin = postalCode.trim() || null;
    }

    if (!userCoords) {
      if (postalCode && postalCode.trim()) {
        activePin = postalCode.trim();
        userCoords = resolveUserCoordinates({ pincode: activePin });
      }
    }

    if (!userCoords) {
      userCoords = resolveUserCoordinates(defaultAddress);
      if (!activePin && defaultAddress?.pincode) {
        activePin = defaultAddress.pincode;
      }
    }

    const maxRadius = sellerDetails.deliveryRadiusKm || MAX_DELIVERY_RADIUS_KM; // 5.0 km

    if (userCoords && sellerCoords) {
      const distance = calculateDistanceKm(userCoords.lat, userCoords.lng, sellerCoords.lat, sellerCoords.lng);
      return {
        isOutsideCoverage: distance > maxRadius,
        shopDistanceKm: distance,
        maxDeliveryRadius: maxRadius,
      };
    }

    // Pincode fallback
    if (activePin && sellerDetails.user?.pincode) {
      const userPinCoords = getPincodeCoordinates(activePin);
      const sellerPinCoords = getPincodeCoordinates(sellerDetails.user.pincode);
      if (userPinCoords && sellerPinCoords) {
        const pinDistance = calculateDistanceKm(userPinCoords.lat, userPinCoords.lng, sellerPinCoords.lat, sellerPinCoords.lng);
        return {
          isOutsideCoverage: pinDistance > maxRadius,
          shopDistanceKm: pinDistance,
          maxDeliveryRadius: maxRadius,
        };
      }
    }

    return { isOutsideCoverage: false, shopDistanceKm: null, maxDeliveryRadius: maxRadius };
  }, [sellerDetails, addressMode, selectedSavedAddressId, savedAddresses, postalCode, defaultAddress, manualLat, manualLng]);

  const getActiveLocationPayload = () => {
    let activeLat: number | null = null;
    let activeLng: number | null = null;
    let activePincode = postalCode.trim();
    let addressIdToSend: string | undefined = undefined;

    if (addressMode === "saved" && selectedSavedAddressId) {
      const selectedAddr = savedAddresses.find((a) => a.id === selectedSavedAddressId);
      if (selectedAddr) {
        addressIdToSend = selectedAddr.id;
        activePincode = selectedAddr.pincode?.trim() || postalCode.trim();
        if (selectedAddr.latitude != null && selectedAddr.longitude != null && !isNaN(Number(selectedAddr.latitude)) && !isNaN(Number(selectedAddr.longitude))) {
          activeLat = Number(selectedAddr.latitude);
          activeLng = Number(selectedAddr.longitude);
        } else {
          const pinCoords = getPincodeCoordinates(activePincode);
          if (pinCoords) {
            activeLat = pinCoords.lat;
            activeLng = pinCoords.lng;
          }
        }
      }
    } else {
      if (manualLat !== null && manualLng !== null && !isNaN(manualLat) && !isNaN(manualLng)) {
        activeLat = manualLat;
        activeLng = manualLng;
      } else {
        const pinCoords = getPincodeCoordinates(activePincode);
        if (pinCoords) {
          activeLat = pinCoords.lat;
          activeLng = pinCoords.lng;
        }
      }
    }

    return {
      addressId: addressIdToSend,
      latitude: activeLat,
      longitude: activeLng,
      pincode: activePincode,
    };
  };

  useEffect(() => {
    if (session?.user) {
      if (!fullName && session.user.name) setFullName(session.user.name);
    }
  }, [session, fullName]);

  useEffect(() => {
    async function loadUserProfile() {
      try {
        const res = await fetchApi("/api/user/profile");
        if (res.ok) {
          const json = await res.json();
          const user = json.data?.user || json.user || json.data || json;
          if (user) {
            if (user.name) setFullName((prev) => prev || user.name);
            if (user.phone) setPhoneNumber((prev) => prev || user.phone);
          }
        }
      } catch (e) {
        // Silently continue
      }
    }

    if (status === "authenticated") {
      loadUserProfile();
    }
  }, [status]);

  const handleFieldChange = (
    field: "fullName" | "phoneNumber" | "streetAddress" | "city" | "postalCode",
    value: string,
    setter: (v: string) => void
  ) => {
    setter(value);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateFields = () => {
    const newErrors: {
      fullName?: string;
      phoneNumber?: string;
      streetAddress?: string;
      city?: string;
      postalCode?: string;
      mapPin?: string;
    } = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Please enter your full name";
    }

    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Please enter your 10-digit mobile number";
    } else if (!/^[0-9]{10}$/.test(phoneNumber.trim().replace(/\D/g, ""))) {
      newErrors.phoneNumber = "Please enter a valid 10-digit mobile number";
    }

    if (!streetAddress.trim()) {
      newErrors.streetAddress = "Please enter your complete street address";
    }

    if (!city.trim()) {
      newErrors.city = "Please enter your city";
    }

    if (!postalCode.trim()) {
      newErrors.postalCode = "Please enter your 6-digit postal code";
    } else if (!/^[0-9]{6}$/.test(postalCode.trim().replace(/\D/g, ""))) {
      newErrors.postalCode = "Please enter a valid 6-digit PIN code";
    }

    if (addressMode === "manual") {
      if (manualLat === null || manualLng === null || !hasPinnedLocation) {
        newErrors.mapPin = "Please pinpoint your exact delivery location on the map (Mandatory)";
        showToast("Please drop a pin on the map to set your delivery coordinates.", "error");
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstKey = Object.keys(newErrors)[0];
      const element = document.getElementById(`${firstKey}Input`);
      if (element) {
        element.focus();
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    return true;
  };

  // Payment Method Selection ('UPI' | 'COD')
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "COD">("COD");

  // Navbar Controls
  const [isVegOnly, setIsVegOnly] = useState<boolean>(true);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("EN");

  // Promo Code State
  const [promoCode, setPromoCode] = useState<string>("");
  const [isPromoApplied, setIsPromoApplied] = useState<boolean>(false);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    id: string;
    code: string;
    description?: string;
    discountType: "PERCENTAGE" | "FLAT";
    discountPercentage?: number | null;
    discountAmount?: number | null;
    maxDiscountAmount?: number | null;
    minimumCartValue?: number;
    discountLabel?: string;
    calculatedDiscount?: number;
    appliesTo?: string;
    appliesToSellerId?: string | null;
    appliesToProductId?: string | null;
    [key: string]: any;
  } | null>(null);
  const appliedCouponData = appliedCoupon;
  const [isValidatingPromo, setIsValidatingPromo] = useState<boolean>(false);
  const [availableOffers, setAvailableOffers] = useState<any[]>([]);
  const [isLoadingOffers, setIsLoadingOffers] = useState<boolean>(false);

  // Order Placement States
  const [isOrderPlaced, setIsOrderPlaced] = useState<boolean>(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string>("");
  const [placedOrderGrandTotal, setPlacedOrderGrandTotal] = useState<number>(0);
  const [placedOrderPaymentMethod, setPlacedOrderPaymentMethod] = useState<"UPI" | "COD">("COD");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [pendingTx, setPendingTx] = useState<PendingOrderTransaction | null>(null);
  const [isRecoveringTx, setIsRecoveringTx] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const redirectTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // Restore applied coupon from Cart page (with empty cart & seller match safeguards)
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        if (sessionStorage.getItem("user_dismissed_promo") === "true") {
          setUserDismissedPromo(true);
          setIsPromoApplied(false);
          setAppliedCoupon(null);
          setPromoCode("");
          setDiscountPercent(0);
          return;
        }
        const saved = sessionStorage.getItem("applied_cart_coupon") || sessionStorage.getItem("appliedCoupon") || localStorage.getItem("appliedCoupon");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && (parsed.code || parsed.id)) {
            // Guard: Never restore coupon if cart is empty
            if (cartItems.length === 0) {
              sessionStorage.removeItem("applied_cart_coupon");
              sessionStorage.removeItem("appliedCoupon");
              localStorage.removeItem("appliedCoupon");
              return;
            }
            // Guard: Seller-specific coupons must match active cart seller
            const couponSellerId = parsed.sellerId || parsed.appliesToSellerId;
            const currentSellerId = cartItems[0]?.sellerId;
            if (couponSellerId && couponSellerId !== "GLOBAL" && couponSellerId !== "ALL" && currentSellerId) {
              if (String(couponSellerId) !== String(currentSellerId)) {
                sessionStorage.removeItem("applied_cart_coupon");
                sessionStorage.removeItem("appliedCoupon");
                localStorage.removeItem("appliedCoupon");
                return;
              }
            }
            setAppliedCoupon(parsed);
            setIsPromoApplied(true);
            setPromoCode(parsed.code || "");
            setDiscountPercent(parsed.discountPercentage || 0);
          }
        }
      }
    } catch (e) {
      console.error("Failed to restore applied coupon from storage:", e);
    }
  }, [cartItems]);

  // Network Offline / Online Detection
  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOffline(!navigator.onLine);

    const handleOnline = () => {
      setIsOffline(false);
      showToast("Internet connection restored.", "info");
    };

    const handleOffline = () => {
      setIsOffline(true);
      showToast("Unable to place your order. Please check your internet connection and try again.", "error");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Check and reconcile pending transactions on mount (Browser Refresh Recovery)
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("pending_order_transaction");
      if (stored) {
        const parsed: PendingOrderTransaction = JSON.parse(stored);
        const ageMs = Date.now() - (parsed.timestamp || 0);
        // If older than 2 hours, expire it
        if (ageMs > 2 * 60 * 60 * 1000) {
          localStorage.removeItem("pending_order_transaction");
        } else {
          setPendingTx(parsed);

          // If payment was already verified on gateway side, auto reconcile
          if (parsed.status === "PAID_PENDING_CONFIRMATION" && parsed.razorpay_payment_id) {
            autoFinalizePaidOrder(parsed);
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse pending transaction from storage:", e);
    }
  }, []);

  const autoFinalizePaidOrder = async (tx: PendingOrderTransaction) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showToast("Unable to place your order. Please check your internet connection and try again.", "error");
      setIsRecoveringTx(false);
      return;
    }

    setIsRecoveringTx(true);
    try {
      const createRes = await fetchApi("/api/user/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: tx.sellerId || "seller",
          items: tx.orderItems,
          totalAmount: tx.grandTotal,
          deliveryAddress: tx.deliveryAddress,
          customerPhone: tx.customerPhone,
          paymentMethod: "ONLINE",
          appliedCouponId: tx.appliedCouponId || null,
          razorpay_payment_id: tx.razorpay_payment_id,
          razorpay_order_id: tx.razorpay_order_id,
          razorpay_signature: tx.razorpay_signature,
        }),
      });

      const createData = await createRes.json().catch(() => ({}));
      if (!createRes.ok) {
        const errorMsg = createData.message || createData.error || "Failed to finalize order after payment.";
        showToast(errorMsg, "error");
        setIsRecoveringTx(false);
        return;
      }

      const createdOrder = createData.data?.order || createData.order || createData.data;
      const finalOrderId = createdOrder?.id || ("NCR-" + Math.floor(100000 + Math.random() * 900000));
      setPlacedOrderNumber(finalOrderId);

      const confirmedOrderPayload = {
        orderId: finalOrderId,
        orderTime: "Just now",
        estimatedDelivery: "20-25 mins",
        deliveryTimerStartedAt: createdOrder?.deliveryTimerStartedAt || new Date().toISOString(),
        deliveryDelayMinutes: Number(createdOrder?.deliveryDelayMinutes) || 0,
        createdAt: createdOrder?.createdAt || new Date().toISOString(),
        deliveryAddress: {
          fullName: tx.fullName || fullName.trim(),
          phoneNumber: tx.customerPhone || phoneNumber.trim(),
          streetAddress: tx.streetAddress || streetAddress.trim(),
          city: tx.city || city.trim() || "Kothrud, Pune",
          pincode: tx.postalCode || postalCode.trim() || "411038",
        },
        paymentMethod: "Pay Online (Paid via Razorpay)",
        items: (tx.checkoutItems || checkoutItems).map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          qty: item.qty,
          image: item.image,
          variant: item.variant,
          itemType: "VEG",
        })),
        subtotal: tx.subtotal || subtotal,
        discount: tx.discountAmount || discountAmount,
        couponCode: isPromoApplied ? (appliedCoupon?.code || promoCode) : undefined,
        couponDiscountPercentage: isPromoApplied ? appliedCoupon?.discountPercentage : undefined,
        deliveryFee: 0,
        taxes: 0,
        grandTotal: tx.grandTotal || grandTotal,
      };

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
          localStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
          localStorage.removeItem("pending_order_transaction");
          sessionStorage.removeItem("applied_cart_coupon");
          sessionStorage.removeItem("appliedCoupon");
          sessionStorage.removeItem("user_dismissed_promo");
          localStorage.removeItem("appliedCoupon");
        } catch (e) {
          console.error("Failed to save confirmed order to storage:", e);
        }
      }

      setPendingTx(null);
      setPlacedOrderNumber(finalOrderId);
      setPlacedOrderGrandTotal(tx.grandTotal || grandTotal);
      setPlacedOrderPaymentMethod("UPI");
      setIsOrderPlaced(true);
      clearCart();
      showToast("Payment Verified! Order Placed Successfully!");

      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = setTimeout(() => {
        router.push(`/order-confirmation?orderId=${encodeURIComponent(finalOrderId)}`);
      }, 700);
    } catch (err: any) {
      console.error("Error finalizing recovered transaction:", err);
      const isNetErr =
        (typeof navigator !== "undefined" && !navigator.onLine) ||
        err?.name === "TypeError" ||
        err?.name === "NetworkError" ||
        String(err?.message || "").toLowerCase().includes("network") ||
        String(err?.message || "").toLowerCase().includes("fetch") ||
        String(err?.message || "").toLowerCase().includes("internet");

      if (isNetErr) {
        showToast("Unable to place your order. Please check your internet connection and try again.", "error");
      } else {
        showToast(err?.message || "Failed to finalize order after payment.", "error");
      }
    } finally {
      setIsRecoveringTx(false);
    }
  };

  // Toast Notification
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info" | "warning";
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.getElementById("razorpay-checkout-script");
    if (existing) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.id = "razorpay-checkout-script";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

  // Cart Items derived from context with accurate price & selected add-ons
  const checkoutItems: CheckoutSummaryItem[] = React.useMemo(() => {
    return cartItems.length > 0
      ? cartItems.map((ci) => ({
          id: ci.id,
          foodItemId: ci.foodItemId,
          sellerId: ci.sellerId,
          name: ci.name,
          variant: ci.variantName || (ci.selectedAddons && ci.selectedAddons.length > 0 ? ci.selectedAddons.map(a => a.name).join(", ") : (ci.sellerName ? `From ${ci.sellerName}` : "")),
          selectedAddons: ci.selectedAddons,
          basePrice: ci.basePrice,
          addonsTotal: ci.addonsTotal,
          qty: ci.quantity,
          price: ci.price * ci.quantity,
          image: ci.imageUrl || ci.image || "/images/places/place-pizza.png",
          categoryId: ci.categoryId,
          foodCategoryId: ci.foodCategoryId,
          category: ci.category,
          foodCategory: ci.foodCategory,
          categoryName: ci.categoryName || (ci.category as any)?.name || (ci.foodCategory as any)?.name,
        }))
      : items;
  }, [cartItems, items]);

  // Pricing calculations: strictly only item prices and promo discounts
  const subtotal = checkoutItems.reduce((acc, item) => acc + item.price, 0);

  // Category-specific details for checkout breakdown
  const couponCategoryDetails = React.useMemo(() => {
    if (!appliedCoupon || !isPromoApplied) return null;
    const isCategory = (appliedCoupon as any).appliesTo === "CATEGORY";
    const isItems = (appliedCoupon as any).appliesTo === "ITEMS";
    if (!isCategory && !isItems) return null;

    const allowedKeys = String(appliedCoupon.appliesToProductId || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const matchingIdsSet = Array.isArray((appliedCoupon as any).matchingItemIds)
      ? new Set((appliedCoupon as any).matchingItemIds.map((id: string) => String(id).toLowerCase()))
      : null;

    const matchingItems: CheckoutSummaryItem[] = [];
    let matchingSubtotal = 0;

    checkoutItems.forEach((it) => {
      const itemId = String(it.id || "").toLowerCase();
      const foodItemId = String(it.foodItemId || "").toLowerCase();
      const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
      const name = String(it.name || "").toLowerCase().trim();

      let isMatch = false;
      if (matchingIdsSet && (matchingIdsSet.has(itemId) || matchingIdsSet.has(foodItemId) || matchingIdsSet.has(baseId))) {
        isMatch = true;
      } else if (isCategory) {
        const catId = String(it.categoryId || it.foodCategoryId || "").toLowerCase();
        const catName = String(it.categoryName || (it.foodCategory as any)?.name || (it.category as any)?.name || it.category || it.foodCategory || "").toLowerCase().trim();
        isMatch = allowedKeys.some((k) => k === catId || k === catName || (catName && catName.includes(k)) || (k && catName && k.includes(catName)) || (name && name.includes(k)));
      } else {
        isMatch = allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
      }

      if (isMatch) {
        matchingItems.push(it);
        matchingSubtotal += Number(it.price) || 0;
      }
    });

    const categoryName = (appliedCoupon as any).applicableCategoryName || (isCategory ? (matchingItems[0]?.categoryName || (matchingItems[0]?.foodCategory as any)?.name || (matchingItems[0]?.category as any)?.name || allowedKeys[0] || "Category") : null);

    return {
      isCategory,
      isItems,
      categoryName,
      matchingItems,
      matchingSubtotal,
    };
  }, [appliedCoupon, isPromoApplied, checkoutItems]);

  const discountAmount = React.useMemo(() => {
    if (!isPromoApplied || !appliedCoupon || subtotal <= 0 || checkoutItems.length === 0) return 0;
    if (appliedCoupon.minimumCartValue && subtotal < appliedCoupon.minimumCartValue) return 0;

    let targetSubtotal = subtotal;
    if (appliedCoupon.appliesToProductId) {
      const allowedKeys = String(appliedCoupon.appliesToProductId)
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (allowedKeys.length > 0) {
        const isCategory = (appliedCoupon as any).appliesTo === "CATEGORY";
        const matchingIdsSet = Array.isArray((appliedCoupon as any).matchingItemIds)
          ? new Set((appliedCoupon as any).matchingItemIds.map((id: string) => String(id).toLowerCase()))
          : null;

        const matchingItems = checkoutItems.filter((it) => {
          const itemId = String(it.id || "").toLowerCase();
          const foodItemId = String(it.foodItemId || "").toLowerCase();
          const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
          const name = String(it.name || "").toLowerCase().trim();

          if (matchingIdsSet && (matchingIdsSet.has(itemId) || matchingIdsSet.has(foodItemId) || matchingIdsSet.has(baseId))) {
            return true;
          }

          if (isCategory) {
            const catId = String(it.categoryId || it.foodCategoryId || "").toLowerCase();
            const catName = String(it.categoryName || (it.foodCategory as any)?.name || (it.category as any)?.name || it.category || it.foodCategory || "").toLowerCase().trim();
            return allowedKeys.some((k) => k === catId || k === catName || (catName && catName.includes(k)) || (k && catName && k.includes(catName)) || (name && name.includes(k)));
          }

          return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
        });
        if (matchingItems.length === 0) return 0;
        targetSubtotal = matchingItems.reduce((acc, it) => acc + it.price, 0);
      }
    }

    if (appliedCoupon.discountType === "PERCENTAGE" || (appliedCoupon.discountPercentage && !appliedCoupon.discountAmount)) {
      const pct = appliedCoupon.discountPercentage || 0;
      const raw = Math.round((targetSubtotal * pct) / 100);
      const capped = appliedCoupon.maxDiscountAmount ? Math.min(raw, appliedCoupon.maxDiscountAmount) : raw;
      if (capped >= targetSubtotal || capped >= subtotal) return 0;
      return capped;
    }
    const flat = appliedCoupon.discountAmount || 0;
    if (flat >= targetSubtotal || flat >= subtotal) return 0;
    return flat;
  }, [isPromoApplied, appliedCoupon, subtotal, checkoutItems]);

  const deliveryFee = 0;
  const taxesAndCharges = 0;
  const [platformTaxRates, setPlatformTaxRates] = useState<{ productTaxRate: number; deliveryTaxRate: number }>({
    productTaxRate: 5.0,
    deliveryTaxRate: 18.0,
  });

  useEffect(() => {
    fetchApi("/api/public/settings")
      .then(res => res.json())
      .then(data => {
        const payload = data.data || data;
        if (payload) {
          setPlatformTaxRates({
            productTaxRate: typeof payload.productTaxRate === "number" ? payload.productTaxRate : 5.0,
            deliveryTaxRate: typeof payload.deliveryTaxRate === "number" ? payload.deliveryTaxRate : 18.0,
          });
        }
      })
      .catch(() => {});
  }, []);

  const taxCalc = React.useMemo(() => {
    const sellerTaxMode = sellerDetails?.taxMode || "TAX_INCLUSIVE";
    const sellerDeliveryCharge = typeof sellerDetails?.deliveryCharge === "number"
      ? sellerDetails.deliveryCharge
      : 50.0;
    const enableFreeDelivery = Boolean(sellerDetails?.enableFreeDelivery);
    const rawThreshold = sellerDetails?.freeDeliveryThreshold ?? sellerDetails?.freeDeliveryMinOrder;
    let freeDeliveryThreshold = 500.0;
    if (typeof rawThreshold === "number" && !isNaN(rawThreshold) && rawThreshold > 0) {
      freeDeliveryThreshold = rawThreshold;
    } else if (typeof rawThreshold === "string") {
      const parsed = parseFloat(rawThreshold.replace(/[^0-9.]/g, ""));
      if (!isNaN(parsed) && parsed > 0) {
        freeDeliveryThreshold = parsed;
      }
    }

    return calculateOrderTax({
      items: checkoutItems.map(it => ({
        id: it.id,
        foodItemId: it.foodItemId,
        name: it.name,
        quantity: it.qty,
        price: it.price / it.qty,
      })),
      sellerTaxMode,
      productTaxRate: platformTaxRates.productTaxRate,
      deliveryTaxRate: platformTaxRates.deliveryTaxRate,
      deliveryCharge: sellerDeliveryCharge,
      enableFreeDelivery,
      freeDeliveryThreshold,
      orderCouponDiscount: discountAmount,
      eligibleItemIds: couponCategoryDetails?.matchingItems ? couponCategoryDetails.matchingItems.map(it => it.foodItemId || it.id) : undefined,
    });
  }, [checkoutItems, sellerDetails, platformTaxRates, discountAmount, couponCategoryDetails]);

  const grandTotal = taxCalc.grandTotal;

  const [userDismissedPromo, setUserDismissedPromo] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        return sessionStorage.getItem("user_dismissed_promo") === "true";
      } catch (e) {
        return false;
      }
    }
    return false;
  });
  const activeSellerId = cartItems[0]?.sellerId || (checkoutItems[0] as any)?.sellerId || null;

  const fetchOffers = React.useCallback(async () => {
    try {
      const queryParams = new URLSearchParams();
      if (activeSellerId) queryParams.set("sellerId", activeSellerId);
      if (session?.user?.id) queryParams.set("userId", session.user.id);
      queryParams.set("_t", String(Date.now()));
      const url = `/api/public/coupons?${queryParams.toString()}`;
      const res = await fetchApi(url, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
        },
      });
      if (res.ok) {
        const json = await res.json();
        const serverCoupons = Array.isArray(json) ? json : (json.data?.coupons || json.coupons || json.data || []);
        if (Array.isArray(serverCoupons)) {
          setAvailableOffers(serverCoupons);
        } else {
          setAvailableOffers([]);
        }
      }
    } catch {
      setAvailableOffers([]);
    } finally {
      setIsLoadingOffers(false);
    }
  }, [activeSellerId, session?.user?.id]);

  useEffect(() => {
    setIsLoadingOffers(true);
    fetchOffers();

    const handleFocus = () => {
      fetchOffers();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchOffers();
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchOffers]);

  // Zero-polling real-time shop stream (coupons, seller status)
  useLiveShopStream({
    sellerId: activeSellerId || checkoutSellerId,
    enabled: true,
    onCouponUpdated: () => {
      fetchOffers();
    },
    onSellerStatusChanged: (payload) => {
      if (!checkoutSellerId || payload.sellerId === checkoutSellerId) {
        checkSellerStatus();
      }
    },
  });

  // Live sync of applied coupon properties when seller changes them in real-time
  useEffect(() => {
    if (!appliedCoupon || !isPromoApplied || availableOffers.length === 0) return;

    const matchedOffer = availableOffers.find(
      (o) =>
        (o.code && o.code.toUpperCase() === (appliedCoupon.code || "").toUpperCase()) ||
        (o.id && o.id === appliedCoupon.id)
    );

    if (!matchedOffer) {
      if ((appliedCoupon as any).isAutoApply) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
      }
      return;
    }

    const latestPct = Number(
      matchedOffer.discountPercentage ||
        (matchedOffer.discountType === "PERCENTAGE" ? matchedOffer.discountValue || 0 : 0)
    );
    const latestAmt =
      Number(matchedOffer.discountAmount || (matchedOffer.discountType === "FLAT" ? matchedOffer.discountValue || 0 : 0)) ||
      null;
    const latestMax = Number(matchedOffer.maxDiscountAmount) || null;
    const latestMinCart = Number(matchedOffer.minimumCartValue ?? matchedOffer.minOrderAmount ?? 0);
    const latestType = matchedOffer.discountType || (latestPct > 0 ? "PERCENTAGE" : "FLAT");

    const isPctChanged = Number(appliedCoupon.discountPercentage || 0) !== latestPct;
    const isAmtChanged = Number(appliedCoupon.discountAmount || 0) !== (latestAmt || 0);
    const isMaxChanged = Number(appliedCoupon.maxDiscountAmount || 0) !== (latestMax || 0);
    const isMinChanged = Number(appliedCoupon.minimumCartValue || 0) !== latestMinCart;
    const isTypeChanged = appliedCoupon.discountType !== latestType;

    if (isPctChanged || isAmtChanged || isMaxChanged || isMinChanged || isTypeChanged) {
      if ((latestType === "FLAT" || (!latestPct && latestAmt)) && latestAmt && latestAmt >= subtotal) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
        return;
      }

      let recalculatedDiscount = 0;
      if (latestPct > 0) {
        recalculatedDiscount = Math.round((subtotal * latestPct) / 100);
        if (latestMax) recalculatedDiscount = Math.min(recalculatedDiscount, latestMax);
        if (recalculatedDiscount >= subtotal) {
          setIsPromoApplied(false);
          setDiscountPercent(0);
          setAppliedCoupon(null);
          setPromoCode("");
          return;
        }
      } else if (latestAmt) {
        if (latestAmt >= subtotal) {
          setIsPromoApplied(false);
          setDiscountPercent(0);
          setAppliedCoupon(null);
          setPromoCode("");
          return;
        }
        recalculatedDiscount = latestAmt;
      }

      const updatedCouponObj = {
        ...appliedCoupon,
        ...matchedOffer,
        discountType: latestType,
        discountPercentage: latestPct || null,
        discountAmount: latestAmt,
        maxDiscountAmount: latestMax,
        minimumCartValue: latestMinCart,
        calculatedDiscount: recalculatedDiscount,
      };

      setAppliedCoupon(updatedCouponObj);
      setDiscountPercent(latestPct);
    }
  }, [availableOffers, appliedCoupon, isPromoApplied, subtotal]);

  // Auto-apply eligible coupon when conditions are met
  useEffect(() => {
    const isDismissed = userDismissedPromo || (typeof window !== "undefined" && sessionStorage.getItem("user_dismissed_promo") === "true");
    if (isDismissed || isValidatingPromo || availableOffers.length === 0) {
      return;
    }

    if (subtotal <= 0 || checkoutItems.length === 0 || !activeSellerId) {
      if (appliedCoupon) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
      }
      return;
    }

    // Filter offers configured with isAutoApply that satisfy minimum cart & scope & eligibility & seller match
    const eligibleAutoOffers = availableOffers.filter((offer) => {
      if (offer.isEligible === false) return false;
      const isAuto = Boolean(offer.isAutoApply || offer.autoApply);
      if (!isAuto) return false;

      // Strict seller match for seller-specific coupons
      const offerSellerId = offer.sellerId || offer.appliesToSellerId;
      if (offerSellerId && offerSellerId !== "GLOBAL" && offerSellerId !== "ALL") {
        if (!activeSellerId || String(offerSellerId) !== String(activeSellerId)) {
          return false;
        }
      }

      const minCart = Number(offer.minimumCartValue ?? offer.minOrderAmount ?? 0);
      if (subtotal < minCart) return false;

      if (offer.appliesToProductId) {
        const allowedKeys = String(offer.appliesToProductId)
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        const hasProduct = checkoutItems.some((it) => {
          const itemId = String(it.id || "").toLowerCase();
          const foodItemId = String(it.foodItemId || "").toLowerCase();
          const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
          const name = String(it.name || "").toLowerCase().trim();
          return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
        });
        if (!hasProduct) return false;
      }

      const isPct = offer.discountType === "PERCENTAGE" || (offer.discountPercentage && !offer.discountAmount);
      if (!isPct) {
        const flatAmt = Number(offer.discountAmount || (offer.discountType === "FLAT" ? offer.discountValue : 0) || 0);
        let eligibleSub = subtotal;
        if (offer.appliesToProductId) {
          const allowedKeys = String(offer.appliesToProductId).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
          const matchingItems = checkoutItems.filter((it) => {
            const itemId = String(it.id || "").toLowerCase();
            const foodItemId = String(it.foodItemId || "").toLowerCase();
            const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
            const name = String(it.name || "").toLowerCase().trim();
            return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
          });
          eligibleSub = matchingItems.reduce((acc, it) => acc + it.price, 0);
        }
        if (flatAmt >= eligibleSub || flatAmt >= subtotal) return false;
      } else {
        const pct = Number(offer.discountPercentage || 0);
        if (pct >= 100) return false;
      }
      return true;
    });

    if (eligibleAutoOffers.length === 0) {
      // If currently applied was auto-applied and subtotal dropped below threshold or no longer matches seller, remove it
      if (appliedCoupon && (appliedCoupon as any).isAutoApply) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
      }
      return;
    }

    // Find the offer providing maximum discount
    let bestOffer = eligibleAutoOffers[0];
    let maxDiscount = 0;

    for (const offer of eligibleAutoOffers) {
      const pct = offer.discountPercentage || (offer.discountType === "PERCENTAGE" ? (offer.discountValue || 0) : 0);
      let disc = 0;
      if (pct > 0) {
        disc = Math.round((subtotal * pct) / 100);
        if (offer.maxDiscountAmount) disc = Math.min(disc, offer.maxDiscountAmount);
      } else {
        const flatAmt = Number(offer.discountAmount || offer.discountValue || 0);
        if (flatAmt >= subtotal) continue;
        disc = flatAmt;
      }
      if (disc >= subtotal) continue;
      if (disc > 0 && disc >= maxDiscount) {
        maxDiscount = disc;
        bestOffer = offer;
      }
    }

    if (maxDiscount > 0 && (!isPromoApplied || ((appliedCoupon as any)?.isAutoApply && appliedCoupon?.code !== bestOffer.code))) {
      const pct = bestOffer.discountPercentage || (bestOffer.discountType === "PERCENTAGE" ? (bestOffer.discountValue || 0) : 0);
      setAppliedCoupon({
        id: bestOffer.id,
        code: bestOffer.code,
        description: bestOffer.description,
        discountType: bestOffer.discountType || (pct > 0 ? "PERCENTAGE" : "FLAT"),
        discountPercentage: pct || null,
        discountAmount: bestOffer.discountAmount || bestOffer.discountValue || null,
        maxDiscountAmount: bestOffer.maxDiscountAmount || null,
        minimumCartValue: bestOffer.minimumCartValue || bestOffer.minOrderAmount || 0,
        calculatedDiscount: maxDiscount,
        isAutoApply: true,
      } as any);
      setIsPromoApplied(true);
      setDiscountPercent(pct);
      setPromoCode(bestOffer.code);
    }
  }, [availableOffers, subtotal, userDismissedPromo, isPromoApplied, appliedCoupon, isValidatingPromo, activeSellerId, checkoutItems]);

  // Auto-remove or invalidate applied coupon whenever subtotal drops below minimum required cart value or required item is removed or seller changes
  useEffect(() => {
    if (!appliedCoupon || !isPromoApplied) return;

    if (subtotal <= 0 || checkoutItems.length === 0) {
      setIsPromoApplied(false);
      setDiscountPercent(0);
      setAppliedCoupon(null);
      setPromoCode("");
      return;
    }

    const couponSellerId = (appliedCoupon as any).sellerId || (appliedCoupon as any).appliesToSellerId;
    if (couponSellerId && couponSellerId !== "GLOBAL" && couponSellerId !== "ALL" && activeSellerId) {
      if (String(couponSellerId) !== String(activeSellerId)) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
        return;
      }
    }

    const minCart = Number(appliedCoupon.minimumCartValue ?? (appliedCoupon as any).minOrderAmount ?? 0);
    if (minCart > 0 && subtotal < minCart) {
      const code = appliedCoupon.code || promoCode || "Applied";
      setIsPromoApplied(false);
      setDiscountPercent(0);
      setAppliedCoupon(null);
      setPromoCode("");
      showToast(`Coupon "${code}" removed. Minimum cart value of ₹${minCart} required.`, "warning");
      return;
    }

    const isPercentage = appliedCoupon.discountType === "PERCENTAGE" || (appliedCoupon.discountPercentage && !appliedCoupon.discountAmount);
    const flatAmt = Number(appliedCoupon.discountAmount || (appliedCoupon.discountType === "FLAT" ? (appliedCoupon as any).discountValue : 0) || 0);
    if (!isPercentage && flatAmt > 0) {
      let eligibleSub = subtotal;
      if (appliedCoupon.appliesToProductId) {
        const allowedKeys = String(appliedCoupon.appliesToProductId).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
        const matchingItems = checkoutItems.filter((it) => {
          const itemId = String(it.id || "").toLowerCase();
          const foodItemId = String(it.foodItemId || "").toLowerCase();
          const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
          const name = String(it.name || "").toLowerCase().trim();
          return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
        });
        eligibleSub = matchingItems.reduce((acc, it) => acc + it.price, 0);
      }
      if (flatAmt > eligibleSub) {
        const code = appliedCoupon.code || promoCode || "Applied";
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
        showToast(`Coupon "${code}" removed as the discount (₹${flatAmt}) exceeds the eligible cart value (₹${eligibleSub}).`, "warning");
        return;
      }
    }

    if (appliedCoupon.appliesToProductId && checkoutItems.length > 0) {
      const allowedKeys = String(appliedCoupon.appliesToProductId)
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (allowedKeys.length > 0) {
        const hasMatchingProduct = checkoutItems.some((it) => {
          const itemId = String(it.id || "").toLowerCase();
          const foodItemId = String(it.foodItemId || "").toLowerCase();
          const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
          const name = String(it.name || "").toLowerCase().trim();
          return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
        });
        if (!hasMatchingProduct) {
          const code = appliedCoupon.code || promoCode || "Applied";
          setIsPromoApplied(false);
          setDiscountPercent(0);
          setAppliedCoupon(null);
          setPromoCode("");
          showToast(`Coupon "${code}" is no longer applicable as the required item was removed from your cart.`, "warning");
          return;
        }
      }
    } else if (appliedCoupon.appliesToProductId && checkoutItems.length === 0) {
      setIsPromoApplied(false);
      setDiscountPercent(0);
      setAppliedCoupon(null);
      setPromoCode("");
    }
  }, [subtotal, checkoutItems, appliedCoupon, isPromoApplied, promoCode, activeSellerId]);

  const handleRemovePromo = () => {
    setUserDismissedPromo(true);
    setIsPromoApplied(false);
    setDiscountPercent(0);
    setAppliedCoupon(null);
    setPromoCode("");
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("user_dismissed_promo", "true");
        sessionStorage.removeItem("applied_cart_coupon");
        sessionStorage.removeItem("appliedCoupon");
        localStorage.removeItem("appliedCoupon");
      } catch (e) {}
    }
    showToast("Promo code removed", "info");
  };

  const handleApplyToggle = async (codeOverride?: string) => {
    const clean = (codeOverride || promoCode).trim().toUpperCase();

    if (isPromoApplied && (appliedCouponData?.code === clean || (!codeOverride && clean === promoCode.trim().toUpperCase()))) {
      handleRemovePromo();
      return;
    }

    if (!clean) {
      showToast("Please enter or select a promo code", "error");
      return;
    }

    // Pre-check for flat/percentage coupons from availableOffers if discount equals or exceeds eligible subtotal or cart total
    const matchingOffer = availableOffers.find(
      (o) => (o.code && o.code.toUpperCase() === clean) || (o.id && o.id === clean)
    );
    if (matchingOffer) {
      const isPct = matchingOffer.discountType === "PERCENTAGE" || (matchingOffer.discountPercentage && !matchingOffer.discountAmount);
      let eligibleSub = subtotal;
      if (matchingOffer.appliesToProductId) {
        const allowedKeys = String(matchingOffer.appliesToProductId).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
        const matchingItems = checkoutItems.filter((it) => {
          const itemId = String(it.id || "").toLowerCase();
          const foodItemId = String(it.foodItemId || "").toLowerCase();
          const baseId = itemId.includes("_") ? itemId.split("_")[0] : itemId;
          const name = String(it.name || "").toLowerCase().trim();
          return allowedKeys.some((k) => k === itemId || k === foodItemId || k === baseId || k === name || (name && (name.includes(k) || k.includes(name))));
        });
        eligibleSub = matchingItems.reduce((acc, it) => acc + it.price, 0);
      }

      let calculatedDisc = 0;
      if (isPct) {
        const pct = matchingOffer.discountPercentage || (matchingOffer.discountType === "PERCENTAGE" ? matchingOffer.discountValue || 0 : 0);
        calculatedDisc = Math.round((eligibleSub * pct) / 100);
        if (matchingOffer.maxDiscountAmount) {
          calculatedDisc = Math.min(calculatedDisc, matchingOffer.maxDiscountAmount);
        }
      } else {
        calculatedDisc = Number(matchingOffer.discountAmount || (matchingOffer.discountType === "FLAT" ? matchingOffer.discountValue : 0) || 0);
      }

      // Cap discount at eligible subtotal, allowing 100% discount
      calculatedDisc = Math.min(calculatedDisc, eligibleSub);
    }

    setUserDismissedPromo(false);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem("user_dismissed_promo");
      } catch (e) {}
    }
    setPromoCode(clean);
    setIsValidatingPromo(true);
    const currentSellerId = (checkoutItems[0] as any)?.sellerId || cartItems[0]?.sellerId;
    try {
      const res = await fetchApi("/api/public/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: clean,
          sellerId: currentSellerId,
          subtotal: subtotal,
          customerPhone: phoneNumber.trim() || undefined,
          items: checkoutItems.map((it) => ({
            id: it.id,
            foodItemId: it.foodItemId,
            name: it.name,
            price: it.qty > 0 ? (it.price / it.qty) : it.price,
            quantity: it.qty,
            categoryId: it.categoryId,
            foodCategoryId: it.foodCategoryId,
            category: it.category,
            foodCategory: it.foodCategory,
            categoryName: it.categoryName || (it.category as any)?.name || (it.foodCategory as any)?.name,
          })),
          userId: session?.user?.id,
        }),
      });

      const json = await res.json();
      const cData = json.data?.coupon || json.data || json;
      if (res.ok && cData && (cData.code || cData.id)) {
        const pct = cData.discountPercentage || 0;
        const savedAmt = cData.calculatedDiscount || (pct > 0 ? Math.round((subtotal * pct) / 100) : (cData.discountAmount || 0));
        setAppliedCoupon({
          ...cData,
          calculatedDiscount: savedAmt,
        });
        setIsPromoApplied(true);
        setDiscountPercent(pct);
        showToast(cData.message || json?.message || `Coupon "${cData.code}" applied! Saved ₹${savedAmt}`, "success");
      } else {
        const errorMsg = json?.message || json?.error || (typeof json === "string" ? json : `Promo code "${clean}" is invalid or conditions not met.`);
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        showToast(errorMsg, "error");
      }
    } catch (e: any) {
      console.error("Promo validation error:", e);
      setIsPromoApplied(false);
      setDiscountPercent(0);
      setAppliedCoupon(null);
      showToast(`Failed to validate promo code "${clean}".`, "error");
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handlePlaceOrderClick = async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showToast("Unable to place your order. Please check your internet connection and try again.", "error");
      setIsSubmitting(false);
      return;
    }

    if (checkoutItems.length === 0 || subtotal <= 0) {
      showToast(
        "Your cart is empty. Please add a product to the cart before placing an order.",
        "error"
      );
      return;
    }

    if (isSellerClosed) {
      showToast("This kitchen is currently unavailable. Please try another kitchen.", "error");
      return;
    }

    if (isOutsideCoverage) {
      showToast(
        `This address is outside the delivery area. Your selected delivery address is ${shopDistanceKm ? `${shopDistanceKm} km away, ` : ""}outside this restaurant's ${maxDeliveryRadius} km coverage area. Please select a valid delivery address within the coverage area.`,
        "error"
      );
      return;
    }

    if (!validateFields()) {
      showToast("Please fill in all mandatory delivery address fields.", "error");
      return;
    }

    if (isPromoApplied && appliedCoupon) {
      const minCart = Number(appliedCoupon.minimumCartValue ?? (appliedCoupon as any).minOrderAmount ?? 0);
      if (minCart > 0 && subtotal < minCart) {
        setIsPromoApplied(false);
        setDiscountPercent(0);
        setAppliedCoupon(null);
        setPromoCode("");
        showToast(`Coupon "${appliedCoupon.code}" requires a minimum order of ₹${minCart}. Please add more items to use this coupon.`, "error");
        setIsSubmitting(false);
        return;
      }
    }

    // Validate items availability against live seller menu before proceeding
    if (sellerDetails?.foodItems && Array.isArray(sellerDetails.foodItems)) {
      const liveFoodItems = sellerDetails.foodItems;
      for (const item of checkoutItems) {
        const live = liveFoodItems.find(
          (f: any) =>
            f.id === item.foodItemId ||
            f.id === item.id ||
            (f.name && item.name && f.name.toLowerCase().trim() === item.name.toLowerCase().trim())
        );

        if (!live || live.isAvailable === false) {
          showToast(`"${item.name}" is no longer available or has been removed by the kitchen. Please update your cart.`, "error");
          syncCartWithLiveMenu();
          setIsSubmitting(false);
          return;
        }

        if (live.stockQuantity !== undefined && live.stockQuantity !== -1 && live.stockQuantity < item.qty) {
          showToast(`Not enough stock for "${item.name}". Only ${live.stockQuantity} available.`, "error");
          syncCartWithLiveMenu();
          setIsSubmitting(false);
          return;
        }
      }
    }

    if (onPlaceOrder) {
      onPlaceOrder();
      return;
    }

    setIsSubmitting(true);
    try {
      let sellerId = cartItems.find((ci) => ci.sellerId)?.sellerId;

      // If sellerId is missing or default, resolve an active seller
      if (!sellerId) {
        try {
          const expRes = await fetchApi("/api/public/explore");
          if (expRes.ok) {
            const expData = await expRes.json();
            const sellers = expData.data?.sellers || expData.sellers || [];
            if (sellers.length > 0) {
              sellerId = sellers[0].id || sellers[0].trackingId;
            }
          }
        } catch {
          // Continue
        }
      }

      const rawItems = cartItems.length > 0 ? cartItems : items;
      const orderItems = rawItems.map((ci: any) => ({
        id: ci.foodItemId || ci.id,
        foodItemId: ci.foodItemId || ci.id,
        name: ci.name,
        price: ci.price,
        basePrice: ci.basePrice || ci.price,
        addonsTotal: ci.addonsTotal || 0,
        selectedAddons: ci.selectedAddons || [],
        quantity: ci.quantity || ci.qty || 1,
        image: ci.image || ci.imageUrl,
        variant: ci.variantName || (ci.selectedAddons && ci.selectedAddons.length > 0 ? ci.selectedAddons.map((a: any) => `${a.name}${a.quantity && a.quantity > 1 ? ` ×${a.quantity}` : ""}`).join(", ") : ""),
      }));

      const rawType = selectedAddressType || "Home";
      const normalizedType = (rawType.toUpperCase().includes("WORK") || rawType.toUpperCase().includes("OFFICE"))
        ? "Workplace"
        : rawType.toUpperCase().includes("OTHER")
        ? "Other"
        : "Home";

      const fullDeliveryAddress = `[${normalizedType}] ${streetAddress}, ${city} - ${postalCode}${
        deliveryInstructions ? ` (Note: ${deliveryInstructions})` : ""
      }`;

      // -------------------------------------------------------------
      // FLOW 1: ONLINE PAYMENT (Razorpay)
      // Initiate Razorpay checkout first -> Validate -> Place Order
      // -------------------------------------------------------------
      if (paymentMethod === "UPI" && grandTotal > 0) {
        const pendingData: PendingOrderTransaction = {
          id: `TX-${Date.now()}`,
          status: "INITIATED",
          amount: grandTotal,
          sellerId: sellerId || "seller",
          orderItems,
          deliveryAddress: fullDeliveryAddress,
          addressType: normalizedType,
          addressId: addressMode === "saved" ? selectedSavedAddressId : undefined,
          customerPhone: phoneNumber,
          appliedCouponId: isPromoApplied ? promoCode : null,
          checkoutItems,
          fullName: fullName.trim(),
          streetAddress: streetAddress.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          subtotal,
          discountAmount,
          grandTotal,
          timestamp: Date.now(),
        };

        if (typeof window !== "undefined") {
          localStorage.setItem("pending_order_transaction", JSON.stringify(pendingData));
        }
        setPendingTx(pendingData);

        const locationPayload = getActiveLocationPayload();
        const activeCouponCode = isPromoApplied ? (appliedCoupon?.code || promoCode || null) : null;
        const checkoutSessionId = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const initRes = await fetchApi("/api/user/orders/initiate-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            totalAmount: grandTotal,
            sellerId: sellerId || "seller",
            items: orderItems,
            deliveryAddress: fullDeliveryAddress,
            addressType: normalizedType,
            appliedCouponId: activeCouponCode,
            couponCode: activeCouponCode,
            customerPhone: phoneNumber.trim() || undefined,
            checkoutSessionId,
            ...locationPayload,
          }),
        });

        const initData = await initRes.json().catch(() => ({}));
        if (!initRes.ok) {
          let errMsg = initData.message || initData.error || "Failed to initialize online payment";
          if (
            errMsg.toLowerCase().includes("invalid total") ||
            errMsg.toLowerCase().includes("invalid amount")
          ) {
            errMsg = "Please review your cart items and try again.";
          }
          showToast(errMsg, "error");
          syncCartWithLiveMenu();
          setIsSubmitting(false);
          return;
        }

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          showToast("Unable to place your order. Please check your internet connection and try again.", "error");
          setIsSubmitting(false);
          return;
        }

        const rzpData = initData.data || initData;
        const xpReservationId: string | null = rzpData.xpReservationId || null;
        pendingData.razorpayOrderId = rzpData.razorpayOrderId;
        if (xpReservationId) {
          (pendingData as any).xpReservationId = xpReservationId;
        }
        if (typeof window !== "undefined") {
          localStorage.setItem("pending_order_transaction", JSON.stringify(pendingData));
        }

        const options = {
          key: rzpData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_TX4MPQgJuetMFP",
          amount: rzpData.amount,
          currency: rzpData.currency || "INR",
          name: "Neo Cloud Kitchen",
          description: `Order Payment (${checkoutItems.length} items)`,
          order_id: rzpData.razorpayOrderId,
          handler: async function (response: any) {
            try {
              setIsSubmitting(true);
              const paidPendingData: PendingOrderTransaction = {
                ...pendingData,
                status: "PAID_PENDING_CONFIRMATION",
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                timestamp: Date.now(),
              };

              if (typeof window !== "undefined") {
                localStorage.setItem("pending_order_transaction", JSON.stringify(paidPendingData));
              }
              setPendingTx(paidPendingData);

              const locationPayload = getActiveLocationPayload();
              const createRes = await fetchApi("/api/user/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  sellerId: sellerId || "seller",
                  items: orderItems,
                  totalAmount: grandTotal,
                  deliveryAddress: fullDeliveryAddress,
                  addressType: normalizedType,
                  customerPhone: phoneNumber,
                  paymentMethod: "ONLINE",
                  appliedCouponId: isPromoApplied && appliedCoupon ? appliedCoupon.id : (isPromoApplied ? promoCode : null),
                  xpReservationId: xpReservationId || undefined,
                  checkoutSessionId,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  ...locationPayload,
                }),
              });

              const createData = await createRes.json().catch(() => ({}));
              if (!createRes.ok) {
                const errorMsg = createData.message || createData.error || "Payment verification failed. Please contact support.";
                showToast(errorMsg, "error");
                setIsSubmitting(false);
                return;
              }

              const createdOrder = createData.data?.order || createData.order || createData.data;
              const issuedCoupons = Array.isArray(createData.data?.issuedCoupons)
                ? createData.data.issuedCoupons
                : Array.isArray(createdOrder?.issuedCoupons)
                  ? createdOrder.issuedCoupons
                  : [];
              const finalOrderId = createdOrder?.id || ("NCR-" + Math.floor(100000 + Math.random() * 900000));
              setPlacedOrderNumber(finalOrderId);

              const confirmedOrderPayload = {
                orderId: finalOrderId,
                orderTime: "Just now",
                estimatedDelivery: "20-25 mins",
                deliveryTimerStartedAt: createdOrder?.deliveryTimerStartedAt || new Date().toISOString(),
                deliveryDelayMinutes: Number(createdOrder?.deliveryDelayMinutes) || 0,
                createdAt: createdOrder?.createdAt || new Date().toISOString(),
                deliveryAddress: {
                  fullName: fullName.trim(),
                  phoneNumber: phoneNumber.trim(),
                  streetAddress: streetAddress.trim(),
                  city: city.trim() || "Pune",
                  pincode: postalCode.trim() || "",
                  addressType: normalizedType,
                },
                paymentMethod: "Pay Online (Paid via Razorpay)",
                items: checkoutItems.map((item) => ({
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  qty: item.qty,
                  image: item.image,
                  variant: item.variant,
                  itemType: "VEG",
                })),
                subtotal,
                discount: discountAmount,
                couponCode: isPromoApplied ? (appliedCoupon?.code || promoCode) : undefined,
                couponDiscountPercentage: isPromoApplied ? appliedCoupon?.discountPercentage : undefined,
                deliveryFee: 0,
                taxes: 0,
                grandTotal,
                issuedCoupons,
              };

              if (typeof window !== "undefined") {
                try {
                  sessionStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
                  localStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
                  localStorage.removeItem("pending_order_transaction");
                  sessionStorage.removeItem("appliedCoupon");
                  sessionStorage.removeItem("applied_cart_coupon");
                  sessionStorage.removeItem("user_dismissed_promo");
                  localStorage.removeItem("appliedCoupon");
                } catch (e) {
                  console.error("Failed to save confirmed order to session storage:", e);
                }
              }

              setPendingTx(null);

              // Real-time broadcast to Seller Operations Console & Bell Notification Counter
              try {
                broadcastOrderToSellerNotifications({
                  orderId: finalOrderId,
                  customerName: fullName.trim() || "Customer",
                  customerPhone: phoneNumber.trim(),
                  deliveryAddress: fullDeliveryAddress,
                  items: checkoutItems.map((ci) => ({ name: ci.name, qty: ci.qty, price: ci.price })),
                  totalAmount: grandTotal,
                  paymentMethod: "Online Payment (Paid)",
                  sellerId: sellerId || "seller",
                });
              } catch (bErr) {
                console.error("Failed to broadcast order to seller notifications:", bErr);
              }

              setPlacedOrderNumber(finalOrderId);
              setPlacedOrderGrandTotal(grandTotal);
              setPlacedOrderPaymentMethod("UPI");
              setIsOrderPlaced(true);
              clearCart();
              showToast("Payment Verified! Order Placed Successfully!");

              if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
              redirectTimerRef.current = setTimeout(() => {
                router.push(`/order-confirmation?orderId=${encodeURIComponent(finalOrderId)}`);
              }, 700);
            } catch (err: any) {
              console.error("Error finalizing online order:", err);
              const isNetErr =
                (typeof navigator !== "undefined" && !navigator.onLine) ||
                err?.name === "TypeError" ||
                err?.name === "NetworkError" ||
                String(err?.message || "").toLowerCase().includes("network") ||
                String(err?.message || "").toLowerCase().includes("fetch") ||
                String(err?.message || "").toLowerCase().includes("internet");

              if (isNetErr) {
                showToast("Unable to place your order. Please check your internet connection and try again.", "error");
              } else {
                showToast(err?.message || "Failed to complete order after payment.", "error");
              }
              setIsSubmitting(false);
            }
          },
          modal: {
            ondismiss: function () {
              setIsSubmitting(false);
              if (xpReservationId) {
                fetchApi("/api/user/orders/release-xp-coupon", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ reservationId: xpReservationId }),
                }).catch(() => {});
              }
              if (typeof window !== "undefined") {
                localStorage.removeItem("pending_order_transaction");
              }
              setPendingTx(null);
              showToast("Payment cancelled. Order was not placed.", "info");
            },
          },
          prefill: {
            name: fullName.trim(),
            contact: phoneNumber.trim(),
          },
          theme: {
            color: "#FF6B00",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          setIsSubmitting(false);
          if (xpReservationId) {
            fetchApi("/api/user/orders/release-xp-coupon", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reservationId: xpReservationId }),
            }).catch(() => {});
          }
          const failedTx: PendingOrderTransaction = {
            ...pendingData,
            status: "PAYMENT_FAILED",
            failureReason: response.error?.description || "Transaction declined",
            timestamp: Date.now(),
          };
          if (typeof window !== "undefined") {
            localStorage.setItem("pending_order_transaction", JSON.stringify(failedTx));
          }
          setPendingTx(failedTx);
          showToast("Payment failed: " + (response.error?.description || "Transaction declined"), "error");
        });
        rzp.open();
        return;
      }

      // -------------------------------------------------------------
      // FLOW 2: CASH ON DELIVERY (COD) or ZERO PAYMENT (100% OFF)
      // -------------------------------------------------------------
      const locationPayload = getActiveLocationPayload();
      const codCheckoutSessionId = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const res = await fetchApi("/api/user/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: sellerId || "seller",
          items: orderItems,
          totalAmount: grandTotal,
          deliveryAddress: fullDeliveryAddress,
          addressType: normalizedType,
          customerPhone: phoneNumber,
          paymentMethod: grandTotal === 0 ? (paymentMethod === "UPI" ? "ONLINE" : "COD") : "COD",
          appliedCouponId: isPromoApplied && appliedCoupon ? appliedCoupon.id : (isPromoApplied ? promoCode : null),
          checkoutSessionId: codCheckoutSessionId,
          ...locationPayload,
        }),
      });

      const resData = await res.json().catch(() => ({}));

      if (!res.ok) {
        let errorMsg = resData.message || resData.error || "Failed to place order. Please try again.";
        if (
          errorMsg.toLowerCase().includes("invalid total") ||
          errorMsg.toLowerCase().includes("invalid amount")
        ) {
          errorMsg = "Please review your cart items and try again.";
        }
        showToast(errorMsg, "error");
        syncCartWithLiveMenu();
        setIsSubmitting(false);
        return;
      }

      const createdOrder = resData.data?.order || resData.order || resData.data;
      const issuedCoupons = Array.isArray(resData.data?.issuedCoupons)
        ? resData.data.issuedCoupons
        : Array.isArray(createdOrder?.issuedCoupons)
          ? createdOrder.issuedCoupons
          : [];
      const finalOrderId = createdOrder?.id || resData.data?.id || resData.id || ("NCR-" + Math.floor(100000 + Math.random() * 900000));

      const isCodPayment = grandTotal > 0 || paymentMethod !== "UPI";
      setPlacedOrderNumber(finalOrderId);
      setPlacedOrderGrandTotal(grandTotal);
      setPlacedOrderPaymentMethod(isCodPayment ? "COD" : "UPI");

      const confirmedOrderPayload = {
        orderId: finalOrderId,
        orderTime: "Just now",
        estimatedDelivery: "20-25 mins",
        deliveryTimerStartedAt: createdOrder?.deliveryTimerStartedAt || new Date().toISOString(),
        deliveryDelayMinutes: Number(createdOrder?.deliveryDelayMinutes) || 0,
        createdAt: createdOrder?.createdAt || new Date().toISOString(),
        deliveryAddress: {
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          streetAddress: streetAddress.trim(),
          city: city.trim() || "Pune",
          pincode: postalCode.trim() || "",
          addressType: normalizedType,
        },
        paymentMethod: isCodPayment ? "Cash on Delivery" : "Online Payment",
        isPaid: !isCodPayment,
        rawPaymentMethod: isCodPayment ? "COD" : "ONLINE",
        items: checkoutItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          qty: item.qty,
          image: item.image,
          variant: item.variant,
          itemType: "VEG",
        })),
        subtotal,
        discount: discountAmount,
        couponCode: isPromoApplied ? (appliedCoupon?.code || promoCode) : undefined,
        couponDiscountPercentage: isPromoApplied ? appliedCoupon?.discountPercentage : undefined,
        deliveryFee: 0,
        taxes: 0,
        grandTotal,
        issuedCoupons,
      };

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
          localStorage.setItem("latestConfirmedOrder", JSON.stringify(confirmedOrderPayload));
          localStorage.removeItem("pending_order_transaction");
          sessionStorage.removeItem("appliedCoupon");
          sessionStorage.removeItem("applied_cart_coupon");
          sessionStorage.removeItem("user_dismissed_promo");
          localStorage.removeItem("appliedCoupon");
        } catch (e) {
          console.error("Failed to save confirmed order to session storage:", e);
        }
      }

      // Real-time broadcast to Seller Operations Console & Bell Notification Counter
      try {
        broadcastOrderToSellerNotifications({
          orderId: finalOrderId,
          customerName: fullName.trim() || "Customer",
          customerPhone: phoneNumber.trim(),
          deliveryAddress: fullDeliveryAddress,
          items: checkoutItems.map((ci) => ({ name: ci.name, qty: ci.qty, price: ci.price })),
          totalAmount: grandTotal,
          paymentMethod: isCodPayment ? "Cash on Delivery" : "Online Payment",
          sellerId: sellerId || "seller",
        });
      } catch (bErr) {
        console.error("Failed to broadcast COD order to seller notifications:", bErr);
      }

      setIsOrderPlaced(true);
      clearCart();
      showToast("Order Placed Successfully!");

      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = setTimeout(() => {
        router.push(`/order-confirmation?orderId=${encodeURIComponent(finalOrderId)}`);
      }, isCodPayment ? 3000 : 700);
    } catch (err: any) {
      console.error("Error placing order:", err);
      const isNetErr =
        (typeof navigator !== "undefined" && !navigator.onLine) ||
        err?.name === "TypeError" ||
        err?.name === "NetworkError" ||
        String(err?.message || "").toLowerCase().includes("network") ||
        String(err?.message || "").toLowerCase().includes("fetch") ||
        String(err?.message || "").toLowerCase().includes("internet");

      if (isNetErr) {
        showToast("Unable to place your order. Please check your internet connection and try again.", "error");
      } else {
        showToast(err?.message || "Failed to place order. Please try again.", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.secureCheckoutWrapper}>
      {/* Shared Desktop Navbar */}
      <Navbar hideSearch={true} />

      {/* =========================================================
          CHECKOUT LAYOUT CONTAINER
          ========================================================= */}
      <main className={styles.checkoutLayoutContainer}>
        {/* Stepper Progress Bar */}
        <section className={styles.stepperRow} aria-label="Checkout Progress">
          {/* Step 1: Cart */}
          <Link href="/cart" style={{ textDecoration: "none" }}>
            <div className={styles.stepPillInactive} title="Back to Cart">
              <span className={styles.inactiveDot} />
              <span>Cart</span>
            </div>
          </Link>

          <div className={styles.stepperLine} />

          {/* Step 2: Checkout */}
          <div className={!isOrderPlaced ? styles.stepPillActive : styles.stepPillInactive}>
            <span className={!isOrderPlaced ? styles.activeDot : styles.inactiveDot} />
            <span>Checkout</span>
          </div>

          <div className={styles.stepperLine} />

          {/* Step 3: Confirmation (Direct click revoked until details valid & order placed) */}
          <div
            className={isOrderPlaced ? styles.stepPillActive : styles.stepPillInactive}
            style={{ cursor: isOrderPlaced ? "default" : "not-allowed", opacity: isOrderPlaced ? 1 : 0.6 }}
            title={isOrderPlaced ? "Order Confirmed" : "Fill required details and place order to proceed"}
          >
            <span className={isOrderPlaced ? styles.activeDot : styles.inactiveDot} />
            <span>Confirmation</span>
          </div>
        </section>

        {/* Page Header & Breadcrumbs */}
        <section className={styles.pageHeaderGroup}>
          <div className={styles.breadcrumb}>
            <Link href="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <span>/</span>
            <Link href="/cart" className={styles.breadcrumbLink}>
              Cart
            </Link>
            <span>/</span>
            <span className={styles.breadcrumbCurrent}>Checkout</span>
          </div>
          <h1 className={styles.pageTitle}>
            {isOrderPlaced ? "Order Confirmed" : "Secure Checkout"}
          </h1>
          <p className={styles.pageSubtitle}>
            {isOrderPlaced
              ? "Your delicious meal has been ordered and is on its way!"
              : "Complete your gourmet order in just a few simple steps."}
          </p>
        </section>

        {/* Offline Banner */}
        {isOffline && (
          <div className={styles.offlineBanner}>
            <AlertCircle size={20} color="#DC2626" style={{ flexShrink: 0 }} />
            <div>
              <strong>Internet connection unavailable.</strong> Unable to place your order. Please check your internet connection and try again.
            </div>
          </div>
        )}

        {/* Transaction Recovery Banner for PAID_PENDING_CONFIRMATION */}
        {pendingTx && pendingTx.status === "PAID_PENDING_CONFIRMATION" && !isOrderPlaced && (
          <div className={styles.recoveryBanner}>
            <div className={styles.recoveryLeft}>
              <div className={styles.recoveryIconBox}>
                <CheckCircle2 size={24} color="#16A34A" />
              </div>
              <div>
                <h4 className={styles.recoveryTitle}>
                  Payment of ₹{pendingTx.grandTotal} Confirmed on Gateway — Order Finalization Pending
                </h4>
                <p className={styles.recoverySubtitle}>
                  We detected your recent payment (ID: <code>{pendingTx.razorpay_payment_id}</code>). Click below to complete your order confirmation without paying again.
                </p>
              </div>
            </div>
            <div className={styles.recoveryActions}>
              <button
                type="button"
                className={styles.recoveryPrimaryBtn}
                disabled={isRecoveringTx}
                onClick={() => autoFinalizePaidOrder(pendingTx)}
              >
                {isRecoveringTx ? "Finalizing Order..." : "Complete & Confirm Order"}
              </button>
              <button
                type="button"
                className={styles.recoverySecondaryBtn}
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("pending_order_transaction");
                  }
                  setPendingTx(null);
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Payment Failed Alert Banner */}
        {pendingTx && pendingTx.status === "PAYMENT_FAILED" && !isOrderPlaced && (
          <div className={styles.paymentFailedBanner}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertCircle size={20} color="#DC2626" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: "0.88rem", color: "#991B1B", fontWeight: 600 }}>
                Previous Payment Failed: {pendingTx.failureReason || "Transaction was declined."} Your cart items and address are preserved so you can retry below.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  localStorage.removeItem("pending_order_transaction");
                }
                setPendingTx(null);
              }}
              style={{
                background: "none",
                border: "none",
                color: "#DC2626",
                fontWeight: 700,
                cursor: "pointer",
                fontSize: "0.82rem",
                textDecoration: "underline",
                flexShrink: 0,
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {isOrderPlaced ? (
          /* Step 3: Order Confirmation Card */
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "20px",
              padding: "40px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 8px 28px rgba(0, 0, 0, 0.04)",
              textAlign: "center",
              maxWidth: "680px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
            }}
          >
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                backgroundColor: "#ECFDF5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckCircle2 size={40} color="#10B981" />
            </div>

            <div>
              <h2 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0F172A", margin: "0 0 6px 0" }}>
                Order Placed Successfully!
              </h2>
              <p style={{ color: "#64748B", fontSize: "0.95rem", margin: 0 }}>
                Thank you, <strong style={{ color: "#1E293B" }}>{fullName}</strong>. Your food order has been confirmed.
              </p>
            </div>

            <div
              style={{
                backgroundColor: "#F8FAFC",
                borderRadius: "14px",
                padding: "16px 24px",
                width: "100%",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                textAlign: "left",
                fontSize: "0.88rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Order Reference:</span>
                <strong style={{ color: "#0F172A" }}>#{placedOrderNumber}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Payment Method:</span>
                <strong style={{ color: "#0F172A" }}>
                  {(placedOrderPaymentMethod || paymentMethod) === "UPI" ? "Pay Now (UPI / Card)" : "Cash on Delivery (COD)"}
                </strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#64748B" }}>
                  {(placedOrderPaymentMethod || paymentMethod) === "COD" ? "Cash on Delivery (COD):" : "Total Paid:"}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {(placedOrderPaymentMethod || paymentMethod) === "COD" && (
                    <span
                      style={{
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: "#C2410C",
                        backgroundColor: "#FFEDD5",
                        border: "1px solid #FED7AA",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      Pay on Delivery
                    </span>
                  )}
                  <strong style={{ color: "#FF6B00", fontSize: "1.05rem" }}>
                    ₹{(placedOrderGrandTotal || grandTotal).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Delivery Address:</span>
                <span style={{ color: "#0F172A", maxWidth: "60%", textAlign: "right" }}>{streetAddress}, {city}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#059669", fontWeight: "600", marginTop: "4px" }}>
                <Clock size={16} />
                <span>Estimated Delivery: 25 - 35 mins</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "14px", width: "100%", marginTop: "10px" }}>
              <button
                type="button"
                onClick={() => {
                  if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
                  router.push("/orders-desktop");
                }}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  borderRadius: "12px",
                  backgroundColor: "#FF6B00",
                  color: "#FFFFFF",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: "0 4px 14px rgba(255, 107, 0, 0.3)",
                }}
              >
                <ShoppingBag size={18} />
                <span>View in My Orders</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
                  router.push("/explore-desktop");
                }}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  borderRadius: "12px",
                  backgroundColor: "#F1F5F9",
                  color: "#334155",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Explore More Food
              </button>
            </div>
          </div>
        ) : (
          /* 2-Column Main Content */
          <div className={styles.mainContent}>
            {/* Left Column: Form Cards */}
            <div className={styles.leftFormsColumn}>
              {/* Closed / Unavailable Restaurant Alert Banner */}
              {isSellerClosed && (
                <div
                  style={{
                    backgroundColor: "#FEF2F2",
                    border: "1.5px solid #FECACA",
                    borderRadius: "16px",
                    padding: "16px 20px",
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    boxShadow: "0 4px 14px rgba(239, 68, 68, 0.08)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ fontSize: "24px" }}>🔴</span>
                    <div>
                      <h3 style={{ margin: "0 0 2px 0", fontSize: "1rem", fontWeight: "800", color: "#991B1B" }}>
                        Kitchen Currently Unavailable
                      </h3>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "#DC2626" }}>
                        This kitchen is currently unavailable. Please try another kitchen.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/explore-desktop")}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "10px",
                      backgroundColor: "#DC2626",
                      color: "#FFFFFF",
                      fontWeight: "700",
                      fontSize: "0.82rem",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    Explore Other Kitchens
                  </button>
                </div>
              )}

              {/* Card 1: Delivery Address */}
              <section className={styles.formCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: "14px" }}>
                  <div className={styles.cardHeaderRow} style={{ margin: 0 }}>
                    <div className={styles.headerIconBox}>
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h2 className={styles.cardTitle}>Delivery Address</h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openLocationModal}
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: "700",
                      color: "#FF6B00",
                      backgroundColor: "#FFF3EB",
                      border: "1px solid #FED7AA",
                      borderRadius: "8px",
                      padding: "6px 14px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    <span>Change / Saved Addresses</span>
                  </button>
                </div>

                {/* Option Selector: Choose Saved Address OR Write New Address */}
                {savedAddresses.length > 0 && (
                  <div className={styles.addressModeTabs}>
                    <button
                      type="button"
                      className={`${styles.modeTabBtn} ${addressMode === "saved" ? styles.modeTabBtnActive : ""}`}
                      onClick={handleSwitchToSavedAddress}
                    >
                      <MapPin size={15} />
                      <span>Choose from Saved Addresses ({savedAddresses.length})</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.modeTabBtn} ${addressMode === "manual" ? styles.modeTabBtnActive : ""}`}
                      onClick={handleSwitchToManualAddress}
                    >
                      <Plus size={14} />
                      <span>Enter New / Custom Address</span>
                    </button>
                  </div>
                )}

                {/* MODE 1: CHOOSE FROM SAVED ADDRESSES */}
                {addressMode === "saved" && savedAddresses.length > 0 ? (
                  <div className={styles.savedAddressesSection}>
                    <div className={styles.savedAddressesGrid}>
                      {savedAddresses.map((addr) => {
                        const isSelected = selectedSavedAddressId === addr.id;
                        const isHome = (addr.type || "").toUpperCase().includes("HOME");
                        const isWork =
                          (addr.type || "").toUpperCase().includes("WORK") ||
                          (addr.type || "").toUpperCase().includes("OFFICE");

                        const sellerCoords = resolveSellerCoordinates(sellerDetails);
                        const addrCoords = resolveUserCoordinates(addr);
                        let addrDist: number | null = null;
                        if (addrCoords && sellerCoords) {
                          addrDist = calculateDistanceKm(addrCoords.lat, addrCoords.lng, sellerCoords.lat, sellerCoords.lng);
                        } else if (addr.pincode && sellerDetails?.user?.pincode) {
                          const p1 = getPincodeCoordinates(addr.pincode);
                          const p2 = getPincodeCoordinates(sellerDetails.user.pincode);
                          if (p1 && p2) addrDist = calculateDistanceKm(p1.lat, p1.lng, p2.lat, p2.lng);
                        }
                        const isAddrOutside = Boolean(sellerDetails && addrDist !== null && addrDist > maxDeliveryRadius);

                        return (
                          <div
                            key={addr.id}
                            className={`${styles.savedAddressCard} ${
                              isSelected ? styles.savedAddressCardSelected : ""
                            }`}
                            style={isAddrOutside && isSelected ? { borderColor: "#F87171", backgroundColor: "#FEF2F2" } : undefined}
                            onClick={() => selectSavedAddress(addr)}
                            role="button"
                            tabIndex={0}
                            title={isAddrOutside ? "This address is outside the delivery area" : "Click to select this delivery address"}
                          >
                            <div className={styles.cardTopRow}>
                              <div className={styles.tagsGroup} style={{ flexWrap: "wrap", gap: "4px" }}>
                                <span
                                  className={
                                    isHome
                                      ? styles.typeBadgeHome
                                      : isWork
                                      ? styles.typeBadgeWork
                                      : styles.typeBadgeOther
                                  }
                                >
                                  {isHome ? (
                                    <Home size={12} />
                                  ) : isWork ? (
                                    <Briefcase size={12} />
                                  ) : (
                                    <Navigation size={12} />
                                  )}
                                  <span>{(addr.type || "Home").toUpperCase()}</span>
                                </span>
                                {addr.isDefault && (
                                  <span className={styles.defaultBadge}>DEFAULT</span>
                                )}
                                {isAddrOutside && (
                                  <span style={{ fontSize: "10px", fontWeight: 700, backgroundColor: "#FEE2E2", color: "#DC2626", padding: "2px 6px", borderRadius: "4px" }}>
                                    OUTSIDE AREA ({addrDist} km)
                                  </span>
                                )}
                              </div>

                              <div
                                className={`${styles.cardRadioCircle} ${
                                  isSelected ? styles.cardRadioCircleSelected : ""
                                }`}
                              >
                                {isSelected && (
                                  <Check size={12} color="#FFFFFF" strokeWidth={3} />
                                )}
                              </div>
                            </div>

                            <h4 className={styles.cardRecipient}>
                              {addr.recipientName || fullName || "Registered User"}
                            </h4>

                            <p className={styles.cardAddressText}>
                              {addr.houseNumber ? `${addr.houseNumber}, ` : ""}
                              {addr.street}
                              {addr.landmark ? `, Near ${addr.landmark}` : ""} - {addr.pincode}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Out of Coverage Warning Banner (Only displayed when address is outside delivery area) */}
                    {isOutsideCoverage && (
                      <div
                        className={styles.selectedAddressSummary}
                        style={{ backgroundColor: "#FEF2F2", borderColor: "#FCA5A5" }}
                      >
                        <div className={styles.selectedSummaryLeft}>
                          <AlertCircle size={20} color="#DC2626" style={{ flexShrink: 0 }} />
                          <div>
                            <div
                              className={styles.selectedSummaryTitle}
                              style={{ color: "#991B1B" }}
                            >
                              This address is outside the delivery area
                            </div>
                            <div
                              className={styles.selectedSummaryText}
                              style={{ color: "#B91C1C" }}
                            >
                              {streetAddress}, {city} - {postalCode}
                              <span style={{ display: "block", marginTop: "4px", fontWeight: 600, fontSize: "0.82rem" }}>
                                {shopDistanceKm ? `Selected address is ${shopDistanceKm} km away. ` : ""}Maximum allowed delivery radius is {maxDeliveryRadius} km.
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Contact & Instructions fields for Saved Mode */}
                    <div className={styles.formFieldsStack}>
                      <div className={styles.formRowTwoCol}>
                        <div className={styles.fieldGroup}>
                          <label className={styles.fieldLabel} htmlFor="fullNameInput">
                            Recipient Name <span className={styles.requiredStar}>*</span>
                          </label>
                          <div
                            className={`${styles.inputWrapper} ${
                              errors.fullName ? styles.inputWrapperError : ""
                            }`}
                          >
                            <User size={18} className={styles.fieldIcon} />
                            <input
                              id="fullNameInput"
                              type="text"
                              value={fullName}
                              onChange={(e) =>
                                handleFieldChange("fullName", e.target.value, setFullName)
                              }
                              placeholder="e.g. Rahul Sharma"
                              className={`${styles.fieldInput} ${
                                errors.fullName ? styles.fieldInputError : ""
                              }`}
                            />
                          </div>
                        </div>

                        <div className={styles.fieldGroup}>
                          <PhoneInput
                            id="phoneNumberInput"
                            label="Contact Number"
                            required
                            placeholder="98765 43210"
                            value={phoneNumber}
                            onChange={(val) => {
                              setPhoneNumber(val);
                              if (errors.phoneNumber) {
                                setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                              }
                            }}
                          />
                        </div>
                      </div>

                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel} htmlFor="instructionsInput">
                          Delivery Instructions (Optional)
                        </label>
                        <div className={styles.inputWrapper}>
                          <MessageSquare size={18} className={styles.fieldIcon} />
                          <input
                            id="instructionsInput"
                            type="text"
                            value={deliveryInstructions}
                            onChange={(e) => setDeliveryInstructions(e.target.value)}
                            placeholder="Leave at door, ring bell, gate passcode..."
                            className={styles.fieldInput}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* MODE 2: WRITE NEW / MANUAL ADDRESS ENTRY */
                  <div className={styles.formFieldsStack}>
                    {/* Mandatory Doorstep Pin Map Section */}
                    <div
                      id="mapPinInput"
                      style={{
                        backgroundColor: errors.mapPin ? "#FEF2F2" : "#FFF7ED",
                        border: errors.mapPin ? "1.5px solid #FCA5A5" : "1px solid #FFEDD5",
                        borderRadius: "14px",
                        padding: "16px",
                        marginBottom: "12px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: "10px",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "36px",
                              height: "36px",
                              borderRadius: "10px",
                              backgroundColor: "#FF6B00",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#FFFFFF",
                              flexShrink: 0,
                            }}
                          >
                            <MapPin size={18} />
                          </div>
                          <div>
                            <div style={{ fontSize: "0.92rem", fontWeight: "700", color: "#1E293B" }}>
                              Drop Pin on Map <span style={{ color: "#EF4444" }}>* (Mandatory)</span>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#64748B" }}>
                              Search your area or drag the pin to your exact delivery doorstep
                            </div>
                          </div>
                        </div>

                        {/* Pin status badge */}
                        <div>
                          {hasPinnedLocation && manualLat !== null && manualLng !== null ? (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                backgroundColor: "#ECFDF5",
                                color: "#059669",
                                border: "1px solid #A7F3D0",
                                padding: "4px 10px",
                                borderRadius: "20px",
                                fontSize: "0.76rem",
                                fontWeight: "700",
                              }}
                            >
                              <Check size={12} strokeWidth={3} />
                              <span>Pinned: {manualLat.toFixed(4)}, {manualLng.toFixed(4)}</span>
                            </span>
                          ) : (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                backgroundColor: errors.mapPin ? "#FEE2E2" : "#FFFBEB",
                                color: errors.mapPin ? "#DC2626" : "#D97706",
                                border: `1px solid ${errors.mapPin ? "#FCA5A5" : "#FDE68A"}`,
                                padding: "4px 10px",
                                borderRadius: "20px",
                                fontSize: "0.76rem",
                                fontWeight: "700",
                              }}
                            >
                              <AlertCircle size={12} />
                              <span>Pinpoint Required</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Interactive HouseMapPicker */}
                      <div
                        style={{
                          borderRadius: "12px",
                          overflow: "hidden",
                          border: errors.mapPin ? "2px solid #EF4444" : "1px solid #E2E8F0",
                        }}
                      >
                        <HouseMapPicker
                          latitude={manualLat}
                          longitude={manualLng}
                          height="230px"
                          skipInitialReverseGeocode={true}
                          onChange={(newLat, newLng, details) => {
                            setManualLat(newLat);
                            setManualLng(newLng);
                            setHasPinnedLocation(true);
                            if (errors.mapPin) {
                              setErrors((prev) => ({ ...prev, mapPin: undefined }));
                            }
                            let resolvedPin = postalCode.replace(/\D/g, "").slice(0, 6);
                            if (details?.pincode) {
                              const p = details.pincode.replace(/\D/g, "").slice(0, 6);
                              if (p.length === 6) {
                                resolvedPin = p;
                                setPostalCode(p);
                                if (errors.postalCode) {
                                  setErrors((prev) => ({ ...prev, postalCode: undefined }));
                                }
                              }
                            }
                            const resolvedCity = details?.city || city || "Pune";
                            if (details?.city) {
                              setCity(details.city);
                              if (errors.city) {
                                setErrors((prev) => ({ ...prev, city: undefined }));
                              }
                            }
                            const streetVal = details?.street || details?.formattedAddress || streetAddress || "";
                            if (details?.street || details?.formattedAddress) {
                              const nextStreet = details.street || details.formattedAddress || "";
                              if (nextStreet) {
                                setStreetAddress(nextStreet);
                              }
                              if (errors.streetAddress) {
                                setErrors((prev) => ({ ...prev, streetAddress: undefined }));
                              }
                            }
                            const resolvedLoc = details?.locality || details?.street || details?.formattedAddress || resolvedCity;
                            lastSyncedLocationSigRef.current = buildLocationSig({
                              id: "guest-location",
                              pincode: resolvedPin,
                              latitude: newLat,
                              longitude: newLng,
                              street: details?.street || streetVal,
                              locality: resolvedLoc,
                              formattedAddress: details?.formattedAddress || streetVal,
                            });
                            setGuestLocation(
                              resolvedPin,
                              resolvedLoc,
                              resolvedCity,
                              newLat,
                              newLng,
                              details?.street || streetVal,
                              details?.formattedAddress || streetVal
                            );
                          }}
                        />
                      </div>

                      {errors.mapPin && (
                        <div style={{ color: "#DC2626", fontSize: "0.78rem", fontWeight: "600", marginTop: "8px" }}>
                          ⚠️ {errors.mapPin}
                        </div>
                      )}
                    </div>

                    {/* Row 1: Full Name & Phone Number */}
                    <div className={styles.formRowTwoCol}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel} htmlFor="fullNameInput">
                          Full Name <span className={styles.requiredStar}>*</span>
                        </label>
                        <div
                          className={`${styles.inputWrapper} ${
                            errors.fullName ? styles.inputWrapperError : ""
                          }`}
                        >
                          <User size={18} className={styles.fieldIcon} />
                          <input
                            id="fullNameInput"
                            type="text"
                            value={fullName}
                            onChange={(e) =>
                              handleFieldChange("fullName", e.target.value, setFullName)
                            }
                            placeholder={
                              errors.fullName
                                ? "Please enter your full name"
                                : "e.g. Rahul Sharma"
                            }
                            className={`${styles.fieldInput} ${
                              errors.fullName ? styles.fieldInputError : ""
                            }`}
                          />
                        </div>
                      </div>

                      <div className={styles.fieldGroup}>
                        <PhoneInput
                          id="phoneNumberInput"
                          label="Phone Number"
                          required
                          placeholder="98765 43210"
                          value={phoneNumber}
                          onChange={(val) => {
                            setPhoneNumber(val);
                            if (errors.phoneNumber) {
                              setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                            }
                          }}
                        />
                      </div>
                    </div>

                    {/* Row 2: Complete Street Address */}
                    <div className={styles.fieldGroup}>
                      <label className={styles.fieldLabel} htmlFor="streetAddressInput">
                        Complete Street Address <span className={styles.requiredStar}>*</span>
                      </label>
                      <div
                        className={`${styles.inputWrapper} ${
                          errors.streetAddress ? styles.inputWrapperError : ""
                        }`}
                      >
                        <MapPin size={18} className={styles.fieldIcon} />
                        <input
                          id="streetAddressInput"
                          type="text"
                          value={streetAddress}
                          onChange={(e) =>
                            handleFieldChange("streetAddress", e.target.value, setStreetAddress)
                          }
                          placeholder={
                            errors.streetAddress
                              ? "Please enter complete street address"
                              : "Flat / House No., Building Name, Street / Locality"
                          }
                          className={`${styles.fieldInput} ${
                            errors.streetAddress ? styles.fieldInputError : ""
                          }`}
                        />
                      </div>
                    </div>

                    {/* Row 3: City & Postal Code */}
                    <div className={styles.formRowTwoCol}>
                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel} htmlFor="cityInput">
                          City <span className={styles.requiredStar}>*</span>
                        </label>
                        <input
                          id="cityInput"
                          type="text"
                          value={city}
                          onChange={(e) =>
                            handleFieldChange("city", e.target.value, setCity)
                          }
                          placeholder={
                            errors.city ? "Please enter your city" : "e.g. Pune"
                          }
                          className={`${styles.fieldInputNoIcon} ${
                            errors.city ? styles.fieldInputNoIconError : ""
                          }`}
                        />
                      </div>

                      <div className={styles.fieldGroup}>
                        <label className={styles.fieldLabel} htmlFor="postalCodeInput">
                          Postal Code <span className={styles.requiredStar}>*</span>
                        </label>
                        <input
                          id="postalCodeInput"
                          type="text"
                          value={postalCode}
                          onChange={(e) =>
                            handleFieldChange("postalCode", e.target.value, setPostalCode)
                          }
                          placeholder={
                            errors.postalCode ? "Please enter 6-digit PIN" : "6-digit PIN"
                          }
                          className={`${styles.fieldInputNoIcon} ${
                            errors.postalCode ? styles.fieldInputNoIconError : ""
                          }`}
                        />
                      </div>
                    </div>

                    {/* Row 4: Delivery Instructions */}
                    <div className={styles.fieldGroup}>
                      <label className={styles.fieldLabel} htmlFor="instructionsInput">
                        Delivery Instructions (Optional)
                      </label>
                      <div className={styles.inputWrapper}>
                        <MessageSquare size={18} className={styles.fieldIcon} />
                        <input
                          id="instructionsInput"
                          type="text"
                          value={deliveryInstructions}
                          onChange={(e) => setDeliveryInstructions(e.target.value)}
                          placeholder="Leave at door, ring bell, gate passcode..."
                          className={styles.fieldInput}
                        />
                      </div>
                    </div>

                    {/* Row 5: Address Type */}
                    <div className={styles.fieldGroup}>
                      <label className={styles.fieldLabel}>
                        Address Type
                      </label>
                      <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                        {(["Home", "Workplace", "Other"] as const).map((t) => {
                          const isSelected = (selectedAddressType || "Home").toUpperCase() === t.toUpperCase() || (t === "Workplace" && (selectedAddressType || "").toUpperCase() === "WORK");
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setSelectedAddressType(t)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "8px",
                                border: isSelected ? "2px solid #FF6B00" : "1px solid #E2E8F0",
                                backgroundColor: isSelected ? "#FFF7ED" : "#FFFFFF",
                                color: isSelected ? "#EA580C" : "#475569",
                                fontWeight: isSelected ? 700 : 500,
                                fontSize: "0.85rem",
                                cursor: "pointer",
                                transition: "all 0.15s ease",
                              }}
                            >
                              {t === "Home" && <Home size={15} />}
                              {t === "Workplace" && <Briefcase size={15} />}
                              {t === "Other" && <Navigation size={15} />}
                              <span>{t}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Card 2: Payment Method */}
              <section className={styles.formCard}>
                <div className={styles.cardHeaderRow}>
                  <div className={styles.headerIconBox}>
                    <CreditCard size={20} />
                  </div>
                  <h2 className={styles.cardTitle}>Payment Method</h2>
                </div>

                <div className={styles.paymentMethodsStack}>
                  {/* Option 1: UPI / Online Payment (Commented out per user request) */}
                  {/*
                  <div
                    className={`${styles.paymentOptionCard} ${
                      paymentMethod === "UPI" ? styles.paymentOptionActive : ""
                    }`}
                    onClick={() => setPaymentMethod("UPI")}
                  >
                    <div className={styles.paymentRadioOuter}>
                      {paymentMethod === "UPI" && (
                        <div className={styles.paymentRadioInner} />
                      )}
                    </div>
                    <div className={styles.paymentIconBubble}>
                      <CreditCard size={20} />
                    </div>
                    <div className={styles.paymentOptionDetails}>
                      <div className={styles.paymentTitleRow}>
                        <span className={styles.paymentOptionTitle}>
                          Pay Now (Instant Delivery)
                        </span>
                        <span className={styles.recommendedBadge}>FASTEST</span>
                      </div>
                      <span className={styles.paymentOptionSubtitle}>
                        UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Net Banking
                      </span>
                    </div>
                  </div>
                  */}

                  {/* Option 2: Cash on Delivery */}
                  <div
                    className={`${styles.paymentOptionCard} ${
                      paymentMethod === "COD" ? styles.paymentOptionActive : ""
                    }`}
                    onClick={() => setPaymentMethod("COD")}
                  >
                    <div className={styles.paymentRadioOuter}>
                      {paymentMethod === "COD" && (
                        <div className={styles.paymentRadioInner} />
                      )}
                    </div>
                    <div className={styles.paymentIconBubble}>
                      <Banknote size={20} />
                    </div>
                    <div className={styles.paymentOptionDetails}>
                      <span className={styles.paymentOptionTitle}>
                        Cash on Delivery
                      </span>
                      <span className={styles.paymentOptionSubtitle}>
                        Pay with cash or scan delivery partner&apos;s QR code upon arrival
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Order Summary Card */}
            <aside className={styles.rightSummaryColumn}>
              <div className={styles.summaryCard}>
                <h3 className={styles.summaryTitle}>Order Summary</h3>

                {/* Items List */}
                <div className={styles.itemsList}>
                  {checkoutItems.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "28px 16px", backgroundColor: "#F8FAFC", borderRadius: "14px", border: "1px dashed #E2E8F0", margin: "8px 0 14px 0" }}>
                      <ShoppingBag size={32} color="#94A3B8" style={{ margin: "0 auto 8px", display: "block" }} />
                      <p style={{ margin: "0 0 4px", fontSize: "0.92rem", color: "#334155", fontWeight: "700" }}>
                        Your cart is empty
                      </p>
                      <p style={{ margin: "0 0 12px", fontSize: "0.82rem", color: "#64748B" }}>
                        Please add products to your cart before placing an order.
                      </p>
                      <Link
                        href="/food-explore"
                        style={{
                          display: "inline-block",
                          padding: "8px 18px",
                          backgroundColor: "#FE5000",
                          color: "#FFFFFF",
                          borderRadius: "8px",
                          fontSize: "0.82rem",
                          fontWeight: "700",
                          textDecoration: "none",
                        }}
                      >
                        Explore Food Menu
                      </Link>
                    </div>
                  ) : (
                    checkoutItems.map((item) => (
                      <div key={item.id} className={styles.summaryItemRow}>
                        <div className={styles.itemImageWrapper}>
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="60px"
                            className={styles.itemImg}
                          />
                        </div>
                        <div className={styles.itemInfoCol}>
                          <span className={styles.itemName}>{item.name}</span>
                          {item.selectedAddons && item.selectedAddons.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", margin: "3px 0" }}>
                              {item.selectedAddons.map((a, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    fontSize: "0.72rem",
                                    color: "#C2410C",
                                    backgroundColor: "#FFF7ED",
                                    border: "1px solid #FFEDD5",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                    fontWeight: "600",
                                  }}
                                >
                                  + {a.name}{a.quantity && a.quantity > 1 ? ` ×${a.quantity}` : ""} (₹{(a.price || 0) * (a.quantity || 1)})
                                </span>
                              ))}
                            </div>
                          ) : item.variant ? (
                            <span className={styles.itemVariant}>{item.variant}</span>
                          ) : null}
                          <span className={styles.itemQtyPrice}>
                            Qty: {item.qty} × ₹
                            {Math.round(item.price / (item.qty || 1)).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className={styles.itemPriceCol}>
                          <span className={styles.itemTotalPrice}>
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className={styles.divider} />

                {/* Pricing Breakdown */}
                <div className={styles.pricingBreakdown}>
                  <div className={styles.pricingRow}>
                    <span className={styles.pricingLabel}>Subtotal</span>
                    <span className={styles.pricingValue}>
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                    {Boolean(sellerDetails?.enableFreeDelivery) && (() => {
                      const freeThreshold = (() => {
                        const raw = sellerDetails?.freeDeliveryThreshold ?? sellerDetails?.freeDeliveryMinOrder;
                        if (typeof raw === "number" && !isNaN(raw) && raw > 0) return raw;
                        if (typeof raw === "string") {
                          const parsed = parseFloat(raw.replace(/[^0-9.]/g, ""));
                          if (!isNaN(parsed) && parsed > 0) return parsed;
                        }
                        return 500;
                      })();
                      const currentSubtotal = Number(taxCalc?.itemsSubtotal ?? taxCalc?.productGross ?? subtotal ?? 0) || 0;
                      const amountNeeded = Math.max(0, freeThreshold - currentSubtotal);

                      return (
                        <div style={{
                          backgroundColor: taxCalc.deliveryGross === 0 ? "#F0FDF4" : "#FEF3C7",
                          border: `1px solid ${taxCalc.deliveryGross === 0 ? "#BBF7D0" : "#FDE68A"}`,
                          color: taxCalc.deliveryGross === 0 ? "#15803D" : "#B45309",
                          padding: "6px 10px",
                          borderRadius: "6px",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          margin: "4px 0 8px 0",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px"
                        }}>
                          {taxCalc.deliveryGross === 0 ? (
                            <span>🎉 Free delivery applied on orders above ₹{freeThreshold}!</span>
                          ) : (
                            <span>🚚 Add ₹{amountNeeded.toFixed(0)} more to get FREE delivery!</span>
                          )}
                        </div>
                      );
                    })()}

                  {isPromoApplied && discountAmount > 0 && (
                    <>
                      {couponCategoryDetails?.isCategory && couponCategoryDetails.categoryName ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <div className={styles.pricingRowDiscount}>
                            <span className={styles.discountLabel} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <Tag size={13} />
                              <span>
                                {couponCategoryDetails.categoryName} Category Discount (
                                {(appliedCoupon?.discountType === "PERCENTAGE" || (Number(appliedCoupon?.discountPercentage || 0) > 0)) && (Number(appliedCoupon?.discountPercentage || discountPercent) > 0)
                                  ? `${appliedCoupon?.discountPercentage || discountPercent}% OFF`
                                  : appliedCoupon?.discountLabel && !appliedCoupon.discountLabel.includes("0%")
                                  ? appliedCoupon.discountLabel
                                  : appliedCoupon?.code || `Flat ₹${discountAmount} OFF`}
                                )
                              </span>
                            </span>
                            <span className={styles.discountValue}>
                              -₹{discountAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "#166534", backgroundColor: "#F0FDF4", padding: "3px 6px", borderRadius: "4px", border: "1px dashed #86EFAC" }}>
                            Applied only to {couponCategoryDetails.categoryName} items (eligible subtotal: ₹{couponCategoryDetails.matchingSubtotal.toLocaleString("en-IN")})
                          </div>
                        </div>
                      ) : couponCategoryDetails?.isItems ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <div className={styles.pricingRowDiscount}>
                            <span className={styles.discountLabel} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <Tag size={13} />
                              <span>
                                Item-Specific Discount (
                                {(appliedCoupon?.discountType === "PERCENTAGE" || (Number(appliedCoupon?.discountPercentage || 0) > 0)) && (Number(appliedCoupon?.discountPercentage || discountPercent) > 0)
                                  ? `${appliedCoupon?.discountPercentage || discountPercent}% OFF`
                                  : appliedCoupon?.discountLabel && !appliedCoupon.discountLabel.includes("0%")
                                  ? appliedCoupon.discountLabel
                                  : appliedCoupon?.code || `Flat ₹${discountAmount} OFF`}
                                )
                              </span>
                            </span>
                            <span className={styles.discountValue}>
                              -₹{discountAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "#166534", backgroundColor: "#F0FDF4", padding: "3px 6px", borderRadius: "4px", border: "1px dashed #86EFAC" }}>
                            Applied only to eligible items (item subtotal: ₹{couponCategoryDetails.matchingSubtotal.toLocaleString("en-IN")})
                          </div>
                        </div>
                      ) : (
                        <div className={styles.pricingRowDiscount}>
                          <span className={styles.discountLabel}>
                            Promo Discount (
                            {(appliedCoupon?.discountType === "PERCENTAGE" || (Number(appliedCoupon?.discountPercentage || 0) > 0)) && (Number(appliedCoupon?.discountPercentage || discountPercent) > 0)
                              ? `${appliedCoupon?.discountPercentage || discountPercent}%`
                              : appliedCoupon?.discountLabel && !appliedCoupon.discountLabel.includes("0%")
                              ? appliedCoupon.discountLabel
                              : appliedCoupon?.code || `Flat ₹${discountAmount} OFF`}
                            )
                          </span>
                          <span className={styles.discountValue}>
                            -₹{discountAmount.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Tax Breakdown Rows */}
                  <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                    <span>Product Taxable Value:</span>
                    <span>₹{taxCalc.productTaxable.toFixed(2)}</span>
                  </div>
                  <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                    <span>CGST ({taxCalc.productTaxRate / 2}%):</span>
                    <span>₹{taxCalc.productCgst.toFixed(2)}</span>
                  </div>
                  <div className={styles.pricingRow} style={{ fontSize: "0.82rem", color: "#64748B" }}>
                    <span>SGST ({taxCalc.productTaxRate / 2}%):</span>
                    <span>₹{taxCalc.productSgst.toFixed(2)}</span>
                  </div>

                  {taxCalc.deliveryTotal > 0 ? (
                    <>
                      <div className={styles.pricingRow}>
                        <span className={styles.pricingLabel}>Delivery Charges:</span>
                        <span className={styles.pricingValue}>₹{taxCalc.deliveryGross.toFixed(2)}</span>
                      </div>
                      <div className={styles.pricingRow} style={{ fontSize: "0.8rem", color: "#64748B", paddingLeft: "10px" }}>
                        <span>Delivery GST ({taxCalc.deliveryTaxRate}%: CGST ₹{taxCalc.deliveryCgst.toFixed(2)} + SGST ₹{taxCalc.deliverySgst.toFixed(2)}):</span>
                        <span>₹{taxCalc.deliveryGst.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className={styles.pricingRow}>
                      <span className={styles.pricingLabel}>Delivery Charges:</span>
                      <span className={styles.pricingValue} style={{ color: "#16A34A", fontWeight: 700 }}>FREE</span>
                    </div>
                  )}

                  <div style={{ margin: "6px 0", display: "flex", justifyContent: "flex-end" }}>
                    <span style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "9999px",
                      backgroundColor: taxCalc.taxMode === "TAX_INCLUSIVE" ? "#DCFCE7" : "#EFF6FF",
                      color: taxCalc.taxMode === "TAX_INCLUSIVE" ? "#166534" : "#1E40AF"
                    }}>
                      {taxCalc.taxMode === "TAX_INCLUSIVE" ? "Tax Inclusive Pricing (GST included)" : "Tax Exclusive Pricing (GST added)"}
                    </span>
                  </div>

                  <div className={styles.divider} />

                  {/* Grand Total */}
                  <div className={styles.grandTotalRow}>
                    <span className={styles.grandTotalLabel}>Grand Total</span>
                    <span className={styles.grandTotalAmount}>
                      ₹{grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Coverage Alert Banner if Outside Coverage */}
                {isOutsideCoverage && (
                  <div
                    style={{
                      backgroundColor: "#FEF2F2",
                      border: "1.5px solid #FCA5A5",
                      borderRadius: "12px",
                      padding: "12px 14px",
                      marginBottom: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                      <AlertCircle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: "2px" }} />
                      <div>
                        <h4 style={{ margin: 0, fontSize: "0.88rem", fontWeight: 700, color: "#991B1B" }}>
                          This address is outside the delivery area
                        </h4>
                        <p style={{ margin: "3px 0 0 0", fontSize: "0.8rem", color: "#B91C1C", lineHeight: 1.4 }}>
                          Your selected delivery address is <strong>{shopDistanceKm} km</strong> away from this restaurant. Maximum delivery distance is <strong>{maxDeliveryRadius} km</strong>.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={openLocationModal}
                      style={{
                        alignSelf: "flex-start",
                        padding: "5px 12px",
                        borderRadius: "6px",
                        backgroundColor: "#DC2626",
                        color: "#FFFFFF",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      Change Delivery Address
                    </button>
                  </div>
                )}

                {(() => {
                  const isCartEmpty = checkoutItems.length === 0 || subtotal <= 0;
                  const isButtonDisabled = isSubmitting || isSellerClosed || isOutsideCoverage || isCartEmpty;

                  return (
                    <button
                      type="button"
                      disabled={isButtonDisabled}
                      className={styles.placeOrderButton}
                      onClick={handlePlaceOrderClick}
                      style={{
                        backgroundColor: isSellerClosed || isOutsideCoverage || isCartEmpty ? "#94A3B8" : undefined,
                        cursor: isButtonDisabled ? "not-allowed" : "pointer",
                        opacity: isButtonDisabled ? 0.65 : 1,
                      }}
                    >
                      <span>
                        {isSellerClosed
                          ? "Kitchen Unavailable • Cannot Place Order"
                          : isOutsideCoverage
                          ? `Outside Delivery Area (${shopDistanceKm ? `${shopDistanceKm} km` : `> ${maxDeliveryRadius} km`})`
                          : isCartEmpty
                          ? "Your Cart is Empty • Add Products"
                          : isSubmitting
                          ? "Placing Order..."
                          : `Place Order • ₹${grandTotal.toLocaleString("en-IN")}`}
                      </span>
                      <ArrowRight size={18} />
                    </button>
                  );
                })()}
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`${styles.toastMessage} ${
            toast.type === "error"
              ? styles.toastError
              : toast.type === "success"
              ? styles.toastSuccess
              : ""
          }`}
          role="alert"
        >
          <div className={styles.toastIconWrapper}>
            {toast.type === "error" ? (
              <XCircle size={18} color="#EF4444" strokeWidth={2.5} />
            ) : toast.type === "info" ? (
              <AlertCircle size={18} color="#3B82F6" strokeWidth={2.5} />
            ) : (
              <CheckCircle2 size={18} color="#10B981" strokeWidth={2.5} />
            )}
          </div>
          <span className={styles.toastText}>{toast.message}</span>
        </div>
      )}

      {/* Global Responsive Footer */}
      <Footer />
    </div>
  );
};

export default SecureCheckout;
