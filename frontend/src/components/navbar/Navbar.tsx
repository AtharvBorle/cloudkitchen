"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Globe,
  ShoppingBag,
  ShoppingCart,
  User,
  Menu,
  X,
  Search,
  SlidersHorizontal,
  Sliders,
  Check,
  LogIn,
  LogOut,
  Settings,
  Package,
  Calendar,
  MapPin,
  Store,
  Bike,
  HelpCircle,
  Shield,
  Sparkles,
  Utensils,
  Heart,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLocation } from "@/components/location-provider";
import { useSession } from "next-auth/react";
import { performLogout } from "@/lib/logout";
import { MobileSidebar } from "@/components/mobile-sidebar";
import { CustomerNotificationBell } from "@/components/notifications";
import { useRoomModule } from "@/context/RoomModuleContext";
import { formatShortDeliveryLocation } from "@/lib/geo-distance";
import { getCrossPortalUrl } from "@/lib/portal-urls";
import styles from "./Navbar.module.css";
import logoImg from "./logo-nav.png";
import defaultAvatarPic from "./default-avatar.png";

const FILTER_CUISINES = [
  { id: "biryani", label: "Biryani & Mughlai", count: 24 },
  { id: "homemeals", label: "Homely Meals / Thali", count: 18 },
  { id: "italian", label: "Pizzas & Italian", count: 16 },
  { id: "healthy", label: "Healthy Bowls & Salads", count: 12 },
  { id: "bakery", label: "Bakery & Desserts", count: 14 },
  { id: "fastfood", label: "Burgers & Fast Food", count: 20 },
  { id: "chinese", label: "Chinese & Asian", count: 10 },
  { id: "south-indian", label: "South Indian", count: 8 },
];

const FILTER_DIETARY = [
  { id: "veg", label: "Pure Veg", count: 22 },
  { id: "non-veg", label: "Non-Veg", count: 18 },
  { id: "vegan", label: "Vegan (Plant-Based)", count: 6 },
  { id: "jain", label: "Jain / Satvik", count: 8 },
];

const PRICE_TIERS = [
  { id: "under-150", label: "Under ₹150" },
  { id: "150-400", label: "₹150 – ₹400" },
  { id: "400-plus", label: "₹400+" },
];

const DIET_OPTIONS = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "non-veg", label: "Non-Veg" },
  { id: "vegan", label: "Vegan" },
  { id: "jain", label: "Jain" },
];

const LANG_OPTIONS = [
  { id: "hi", label: "Hindi", code: "HI" },
  { id: "mr", label: "Marathi", code: "MR" },
  { id: "en", label: "English", code: "EN" },
];

export const DEFAULT_NAV_ITEMS = [
  "Home",
  "Explore",
  "Orders",
  "Rooms",
  "Settings",
] as const;

export const NAV_ITEM_ROUTES: Record<string, string> = {
  Home: "/",
  Explore: "/explore-desktop",
  "Explore Menu": "/explore-menu",
  Food: "/explore-desktop",
  Orders: "/orders-desktop",
  Rooms: "/room-booking",
  Settings: "/settings-desktop",
  Furniture: "/explore/furniture",
  "Mess/Tiffin": "/my-subscriptions-desktop?tab=plans",
  "Meal Plans": "/my-subscriptions-desktop?tab=plans",
};

export interface NavbarProps {
  navItems?: readonly string[];
  activeItem?: string;
  initialActiveItem?: string;
  onNavItemClick?: (item: string) => void;
  location?: string;
  cartCount?: number;
  isVegOnly?: boolean;
  onVegToggle?: (isVeg: boolean) => void;
  selectedDiet?: string;
  onDietChange?: (diet: string) => void;
  onCartClick?: () => void;
  onProfileClick?: () => void;
  onLocationClick?: () => void;
  hideSearch?: boolean;
  hideVegToggle?: boolean;
  onSearch?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  navItems = DEFAULT_NAV_ITEMS,
  activeItem: controlledActiveItem,
  initialActiveItem = "Home",
  onNavItemClick,
  location: controlledLocation,
  cartCount: controlledCartCount,
  isVegOnly: controlledVegOnly,
  onVegToggle,
  selectedDiet: controlledDiet,
  onDietChange,
  onCartClick,
  onProfileClick,
  onLocationClick,
  hideSearch,
  hideVegToggle,
  onSearch,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { cartItems } = useCart();
  const { defaultAddress, openLocationModal } = useLocation();
  const { data: session } = useSession();
  const { isRoomEnabled } = useRoomModule();

  const effectiveNavItems = navItems.filter((item) => isRoomEnabled || item !== "Rooms");

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [internalActiveItem, setInternalActiveItem] = useState<string>(initialActiveItem);
  const [internalVegOnly, setInternalVegOnly] = useState<boolean>(true);

