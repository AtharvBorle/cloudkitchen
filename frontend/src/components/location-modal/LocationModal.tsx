"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  MapPin,
  X,
  Navigation,
  Search,
  Plus,
  Check,
  Home,
  Briefcase,
  Loader2,
  ChevronRight,
  AlertCircle,
  Clock,
} from "lucide-react";
import { useLocation } from "@/components/location-provider";
import { fetchApi } from "@/lib/fetch-api";
import { usePathname } from "next/navigation";
import { HouseMapPicker } from "@/components/house-map-picker";
import { getPincodeCoordinates, PINCODE_COORDINATES, formatShortDeliveryLocation, resolveLocationCoordinates } from "@/lib/geo-distance";
import { findDuplicateAddress } from "@/lib/address-validation";
import {
  fetchPlaceSuggestions,
  fetchPlaceDetails,
  reverseGeocodeCoords,
  geocodeAddressQuery,
  loadGoogleMapsScript,
  PlacePredictionItem,
  NormalizedAddressDetails,
} from "@/lib/google-maps";
import { getSafeCurrentPosition } from "@/lib/safe-geolocation";
import styles from "./LocationModal.module.css";

export interface RecentSearchLocation {
  id: string;
  name: string;
  pincode: string;
  lat: number;
  lng: number;
  street?: string;
  locality?: string;
  city?: string;
  formattedAddress?: string;
  timestamp: number;
}

const RECENT_SEARCHES_STORAGE_KEY = "cloudkitchen_recent_locations";

function getRecentSearches(): RecentSearchLocation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.slice(0, 8);
    }
  } catch (e) {
    console.warn("Failed to read recent searches", e);
  }
  return [];
}

function saveRecentSearch(item: {
  id?: string;
  name: string;
  pincode: string;
  lat: number;
  lng: number;
  street?: string;
  locality?: string;
  city?: string;
  formattedAddress?: string;
}) {
  if (typeof window === "undefined" || !item.name || !item.lat || !item.lng) return;
  try {
    const current = getRecentSearches();
    const cleanName = item.name.trim();
    const cleanPin = (item.pincode || "").replace(/\D/g, "").slice(0, 6);
    const filtered = current.filter(
      (s) =>
        s.name.toLowerCase() !== cleanName.toLowerCase() &&
        !(Math.abs(s.lat - item.lat) < 0.001 && Math.abs(s.lng - item.lng) < 0.001)
    );
    const updated: RecentSearchLocation[] = [
      {
        id: item.id || `loc-${Date.now()}`,
        name: cleanName,
        pincode: cleanPin,
        lat: item.lat,
        lng: item.lng,
        street: item.street,
        locality: item.locality,
        city: item.city || "Pune",
        formattedAddress: item.formattedAddress,
        timestamp: Date.now(),
      },
      ...filtered,
    ].slice(0, 8);
    localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Failed to save recent search", e);
  }
}

function clearRecentSearchesStorage() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
  } catch {}
}