  // Sync veg & diet filter preference with localStorage and across tabs/components
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedVeg = localStorage.getItem("cloudkitchen_veg_preference");
        if (storedVeg !== null) {
          setInternalVegOnly(storedVeg === "true");
        } else {
          setInternalVegOnly(true);
        }
        if (controlledDiet === undefined) {
          const storedDiet = localStorage.getItem("cloudkitchen_diet_preference");
          if (storedDiet) {
            setSelectedDiet(storedDiet);
          } else {
            setSelectedDiet("veg");
          }
        }
      } catch {}
    }

    const syncVeg = (e: any) => {
      if (e?.detail !== undefined) {
        setInternalVegOnly(Boolean(e.detail));
      } else if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("cloudkitchen_veg_preference");
          if (stored !== null) {
            setInternalVegOnly(stored === "true");
          }
        } catch {}
      }
    };

    const syncDiet = (e: any) => {
      if (e?.detail) {
        setSelectedDiet(e.detail);
      } else if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("cloudkitchen_diet_preference");
          if (stored) {
            setSelectedDiet(stored);
          }
        } catch {}
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("cloudkitchen_veg_preference_changed", syncVeg);
      window.addEventListener("cloudkitchen_diet_preference_changed", syncDiet);
      window.addEventListener("storage", syncVeg);
      window.addEventListener("storage", syncDiet);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("cloudkitchen_veg_preference_changed", syncVeg);
        window.removeEventListener("cloudkitchen_diet_preference_changed", syncDiet);
        window.removeEventListener("storage", syncVeg);
        window.removeEventListener("storage", syncDiet);
      }
    };
  }, [controlledDiet]);

  const [selectedDiet, setSelectedDiet] = useState<string>(
    controlledDiet !== undefined ? controlledDiet : "veg"
  );
  const [isDietDropdownOpen, setIsDietDropdownOpen] = useState<boolean>(false);
  const [selectedLang, setSelectedLang] = useState<string>("en");
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState<boolean>(false);

  // Derive active item from current route if not explicitly controlled
  const getActiveItemFromPath = (): string => {
    if (controlledActiveItem !== undefined) return controlledActiveItem;
    if (pathname === "/") return "Home";
    if (
      pathname.startsWith("/explore-desktop") ||
      pathname.startsWith("/explore-menu") ||
      pathname.startsWith("/food-explore") ||
      pathname.startsWith("/explore-meal-plans") ||
      pathname.startsWith("/meal-plans")
    ) {
      return navItems.includes("Food") ? "Food" : "Explore";
    }
    if (isRoomEnabled && pathname.startsWith("/room-booking")) {
      return "Rooms";
    }
    if (pathname.startsWith("/explore/furniture")) {
      return "Furniture";
    }
    if (pathname.startsWith("/orders-desktop") || pathname.startsWith("/order-history") || pathname.startsWith("/dashboard/user/orders") || pathname.startsWith("/track-order") || pathname.startsWith("/my-orders") || pathname.startsWith("/orders")) {
      return "Orders";
    }
    if (
      pathname.startsWith("/settings-desktop") ||
      pathname.startsWith("/my-subscription") ||
      pathname.startsWith("/my-subscriptions-desktop") ||
      pathname.startsWith("/notifications-desktop") ||
      pathname.startsWith("/payment-methods-desktop") ||
      pathname.startsWith("/delivery-addresses-desktop") ||
      pathname.startsWith("/order-history-desktop") ||
      pathname.startsWith("/support") ||
      pathname.startsWith("/terms") ||
      pathname.startsWith("/privacy") ||
      pathname.startsWith("/legal") ||
      pathname.startsWith("/cancellation-refund-policy") ||
      pathname.startsWith("/delivery-policy") ||
      pathname.startsWith("/food-safety") ||
      pathname.startsWith("/cod-policy") ||
      pathname.startsWith("/account-deletion") ||
      pathname.startsWith("/contact-grievance") ||
      pathname.startsWith("/intellectual-property") ||
      pathname.startsWith("/about") ||
      pathname.startsWith("/cookie-policy") ||
      pathname.startsWith("/rate")
    ) {
      return "Settings";
    }
    if (pathname.startsWith("/dashboard")) {
      return "Orders";
    }
    return internalActiveItem;
  };

  const currentActiveItem = getActiveItemFromPath();

  // Cart count: use controlled count if provided, otherwise compute from live cartItems
  const liveCartCount = cartItems?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const currentCartCount = controlledCartCount !== undefined ? controlledCartCount : liveCartCount;

  // Location string: use controlled prop if provided, otherwise format from LocationProvider
  const displayLocation = controlledLocation || formatShortDeliveryLocation(defaultAddress);

  const currentVegOnly = controlledVegOnly !== undefined ? controlledVegOnly : internalVegOnly;

  const isSettingsPage = Boolean(
    pathname?.startsWith("/settings") ||
    pathname?.startsWith("/notifications") ||
    pathname?.startsWith("/payment-methods") ||
    pathname?.startsWith("/delivery-addresses") ||
    pathname?.startsWith("/order-history") ||
    pathname?.startsWith("/my-subscriptions") ||
    pathname?.startsWith("/my-subscription") ||
    pathname?.startsWith("/support") ||
    pathname?.startsWith("/terms") ||
    pathname?.startsWith("/privacy") ||
    pathname?.startsWith("/legal") ||
    pathname?.startsWith("/cancellation-refund-policy") ||
    pathname?.startsWith("/delivery-policy") ||
    pathname?.startsWith("/food-safety") ||
    pathname?.startsWith("/cod-policy") ||
    pathname?.startsWith("/account-deletion") ||
    pathname?.startsWith("/contact-grievance") ||
    pathname?.startsWith("/intellectual-property") ||
    pathname?.startsWith("/about") ||
    pathname?.startsWith("/cookie-policy") ||
    pathname?.startsWith("/rate") ||
    currentActiveItem === "Settings"
  );

  const [portalHost, setPortalHost] = useState<string>("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setPortalHost(window.location.host);
    }
  }, []);

  const [isProfileHoverOpen, setIsProfileHoverOpen] = useState<boolean>(false);
  const profileTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const profileWrapperRef = useRef<HTMLDivElement>(null);

  const handleProfileMouseEnter = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
      profileTimeoutRef.current = null;
    }
    setIsProfileHoverOpen(true);
  };

  const handleProfileMouseLeave = () => {
    profileTimeoutRef.current = setTimeout(() => {
      setIsProfileHoverOpen(false);
    }, 180);
  };

  const closeProfileMenu = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
      profileTimeoutRef.current = null;
    }
    setIsProfileHoverOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (profileWrapperRef.current && !profileWrapperRef.current.contains(e.target as Node)) {
        closeProfileMenu();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeProfileMenu();
      }
    };
    if (isProfileHoverOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileHoverOpen]);

  const shouldHideSearch = hideSearch !== undefined ? hideSearch : false;
  const shouldHideVegToggle = hideVegToggle !== undefined ? hideVegToggle : false;

  const mobileVegRef = useRef<HTMLDivElement>(null);
  const [mobileDropdownAlign, setMobileDropdownAlign] = useState<"left" | "right">(() =>
    shouldHideSearch ? "left" : "right"
  );

  useEffect(() => {
    const updateAlign = () => {
      if (mobileVegRef.current) {
        const rect = mobileVegRef.current.getBoundingClientRect();
        if (rect.left < window.innerWidth / 2) {
          setMobileDropdownAlign("left");
        } else {
          setMobileDropdownAlign("right");
        }
      }
    };

    if (isDietDropdownOpen) {
      updateAlign();
      window.addEventListener("resize", updateAlign);
      return () => window.removeEventListener("resize", updateAlign);
    }
  }, [isDietDropdownOpen]);

  const handleNavClick = (item: string) => {
    setInternalActiveItem(item);
    setIsMobileMenuOpen(false);
    if (onNavItemClick) {
      onNavItemClick(item);
    } else {
      const targetRoute = NAV_ITEM_ROUTES[item] || `/${item.toLowerCase()}`;
      router.push(targetRoute);
    }
  };

  const toggleVegOnly = () => {
    const nextState = !currentVegOnly;
    const nextDiet = nextState ? "veg" : "all";
    setInternalVegOnly(nextState);
    setSelectedDiet(nextDiet);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("cloudkitchen_veg_preference", String(nextState));
        localStorage.setItem("cloudkitchen_diet_preference", nextDiet);
        window.dispatchEvent(
          new CustomEvent("cloudkitchen_veg_preference_changed", { detail: nextState })
        );
        window.dispatchEvent(
          new CustomEvent("cloudkitchen_diet_preference_changed", { detail: nextDiet })
        );
      } catch {}
    }
    if (onVegToggle) {
      onVegToggle(nextState);
    }
    if (onDietChange) {
      onDietChange(nextDiet);
    }
  };

  const handleCartClick = () => {
    if (onCartClick) {
      onCartClick();
    } else {
      router.push("/user/cart");
    }
  };

  const handleProfileClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (onProfileClick) {
      onProfileClick();
      return;
    }
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
      profileTimeoutRef.current = null;
    }
    setIsProfileHoverOpen((prev) => !prev);
  };

  const handleLocationClick = () => {
    if (onLocationClick) {
      onLocationClick();
    }
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<"cuisines" | "price">("cuisines");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [navCategories, setNavCategories] = useState<Array<{ id: string; label: string; count?: number }>>([]);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/public/categories")
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        const rawFcs = data?.foodCategories || data?.categories || [];
        if (Array.isArray(rawFcs) && rawFcs.length > 0) {
          const list: Array<{ id: string; label: string }> = [];
          rawFcs.forEach((fc: any) => {
            const name = (fc.name || "").trim();
            const lower = name.toLowerCase();
            if (name && lower !== "food" && lower !== "mess") {
              const cap = name.charAt(0).toUpperCase() + name.slice(1);
              list.push({ id: cap, label: cap });
              if (Array.isArray(fc.subCategories)) {
                fc.subCategories.forEach((sc: any) => {
                  const sName = (sc.name || "").trim();
                  const sLower = sName.toLowerCase();
                  if (sName && sLower !== "food" && sLower !== "mess") {
                    const sCap = sName.charAt(0).toUpperCase() + sName.slice(1);
                    list.push({ id: sCap, label: sCap });
                  }
                });
              }
            }
          });
          if (list.length > 0) {
            setNavCategories(list);
          }
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [selectedPrice, setSelectedPrice] = useState<string>("");

  // Section-aware search target, placeholder, and label
  const getSectionSearchConfig = () => {
    if (isRoomEnabled && (pathname.startsWith("/room-booking") || currentActiveItem === "Rooms")) {
      return {
        section: "Rooms",
        placeholder: "Search rooms, stays, coliving...",
        targetRoute: "/room-booking",
      };
    }
    if (pathname.startsWith("/explore/furniture") || currentActiveItem === "Furniture") {
      return {
        section: "Furniture",
        placeholder: "Search furniture, chairs, tables, beds...",
        targetRoute: "/explore/furniture",
      };
    }
    if (
      pathname.startsWith("/orders-desktop") ||
      pathname.startsWith("/order-history") ||
      pathname.startsWith("/dashboard/user/orders") ||
      pathname.startsWith("/track-order") ||
      pathname.startsWith("/my-orders") ||
      pathname.startsWith("/orders") ||
      currentActiveItem === "Orders"
    ) {
      return {
        section: "Orders",
        placeholder: "Search orders by ID, dish, kitchen...",
        targetRoute: "/orders-desktop",
      };
    }
    // Default to Food / Explore
    return {
      section: "Food",
      placeholder: "near by home meals...",
      targetRoute: "/explore-desktop",
    };
  };

  // Sync search input with URL search parameters on mount or navigation
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("query") || params.get("search") || "";
      setSearchQuery(q);
      setMobileSearchQuery(q);
    }
  }, [pathname]);

  // Sync search state when external components dispatch search events
  useEffect(() => {
    const handleGlobalSearchSync = (e: any) => {
      const q = typeof e.detail === "string" ? e.detail : (e.detail?.query ?? "");
      setSearchQuery(q);
      setMobileSearchQuery(q);
    };
    window.addEventListener("global-navbar-search", handleGlobalSearchSync);
    return () => window.removeEventListener("global-navbar-search", handleGlobalSearchSync);
  }, []);

  const toggleCuisine = (id: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleDietary = (id: string) => {
    setSelectedDietary((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        return prev.filter((item) => item !== id);
      } else {
        if (id === "non-veg" || id === "Non-Veg" || id === "NON_VEG") {
          return [id];
        } else {
          const withoutNonVeg = prev.filter(
            (item) => item !== "non-veg" && item !== "Non-Veg" && item !== "NON_VEG"
          );
          return [...withoutNonVeg, id];
        }
      }
    });
  };

  const handlePriceSelect = (tier: string) => {
    setSelectedPrice((prev) => (prev === tier ? "" : tier));
  };

  const handleClearFilters = () => {
    setSelectedCuisines([]);
    setSelectedDietary([]);
    setSelectedPrice("");
  };

  const handleApplyFilters = () => {
    setIsFilterModalOpen(false);
    const params = new URLSearchParams();
    if (selectedCuisines.length > 0) params.set("cuisines", selectedCuisines.join(","));
    if (selectedDietary.length > 0) params.set("dietary", selectedDietary.join(","));
    if (selectedPrice) params.set("price", selectedPrice);
    if (mobileSearchQuery.trim()) params.set("query", mobileSearchQuery.trim());
    router.push(`/explore-desktop?${params.toString()}`);
  };

  const activeFiltersCount =
    selectedCuisines.length +
    selectedDietary.length +
    (selectedPrice ? 1 : 0);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (onSearch) {
      onSearch(q);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("global-navbar-search", { detail: { query: q } })
      );
    }
    const config = getSectionSearchConfig();
    if (q) {
      router.push(`${config.targetRoute}?query=${encodeURIComponent(q)}`);
    } else {
      router.push(config.targetRoute);
    }
  };

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = mobileSearchQuery.trim();
    if (onSearch) {
      onSearch(q);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("global-navbar-search", { detail: { query: q } })
      );
    }
    const config = getSectionSearchConfig();
    if (q) {
      router.push(`${config.targetRoute}?query=${encodeURIComponent(q)}`);
    } else {
      router.push(config.targetRoute);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setMobileSearchQuery("");
    if (onSearch) onSearch("");
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("global-navbar-search", { detail: { query: "" } })
      );
      if (
        pathname.startsWith("/orders-desktop") ||
        pathname.startsWith("/orders") ||
        pathname.startsWith("/my-orders") ||
        pathname.startsWith("/track-order")
      ) {
        const url = new URL(window.location.href);
        url.searchParams.delete("query");
        url.searchParams.delete("search");
        window.history.replaceState(null, "", url.toString());
      }
    }
    const config = getSectionSearchConfig();
    if (pathname === config.targetRoute) {
      router.push(config.targetRoute);
    }
  };

  useEffect(() => {
    if (controlledDiet !== undefined) {
      setSelectedDiet(controlledDiet);
    }
  }, [controlledDiet]);

  const handleDietSelect = (id: string) => {
    setSelectedDiet(id);
    setIsDietDropdownOpen(false);
    const isVeg = id === "veg" || id === "vegan" || id === "jain";
    setInternalVegOnly(isVeg);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("cloudkitchen_diet_preference", id);
        localStorage.setItem("cloudkitchen_veg_preference", String(isVeg));
        window.dispatchEvent(
          new CustomEvent("cloudkitchen_diet_preference_changed", { detail: id })
        );
        window.dispatchEvent(
          new CustomEvent("cloudkitchen_veg_preference_changed", { detail: isVeg })
        );
      } catch {}
    }
    if (onVegToggle) {
      onVegToggle(isVeg);
    }
    if (onDietChange) {
      onDietChange(id);
    }
  };

  const renderDietSymbol = (id: string) => {
    switch (id) {
      case "all":
        return (
          <div className={styles.allIconGrid}>
            <span className={styles.allDot} style={{ backgroundColor: "#16A34A" }} />
            <span className={styles.allDot} style={{ backgroundColor: "#DC2626" }} />
            <span className={styles.allDot} style={{ backgroundColor: "#16A34A" }} />
            <span className={styles.allDot} style={{ backgroundColor: "#16A34A" }} />
          </div>
        );
      case "veg":
        return (
          <div className={styles.symbolSquare} style={{ border: "1.5px solid #16A34A" }}>
            <span className={styles.symbolDot} style={{ backgroundColor: "#16A34A" }} />
          </div>
        );
      case "non-veg":
        return (
          <div className={styles.symbolSquare} style={{ border: "1.5px solid #DC2626" }}>
            <span className={styles.symbolDot} style={{ backgroundColor: "#DC2626" }} />
          </div>
        );
      case "vegan":
        return (
          <div className={styles.symbolSquare} style={{ border: "1.5px solid #15803D" }}>
            <span className={styles.symbolDot} style={{ backgroundColor: "#15803D" }} />
          </div>
        );
      case "jain":
        return (
          <div className={styles.symbolSquare} style={{ border: "1.5px solid #16A34A" }}>
            <span className={styles.symbolDot} style={{ backgroundColor: "#16A34A" }} />
          </div>
        );
      default:
        return null;
    }
  };

  const getDietPillLabel = () => {
    const found = DIET_OPTIONS.find((d) => d.id === selectedDiet);
    return found ? found.label : "Veg";
  };

  const getDietPillDotColor = () => {
    switch (selectedDiet) {
      case "all":
        return "#FF6B00";
      case "non-veg":
        return "#EF4444";
      case "vegan":
        return "#15803D";
      case "jain":
        return "#16A34A";
      case "veg":
      default:
        return "#10B981";
    }
  };

  const handleLangSelect = (id: string) => {
    setSelectedLang(id);
    setIsLangDropdownOpen(false);
  };

  const getSelectedLangCode = () => {
    const found = LANG_OPTIONS.find((l) => l.id === selectedLang);
    return found ? found.code : "EN";
  };

  return (
    <header className={styles.navbarHeader}>
      <div className={styles.navbarContainer}>
        {/* Top Row: Left Group, Center Desktop Nav, Right Group */}
        <div className={styles.topRow}>
          {/* 1. LEFT SECTION */}
          <div className={styles.leftGroup}>
            <button
              type="button"
              className={styles.mobileHamburgerBtn}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
            >
              <Menu size={24} strokeWidth={2.2} />
            </button>

            <Link href="/" className={styles.leftSection}>
              <div className={styles.logoWrapper}>
                <Image
                  src={logoImg}
                  alt="Neo Cloud Bites Logo"
                  width={58}
                  height={58}
                  className={styles.logoImage}
                  priority
                />
              </div>
              <div className={styles.brandInfo}>
                <span className={styles.desktopBrandTitle}>NEO CLOUD BITES</span>
                <span className={styles.mobileBrandTitle}>Neo Cloud Bites</span>
                <div
                  className={styles.locationContainer}
                  title="Choose Delivery Location"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onLocationClick) {
                      handleLocationClick();
                    } else {
                      openLocationModal();
                    }
                  }}
                >
                  <span>{displayLocation}</span>
                  <ChevronDown size={14} className={styles.locationIcon} />
                </div>
              </div>
            </Link>
          </div>

          {/* 2. CENTER SECTION (Desktop Only) */}
          <nav className={styles.centerSection} aria-label="Desktop Navigation">
            {effectiveNavItems.map((item) => {
              const isActive = currentActiveItem === item;
              return (
                <button
                  key={item}
                  type="button"
                  className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                  onClick={() => handleNavClick(item)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className={styles.navItemText}>{item}</span>
                </button>
              );
            })}
          </nav>

          {/* 3. RIGHT SECTION */}
          <div className={styles.rightSection}>
            {/* Desktop Diet / Veg Selector Pill + Dropdown Popover */}
            {!shouldHideVegToggle && (
              <div className={styles.desktopVegWrapper}>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.dietPillBtn} ${
                    selectedDiet !== "all" ? styles.dietPillBtnActive : ""
                  }`}
                  onClick={() => setIsDietDropdownOpen((prev) => !prev)}
                  aria-label="Diet Filter Options"
                  aria-expanded={isDietDropdownOpen}
                >
                  <span
                    suppressHydrationWarning
                    className={styles.dietPillDot}
                    style={{ backgroundColor: getDietPillDotColor() }}
                  />
                  <span suppressHydrationWarning className={styles.dietPillText}>{getDietPillLabel()}</span>
                  <ChevronDown
                    size={15}
                    color="#18181B"
                    strokeWidth={2.5}
                    style={{
                      transform: isDietDropdownOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s ease",
                    }}
                  />
                </button>

                {/* Diet Dropdown Popover Menu */}
                {isDietDropdownOpen && (
                  <>
                    <div
                      className={styles.dietBackdrop}
                      onClick={() => setIsDietDropdownOpen(false)}
                    />
                    <div
                      className={styles.dietDropdown}
                      role="menu"
                      aria-orientation="vertical"
                    >
                      {DIET_OPTIONS.map((option) => {
                        const isSelected = selectedDiet === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            className={`${styles.dietItem} ${
                              isSelected ? styles.dietItemActive : ""
                            }`}
                            onClick={() => handleDietSelect(option.id)}
                            role="menuitem"
                          >
                            <div className={styles.dietItemLeft}>
                              {renderDietSymbol(option.id)}
                              <span className={styles.dietLabel}>{option.label}</span>
                            </div>

                            {isSelected && (
                              <Check size={16} color="#16A34A" strokeWidth={2.8} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Language Selector Pill + Dropdown Popover (Commented out for now) */}
            {/*
            <div className={styles.langWrapper}>
              <button
                type="button"
                className={styles.langSelector}
                onClick={() => setIsLangDropdownOpen((prev) => !prev)}
                title="Select Language"
                aria-label={`Language: ${getSelectedLangCode()}`}
                aria-expanded={isLangDropdownOpen}
              >
                <Globe size={18} strokeWidth={2.2} />
                <span className={styles.langText}>{getSelectedLangCode()}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={2.8}
                  style={{
                    transform: isLangDropdownOpen ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>

              {isLangDropdownOpen && (
                <>
                  <div
                    className={styles.langBackdrop}
                    onClick={() => setIsLangDropdownOpen(false)}
                  />
                  <div
                    className={styles.langDropdown}
                    role="menu"
                    aria-orientation="vertical"
                  >
                    {LANG_OPTIONS.map((option) => {
                      const isSelected = selectedLang === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={`${styles.langItem} ${
                            isSelected ? styles.langItemActive : ""
                          }`}
                          onClick={() => handleLangSelect(option.id)}
                          role="menuitem"
                        >
                          <span className={styles.langLabel}>{option.label}</span>
                          {isSelected && (
                            <Check size={18} color="#16A34A" strokeWidth={2.8} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            */}

            {/* Desktop Food Delivery Bag */}
            <button
              type="button"
              className={styles.cartButton}
              onClick={handleCartClick}
              aria-label={`Shopping Bag (${currentCartCount} items)`}
            >
              <ShoppingBag size={22} strokeWidth={2.2} />
              {currentCartCount > 0 && (
                <span className={styles.cartBadge}>{currentCartCount}</span>
              )}
            </button>

            {/* Mobile Shopping Cart Button */}
            <button
              type="button"
              className={styles.mobileCartBtn}
              onClick={handleCartClick}
              aria-label={`Shopping Cart (${currentCartCount} items)`}
            >
              <ShoppingCart size={20} strokeWidth={2} />
              {currentCartCount > 0 && (
                <span className={styles.cartBadge}>{currentCartCount}</span>
              )}
            </button>

            {/* Customer Notifications Center Bell */}
            <CustomerNotificationBell />

            {/* Profile Avatar with Popover */}
            <div
              className={styles.profileWrapper}
              ref={profileWrapperRef}
              onMouseEnter={handleProfileMouseEnter}
              onMouseLeave={handleProfileMouseLeave}
            >
              <button
                type="button"
                className={`${styles.profileAvatar} ${isProfileHoverOpen ? styles.profileAvatarActive : ""}`}
                onClick={handleProfileClick}
                aria-label={session?.user ? (session.user.name || "User Profile") : "Sign In"}
                title={session?.user ? `${session.user.name || "User"} (${session.user.email || ""})` : "Sign In / Register"}
                aria-expanded={isProfileHoverOpen}
              >
                {session?.user ? (
                  <div className={styles.avatarInitial}>
                    {(session.user.name?.trim() || session.user.email?.trim() || "U").charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <Image
                    src={defaultAvatarPic}
                    alt="Sign In"
                    width={38}
                    height={38}
                    className={styles.avatarImage}
                    priority
                  />
                )}
              </button>

              {/* Profile Popover & Blurred Backdrop */}
              {isProfileHoverOpen && (
                <>
                  <div
                    className={styles.profileBackdrop}
                    onClick={closeProfileMenu}
                    aria-hidden="true"
                  />
                  <div
                    className={styles.profileDropdown}
                    role="menu"
                    aria-orientation="vertical"
                    onMouseEnter={handleProfileMouseEnter}
                    onMouseLeave={handleProfileMouseLeave}
                  >
                    {/* Upward pointer arrow pointing directly to the avatar */}
                    <div className={styles.profileDropdownArrow} aria-hidden="true" />
                  {!session?.user ? (
                    // ================= GUEST / UNAUTHENTICATED STATE =================
                    <div className={styles.profileGuestCard}>
                      <div className={styles.profileGuestHeader}>
                        <div className={styles.profileGreeting}>
                          <span className={styles.profileWelcomeTitle}>Welcome</span>
                          <span className={styles.profileWelcomeSub}>To access orders & account</span>
                        </div>
                      </div>

                      {/* Primary Login CTA */}
                      <Link
                        href="/login"
                        className={styles.profileLoginBtn}
                        onClick={closeProfileMenu}
                        role="menuitem"
                      >
                        <LogIn size={16} strokeWidth={2.4} />
                        <span>Login</span>
                      </Link>

                      <div className={styles.profileSignupPrompt}>
                        <span>New customer?</span>{" "}
                        <Link
                          href="/signup"
                          className={styles.profileSignupLink}
                          onClick={closeProfileMenu}
                        >
                          Sign Up
                        </Link>
                      </div>

                      <div className={styles.profileDivider} />

                      {/* Quick Nav Links */}
                      <div className={styles.profileNavList}>
                        <Link
                          href="/orders-desktop"
                          className={styles.profileNavItem}
                          onClick={closeProfileMenu}
                          role="menuitem"
                        >
                          <Package size={16} className={styles.profileNavIcon} />
                          <span>Orders & Reorders</span>
                        </Link>

                        <Link
                          href="/my-subscriptions-desktop?tab=plans"
                          className={styles.profileNavItem}
                          onClick={closeProfileMenu}
                          role="menuitem"
                        >
                          <Utensils size={16} className={styles.profileNavIcon} />
                          <span>Meal Subscription Plans</span>
                        </Link>

                        <a
                          href={getCrossPortalUrl("seller", "/login", portalHost)}
                          className={styles.profileNavItem}
                          onClick={closeProfileMenu}
                          role="menuitem"
                        >
                          <Store size={16} className={styles.profileNavIcon} />
                          <span>Seller / Partner Login</span>
                        </a>

                        <a
                          href={getCrossPortalUrl("rider", "/login", portalHost)}
                          className={styles.profileNavItem}
                          onClick={closeProfileMenu}
                          role="menuitem"
                        >
                          <Bike size={16} className={styles.profileNavIcon} />
                          <span>Delivery Partner</span>
                        </a>

                        <Link
                          href="/support"
                          className={styles.profileNavItem}
                          onClick={closeProfileMenu}
                          role="menuitem"
                        >
                          <HelpCircle size={16} className={styles.profileNavIcon} />
                          <span>Help & Support</span>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    // ================= AUTHENTICATED USER STATE =================
                    (() => {
                      const userRole = ((session.user as any)?.role || "USER").toUpperCase();
                      const isSeller = userRole === "SELLER";
                      const isAdmin = userRole === "ADMIN" || userRole === "SUPERADMIN";
                      const isDelivery = userRole === "DELIVERY";

                      return (
                        <div className={styles.profileAuthCard}>
                          <div className={styles.profileUserHeader}>
                            <div className={styles.profileUserAvatarCircle}>
                              {session.user.name?.trim().charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className={styles.profileUserDetails}>
                              <span className={styles.profileUserName}>{session.user.name || "User"}</span>
                              <span className={styles.profileUserEmail}>
                                {session.user.email || "Active Account"}
                              </span>
                              {isSeller && (
                                <span className={`${styles.profileRoleBadge} ${styles.roleBadgeSeller}`}>
                                  Seller Account
                                </span>
                              )}
                              {isAdmin && (
                                <span className={`${styles.profileRoleBadge} ${styles.roleBadgeAdmin}`}>
                                  Admin
                                </span>
                              )}
                              {isDelivery && (
                                <span className={`${styles.profileRoleBadge} ${styles.roleBadgeDelivery}`}>
                                  Delivery Partner
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Primary CTA for Merchant / Staff Roles */}
                          {isSeller && (
                            <a
                              href={getCrossPortalUrl("seller", "/dashboard", portalHost)}
                              className={styles.profileRoleActionBtn}
                              onClick={closeProfileMenu}
                              role="menuitem"
                            >
                              <Store size={16} />
                              <span>Go to Seller Dashboard</span>
                            </a>
                          )}

                          {isAdmin && (
                            <Link
                              href="/dashboard/admin"
                              className={`${styles.profileRoleActionBtn} ${styles.profileRoleActionBtnAdmin}`}
                              onClick={closeProfileMenu}
                              role="menuitem"
                            >
                              <Shield size={16} />
                              <span>Admin Console</span>
                            </Link>
                          )}

                          {isDelivery && (
                            <a
                              href={getCrossPortalUrl("rider", "/dashboard", portalHost)}
                              className={`${styles.profileRoleActionBtn} ${styles.profileRoleActionBtnDelivery}`}
                              onClick={closeProfileMenu}
                              role="menuitem"
                            >
                              <Bike size={16} />
                              <span>Delivery Console</span>
                            </a>
                          )}

                          <div className={styles.profileDivider} />

                          {/* Auth Nav Links - Tailored by Role */}
                          <div className={styles.profileNavList}>
                            {isSeller ? (
                              <>
                                <a
                                  href={getCrossPortalUrl("seller", "/menu", portalHost)}
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Utensils size={16} className={styles.profileNavIcon} />
                                  <span>Menu & Inventory</span>
                                </a>

                                <a
                                  href={getCrossPortalUrl("seller", "/orders", portalHost)}
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Package size={16} className={styles.profileNavIcon} />
                                  <span>Kitchen Orders</span>
                                </a>

                                <a
                                  href={getCrossPortalUrl("seller", "/subscription", portalHost)}
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Calendar size={16} className={styles.profileNavIcon} />
                                  <span>Meal Subscriptions</span>
                                </a>

                                <a
                                  href={getCrossPortalUrl("seller", "/settings", portalHost)}
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Settings size={16} className={styles.profileNavIcon} />
                                  <span>Store Settings</span>
                                </a>
                              </>
                            ) : isAdmin ? (
                              <>
                                <Link
                                  href="/dashboard/admin"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Shield size={16} className={styles.profileNavIcon} />
                                  <span>Dashboard Overview</span>
                                </Link>

                                <Link
                                  href="/support"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <HelpCircle size={16} className={styles.profileNavIcon} />
                                  <span>Support Tickets</span>
                                </Link>
                              </>
                            ) : isDelivery ? (
                              <>
                                <a
                                  href={getCrossPortalUrl("rider", "/dashboard", portalHost)}
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Bike size={16} className={styles.profileNavIcon} />
                                  <span>Active Deliveries</span>
                                </a>
                              </>
                            ) : (
                              <>
                                <Link
                                  href="/settings-desktop"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Settings size={16} className={styles.profileNavIcon} />
                                  <span>My Profile & Settings</span>
                                </Link>

                                <Link
                                  href="/orders-desktop"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Package size={16} className={styles.profileNavIcon} />
                                  <span>My Orders</span>
                                </Link>

                                <Link
                                  href="/favourites"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Heart size={16} className={styles.profileNavIcon} />
                                  <span>Favourites</span>
                                </Link>

                                {/* Commented out: My Subscriptions & Explore Meal Plans (uncomment when meal subscriptions re-enabled)
                                <Link
                                  href="/my-subscriptions-desktop"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Calendar size={16} className={styles.profileNavIcon} />
                                  <span>My Subscriptions</span>
                                </Link>

                                <Link
                                  href="/my-subscriptions-desktop?tab=plans"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <Utensils size={16} className={styles.profileNavIcon} />
                                  <span>Explore Meal Plans</span>
                                </Link>
                                */}

                                <Link
                                  href="/delivery-addresses-desktop"
                                  className={styles.profileNavItem}
                                  onClick={closeProfileMenu}
                                  role="menuitem"
                                >
                                  <MapPin size={16} className={styles.profileNavIcon} />
                                  <span>Delivery Addresses</span>
                                </Link>
                              </>
                            )}

                            <Link
                              href="/support"
                              className={styles.profileNavItem}
                              onClick={closeProfileMenu}
                              role="menuitem"
                            >
                              <HelpCircle size={16} className={styles.profileNavIcon} />
                              <span>Help & Support</span>
                            </Link>
                          </div>

                          <div className={styles.profileDivider} />

                          <button
                            type="button"
                            className={styles.profileLogoutBtn}
                            onClick={() => {
                              closeProfileMenu();
                              performLogout({ role: (session.user as any)?.role });
                            }}
                            role="menuitem"
                          >
                            <LogOut size={16} strokeWidth={2.2} />
                            <span>Log Out</span>
                          </button>
                        </div>
                      );
                    })()
                  )}
                </div>
              </>
            )}
          </div>
          </div>
        </div>

        {/* Second Row: Mobile Search Bar + Veg Filter Pill (Mobile Only) */}
        {(!shouldHideSearch || !shouldHideVegToggle) && (
          <div className={styles.mobileSecondRow}>
            {!shouldHideSearch && (
              <form onSubmit={handleMobileSearch} className={styles.mobileSearchBar}>
                <Search size={18} color="#FF5500" strokeWidth={2.5} />
                <input
                  type="text"
                  placeholder={getSectionSearchConfig().placeholder}
                  value={mobileSearchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMobileSearchQuery(val);
                    setSearchQuery(val);
                    if (onSearch) onSearch(val);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("global-navbar-search", { detail: { query: val } })
                      );
                      if (
                        pathname.startsWith("/orders-desktop") ||
                        pathname.startsWith("/orders") ||
                        pathname.startsWith("/my-orders")
                      ) {
                        const url = new URL(window.location.href);
                        if (val.trim()) {
                          url.searchParams.set("query", val.trim());
                        } else {
                          url.searchParams.delete("query");
                          url.searchParams.delete("search");
                        }
                        window.history.replaceState(null, "", url.toString());
                      }
                    }
                  }}
                  className={styles.mobileSearchInput}
                  aria-label={`Search in ${getSectionSearchConfig().section}`}
                />
                {mobileSearchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className={styles.desktopClearBtn}
                    aria-label="Clear mobile search"
                    style={{ marginRight: "4px" }}
                  >
                    <X size={15} />
                  </button>
                )}
                {getSectionSearchConfig().section === "Food" && (
                  <button
                    type="button"
                    className={styles.mobileFilterBtn}
                    onClick={() => setIsFilterModalOpen(true)}
                    aria-label="Open filter options"
                  >
                    <Sliders size={18} color="#FF6B00" strokeWidth={2.2} />
                    {activeFiltersCount > 0 && (
                      <span className={styles.filterDotBadge} />
                    )}
                  </button>
                )}
              </form>
            )}

            {/* Veg / Diet Selector Pill + Dropdown Popover */}
            {!shouldHideVegToggle && (
              <div ref={mobileVegRef} className={styles.vegWrapper}>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.dietPillBtn} ${
                    selectedDiet !== "all" ? styles.dietPillBtnActive : ""
                  }`}
                  onClick={() => setIsDietDropdownOpen((prev) => !prev)}
                  aria-label="Diet Filter Options"
                  aria-expanded={isDietDropdownOpen}
                >
                  <span
                    suppressHydrationWarning
                    className={styles.dietPillDot}
                    style={{ backgroundColor: getDietPillDotColor() }}
                  />
                  <span suppressHydrationWarning className={styles.dietPillText}>{getDietPillLabel()}</span>
                  <ChevronDown
                    size={15}
                    color="#18181B"
                    strokeWidth={2.5}
                    style={{
                      transform: isDietDropdownOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s ease",
                    }}
                  />
                </button>

                {/* Diet Dropdown Popover Menu */}
                {isDietDropdownOpen && (
                  <>
                    <div
                      className={styles.dietBackdrop}
                      onClick={() => setIsDietDropdownOpen(false)}
                    />
                    <div
                      className={`${styles.dietDropdown} ${
                        mobileDropdownAlign === "left"
                          ? styles.dietDropdownLeft
                          : styles.dietDropdownRight
                      }`}
                      role="menu"
                      aria-orientation="vertical"
                    >
                      {DIET_OPTIONS.map((option) => {
                        const isSelected = selectedDiet === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            className={`${styles.dietItem} ${
                              isSelected ? styles.dietItemActive : ""
                            }`}
                            onClick={() => handleDietSelect(option.id)}
                            role="menuitem"
                          >
                            <div className={styles.dietItemLeft}>
                              {renderDietSymbol(option.id)}
                              <span className={styles.dietLabel}>{option.label}</span>
                            </div>

                            {isSelected && (
                              <Check size={16} color="#16A34A" strokeWidth={2.8} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FILTER FORM MODAL (Cuisines, Dietary Preferences, Price Range) */}
      {isFilterModalOpen && (
        <div
          className={styles.filterModalOverlay}
          onClick={() => setIsFilterModalOpen(false)}
        >
          <div
            className={styles.filterModalContent}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className={styles.filterModalHeader}>
              <h3 className={styles.filterModalTitle}>Filters</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className={styles.clearAllBtn}
                >
                  Clear All
                </button>
                <button
                  type="button"
                  className={styles.filterCloseBtn}
                  onClick={() => setIsFilterModalOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* 2 Column Tabs Navigation (Cuisines, Price) */}
            <div className={styles.filterTabColumns}>
              <button
                type="button"
                className={`${styles.filterTabBtn} ${
                  activeFilterTab === "cuisines" ? styles.filterTabBtnActive : ""
                }`}
                onClick={() => setActiveFilterTab("cuisines")}
              >
                <span>Cuisines</span>
                {selectedCuisines.length > 0 && (
                  <span className={styles.tabBadge}>{selectedCuisines.length}</span>
                )}
              </button>

              <button
                type="button"
                className={`${styles.filterTabBtn} ${
                  activeFilterTab === "price" ? styles.filterTabBtnActive : ""
                }`}
                onClick={() => setActiveFilterTab("price")}
              >
                <span>Price</span>
                {selectedPrice && (
                  <span className={styles.tabBadge}>1</span>
                )}
              </button>
            </div>

            {/* Modal Body: Displays Information Based on Selected Column Tab */}
            <div className={styles.filterModalBody}>
              {/* 1. Cuisines Tab Content */}
              {activeFilterTab === "cuisines" && (
                <div className={styles.filterSection}>
                  <div className={styles.checkboxList}>
                    {(navCategories.length > 0 ? navCategories : FILTER_CUISINES).map((item) => {
                      const isChecked = selectedCuisines.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className={styles.checkboxRow}
                          onClick={() => toggleCuisine(item.id)}
                        >
                          <div className={styles.checkboxRowLeft}>
                            <div
                              className={`${styles.customCheckbox} ${
                                isChecked ? styles.customCheckboxChecked : ""
                              }`}
                            >
                              {isChecked && (
                                <Check size={12} color="#FFFFFF" strokeWidth={3.5} />
                              )}
                            </div>
                            <span
                              className={`${styles.checkboxLabel} ${
                                isChecked ? styles.checkboxLabelActive : ""
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                          {(item as any).count !== undefined && <span className={styles.checkboxCount}>{(item as any).count}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Price Range Tab Content */}
              {activeFilterTab === "price" && (
                <div className={styles.filterSection}>
                  <div className={styles.priceTiersRow}>
                    {PRICE_TIERS.map((tier) => {
                      const isSelected = selectedPrice === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          className={`${styles.priceTierBtn} ${
                            isSelected ? styles.priceTierBtnActive : ""
                          }`}
                          onClick={() => handlePriceSelect(tier.id)}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer: Cancel and Apply Buttons */}
            <div className={styles.filterModalFooter}>
              <button
                type="button"
                className={styles.filterCancelBtn}
                onClick={() => setIsFilterModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.filterApplyBtn}
                onClick={handleApplyFilters}
              >
                Apply {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Mobile Sidebar Drawer */}
      <MobileSidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        activeItem={
          pathname === "/"
            ? "Home"
            : currentActiveItem === "Orders"
            ? "My Orders"
            : currentActiveItem
        }
        userName={session?.user?.name || ""}
        isGoldMember={true}
      />
    </header>
  );
};

export default Navbar;