export const LocationModal: React.FC = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const {
    defaultAddress,
    isLocationModalOpen,
    closeLocationModal,
    setGuestLocation,
    selectAddress,
    refreshAddress,
    savedAddresses,
  } = useLocation();

  const [pincodeInput, setPincodeInput] = useState("");
  const [recentSearches, setRecentSearches] = useState<RecentSearchLocation[]>([]);
  const [mapLat, setMapLat] = useState<number>(18.5016);
  const [mapLng, setMapLng] = useState<number>(73.8216);
  const [resolvedPincode, setResolvedPincode] = useState<string>("411051");
  const [resolvedLocality, setResolvedLocality] = useState<string>("Karve Nagar, Pune");
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Suggestions state
  const [suggestions, setSuggestions] = useState<PlacePredictionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const searchDebounceRef = React.useRef<NodeJS.Timeout | null>(null);
  const searchInputWrapperRef = React.useRef<HTMLDivElement>(null);

  // Add Address Form State
  const [addressType, setAddressType] = useState<"Home" | "Work" | "Other">("Home");
  const [houseNumber, setHouseNumber] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [formPincode, setFormPincode] = useState("");
  const [latitude, setLatitude] = useState<number | null>(18.5204);
  const [longitude, setLongitude] = useState<number | null>(73.8567);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchInputWrapperRef.current && !searchInputWrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const prevModalOpenRef = React.useRef(false);

  useEffect(() => {
    const isOpening = isLocationModalOpen && !prevModalOpenRef.current;
    prevModalOpenRef.current = isLocationModalOpen;

    if (isOpening) {
      loadGoogleMapsScript().catch(() => {});
      const loadedRecents = getRecentSearches();
      setRecentSearches(loadedRecents);

      const pin =
        defaultAddress?.pincode ||
        (typeof window !== "undefined"
          ? localStorage.getItem("active-selected-pincode") || localStorage.getItem("guest-pincode") || "411051"
          : "411051");
      const pinCoords = getPincodeCoordinates(pin);
      const displayLoc = defaultAddress?.locality || defaultAddress?.street || pinCoords?.locality || `PIN ${pin}`;
      setPincodeInput(displayLoc);
      setResolvedPincode(pin);

      const initialLat = defaultAddress?.latitude != null && !isNaN(Number(defaultAddress.latitude))
        ? Number(defaultAddress.latitude)
        : (pinCoords?.lat ?? 18.5016);
      const initialLng = defaultAddress?.longitude != null && !isNaN(Number(defaultAddress.longitude))
        ? Number(defaultAddress.longitude)
        : (pinCoords?.lng ?? 73.8216);

      setMapLat(initialLat);
      setMapLng(initialLng);
      setLatitude(initialLat);
      setLongitude(initialLng);

      setResolvedLocality(defaultAddress?.locality || defaultAddress?.street || pinCoords?.locality || "Pune Area");
      setStreet(defaultAddress?.street || "");
      setHouseNumber("");
      setLandmark("");
      setFormPincode(pin);
      setShowAddForm(false);
      setFeedback(null);
      setIsApplying(false);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [isLocationModalOpen]);

  const handleHouseMapChange = React.useCallback((newLat: number, newLng: number, details?: any) => {
    setMapLat(newLat);
    setMapLng(newLng);
    setLatitude(newLat);
    setLongitude(newLng);
    if (typeof window !== "undefined") {
      localStorage.setItem("user-manually-selected-location", "true");
    }
    if (details?.pincode) {
      const p = details.pincode.replace(/\D/g, "").slice(0, 6);
      if (p.length === 6) {
        setResolvedPincode(p);
      }
    } else {
      const resolvedLoc = resolveLocationCoordinates(details?.formattedAddress || details?.street || details?.locality || "");
      if (resolvedLoc?.pincode) {
        setResolvedPincode(resolvedLoc.pincode);
      }
    }
    if (details?.street) {
      setStreet(details.street);
    } else {
      setStreet("");
    }
    const shortFormatted = formatShortDeliveryLocation(details as any);
    if (shortFormatted && shortFormatted !== "Select Location") {
      setResolvedLocality(shortFormatted);
      setPincodeInput(shortFormatted.split(",")?.[0]?.trim() || details?.pincode || "");
    } else {
      const streetName = details?.street;
      const suburb = (details as any)?.suburb;
      const locality = (details as any)?.locality || (details as any)?.city;
      const loc = streetName || suburb || locality || "";
      if (loc) {
        setResolvedLocality(loc);
        setPincodeInput(loc.split(",")?.[0]?.trim() || "");
      }
    }
  }, []);

  const showNotification = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  // Live autocomplete debouncer as user types
  const handlePincodeInputChange = (val: string) => {
    setPincodeInput(val);
    const cleanDigits = val.replace(/\D/g, "");

    if (cleanDigits.length === 6) {
      setResolvedPincode(cleanDigits);
      const pinInfo = getPincodeCoordinates(cleanDigits);
      if (pinInfo) {
        setResolvedLocality(`${pinInfo.locality}, ${pinInfo.city}`);
        setMapLat(pinInfo.lat);
        setMapLng(pinInfo.lng);
        setLatitude(pinInfo.lat);
        setLongitude(pinInfo.lng);
      }
    }

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    const trimmed = val.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchDebounceRef.current = setTimeout(async () => {
      setIsFetchingSuggestions(true);
      try {
        const results = await fetchPlaceSuggestions(trimmed, { lat: mapLat, lng: mapLng });
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (err) {
        console.warn("Place suggestions fetch error:", err);
      } finally {
        setIsFetchingSuggestions(false);
      }
    }, 250);
  };

  // Handle clicking a suggestion from dropdown
  const handleSelectSuggestion = async (item: PlacePredictionItem) => {
    setShowSuggestions(false);
    setSuggestions([]);

    let targetLat = item.lat;
    let targetLng = item.lng;
    let details: Partial<NormalizedAddressDetails> | undefined = item.details;

    if (item.placeId && (!targetLat || !targetLng)) {
      setIsSearchingLocation(true);
      const fetched = await fetchPlaceDetails(item.placeId);
      setIsSearchingLocation(false);
      if (fetched) {
        targetLat = fetched.lat;
        targetLng = fetched.lng;
        details = fetched;
      }
    }

    if (targetLat === undefined || targetLng === undefined) {
      setIsSearchingLocation(true);
      const geocoded = await geocodeAddressQuery(item.description);
      setIsSearchingLocation(false);
      if (geocoded) {
        targetLat = geocoded.lat;
        targetLng = geocoded.lng;
        details = geocoded;
      }
    }

    const resolvedFromLoc = resolveLocationCoordinates(details?.locality || details?.formattedAddress || item.mainText || item.description);
    const finalLat = targetLat ?? resolvedFromLoc?.lat ?? 18.5204;
    const finalLng = targetLng ?? resolvedFromLoc?.lng ?? 73.8567;
    const pin = (details?.pincode || "").replace(/\D/g, "").slice(0, 6) || resolvedFromLoc?.pincode || (resolvedPincode && resolvedPincode.replace(/\D/g, "").slice(0, 6)) || "411051";
    const formattedShort = formatShortDeliveryLocation({ ...details, pincode: pin });
    const locality = (formattedShort && formattedShort !== "Select Location")
      ? formattedShort
      : (details?.locality || details?.street || resolvedFromLoc?.locality || item.mainText || item.description.split(",")[0] || "Pune");

    setPincodeInput(locality.split(",")?.[0]?.trim() || pin);
    setResolvedPincode(pin);
    setResolvedLocality(locality);
    setMapLat(finalLat);
    setMapLng(finalLng);
    setLatitude(finalLat);
    setLongitude(finalLng);

    // Autofill address fields for add-address form
    if (details) {
      if (details.pincode) setFormPincode(details.pincode.replace(/\D/g, "").slice(0, 6));
      if (details.street) setStreet(details.street);
      if (details.landmark) setLandmark(details.landmark);
      if (details.houseNumber) setHouseNumber(details.houseNumber);
    }

    // Persist active location
    setGuestLocation(
      pin,
      locality,
      details?.city || "Pune",
      finalLat,
      finalLng,
      details?.street,
      details?.formattedAddress || item.description
    );
    if (session?.user) {
      fetchApi("/api/user/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode: pin, lat: finalLat, lng: finalLng }),
      })
        .then(() => refreshAddress())
        .catch(() => {});
    }

    saveRecentSearch({
      id: item.placeId,
      name: locality,
      pincode: pin,
      lat: finalLat,
      lng: finalLng,
      street: details?.street,
      locality: details?.locality,
      city: details?.city || "Pune",
      formattedAddress: details?.formattedAddress || item.description,
    });
    setRecentSearches(getRecentSearches());

    showNotification("success", `✓ Location selected: ${locality} (${pin})`);
    setTimeout(() => {
      closeLocationModal();
      if (typeof window !== "undefined") {
        const el = document.getElementById("places-section");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }, 300);
  };

  // Handle clicking a recent searched location chip
  const handleSelectRecentSearch = (item: RecentSearchLocation) => {
    setPincodeInput(item.name.split(",")?.[0]?.trim() || item.pincode);
    setResolvedPincode(item.pincode);
    setResolvedLocality(item.name);
    setMapLat(item.lat);
    setMapLng(item.lng);
    setLatitude(item.lat);
    setLongitude(item.lng);
    if (item.street) setStreet(item.street);
    if (item.pincode) setFormPincode(item.pincode);

    setGuestLocation(
      item.pincode,
      item.name,
      item.city || "Pune",
      item.lat,
      item.lng,
      item.street,
      item.formattedAddress
    );
    if (session?.user) {
      fetchApi("/api/user/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode: item.pincode, lat: item.lat, lng: item.lng }),
      })
        .then(() => refreshAddress())
        .catch(() => {});
    }
    showNotification("success", `✓ Location selected: ${item.name} (${item.pincode})`);
    saveRecentSearch(item);
    setRecentSearches(getRecentSearches());
    setTimeout(() => {
      closeLocationModal();
      if (typeof window !== "undefined") {
        const el = document.getElementById("places-section");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }, 300);
  };

  // 1. Handle Pincode / Area Selection (Centers Map on Area & Updates Pin)
  const handleSelectAreaOrPin = async (
    targetInput: string,
    areaOverride?: { pincode: string; name: string; lat: number; lng: number } | null,
    autoClose: boolean = true
  ) => {
    const raw = (targetInput || "").trim();
    if (!raw && !areaOverride) {
      showNotification("error", "Please enter a pincode or area name to search");
      return;
    }

    let cleanPin = "";
    let localityName = "";
    let finalLat: number | null = null;
    let finalLng: number | null = null;
    let streetName: string | undefined = undefined;
    let formattedAddr: string | undefined = undefined;

    if (areaOverride) {
      cleanPin = areaOverride.pincode;
      localityName = areaOverride.name;
      finalLat = areaOverride.lat;
      finalLng = areaOverride.lng;
    } else {
      const pinDigits = raw.replace(/\D/g, "");
      const pinMatch = pinDigits.length === 6 ? pinDigits : raw.match(/\b\d{6}\b/)?.[0];
      if (pinMatch) {
        cleanPin = pinMatch;
        const pinInfo = getPincodeCoordinates(cleanPin);
        localityName = pinInfo ? `${pinInfo.locality}, ${pinInfo.city}` : `PIN ${cleanPin}`;
        finalLat = pinInfo?.lat ?? null;
        finalLng = pinInfo?.lng ?? null;
      } else {
        const lower = raw.toLowerCase();
        // Check recent searches first
        const matchedRecent = recentSearches.find(
          (r) =>
            r.name.toLowerCase().includes(lower) ||
            lower.includes(r.name.toLowerCase().split(",")[0].trim())
        );
        if (matchedRecent) {
          cleanPin = matchedRecent.pincode;
          localityName = matchedRecent.name;
          finalLat = matchedRecent.lat;
          finalLng = matchedRecent.lng;
          streetName = matchedRecent.street;
          formattedAddr = matchedRecent.formattedAddress;
        } else {
          // Check known Pune PINCODE_COORDINATES or locality keywords (e.g. "Hadapsar", "Hadapsar, Pune")
          const resolved = resolveLocationCoordinates(raw);
          if (resolved) {
            cleanPin = resolved.pincode;
            localityName = `${resolved.locality}, ${resolved.city}`;
            finalLat = resolved.lat;
            finalLng = resolved.lng;
          } else {
            for (const [pin, info] of Object.entries(PINCODE_COORDINATES)) {
              const locLower = info.locality.toLowerCase();
              const segments = locLower.split(/[\/,]/).map((s) => s.trim().toLowerCase());
              if (
                locLower === lower ||
                lower.includes(locLower) ||
                segments.some((seg) => seg && (seg === lower || lower.includes(seg) || seg.includes(lower)))
              ) {
                cleanPin = pin;
                localityName = `${info.locality}, ${info.city}`;
                finalLat = info.lat;
                finalLng = info.lng;
                break;
              }
            }
          }
        }
      }

      // Forward geocoding via Google Maps API (with fallback)
      if (finalLat === null || finalLng === null || !cleanPin) {
        setIsSearchingLocation(true);
        try {
          const searchQuery = cleanPin ? `${cleanPin}, Pune, India` : `${raw}, Pune, Maharashtra, India`;
          const geocoded = await geocodeAddressQuery(searchQuery);
          if (geocoded && geocoded.lat && geocoded.lng) {
            finalLat = geocoded.lat;
            finalLng = geocoded.lng;
            const shortFormatted = formatShortDeliveryLocation(geocoded as any);
            localityName = (shortFormatted && shortFormatted !== "Select Location")
              ? shortFormatted
              : (geocoded.locality || geocoded.street || raw);
            streetName = geocoded.street;
            formattedAddr = geocoded.formattedAddress;
            if (geocoded.pincode && geocoded.pincode.length === 6) {
              cleanPin = geocoded.pincode;
            }
          }
        } catch (geoErr) {
          console.warn("Forward geocoding error:", geoErr);
        } finally {
          setIsSearchingLocation(false);
        }
      }
    }

    if (finalLat === null || finalLng === null) {
      if (cleanPin && cleanPin.length === 6) {
        finalLat = 18.5204;
        finalLng = 73.8567;
        localityName = localityName || `Pune Area (${cleanPin})`;
      } else {
        showNotification("error", "Location not found. Please enter a valid 6-digit pincode (e.g. 411038) or search an area");
        return;
      }
    }

    const effectivePin = cleanPin || resolvedPincode || "411051";
    const effectiveLocality = localityName || `PIN ${effectivePin}`;
    setPincodeInput(effectiveLocality.split(",")?.[0]?.trim() || effectivePin);
    setResolvedPincode(effectivePin);
    setResolvedLocality(effectiveLocality);
    setMapLat(finalLat);
    setMapLng(finalLng);
    setLatitude(finalLat);
    setLongitude(finalLng);

    // Apply & persist the location immediately across the application
    setGuestLocation(effectivePin, effectiveLocality, "Pune", finalLat, finalLng, streetName, formattedAddr);
    if (session?.user) {
      fetchApi("/api/user/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode: effectivePin, lat: finalLat, lng: finalLng }),
      })
        .then(() => refreshAddress())
        .catch((e) => console.warn("Background location sync warning:", e));
    }

    saveRecentSearch({
      name: effectiveLocality,
      pincode: effectivePin,
      lat: finalLat,
      lng: finalLng,
      street: streetName,
      locality: effectiveLocality,
      city: "Pune",
      formattedAddress: formattedAddr,
    });
    setRecentSearches(getRecentSearches());

    if (autoClose) {
      showNotification("success", `✓ Delivery location set to ${effectiveLocality}!`);
      setTimeout(() => {
        closeLocationModal();
        if (typeof window !== "undefined") {
          const el = document.getElementById("places-section");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    } else {
      showNotification("success", `Delivery location updated to ${effectiveLocality}. Adjust doorstep pin below if needed.`);
    }
  };

  // 2. Handle Confirming Pinned Delivery Location
  const handleConfirmPinnedLocation = () => {
    setIsApplying(true);
    const typedPin = (pincodeInput || "").replace(/\D/g, "").slice(0, 6);
    let cleanPin = typedPin.length === 6 ? typedPin : ((resolvedPincode || typedPin || "").replace(/\D/g, "").slice(0, 6) || "");

    // If cleanPin is not set or default fallback, resolve from locality name or typed input
    if (!cleanPin || cleanPin === "411051") {
      const resolvedFromLoc = resolveLocationCoordinates(resolvedLocality || pincodeInput);
      if (resolvedFromLoc?.pincode) {
        cleanPin = resolvedFromLoc.pincode;
      }
    }
    if (!cleanPin) {
      cleanPin = "411051";
    }

    const pinInfo = getPincodeCoordinates(cleanPin);
    const locName = (resolvedLocality && resolvedLocality !== "Pune, Pune" && resolvedLocality !== "Pune Area" && resolvedLocality !== "Pune")
      ? resolvedLocality
      : (pinInfo ? `${pinInfo.locality}, ${pinInfo.city}` : `PIN ${cleanPin}`);
    const city = "Pune";
    const finalLat = mapLat;
    const finalLng = mapLng;

    if (typeof window !== "undefined") {
      localStorage.setItem("user-manually-selected-location", "true");
    }

    // 1. Optimistically set location immediately with exact GPS coordinates
    setGuestLocation(cleanPin, locName, city, finalLat, finalLng, street, resolvedLocality);
    showNotification("success", `Delivery pin set: ${locName} (${cleanPin})`);

    // 2. Sync to database in background if user is authenticated
    if (session?.user) {
      fetchApi("/api/user/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode: cleanPin, lat: finalLat, lng: finalLng }),
      })
        .then(() => refreshAddress())
        .catch((e) => console.warn("Background location sync warning:", e));
    }

    saveRecentSearch({
      name: locName,
      pincode: cleanPin,
      lat: finalLat,
      lng: finalLng,
      street: street,
      locality: locName,
      city: city,
    });
    setRecentSearches(getRecentSearches());

    // 3. Smooth, snappy modal close & scroll into view
    setTimeout(() => {
      setIsApplying(false);
      closeLocationModal();
      if (typeof window !== "undefined") {
        const el = document.getElementById("places-section");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }, 250);
  };

  // 3. Handle GPS Auto Detection
  const handleDetectGps = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user-manually-selected-location");
    }

    if (!navigator.geolocation) {
      showNotification("error", "Geolocation is not supported by your browser");
      return;
    }

    setIsLocatingGps(true);
    getSafeCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setMapLat(lat);
        setMapLng(lng);
        setLatitude(lat);
        setLongitude(lng);

        try {
          const details = await reverseGeocodeCoords(lat, lng);
          const pin = details.pincode || "411001";
          const formattedShort = formatShortDeliveryLocation({ ...details, pincode: pin });
          const locality = (formattedShort && formattedShort !== "Select Location")
            ? formattedShort
            : (details.locality || details.street || "Current Location");

          setPincodeInput(locality.split(",")?.[0]?.trim() || pin);
          setResolvedPincode(pin);
          setResolvedLocality(locality);
          setGuestLocation(pin, locality, details.city || "Pune", lat, lng, details.street, details.formattedAddress);
          if (session?.user) {
            fetchApi("/api/user/location", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pincode: pin, lat, lng }),
            }).catch(() => {});
          }

          saveRecentSearch({
            name: locality,
            pincode: pin,
            lat: lat,
            lng: lng,
            street: details.street,
            locality: details.locality,
            city: details.city || "Pune",
            formattedAddress: details.formattedAddress,
          });
          setRecentSearches(getRecentSearches());

          showNotification("success", `GPS Location Detected: ${locality} (${pin})`);
        } catch (err) {
          console.error("GPS Reverse Geocode Error:", err);
          showNotification("error", "Error connecting to location service. You can drag the pin manually.");
        } finally {
          setIsLocatingGps(false);
        }
      },
      (error) => {
        setIsLocatingGps(false);
        console.warn("Geolocation permission error:", error);
        showNotification("error", "Location unavailable. Please enter pincode or choose an area.");
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  // 3. Handle Saved Address Selection
  const handleSelectSavedAddress = async (addrId: string) => {
    try {
      await selectAddress(addrId);
      showNotification("success", "Delivery address selected");
      setTimeout(() => closeLocationModal(), 600);
    } catch (err: any) {
      showNotification("error", err?.message || "Failed to select address");
    }
  };

  // 4. Handle Save New Address
  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savedAddresses && savedAddresses.length >= 5) {
      showNotification("error", "You can add a maximum of 5 delivery addresses. Please delete an existing address first.");
      return;
    }
    if (!houseNumber.trim()) {
      showNotification("error", "Please enter house / flat number");
      return;
    }
    if (!street.trim()) {
      showNotification("error", "Please enter street or area name");
      return;
    }
    const cleanPin = formPincode.replace(/\D/g, "").slice(0, 6);
    if (cleanPin.length !== 6) {
      showNotification("error", "Please enter a valid 6-digit Pincode");
      return;
    }

    // Check for duplicate address in savedAddresses
    const dupCheck = findDuplicateAddress(
      {
        houseNumber: houseNumber.trim(),
        street: street.trim(),
        pincode: cleanPin,
        landmark: landmark.trim(),
      },
      savedAddresses
    );

    if (dupCheck.isDuplicate && dupCheck.matchedItem) {
      showNotification(
        "error",
        `This address already exists in your saved list (${dupCheck.matchedItem.houseNumber}, ${dupCheck.matchedItem.street} - ${dupCheck.matchedItem.pincode})`
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        type: addressType,
        houseNumber: houseNumber.trim(),
        street: street.trim(),
        landmark: landmark.trim() || undefined,
        pincode: cleanPin,
        latitude: latitude !== null ? latitude : 18.5204,
        longitude: longitude !== null ? longitude : 73.8567,
        isDefault: true,
      };

      const res = await fetchApi("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const resData = await res.json().catch(() => ({}));
        const newId = resData.data?.address?.id || resData.address?.id || resData.data?.id || resData.id;
        if (newId) {
          await fetchApi(`/api/user/addresses/${newId}/default`, {
            method: "PATCH",
          }).catch(() => {});
        }
        if (typeof window !== "undefined") {
          localStorage.setItem("user-manually-selected-location", "true");
          localStorage.setItem("user-has-selected-location", "true");
          localStorage.setItem("active-location-source", "saved");
          if (newId) localStorage.setItem("active-selected-address-id", newId);
          localStorage.setItem("active-selected-pincode", cleanPin);
          localStorage.setItem("guest-pincode", cleanPin);
          if (street) localStorage.setItem("guest-locality", street.trim());
          if (street) localStorage.setItem("guest-street", street.trim());
          else localStorage.removeItem("guest-street");
          localStorage.removeItem("guest-formatted-address");
          if (latitude !== null) localStorage.setItem("guest-lat", String(latitude));
          if (longitude !== null) localStorage.setItem("guest-lng", String(longitude));
          window.dispatchEvent(new Event("location-changed"));
          window.dispatchEvent(new CustomEvent("default-address-changed", { detail: { id: newId, pincode: cleanPin, street, latitude, longitude, isDefault: true } }));
          window.dispatchEvent(new Event("storage"));
        }
        await refreshAddress();
        setShowAddForm(false);
        showNotification("success", "New address saved and set as default!");
        setTimeout(() => closeLocationModal(), 800);
      } else {
        const errData = await res.json().catch(() => ({}));
        showNotification("error", errData.message || "Failed to save address");
      }
    } catch (err: any) {
      showNotification("error", err?.message || "An error occurred while saving address");
    } finally {
      setIsSaving(false);
    }
  };

  const handleModalClose = () => {
    const cleanDigits = (pincodeInput || "").replace(/\D/g, "").slice(0, 6);
    if (cleanDigits.length === 6 && cleanDigits !== defaultAddress?.pincode) {
      const pinInfo = getPincodeCoordinates(cleanDigits);
      const locName = pinInfo ? `${pinInfo.locality}, ${pinInfo.city}` : `PIN ${cleanDigits}`;
      const finalLat = pinInfo?.lat ?? mapLat;
      const finalLng = pinInfo?.lng ?? mapLng;

      setGuestLocation(cleanDigits, locName, "Pune", finalLat, finalLng);
      if (session?.user) {
        fetchApi("/api/user/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pincode: cleanDigits, lat: finalLat, lng: finalLng }),
        })
          .then(() => refreshAddress())
          .catch(() => {});
      }
    }
    closeLocationModal();
  };

  if (!isLocationModalOpen) return null;

  return (
    <div className={styles.modalBackdrop} onClick={handleModalClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.headerIconBox}>
              <MapPin size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h2 className={styles.modalTitle}>Choose Location</h2>
              <p className={styles.modalSubtitle}>Select your delivery area for available kitchens</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleModalClose}
            aria-label="Close location modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className={styles.modalBody}>
          {/* Notification Feedback Toast */}
          {feedback && (
            <div
              className={`${styles.statusToast} ${
                feedback.type === "success" ? styles.statusSuccess : styles.statusError
              }`}
            >
              {feedback.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* 1. GPS Auto-Detect Button */}
          <button
            type="button"
            className={styles.gpsBtn}
            onClick={handleDetectGps}
            disabled={isLocatingGps}
          >
            <div className={styles.gpsLeft}>
              <div className={styles.gpsIconCircle}>
                {isLocatingGps ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Navigation size={19} />
                )}
              </div>
              <div>
                <h3 className={styles.gpsTitle}>
                  {isLocatingGps ? "Detecting GPS Location..." : "Use Current Location"}
                </h3>
                <p className={styles.gpsSub}>Enable device GPS for precise nearby kitchens</p>
              </div>
            </div>
            <ChevronRight size={18} color="#EA580C" />
          </button>

          {/* 2. Manual Pincode or Area Search */}
          <div className={styles.searchSection}>
            <span className={styles.sectionLabel}>Search by Pincode or Area</span>
            <div className={styles.pincodeInputRow}>
              <div ref={searchInputWrapperRef} className={styles.pincodeInputWrapper}>
                <Search size={18} className={styles.pincodeIcon} />
                <input
                  type="text"
                  maxLength={50}
                  placeholder="Enter Pincode or Area (e.g. 411038, Baner, Kothrud)"
                  value={pincodeInput}
                  onChange={(e) => handlePincodeInputChange(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      setShowSuggestions(false);
                      if (pincodeInput.trim()) {
                        if (suggestions.length > 0 && showSuggestions && !/^\d{6}$/.test(pincodeInput.trim())) {
                          handleSelectSuggestion(suggestions[0]);
                        } else {
                          handleSelectAreaOrPin(pincodeInput, null, true);
                        }
                      }
                    }
                  }}
                  className={styles.pincodeInput}
                />
                {isFetchingSuggestions && (
                  <Loader2 size={16} className={`animate-spin ${styles.searchSpinner}`} />
                )}

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className={styles.suggestionsDropdown}>
                    {suggestions.map((s, idx) => (
                      <button
                        key={`${s.placeId || idx}-${s.description}`}
                        type="button"
                        className={styles.suggestionItem}
                        onClick={() => handleSelectSuggestion(s)}
                      >
                        <MapPin size={16} className={styles.suggestionIcon} />
                        <div className={styles.suggestionTextWrapper}>
                          <div className={styles.suggestionMainText}>{s.mainText || s.description.split(",")[0]}</div>
                          <div className={styles.suggestionSubText}>{s.secondaryText || s.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className={styles.applyBtn}
                disabled={!pincodeInput.trim() || isSearchingLocation}
                onClick={() => {
                  setShowSuggestions(false);
                  handleSelectAreaOrPin(pincodeInput, null, true);
                }}
              >
                {isSearchingLocation ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : pincodeInput.replace(/\D/g, "").length === 6 ? (
                  "Apply"
                ) : (
                  "Search"
                )}
              </button>
            </div>

            {/* Dynamic Recent Searches from Session */}
            {recentSearches && recentSearches.length > 0 ? (
              <div className={styles.recentSearchesSection}>
                <div className={styles.recentSearchesHeader}>
                  <span className={styles.recentLabel}>
                    <Clock size={13} className={styles.recentClockIcon} />
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    className={styles.clearRecentBtn}
                    onClick={() => {
                      clearRecentSearchesStorage();
                      setRecentSearches([]);
                    }}
                  >
                    Clear
                  </button>
                </div>
                <div className={styles.chipsRow}>
                  {recentSearches.map((item) => {
                    const isActive =
                      resolvedPincode === item.pincode ||
                      (pincodeInput && item.name.toLowerCase().includes(pincodeInput.toLowerCase().trim()));
                    return (
                      <button
                        key={item.id || `${item.name}-${item.pincode}`}
                        type="button"
                        className={`${styles.chipBtn} ${isActive ? styles.chipBtnActive : ""}`}
                        onClick={() => handleSelectRecentSearch(item)}
                        title={`${item.name} (${item.pincode})`}
                      >
                        <MapPin size={12} />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* Interactive Doorstep Map Pin Picker Section */}
          <div className={styles.mapPinSection}>
            <div className={styles.mapPinHeader}>
              <h4 className={styles.mapPinTitle}>
                <MapPin size={16} color="#FF6B00" />
                <span>Exact Delivery Pinpoint (Doorstep)</span>
              </h4>
              <p className={styles.mapPinSub}>
                Drag the map pin to your exact delivery doorstep for accurate kitchen distance filtering & delivery routing.
              </p>
            </div>

            <HouseMapPicker
              latitude={mapLat}
              longitude={mapLng}
              height="200px"
              initialQuery={resolvedLocality || pincodeInput}
              onChange={handleHouseMapChange}
            />

            <div className={styles.mapPinInfoCard}>
              <div className={styles.mapPinInfoRow}>
                <span className={styles.mapPinInfoLabel}>Location:</span>
                <span className={styles.mapPinInfoVal}>{resolvedLocality || "Pune Area"}</span>
              </div>
              <div className={styles.mapPinInfoRow}>
                <span className={styles.mapPinInfoLabel}>PIN Code:</span>
                <span className={styles.mapPinInfoVal}>{resolvedPincode || pincodeInput || "411051"}</span>
              </div>
              <div className={styles.mapPinInfoRow}>
                <span className={styles.mapPinInfoLabel}>GPS Coordinates:</span>
                <span className={styles.mapPinInfoVal}>
                  {mapLat.toFixed(4)}, {mapLng.toFixed(4)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className={styles.confirmPinBtn}
              disabled={isApplying}
              onClick={handleConfirmPinnedLocation}
            >
              {isApplying ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Setting Delivery Location...</span>
                </>
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span>Confirm & Set Delivery Location</span>
                </>
              )}
            </button>
          </div>

          <div className={styles.divider} />

          {/* 3. Saved Addresses Section (For Authenticated Users) */}
          {session?.user ? (
            <div className={styles.savedSection}>
              <div className={styles.savedHeaderRow}>
                <span className={styles.sectionLabel}>Saved Delivery Addresses</span>
                {!showAddForm && (
                  <button
                    type="button"
                    className={styles.addAddressLinkBtn}
                    onClick={() => {
                      if (savedAddresses && savedAddresses.length >= 5) {
                        showNotification("error", "You can add a maximum of 5 delivery addresses. Please delete an existing address first.");
                        return;
                      }
                      setShowAddForm(true);
                    }}
                    title={savedAddresses && savedAddresses.length >= 5 ? "Maximum 5 addresses reached" : "Add Address"}
                  >
                    <Plus size={14} strokeWidth={3} />
                    <span>Add Address ({savedAddresses?.length || 0}/5)</span>
                  </button>
                )}
              </div>

              {/* Add New Address Collapsible Form */}
              {showAddForm ? (
                <form onSubmit={handleSaveNewAddress} className={styles.addFormCard}>
                  <h4 className={styles.formTitle}>Add New Delivery Address</h4>

                  {/* Type Selector */}
                  <div className={styles.typeBtnGroup}>
                    {(["Home", "Work", "Other"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`${styles.formTypeBtn} ${
                          addressType === t ? styles.formTypeBtnActive : ""
                        }`}
                        onClick={() => setAddressType(t)}
                      >
                        {t === "Home" && <Home size={14} />}
                        {t === "Work" && <Briefcase size={14} />}
                        {t === "Other" && <Navigation size={14} />}
                        <span>{t}</span>
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="House / Flat / Floor / Building *"
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    className={styles.formField}
                  />

                  <input
                    type="text"
                    required
                    placeholder="Street / Area / Locality *"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className={styles.formField}
                  />

                  <div className={styles.formRow}>
                    <input
                      type="text"
                      placeholder="Landmark (Optional)"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      className={styles.formField}
                    />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="6-digit Pincode *"
                      value={formPincode}
                      onChange={(e) =>
                        setFormPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      className={styles.formField}
                    />
                  </div>

                  {/* Map Pin Picker */}
                  <div style={{ marginTop: "4px" }}>
                    <HouseMapPicker
                      latitude={latitude}
                      longitude={longitude}
                      onChange={(newLat, newLng, details) => {
                        setLatitude(newLat);
                        setLongitude(newLng);
                        if (details?.pincode) {
                          setFormPincode(details.pincode.replace(/\D/g, "").slice(0, 6));
                        }
                        if (details?.street) {
                          setStreet(details.street);
                        }
                        if (details?.landmark) {
                          setLandmark(details.landmark);
                        }
                        if (details?.houseNumber) {
                          setHouseNumber(details.houseNumber);
                        }
                      }}
                    />
                  </div>

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.cancelFormBtn}
                      onClick={() => setShowAddForm(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" disabled={isSaving} className={styles.saveFormBtn}>
                      {isSaving ? "Saving..." : "Save & Set Default"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className={styles.addressesList}>
                  {savedAddresses && savedAddresses.length > 0 ? (
                    [...savedAddresses]
                      .sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0))
                      .map((addr) => {
                        const isActive =
                          defaultAddress?.id === addr.id ||
                          (defaultAddress?.pincode === addr.pincode && addr.isDefault);
                        const isHome = (addr.type || "").toUpperCase().includes("HOME");
                        const isWork = (addr.type || "").toUpperCase().includes("WORK");

                        return (
                          <div
                            key={addr.id}
                            className={`${styles.addressCard} ${
                              isActive ? styles.addressCardActive : ""
                            }`}
                            onClick={() => handleSelectSavedAddress(addr.id)}
                            role="button"
                            tabIndex={0}
                          >
                            <div className={styles.radioIndicator}>
                              {isActive && <Check size={12} color="#FFFFFF" strokeWidth={3.5} />}
                            </div>

                            <div className={styles.addressCardContent}>
                              <div className={styles.tagRow}>
                                <span
                                  className={`${styles.typeBadge} ${
                                    isHome
                                      ? styles.typeHome
                                      : isWork
                                      ? styles.typeWork
                                      : styles.typeOther
                                  }`}
                                >
                                  {addr.type}
                                </span>
                                {addr.isDefault && (
                                  <span className={styles.defaultBadge}>DEFAULT</span>
                                )}
                              </div>

                              <p className={styles.addressMainText}>
                                {addr.houseNumber}, {addr.street}
                              </p>
                              <p className={styles.addressSubText}>
                                {addr.landmark ? `Near ${addr.landmark}, ` : ""}PIN: {addr.pincode}
                              </p>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <div
                      style={{
                        padding: "16px",
                        textAlign: "center",
                        backgroundColor: "#F8FAFC",
                        borderRadius: "14px",
                        border: "1px dashed #CBD5E1",
                      }}
                    >
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748B" }}>
                        No addresses saved yet. Click <strong>&quot;+ Add Address&quot;</strong> to add your home or office.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Guest Sign In Banner */
            <div className={styles.guestBanner}>
              <p className={styles.guestText}>
                Sign in to save and easily switch between home & office delivery addresses.
              </p>
              <Link
                href="/login?callbackUrl=/"
                className={styles.signInLink}
                onClick={closeLocationModal}
              >
                Sign In →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
