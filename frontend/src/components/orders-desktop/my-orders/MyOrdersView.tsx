"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  CheckCircle2,
  CookingPot,
  Truck,
  Home,
  Navigation,
  RotateCcw,
  Star,
  Phone,
  MessageSquare,
  Copy,
  Check,
  X,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShoppingBag,
  Loader2,
  BedDouble,
  Utensils,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  ExternalLink,
  Compass,
  Receipt,
} from "lucide-react";
import { OrderTaxBreakdown } from "@/components/common/OrderTaxBreakdown";
import { getOrderBreakdown } from "@/lib/tax-calculator";
import { useCart, CartItem } from "@/context/CartContext";
import { fetchApi } from "@/lib/fetch-api";
import { useRealtimeStream } from "@/hooks/useRealtimeStream";
import { ReorderModal, ReorderModalType, ReorderItemInfo, UnavailableAddonInfo } from "@/components/order-history-desktop/reorder-modal";
import CancelOrderModal from "@/components/orders/CancelOrderModal";
import { useRoomModule } from "@/context/RoomModuleContext";
import styles from "./MyOrdersView.module.css";

export interface OrderItemData {
  id: string;
  orderId: string;
  vendorName: string;
  dishName?: string;
  itemCountText?: string;
  itemSummary: string;
  itemsDetail?: string;
  price: number;
  orderDate: string;
  status: "ONGOING" | "DELIVERED" | "CANCELLED";
  rawStatus: string;
  statusDisplay: string;
  deliveredLabel?: string;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  deliveredTime?: string;
  arrivingIn?: string;
  deliveryTimerStartedAt?: string | null;
  deliveryDelayMinutes?: number;
  imageUrl: string;
  partner?: {
    name: string;
    avatar?: string;
    phone?: string;
    vehicleType?: string;
    vehicleNumber?: string;
  } | null;
  billBreakdown: {
    itemTotal: number;
    deliveryFee: number;
    platformFee: number;
    discount?: number;
    couponCode?: string;
    couponDiscountPercentage?: number;
    totalPaid: number;
  };
  rawItems: any[];
  isPaid?: boolean;
  paymentMethod?: string;
  taxBreakdown?: any;
  taxMode?: string;
  productTaxRate?: number;
  deliveryTaxRate?: number;
  deliveryCharge?: number;
  seller?: any;
  appliedCoupon?: any;
  rawOrder?: any;
  refund?: {
    id: string;
    status: string;
    amount: number;
    reason?: string;
    adminNote?: string;
    transactionId?: string;
    updatedAt?: string;
    createdAt?: string;
  } | null;
  review?: {
    id: string;
    rating: number;
    comment?: string | null;
    createdAt?: string;
    itemRatings?: Array<{
      id?: string;
      foodItemId: string;
      rating: number;
      comment?: string | null;
    }>;
  } | null;
}

export interface RoomBookingData {
  id: string;
  bookingRef: string;
  roomId: string;
  roomTitle: string;
  hostName: string;
  city: string;
  locality: string;
  checkInDate: string;
  checkOutDate: string;
  checkInFormatted: string;
  checkOutFormatted: string;
  nights: number;
  capacity: number;
  totalAmount: number;
  status: "CONFIRMED" | "PENDING" | "CANCELLED";
  rawStatus: string;
  isPaid: boolean;
  paymentMethod: string;
  imageUrl: string;
  hostPhone?: string;
  description?: string;
  createdAt: string;
}

type MainCategory = "FOODS" | "ROOMS";
type FoodFilterType = "ALL" | "ONGOING" | "COMPLETED" | "CANCELLED";
type RoomFilterType = "ALL" | "CONFIRMED" | "PENDING" | "CANCELLED";

function getOrderStepIndex(rawStatus: string, partner?: any): number {
  const s = (rawStatus || "").toUpperCase();
  switch (s) {
    case "PENDING":
    case "PLACED":
      return 0; // Placed & Waiting for seller confirmation
    case "ACCEPTED":
    case "CONFIRMED":
    case "PREPARING":
      return 1;
    case "PICKED_UP":
    case "OUT_FOR_DELIVERY":
      return 2; // On the way
    case "DELIVERED":
    case "COMPLETED":
      return 3; // Delivered done
    default:
      return 0;
  }
}

function computeLiveArrivingIn(
  rawStatus: string,
  timerStartedAt?: string | null,
  delayMinutes?: number,
  nowMs: number = Date.now()
): string {
  const s = (rawStatus || "PENDING").toUpperCase();
  if (s === "DELIVERED") return "Delivered";
  if (s === "CANCELLED" || s === "REJECTED") return "Cancelled";

  const delay = Math.max(0, Number(delayMinutes) || 0);
  const startedMs = timerStartedAt ? new Date(timerStartedAt).getTime() : nowMs;
  const elapsedMinutes = !isNaN(startedMs) ? Math.max(0, Math.floor((nowMs - startedMs) / 60000)) : 0;

  // Base window starts at 20-25 mins, automatically reduces every minute, and adds any delivery partner delay
  const remMin = 20 + delay - elapsedMinutes;
  const remMax = 25 + delay - elapsedMinutes;

  if (remMax < 1) {
    return "Delayed";
  }

  if (remMin >= 1) {
    return `${remMin}-${remMax} mins`;
  }

  return `${remMax} ${remMax === 1 ? "min" : "mins"}`;
}

function parseOrderFromDb(o: any): OrderItemData {
  let parsedItems: any[] = [];
  try {
    const raw = typeof o.items === "string" ? JSON.parse(o.items) : o.items;
    if (Array.isArray(raw)) {
      parsedItems = raw;
    }
  } catch (e) {
    parsedItems = [];
  }

  const firstItem = parsedItems[0] || {};
  const totalCount = parsedItems.reduce((acc, it) => acc + (it.quantity || it.qty || 1), 0);
  const dishName = firstItem.name || "Food Order";
  const itemCountText = `${totalCount} Item${totalCount > 1 ? "s" : ""}`;
  const itemSummary = `${dishName} • ${itemCountText}`;

  const itemsDetail = parsedItems.length > 0
    ? parsedItems.map((it) => `${it.quantity || it.qty || 1}x ${it.name}`).join(", ")
    : "Fresh culinary preparation";

  // Delivery partner details - strictly real data, no fake fallbacks
  const dp = o.deliveryPerson;
  const partner = dp
    ? {
        name: dp.name || "Delivery Partner",
        avatar: dp.avatar || "",
        phone: dp.phone || "",
        vehicleType: dp.vehicleType || "",
        vehicleNumber: dp.vehicleNumber || "",
      }
    : null;

  const rawStatus = (o.status || "PENDING").toUpperCase();
  const deliveryTimerStartedAt = o.deliveryTimerStartedAt || o.createdAt || o.updatedAt || new Date().toISOString();
  const deliveryDelayMinutes = Number(o.deliveryDelayMinutes) || 0;

  let status: "ONGOING" | "DELIVERED" | "CANCELLED" = "ONGOING";
  let statusDisplay = "Out for Delivery";
  let arrivingIn = computeLiveArrivingIn(rawStatus, deliveryTimerStartedAt, deliveryDelayMinutes);

  if (rawStatus === "DELIVERED") {
    status = "DELIVERED";
    statusDisplay = "Delivered";
    arrivingIn = "Delivered";
  } else if (rawStatus === "CANCELLED" || rawStatus === "REJECTED") {
    status = "CANCELLED";
    statusDisplay = rawStatus === "REJECTED" ? "Rejected" : "Cancelled";
    arrivingIn = "Cancelled";
  } else {
    status = "ONGOING";
    if (rawStatus === "PENDING" || rawStatus === "PLACED") {
      statusDisplay = "Waiting for confirmation by seller";
    } else if (rawStatus === "ACCEPTED" || rawStatus === "CONFIRMED") {
      statusDisplay = "Order Confirmed";
    } else if (rawStatus === "PREPARING") {
      statusDisplay = "Preparing Food";
    } else if (rawStatus === "PICKED_UP" || rawStatus === "OUT_FOR_DELIVERY") {
      statusDisplay = "On the way";
    }
  }

  const rawDate = o.createdAt ? new Date(o.createdAt) : new Date();
  const orderDate = `${rawDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} • ${rawDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

  const updatedDate = o.updatedAt ? new Date(o.updatedAt) : rawDate;
  const deliveredTime = `${updatedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })}, ${updatedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}`;

  const imageUrl =
    firstItem.image ||
    o.seller?.imageUrl ||
    "/images/places/place-biryani.png";

  const vendorName =
    o.seller?.restaurantName ||
    o.seller?.businessName ||
    o.seller?.user?.name ||
    "Chef Anjali's Gourmet Kitchen";

  const calc = getOrderBreakdown(o);
  const itemTotal = calc.productGross;
  const deliveryFee = calc.deliveryGross;
  const platformFee = 0;
  const discount = calc.productDiscount;
  const totalPaid = calc.grandTotal;
  const couponCode = o.appliedCoupon?.code || (o.appliedCouponId ? "COUPON" : undefined);
  const couponDiscountPercentage = o.appliedCoupon?.discountPercentage;

  return {
    id: o.id,
    orderId: (o.id || "").slice(0, 8).toUpperCase(),
    vendorName,
    dishName,
    itemCountText,
    itemSummary,
    itemsDetail,
    price: totalPaid,
    orderDate,
    status,
    rawStatus,
    statusDisplay,
    deliveredLabel: (status === "CANCELLED" || rawStatus === "CANCELLED" || rawStatus === "REJECTED")
      ? ((o.cancelledBy === "USER" || (o.refund?.reason && /cancelled by (customer|user|you)/i.test(o.refund.reason)))
          ? "Order cancelled by you"
          : "Seller has not confirmed your order")
      : "Delivered",
    cancelledBy: o.cancelledBy || ((o.refund?.reason && /cancelled by (customer|user|you)/i.test(o.refund.reason)) ? "USER" : null),
    cancellationReason: o.cancellationReason || null,
    deliveredTime,
    arrivingIn,
    deliveryTimerStartedAt,
    deliveryDelayMinutes,
    imageUrl,
    partner,
    billBreakdown: {
      itemTotal,
      deliveryFee,
      platformFee,
      discount,
      couponCode,
      couponDiscountPercentage,
      totalPaid,
    },
    rawItems: parsedItems,
    review: o.review || null,
    isPaid: !!o.isPaid,
    paymentMethod: o.paymentMethod || "COD",
    taxBreakdown: o.taxBreakdown,
    taxMode: o.taxMode || o.seller?.taxMode,
    productTaxRate: typeof o.productTaxRate === "number" ? o.productTaxRate : undefined,
    deliveryTaxRate: typeof o.deliveryTaxRate === "number" ? o.deliveryTaxRate : undefined,
    deliveryCharge: typeof o.deliveryCharge === "number" ? o.deliveryCharge : undefined,
    seller: o.seller,
    appliedCoupon: o.appliedCoupon,
    rawOrder: o,
    refund: o.refund
      ? {
          ...o.refund,
          amount:
            typeof o.refund.amount === "number"
              ? o.refund.amount
              : o.refund.amount !== undefined && o.refund.amount !== null && !isNaN(Number(o.refund.amount))
              ? Number(o.refund.amount)
              : totalPaid,
        }
      : null,
  };
}

function parseBookingFromDb(b: any): RoomBookingData {
  const room = b.room || {};
  const seller = room.seller || {};
  const hostUser = seller.user || {};
  const hostName = seller.restaurantName || hostUser.name || "Property Host";
  const city = hostUser.city || "Pune";
  const locality = seller.addressLocality || "Kothrud";

  let imgUrl = "/images/places/place-biryani.png";
  if (room.images) {
    try {
      const parsed = typeof room.images === "string" ? JSON.parse(room.images) : room.images;
      if (Array.isArray(parsed) && parsed[0]) imgUrl = parsed[0];
      else if (typeof room.images === "string" && room.images.startsWith("http")) imgUrl = room.images;
    } catch {
      if (typeof room.images === "string" && room.images.startsWith("http")) imgUrl = room.images;
    }
  }

  const sDate = b.startDate ? new Date(b.startDate) : new Date();
  const eDate = b.endDate ? new Date(b.endDate) : new Date(Date.now() + 86400000);
  const msPerDay = 1000 * 60 * 60 * 24;
  const nights = Math.max(1, Math.round((eDate.getTime() - sDate.getTime()) / msPerDay));

  const checkInFormatted = sDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const checkOutFormatted = eDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const rawStatus = (b.status || "PENDING").toUpperCase();
  let status: "CONFIRMED" | "PENDING" | "CANCELLED" = "PENDING";
  if (rawStatus === "CONFIRMED" || rawStatus === "COMPLETED") status = "CONFIRMED";
  else if (rawStatus === "CANCELLED" || rawStatus === "REJECTED") status = "CANCELLED";

  return {
    id: b.id,
    bookingRef: `BK-${(b.id || "").slice(0, 6).toUpperCase()}`,
    roomId: b.roomId || room.id,
    roomTitle: room.title || "Deluxe Living Room",
    hostName,
    city,
    locality,
    checkInDate: b.startDate,
    checkOutDate: b.endDate,
    checkInFormatted,
    checkOutFormatted,
    nights,
    capacity: room.capacity || 1,
    totalAmount: Number(b.totalAmount || (room.price ? room.price * nights : 2500)),
    status,
    rawStatus,
    isPaid: Boolean(b.isPaid),
    paymentMethod: b.paymentMethod || "COD",
    imageUrl: imgUrl,
    hostPhone: hostUser.phone || seller.phone || "+91 98765 43210",
    description: room.description || "Comfortable accommodation with modern amenities.",
    createdAt: b.createdAt,
  };
}

function findMatchingOrder(orderList: OrderItemData[], idToMatch: string): OrderItemData | undefined {
  if (!idToMatch || !orderList || orderList.length === 0) return undefined;
  const norm = idToMatch.toLowerCase().trim();
  return orderList.find((o) => {
    const oId = (o.id || "").toLowerCase();
    const oOrderId = (o.orderId || "").toLowerCase();
    return (
      oId === norm ||
      oOrderId === norm ||
      oId.endsWith(norm) ||
      oId.startsWith(norm) ||
      oOrderId.endsWith(norm) ||
      oOrderId.startsWith(norm)
    );
  });
}

function getOrderSearchableText(order: OrderItemData): string {
  const parts: string[] = [
    order.id || "",
    order.orderId || "",
    `#${order.orderId || ""}`,
    order.vendorName || "",
    order.dishName || "",
    order.itemSummary || "",
    order.itemsDetail || "",
    order.statusDisplay || "",
  ];

  if (Array.isArray(order.rawItems)) {
    for (const item of order.rawItems) {
      if (!item) continue;
      if (item.name) parts.push(item.name);
      if (item.title) parts.push(item.title);
      if (item.foodItem?.name) parts.push(item.foodItem.name);
      if (item.foodItemName) parts.push(item.foodItemName);
      if (item.id) parts.push(String(item.id));
      if (item.foodItemId) parts.push(String(item.foodItemId));
      if (item.itemId) parts.push(String(item.itemId));
      if (item.foodItem?.id) parts.push(String(item.foodItem.id));
    }
  }

  return parts.join(" ").toLowerCase();
}

function matchesOrderSearch(order: OrderItemData, query: string): boolean {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const searchable = getOrderSearchableText(order);
  const qNoHash = q.replace(/^#/, "");

  if (searchable.includes(q) || searchable.includes(qNoHash)) {
    return true;
  }

  const tokens = qNoHash.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    return tokens.every((token) => searchable.includes(token));
  }

  return false;
}

function getBookingSearchableText(booking: RoomBookingData): string {
  const parts: string[] = [
    booking.id || "",
    booking.bookingRef || "",
    booking.roomId || "",
    booking.roomTitle || "",
    booking.hostName || "",
    booking.city || "",
    booking.locality || "",
    booking.description || "",
    booking.status || "",
  ];
  return parts.join(" ").toLowerCase();
}

function matchesBookingSearch(booking: RoomBookingData, query: string): boolean {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const searchable = getBookingSearchableText(booking);
  const qNoHash = q.replace(/^#/, "");

  if (searchable.includes(q) || searchable.includes(qNoHash)) {
    return true;
  }

  const tokens = qNoHash.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    return tokens.every((token) => searchable.includes(token));
  }

  return false;
}

export default function MyOrdersView() {
  const { isRoomEnabled } = useRoomModule();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = isRoomEnabled && (searchParams?.get("category") === "rooms" || searchParams?.get("tab") === "rooms") ? "ROOMS" : "FOODS";

  const { data: session, status: authStatus } = useSession();
  const { cartItems, addToCart, addMultipleToCart } = useCart();
  const hasTriggeredReorderRef = useRef<string | null>(null);
  const handledInitialOrderIdRef = useRef<string | null>(null);

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: ReorderModalType;
    sellerName?: string;
    sellerId?: string;
    currentCartSellerName?: string;
    availableItems?: ReorderItemInfo[];
    unavailableItems?: ReorderItemInfo[];
    unavailableAddons?: UnavailableAddonInfo[];
    rawAvailableItems?: CartItem[];
    errorMessage?: string;
  }>({
    isOpen: false,
    type: "ERROR",
  });

  const [pendingOrderForReorder, setPendingOrderForReorder] = useState<OrderItemData | null>(null);
  const [isReorderValidating, setIsReorderValidating] = useState(false);

  const [mainCategory, setMainCategory] = useState<MainCategory>(initialTab);

  useEffect(() => {
    if (!isRoomEnabled && mainCategory === "ROOMS") {
      setMainCategory("FOODS");
    }
  }, [isRoomEnabled, mainCategory]);
  const [orders, setOrders] = useState<OrderItemData[]>([]);
  const [bookings, setBookings] = useState<RoomBookingData[]>([]);
  const [loading, setLoading] = useState(true);

  // Sub-filter states
  const [foodFilter, setFoodFilter] = useState<FoodFilterType>("ALL");
  const [roomFilter, setRoomFilter] = useState<RoomFilterType>("ALL");

  // Pagination states (5 items per page)
  const PAGE_SIZE = 5;
  const [orderPage, setOrderPage] = useState(1);
  const [bookingPage, setBookingPage] = useState(1);

  // Search query state (synced with URL query/search params & global navbar search events)
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    return searchParams?.get("query") || searchParams?.get("search") || "";
  });

  useEffect(() => {
    const q = searchParams?.get("query") || searchParams?.get("search") || "";
    setSearchQuery(q);
  }, [searchParams]);

  useEffect(() => {
    const handleGlobalSearch = (e: any) => {
      const q = typeof e.detail === "string" ? e.detail : (e.detail?.query ?? "");
      setSearchQuery(q);
    };
    window.addEventListener("global-navbar-search", handleGlobalSearch);
    return () => {
      window.removeEventListener("global-navbar-search", handleGlobalSearch);
    };
  }, []);

  // Reset pagination to page 1 on filter, tab, or search query change
  useEffect(() => {
    setOrderPage(1);
  }, [foodFilter, mainCategory, searchQuery]);

  useEffect(() => {
    setBookingPage(1);
  }, [roomFilter, mainCategory, searchQuery]);

  // Selected item states
  const [selectedOrder, setSelectedOrder] = useState<OrderItemData | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<RoomBookingData | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSidebarHighlighted, setIsSidebarHighlighted] = useState(false);
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      if (window.innerWidth > 960) {
        setIsSidebarOpen(true);
      }
    };

    if (window.innerWidth <= 960) {
      setIsSidebarOpen(false);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      // 1. Fetch Food Orders
      const orderRes = await fetchApi("/api/user/orders");
      if (orderRes.ok) {
        const data = await orderRes.json();
        const list = data.data || data || [];
        if (Array.isArray(list)) {
          const mapped = list.map(parseOrderFromDb);
          setOrders(mapped);
          setSelectedOrder((prev) => {
            const queryOrderId = searchParams?.get("orderId");
            if (queryOrderId) {
              const matchedFromQuery = findMatchingOrder(mapped, queryOrderId);
              if (matchedFromQuery) return matchedFromQuery;
            }
            if (!prev && mapped.length > 0) {
              const ongoing = mapped.find((m) => m.status === "ONGOING");
              return ongoing || mapped[0];
            }
            if (prev) {
              const updated = mapped.find((m) => m.id === prev.id);
              return updated || prev;
            }
            return mapped[0] || null;
          });
        }
      }

      // 2. Fetch Room Bookings only when Room module is enabled
      if (isRoomEnabled) {
        const bookRes = await fetchApi("/api/user/bookings");
        if (bookRes.ok) {
          const bData = await bookRes.json();
          const bList = bData.data || bData || [];
          if (Array.isArray(bList)) {
            const mappedBookings = bList.map(parseBookingFromDb);
            setBookings(mappedBookings);
            setSelectedBooking((prev) => {
              if (!prev && mappedBookings.length > 0) {
                return mappedBookings[0];
              }
              if (prev) {
                const updated = mappedBookings.find((b) => b.id === prev.id);
                return updated || prev;
              }
              return mappedBookings[0] || null;
            });
          }
        }
      }
    } catch (err) {
      console.error("Failed to load user orders & bookings:", err);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authStatus === "authenticated") {
      loadData(true);
    } else if (authStatus === "unauthenticated") {
      setLoading(false);
      setOrders([]);
      setBookings([]);
    }
  }, [authStatus, loadData]);

  // Real-time SSE stream replaces 4s auto-polling
  useRealtimeStream({
    url: "/api/user/orders/stream",
    enabled: authStatus === "authenticated",
    onOrder: () => {
      loadData(false);
    },
  });

  // Counts
  const ongoingOrdersCount = useMemo(() => {
    return orders.filter((o) => o.status === "ONGOING").length;
  }, [orders]);

  const activeBookingsCount = useMemo(() => {
    return bookings.filter((b) => b.status === "CONFIRMED" || b.status === "PENDING").length;
  }, [bookings]);

  // Filtered Food Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (foodFilter === "ONGOING" && order.status !== "ONGOING") return false;
      if (foodFilter === "COMPLETED" && order.status !== "DELIVERED") return false;
      if (foodFilter === "CANCELLED" && order.status !== "CANCELLED") return false;
      return matchesOrderSearch(order, searchQuery);
    });
  }, [orders, foodFilter, searchQuery]);

  // Paginated Food Orders (5 items per page)
  const totalOrderPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, orderPage]);

  // Keep selected order in sync with search results
  useEffect(() => {
    if (filteredOrders.length > 0) {
      if (!selectedOrder || !filteredOrders.some((o) => o.id === selectedOrder.id)) {
        setSelectedOrder(filteredOrders[0]);
      }
    } else {
      setSelectedOrder(null);
    }
  }, [filteredOrders]);

  // Filtered Room Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      if (roomFilter === "CONFIRMED" && booking.status !== "CONFIRMED") return false;
      if (roomFilter === "PENDING" && booking.status !== "PENDING") return false;
      if (roomFilter === "CANCELLED" && booking.status !== "CANCELLED") return false;
      return matchesBookingSearch(booking, searchQuery);
    });
  }, [bookings, roomFilter, searchQuery]);

  // Paginated Room Bookings (5 items per page)
  const totalBookingPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const paginatedBookings = useMemo(() => {
    const start = (bookingPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, bookingPage]);

  // Keep selected booking in sync with search results
  useEffect(() => {
    if (filteredBookings.length > 0) {
      if (!selectedBooking || !filteredBookings.some((b) => b.id === selectedBooking.id)) {
        setSelectedBooking(filteredBookings[0]);
      }
    } else {
      setSelectedBooking(null);
    }
  }, [filteredBookings]);

  const getPageNumbers = (currentPage: number, totalPages: number): (number | string)[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | string)[] = [];
    if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, "...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
    }
    return pages;
  };

  const renderPagination = (
    currentPage: number,
    totalPages: number,
    totalItems: number,
    onPageChange: (page: number) => void,
    itemLabel: string
  ) => {
    if (totalItems <= PAGE_SIZE) return null;

    const startIdx = (currentPage - 1) * PAGE_SIZE + 1;
    const endIdx = Math.min(currentPage * PAGE_SIZE, totalItems);
    const pageNumbers = getPageNumbers(currentPage, totalPages);

    return (
      <div className={styles.paginationContainer}>
        <div className={styles.paginationInfo}>
          Showing <span className={styles.paginationHighlight}>{startIdx}–{endIdx}</span> of{" "}
          <span className={styles.paginationHighlight}>{totalItems}</span> {itemLabel}
        </div>

        <div className={styles.paginationControls}>
          <button
            type="button"
            className={`${styles.pageNavBtn} ${currentPage === 1 ? styles.pageNavBtnDisabled : ""}`}
            onClick={() => {
              if (currentPage > 1) {
                onPageChange(currentPage - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <div className={styles.pageNumbersList}>
            {pageNumbers.map((p, idx) => {
              if (typeof p === "string") {
                return (
                  <span key={`ellipsis-${idx}`} className={styles.pageEllipsis}>
                    {p}
                  </span>
                );
              }
              const isActive = p === currentPage;
              return (
                <button
                  key={`page-${p}`}
                  type="button"
                  className={`${styles.pageNumberBtn} ${isActive ? styles.pageNumberBtnActive : ""}`}
                  onClick={() => {
                    onPageChange(p);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  {p}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`${styles.pageNavBtn} ${currentPage === totalPages ? styles.pageNavBtnDisabled : ""}`}
            onClick={() => {
              if (currentPage < totalPages) {
                onPageChange(currentPage + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  };

  const handleCopyId = (id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSelectOrder = (order: OrderItemData) => {
    setSelectedOrder({ ...order });
    setIsSidebarOpen(true);

    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("orderId", order.orderId || order.id);
        window.history.replaceState(null, "", url.toString());
      } catch {
        // ignore url errors
      }
    }

    setIsSidebarHighlighted(false);
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    setTimeout(() => {
      setIsSidebarHighlighted(true);
      highlightTimeoutRef.current = setTimeout(() => {
        setIsSidebarHighlighted(false);
      }, 1600);
    }, 20);

    setTimeout(() => {
      const sidebarEl = document.getElementById("my-orders-tracking-sidebar");
      if (sidebarEl) {
        sidebarEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleSelectBooking = (booking: RoomBookingData) => {
    setSelectedBooking({ ...booking });
    setIsSidebarOpen(true);

    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("bookingId", booking.bookingRef || booking.id);
        window.history.replaceState(null, "", url.toString());
      } catch {
        // ignore url errors
      }
    }

    setIsSidebarHighlighted(false);
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    setTimeout(() => {
      setIsSidebarHighlighted(true);
      highlightTimeoutRef.current = setTimeout(() => {
        setIsSidebarHighlighted(false);
      }, 1600);
    }, 20);

    setTimeout(() => {
      const sidebarEl = document.getElementById("my-orders-tracking-sidebar");
      if (sidebarEl) {
        sidebarEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleFoodFilterChange = (filter: FoodFilterType) => {
    setFoodFilter(filter);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("orderId")) {
          url.searchParams.delete("orderId");
          window.history.replaceState(null, "", url.toString());
        }
      } catch {
        // ignore
      }
      if (window.innerWidth <= 960) {
        setIsSidebarOpen(false);
      }
    }
  };

  const handleRoomFilterChange = (filter: RoomFilterType) => {
    setRoomFilter(filter);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("bookingId")) {
          url.searchParams.delete("bookingId");
          window.history.replaceState(null, "", url.toString());
        }
      } catch {
        // ignore
      }
      if (window.innerWidth <= 960) {
        setIsSidebarOpen(false);
      }
    }
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        let changed = false;
        if (url.searchParams.has("orderId")) {
          url.searchParams.delete("orderId");
          changed = true;
        }
        if (url.searchParams.has("bookingId")) {
          url.searchParams.delete("bookingId");
          changed = true;
        }
        if (changed) {
          window.history.replaceState(null, "", url.toString());
        }
      } catch {
        // ignore
      }
    }
  };

  const handleReorder = async (order: OrderItemData) => {
    setPendingOrderForReorder(order);
    setIsReorderValidating(true);
    try {
      const res = await fetchApi("/api/user/orders/validate-reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });

      const json = await res.json();
      const data = json.data !== undefined ? json.data : json;

      if (!res.ok || json.success === false) {
        setModalState({
          isOpen: true,
          type: "ERROR",
          errorMessage: data?.message || json?.error || "Unable to validate order for reorder. Please try again.",
        });
        return;
      }

      // Check 1: Kitchen offline
      if (data.sellerOnline === false) {
        setModalState({
          isOpen: true,
          type: "OFFLINE",
          sellerName: data.sellerName || order.vendorName,
          sellerId: data.sellerId,
        });
        return;
      }

      // Check 2: No items available
      if (!data.availableItems || data.availableItems.length === 0) {
        setModalState({
          isOpen: true,
          type: "ALL_UNAVAILABLE",
          sellerName: data.sellerName || order.vendorName,
          sellerId: data.sellerId,
          unavailableItems: data.unavailableItems || [],
        });
        return;
      }

      // Check 3: Partial items available (out of stock / unavailable items)
      if (data.unavailableItems && data.unavailableItems.length > 0) {
        setModalState({
          isOpen: true,
          type: "PARTIAL",
          sellerName: data.sellerName || order.vendorName,
          sellerId: data.sellerId,
          availableItems: data.availableItems,
          unavailableItems: data.unavailableItems,
          unavailableAddons: data.unavailableAddons || [],
          rawAvailableItems: data.availableItems,
        });
        return;
      }

      // Check 3b: Unavailable add-ons detected (deleted by seller)
      if (data.hasUnavailableAddons || (data.unavailableAddons && data.unavailableAddons.length > 0)) {
        setModalState({
          isOpen: true,
          type: "UNAVAILABLE_ADDONS",
          sellerName: data.sellerName || order.vendorName,
          sellerId: data.sellerId,
          availableItems: data.availableItems,
          unavailableItems: data.unavailableItems || [],
          unavailableAddons: data.unavailableAddons || [],
          rawAvailableItems: data.availableItems,
        });
        return;
      }

      // Check 4: Full reorder available - check for cart kitchen conflict
      const targetSellerId = data.sellerId;
      if (cartItems.length > 0 && cartItems[0].sellerId && targetSellerId && cartItems[0].sellerId !== targetSellerId) {
        setModalState({
          isOpen: true,
          type: "CART_CONFLICT",
          sellerName: data.sellerName || order.vendorName,
          sellerId: data.sellerId,
          currentCartSellerName: cartItems[0].sellerName || "another kitchen",
          availableItems: data.availableItems,
          rawAvailableItems: data.availableItems,
        });
        return;
      }

      // Everything is available with live prices: Show Confirmation Dialog with live pricing
      setModalState({
        isOpen: true,
        type: "CONFIRM",
        sellerName: data.sellerName || order.vendorName,
        sellerId: data.sellerId,
        availableItems: data.availableItems,
        rawAvailableItems: data.availableItems,
      });
    } catch (err: any) {
      console.error("Reorder validation error:", err);
      // Fallback
      if (order.rawItems && order.rawItems.length > 0) {
        const items: ReorderItemInfo[] = order.rawItems.map((item: any) => ({
          id: item.foodItemId || item.id,
          name: item.name || "Food Item",
          quantity: item.quantity || item.qty || 1,
          price: item.price,
          selectedAddons: item.selectedAddons || item.addons,
          basePrice: item.basePrice || item.price,
          addonsTotal: item.addonsTotal || 0,
        }));
        setModalState({
          isOpen: true,
          type: "CONFIRM",
          sellerName: order.vendorName,
          sellerId: order.vendorName,
          availableItems: items,
          rawAvailableItems: order.rawItems.map((item) => ({
            id: item.id || `reorder-${item.name}`,
            foodItemId: item.foodItemId || item.id,
            name: item.name || "Delicious Meal",
            price: item.price || 199,
            quantity: item.quantity || item.qty || 1,
            sellerId: item.sellerId || "k-1",
            sellerName: order.vendorName,
            image: item.imageUrl || item.image || order.imageUrl,
            imageUrl: item.imageUrl || item.image || order.imageUrl,
            selectedAddons: item.selectedAddons || item.addons,
            basePrice: item.basePrice || item.price,
            addonsTotal: item.addonsTotal || 0,
          })),
        });
      } else {
        setModalState({
          isOpen: true,
          type: "ERROR",
          errorMessage: "Failed to validate order for reorder. Please try again.",
        });
      }
    } finally {
      setIsReorderValidating(false);
    }
  };

  const handleExecuteReorder = () => {
    const itemsToAdd = modalState.rawAvailableItems || modalState.availableItems;
    if (itemsToAdd && itemsToAdd.length > 0) {
      setModalState((prev) => ({ ...prev, isOpen: false }));
      addMultipleToCart(itemsToAdd as any, false);
      router.push("/cart");
    } else if (pendingOrderForReorder) {
      setModalState((prev) => ({ ...prev, isOpen: false }));
      router.push("/explore-desktop");
    }
  };

  const handleConfirmClearAndReorder = () => {
    if (modalState.rawAvailableItems && modalState.rawAvailableItems.length > 0) {
      addMultipleToCart(modalState.rawAvailableItems, true);
      setModalState((prev) => ({ ...prev, isOpen: false }));
      router.push("/cart");
    }
  };

  const handleConfirmPartialReorder = () => {
    if (!modalState.rawAvailableItems || modalState.rawAvailableItems.length === 0) return;

    const targetSellerId = modalState.sellerId;
    if (cartItems.length > 0 && cartItems[0].sellerId && targetSellerId && cartItems[0].sellerId !== targetSellerId) {
      setModalState((prev) => ({
        ...prev,
        type: "CART_CONFLICT",
        currentCartSellerName: cartItems[0].sellerName || "another kitchen",
      }));
      return;
    }

    addMultipleToCart(modalState.rawAvailableItems, false);
    setModalState((prev) => ({ ...prev, isOpen: false }));
    router.push("/cart");
  };

  const handleExploreOtherKitchens = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    router.push("/explore-desktop");
  };

  // Handle direct navigation to a specific order from notifications or query params
  useEffect(() => {
    const queryOrderId = searchParams?.get("orderId");
    if (!queryOrderId || orders.length === 0) return;
    if (handledInitialOrderIdRef.current === queryOrderId) return;
    handledInitialOrderIdRef.current = queryOrderId;

    const matched = findMatchingOrder(orders, queryOrderId);

    if (matched) {
      setMainCategory("FOODS");
      setSelectedOrder(matched);
      setIsSidebarOpen(true);

      // Adjust food filter if current filter hides the selected order
      setFoodFilter((currFilter) => {
        if (currFilter !== "ALL") {
          if (
            (currFilter === "ONGOING" && matched.status !== "ONGOING") ||
            (currFilter === "COMPLETED" && matched.status !== "DELIVERED") ||
            (currFilter === "CANCELLED" && matched.status !== "CANCELLED")
          ) {
            return "ALL";
          }
        }
        return currFilter;
      });

      // Ensure the pagination page containing this order is active
      const idx = orders.findIndex((o) => o.id === matched.id);
      if (idx !== -1) {
        const targetPage = Math.floor(idx / PAGE_SIZE) + 1;
        setOrderPage(targetPage);
      }

      // Smooth scroll to the order card in the list
      if (typeof window !== "undefined") {
        setTimeout(() => {
          const cardEl = document.getElementById(`order-card-${matched.id}`);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 150);
      }

      // Auto-trigger reorder validation when initiated from a notification with action=reorder
      const queryAction = searchParams?.get("action");
      if (queryAction === "reorder" && hasTriggeredReorderRef.current !== matched.id) {
        hasTriggeredReorderRef.current = matched.id;
        handleReorder(matched);
      }
    }
  }, [searchParams, orders]);

  // Rating / Review Modal State
  const [ratingModalOrder, setRatingModalOrder] = useState<OrderItemData | null>(null);
  const [overallRating, setOverallRating] = useState<number>(5);
  const [hoverOverallRating, setHoverOverallRating] = useState<number>(0);
  const [overallComment, setOverallComment] = useState<string>("");
  const [itemRatings, setItemRatings] = useState<
    Record<string, { name: string; rating: number; hoverRating?: number; comment: string; image?: string; qty?: number }>
  >({});
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string>("");
  const [existingReview, setExistingReview] = useState<any | null>(null);
  const [isReviewSuccess, setIsReviewSuccess] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Order Cancellation States
  const [cancelModalOrder, setCancelModalOrder] = useState<OrderItemData | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCancelOrder = async (reason: string, customComment?: string) => {
    if (!cancelModalOrder) return;
    const order = cancelModalOrder;
    setCancellingOrderId(order.id);
    setCancelError(null);
    try {
      const res = await fetchApi(`/api/user/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, comment: customComment }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || (json && json.success === false)) {
        const errorMsg = json?.message || json?.error || "Failed to cancel order. Please try again.";
        const isAlreadyCancelled =
          typeof errorMsg === "string" &&
          (errorMsg.toLowerCase().includes("cannot cancel order in cancelled state") ||
            errorMsg.toLowerCase().includes("already cancelled"));

        if (isAlreadyCancelled) {
          const updatedCancelledOrder: OrderItemData = {
            ...order,
            status: "CANCELLED",
            rawStatus: "CANCELLED",
            statusDisplay: "Cancelled",
            deliveredLabel: "Order cancelled by you",
            cancelledBy: "USER",
            cancellationReason: reason || "Cancelled by user",
            deliveredTime: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
            arrivingIn: "Cancelled",
          };

          setOrders((prev) =>
            prev.map((o) => (o.id === order.id ? updatedCancelledOrder : o))
          );

          if (selectedOrder?.id === order.id) {
            setSelectedOrder(updatedCancelledOrder);
          }

          setCancelError(null);
          showToast("Your order is already cancelled.");
          return true;
        }

        setCancelError(errorMsg);
        throw new Error(errorMsg);
      }

      const refundData = json?.data?.refund || (
        order.price === 0
          ? {
              id: `ref_${order.id}`,
              status: "PROCESSED",
              amount: 0,
              reason: "100% discount coupon applied (₹0 paid by customer). No refund required.",
            }
          : (order.refund || {
              id: `ref_${order.id}`,
              status: "PENDING",
              amount: order.price,
              reason: "Cancelled paid order submitted for admin refund processing.",
            })
      );

      // Update state locally
      const updatedCancelledOrder: OrderItemData = {
        ...order,
        status: "CANCELLED",
        rawStatus: "CANCELLED",
        statusDisplay: "Cancelled",
        deliveredLabel: "Order cancelled by you",
        cancelledBy: "USER",
        cancellationReason: reason || "Cancelled by user",
        deliveredTime: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
        arrivingIn: "Cancelled",
        refund: refundData,
      };

      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? updatedCancelledOrder : o))
      );

      if (selectedOrder?.id === order.id) {
        setSelectedOrder(updatedCancelledOrder);
      }

      setCancelError(null);
      showToast("You have successfully cancelled your order.");
      loadData();
      return true;
    } catch (err: any) {
      console.error("Cancel order error:", err);
      throw err;
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleExploreSellerMenu = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (modalState.sellerId) {
      router.push(`/restaurant/${modalState.sellerId}`);
    } else {
      router.push("/explore-desktop");
    }
  };

  const handleRateOrder = async (order: OrderItemData) => {
    if (order.status !== "DELIVERED") {
      showToast("You can rate your order once it has been delivered.");
      return;
    }

    setRatingModalOrder(order);
    setOverallRating(order.review?.rating || 5);
    setHoverOverallRating(0);
    setOverallComment(order.review?.comment || "");
    setReviewError("");
    setIsReviewSuccess(false);

    // Populate item ratings
    const initialItemRatings: Record<string, { name: string; rating: number; hoverRating?: number; comment: string; image?: string; qty?: number }> = {};
    const rawItems = order.rawItems || [];
    rawItems.forEach((item: any) => {
      const itemId = item.foodItemId || (typeof item.id === "string" && item.id.includes("_") ? item.id.split("_")[0] : item.id);
      if (itemId) {
        const existingItem = order.review?.itemRatings?.find((ir: any) => ir.foodItemId === itemId);
        initialItemRatings[itemId] = {
          name: item.name || "Food Item",
          rating: existingItem?.rating || 5,
          hoverRating: 0,
          comment: existingItem?.comment || "",
          image: item.imageUrl || item.image || "/images/places/place-pizza.png",
          qty: item.quantity || item.qty || 1,
        };
      }
    });
    setItemRatings(initialItemRatings);

    if (order.review) {
      setExistingReview(order.review);
    } else {
      setExistingReview(null);
      // Fetch latest review from backend if available
      try {
        const res = await fetchApi(`/api/user/orders/${order.id}/review`);
        if (res.ok) {
          const json = await res.json();
          const found = json.data?.review || json.review;
          if (found) {
            setExistingReview(found);
            setOverallRating(found.rating || 5);
            setOverallComment(found.comment || "");
            if (found.itemRatings && Array.isArray(found.itemRatings)) {
              setItemRatings((prev) => {
                const next = { ...prev };
                found.itemRatings.forEach((ir: any) => {
                  if (next[ir.foodItemId]) {
                    next[ir.foodItemId].rating = ir.rating;
                    next[ir.foodItemId].comment = ir.comment || "";
                  }
                });
                return next;
              });
            }
          }
        }
      } catch {
        // Silently continue
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingModalOrder) return;

    setIsSubmittingReview(true);
    setReviewError("");

    try {
      const itemsPayload = Object.keys(itemRatings).map((foodItemId) => ({
        foodItemId,
        rating: itemRatings[foodItemId].rating,
        comment: itemRatings[foodItemId].comment || null,
      }));

      const res = await fetchApi(`/api/user/orders/${ratingModalOrder.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: overallRating,
          comment: overallComment,
          itemRatings: itemsPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.message || data.error || "Failed to submit review.");
        setIsSubmittingReview(false);
        return;
      }

      const savedReview = data.data?.review || data.review || data.data;

      // Update local orders list state
      setOrders((currentOrders) =>
        currentOrders.map((o) =>
          o.id === ratingModalOrder.id ? { ...o, review: savedReview } : o
        )
      );

      if (selectedOrder && selectedOrder.id === ratingModalOrder.id) {
        setSelectedOrder((prev) => (prev ? { ...prev, review: savedReview } : null));
      }

      setExistingReview(savedReview);
      setIsReviewSuccess(true);
      showToast(`Thank you! Review for order #${ratingModalOrder.orderId} submitted.`);
      setTimeout(() => {
        setRatingModalOrder(null);
      }, 1600);
    } catch (err: any) {
      setReviewError(err?.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* 2-Column Main Layout */}
      <div className={styles.contentGrid}>
        {/* Left Column: Header, Main Tabs, Sub-filters & Orders/Bookings List */}
        <div className={styles.ordersListColumn}>
          {/* Header Section */}
          <header className={styles.headerSection}>
            <h1 className={styles.pageTitle}>{isRoomEnabled ? "My Orders & Bookings" : "My Orders"}</h1>
            <p className={styles.pageSubtitle}>
              {isRoomEnabled
                ? "Track your live deliveries, manage room reservations and view order history."
                : "Track your live deliveries and view order history."}
            </p>

            {/* Top-level Category Switcher: Foods vs Room Bookings */}
            {isRoomEnabled && (
              <div className={styles.mainCategoryTabs} role="tablist" aria-label="Main Categories">
                <button
                  type="button"
                  className={`${styles.mainCategoryBtn} ${mainCategory === "FOODS" ? styles.mainCategoryBtnActive : ""}`}
                  onClick={() => {
                    setMainCategory("FOODS");
                    if (!selectedOrder && orders.length > 0) setSelectedOrder(orders[0]);
                    if (typeof window !== "undefined" && window.innerWidth <= 960) setIsSidebarOpen(false);
                  }}
                >
                  <Utensils size={18} />
                  <span>Foods</span>
                  {ongoingOrdersCount > 0 && (
                    <span className={styles.mainCategoryBadge}>{ongoingOrdersCount}</span>
                  )}
                </button>

                <button
                  type="button"
                  className={`${styles.mainCategoryBtn} ${mainCategory === "ROOMS" ? styles.mainCategoryBtnActive : ""}`}
                  onClick={() => {
                    setMainCategory("ROOMS");
                    if (!selectedBooking && bookings.length > 0) setSelectedBooking(bookings[0]);
                    if (typeof window !== "undefined" && window.innerWidth <= 960) setIsSidebarOpen(false);
                  }}
                >
                  <BedDouble size={18} />
                  <span>Room Bookings</span>
                  {activeBookingsCount > 0 && (
                    <span className={styles.mainCategoryBadge}>{activeBookingsCount}</span>
                  )}
                </button>
              </div>
            )}

            {/* Controls Row: Sub-Filter Pills & In-page Search Bar */}
            <div className={styles.controlsRow}>
              {mainCategory === "FOODS" ? (
                <div className={styles.filterPillsRow} role="tablist" aria-label="Filter Food Orders">
                  <button
                    type="button"
                    className={`${styles.filterPill} ${foodFilter === "ALL" ? styles.filterPillActive : ""}`}
                    onClick={() => handleFoodFilterChange("ALL")}
                  >
                    All
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${foodFilter === "ONGOING" ? styles.filterPillActive : ""}`}
                    onClick={() => handleFoodFilterChange("ONGOING")}
                  >
                    <span>Ongoing</span>
                    {ongoingOrdersCount > 0 && <span className={styles.badgeCount}>{ongoingOrdersCount}</span>}
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${foodFilter === "COMPLETED" ? styles.filterPillActive : ""}`}
                    onClick={() => handleFoodFilterChange("COMPLETED")}
                  >
                    Completed
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${foodFilter === "CANCELLED" ? styles.filterPillActive : ""}`}
                    onClick={() => handleFoodFilterChange("CANCELLED")}
                  >
                    Cancelled
                  </button>
                </div>
              ) : (
                <div className={styles.filterPillsRow} role="tablist" aria-label="Filter Room Bookings">
                  <button
                    type="button"
                    className={`${styles.filterPill} ${roomFilter === "ALL" ? styles.filterPillActive : ""}`}
                    onClick={() => handleRoomFilterChange("ALL")}
                  >
                    All
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${roomFilter === "CONFIRMED" ? styles.filterPillActive : ""}`}
                    onClick={() => handleRoomFilterChange("CONFIRMED")}
                  >
                    <span>Confirmed</span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${roomFilter === "PENDING" ? styles.filterPillActive : ""}`}
                    onClick={() => handleRoomFilterChange("PENDING")}
                  >
                    <span>Pending</span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.filterPill} ${roomFilter === "CANCELLED" ? styles.filterPillActive : ""}`}
                    onClick={() => handleRoomFilterChange("CANCELLED")}
                  >
                    Cancelled
                  </button>
                </div>
              )}

              {/* In-page Desktop Search Bar */}
              <div className={styles.inPageSearchBar}>
                <Search size={16} className={styles.inPageSearchIcon} />
                <input
                  type="text"
                  placeholder={
                    mainCategory === "FOODS"
                      ? "Search orders by ID, dish, kitchen..."
                      : "Search room bookings..."
                  }
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("global-navbar-search", { detail: { query: val } })
                      );
                      const url = new URL(window.location.href);
                      if (val.trim()) {
                        url.searchParams.set("query", val.trim());
                      } else {
                        url.searchParams.delete("query");
                        url.searchParams.delete("search");
                      }
                      window.history.replaceState(null, "", url.toString());
                    }
                  }}
                  className={styles.inPageSearchInput}
                  aria-label="Search orders"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("global-navbar-search", { detail: { query: "" } })
                        );
                        const url = new URL(window.location.href);
                        url.searchParams.delete("query");
                        url.searchParams.delete("search");
                        window.history.replaceState(null, "", url.toString());
                      }
                    }}
                    className={styles.inPageClearBtn}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Cards Stack / States */}
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}>
              <style>{`
                @keyframes shimmer {
                  0% { background-position: -200% 0; }
                  100% { background-position: 200% 0; }
                }
                .order-skeleton-pulse {
                  background: linear-gradient(90deg, #F1F5F9 0%, #E2E8F0 50%, #F1F5F9 100%);
                  background-size: 200% 100%;
                  animation: shimmer 1.5s infinite ease-in-out;
                }
              `}</style>
              {[1, 2, 3].map((i) => (
                <div
                  key={`order-skel-${i}`}
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "1.5px solid #E2E8F0",
                    borderRadius: "18px",
                    padding: "20px 24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <div className="order-skeleton-pulse" style={{ width: "64px", height: "64px", borderRadius: "14px", flexShrink: 0 }} />
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div className="order-skeleton-pulse" style={{ width: "160px", height: "18px", borderRadius: "6px" }} />
                        <div className="order-skeleton-pulse" style={{ width: "110px", height: "14px", borderRadius: "4px" }} />
                        <div className="order-skeleton-pulse" style={{ width: "80px", height: "14px", borderRadius: "4px" }} />
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                      <div className="order-skeleton-pulse" style={{ width: "90px", height: "24px", borderRadius: "9999px" }} />
                      <div className="order-skeleton-pulse" style={{ width: "70px", height: "20px", borderRadius: "4px" }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : authStatus === "unauthenticated" ? (
            <div className={styles.emptyOrdersCard}>
              <ShoppingBag size={48} color="#EA580C" />
              <h2 className={styles.emptyStateTitle}>Please log in to view your {mainCategory === "FOODS" ? "orders" : "bookings"}</h2>
              <p className={styles.emptyStateSub}>
                Sign in to track your live orders, view itemized receipts, and manage bookings.
              </p>
              <Link href="/login?callbackUrl=/orders-desktop" className={styles.exploreBtn}>
                Log In
              </Link>
            </div>
          ) : mainCategory === "FOODS" ? (
            /* FOODS TAB CONTENT */
            filteredOrders.length === 0 ? (
              <div className={styles.emptyOrdersCard}>
                <ShoppingBag size={48} color="#EA580C" />
                <h2 className={styles.emptyStateTitle}>
                  {searchQuery.trim()
                    ? `No orders matching "${searchQuery.trim()}"`
                    : foodFilter === "ONGOING"
                    ? "No active food orders right now"
                    : foodFilter === "COMPLETED"
                    ? "No completed food orders yet"
                    : foodFilter === "CANCELLED"
                    ? "No cancelled orders"
                    : "You haven't placed any food orders yet"}
                </h2>
                <p className={styles.emptyStateSub}>
                  {searchQuery.trim()
                    ? "Try checking for spelling errors or search with a different dish name, order ID, or kitchen name."
                    : "Hungry? Explore top chef kitchens and delicious fresh gourmet preparations!"}
                </p>
                {searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("global-navbar-search", { detail: { query: "" } })
                        );
                        const url = new URL(window.location.href);
                        url.searchParams.delete("query");
                        url.searchParams.delete("search");
                        window.history.replaceState(null, "", url.toString());
                      }
                    }}
                    className={styles.exploreBtn}
                  >
                    Clear Search
                  </button>
                ) : (
                  <Link href="/food-explore" className={styles.exploreBtn}>
                    Explore Food Menu
                  </Link>
                )}
              </div>
            ) : (
              <>
                {paginatedOrders.map((order) => {
                  const isOngoing = order.status === "ONGOING";
                  const isDelivered = order.status === "DELIVERED";
                  const isCancelled = order.status === "CANCELLED";
                  const isSelected = selectedOrder?.id === order.id;

                  if (isOngoing) {
                    const currentStep = getOrderStepIndex(order.rawStatus, order.partner);

                    return (
                      <article
                        key={order.id}
                        id={`order-card-${order.id}`}
                        className={`${styles.activeOrderCard} ${isSelected ? styles.orderCardSelected : ""}`}
                        onClick={() => handleSelectOrder(order)}
                      >
                        {/* 1. Top Header: Vendor Name + Order ID on Left, Status + Arriving on Right */}
                        <div className={styles.cardHeaderRow}>
                          <div className={styles.vendorAndIdGroup}>
                            <h3 className={styles.vendorTitle}>{order.vendorName}</h3>
                            <span className={styles.orderIdBadge}>
                              #{order.orderId}
                            </span>
                          </div>

                          <div className={styles.headerStatusGroup}>
                            <span
                              className={styles.statusPillGreen}
                              style={
                                order.rawStatus === "PENDING" || order.rawStatus === "PLACED"
                                  ? { background: "#FEF3C7", color: "#D97706", border: "1px solid #FDE68A" }
                                  : {}
                              }
                            >
                              {order.statusDisplay}
                            </span>
                            {(() => {
                              const liveEta = computeLiveArrivingIn(
                                order.rawStatus,
                                order.deliveryTimerStartedAt,
                                order.deliveryDelayMinutes,
                                nowMs
                              );
                              const isDelayed = liveEta === "Delayed";

                              return (
                                <div className={styles.arrivingBox}>
                                  {isDelayed ? (
                                    <span className={styles.delayedWord}>Delayed</span>
                                  ) : (
                                    <>
                                      <span className={styles.arrivingLabel}>Arriving in</span>
                                      <span className={styles.arrivingTime}>{liveEta}</span>
                                    </>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        </div>

                        {/* 2. Middle Body: Food Image + Dish Meta */}
                        <div className={styles.cardBodyRow}>
                          <div className={styles.cardImageWrapper}>
                            <Image
                              src={order.imageUrl}
                              alt={order.vendorName}
                              width={64}
                              height={64}
                              className={styles.cardImage}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                              }}
                            />
                          </div>
                          <div className={styles.cardContentCol}>
                            <h4 className={styles.dishTitleText}>{order.dishName || order.itemSummary}</h4>
                            <div className={styles.itemAndPriceLine}>
                              <span className={styles.itemCountText}>{order.itemCountText}</span>
                              <span className={styles.dotSeparator}>•</span>
                              <span className={styles.priceHighlight}>₹{order.price}</span>
                            </div>
                            <div className={styles.dateAndStatusLine}>
                              <span className={styles.dateText}>{order.orderDate}</span>
                            </div>
                          </div>

                          {/* Delivery Partner avatar snippet if partner is assigned */}
                          {order.partner && (
                            <div className={styles.partnerSnippet} title={`Delivery Partner: ${order.partner.name}`}>
                              <div className={styles.partnerSnippetAvatarWrapper}>
                                {order.partner.avatar ? (
                                  <Image
                                    src={order.partner.avatar}
                                    alt={order.partner.name}
                                    width={40}
                                    height={40}
                                    className={styles.partnerSnippetAvatar}
                                  />
                                ) : (
                                  <div className={styles.partnerSnippetAvatarPlaceholder}>
                                    {order.partner.name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span className={styles.partnerOnlineDot} />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 4-Stage Dynamic Status Tracker */}
                        <div className={styles.stepperContainer}>
                          <div className={styles.stepperRow}>
                            {/* 1. Placed / Confirmed */}
                            <div className={styles.trackerStep}>
                              <div
                                className={
                                  currentStep >= 1
                                    ? styles.stepCircleFilledDone
                                    : styles.stepCircleActiveNav
                                }
                              >
                                <CheckCircle2 size={16} strokeWidth={2.4} />
                              </div>
                              <span className={currentStep >= 1 ? styles.stepTextDone : styles.stepTextActiveNav}>
                                {currentStep >= 1 ? "Confirmed" : "Placed"}
                              </span>
                            </div>

                            <div className={currentStep >= 1 ? styles.stepperLineDone : styles.stepperLinePending} />

                            {/* 2. Preparing */}
                            <div className={styles.trackerStep}>
                              <div
                                className={
                                  currentStep >= 1
                                    ? styles.stepCircleFilledDone
                                    : styles.stepCirclePendingHome
                                }
                              >
                                <CookingPot size={15} strokeWidth={2.4} />
                              </div>
                              <span
                                className={
                                  currentStep >= 1
                                    ? styles.stepTextDone
                                    : styles.stepTextPending
                                }
                              >
                                Preparing
                              </span>
                            </div>

                            <div className={currentStep >= 2 ? styles.stepperLineDone : styles.stepperLinePending} />

                            {/* 3. On the way */}
                            <div className={styles.trackerStep}>
                              <div
                                className={
                                  currentStep >= 2
                                    ? styles.stepCircleFilledDone
                                    : styles.stepCirclePendingHome
                                }
                              >
                                <Navigation size={14} strokeWidth={2.2} />
                              </div>
                              <span
                                className={
                                  currentStep >= 2
                                    ? styles.stepTextDone
                                    : styles.stepTextPending
                                }
                              >
                                On the way
                              </span>
                            </div>

                            <div className={currentStep >= 3 ? styles.stepperLineDone : currentStep === 2 ? styles.stepperLineHalf : styles.stepperLinePending} />

                            {/* 4. Delivered */}
                            <div className={styles.trackerStep}>
                              <div
                                className={
                                  currentStep >= 3
                                    ? styles.stepCircleFilledDone
                                    : styles.stepCirclePendingHome
                                }
                              >
                                <Home size={15} strokeWidth={2} />
                              </div>
                              <span className={currentStep >= 3 ? styles.stepTextDone : styles.stepTextPending}>
                                Delivered
                              </span>
                            </div>
                          </div>

                          <div className={styles.activeOrderActionsRow}>
                            {(order.rawStatus === "PENDING" || order.rawStatus === "PLACED") && (
                              <button
                                type="button"
                                className={styles.cancelOrderBtn}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCancelModalOrder(order);
                                  setCancelError(null);
                                }}
                              >
                                <X size={14} strokeWidth={2.5} />
                                <span>Cancel Order</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className={styles.trackLiveBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectOrder(order);
                              }}
                              title={`Track order details for #${order.orderId}`}
                              aria-label={`Track order details for #${order.orderId}`}
                            >
                              <Navigation size={14} strokeWidth={2.5} />
                              <span>Track Order</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  // Past / Completed or Cancelled Order Card
                  return (
                    <article
                      key={order.id}
                      id={`order-card-${order.id}`}
                      className={`${styles.pastOrderCard} ${isSelected ? styles.orderCardSelected : ""}`}
                      onClick={() => handleSelectOrder(order)}
                    >
                      {/* 1. Header: Vendor Name + Order ID on Left, Status Badge on Right */}
                      <div className={styles.cardHeaderRow}>
                        <div className={styles.vendorAndIdGroup}>
                          <h3 className={styles.vendorTitle}>{order.vendorName}</h3>
                          <span className={styles.orderIdBadge}>
                            #{order.orderId}
                          </span>
                        </div>
                        <div className={styles.headerStatusGroup}>
                          <span className={isCancelled ? styles.statusPillRed : styles.statusPillGreenLight}>
                            {order.statusDisplay}
                          </span>
                        </div>
                      </div>

                      {/* 2. Body: Food Image + Dish Meta Info */}
                      <div className={styles.cardBodyRow}>
                        <div className={styles.cardImageWrapper}>
                          <Image
                            src={order.imageUrl}
                            alt={order.vendorName}
                            width={64}
                            height={64}
                            className={styles.cardImage}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                            }}
                          />
                        </div>
                        <div className={styles.cardContentCol}>
                          <h4 className={styles.dishTitleText}>{order.dishName || order.itemSummary}</h4>
                          <div className={styles.itemAndPriceLine}>
                            <span className={styles.itemCountText}>{order.itemCountText}</span>
                            <span className={styles.dotSeparator}>•</span>
                            <span className={styles.priceHighlight}>₹{order.price}</span>
                          </div>
                          <div className={styles.dateAndStatusLine}>
                            <span className={styles.dateText}>{order.orderDate}</span>
                            {order.deliveredLabel && (
                              <>
                                <span className={styles.dotSeparator}>•</span>
                                <span className={isCancelled ? styles.cancelReasonText : styles.deliveredNoteText}>
                                  {order.deliveredLabel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 3. Footer: Refund status / Rating on Left, Action Buttons on Right */}
                      <div className={styles.cardFooterRow}>
                        <div className={styles.footerLeft}>
                          {isCancelled && (order.refund || order.isPaid || order.price === 0) && (
                            <span
                              className={styles.refundStatusBadge}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: "4px 9px",
                                borderRadius: "6px",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                backgroundColor:
                                  order.refund?.status === "APPROVED" || order.refund?.status === "PROCESSED" || (!order.refund && order.price === 0)
                                    ? "#DCFCE7"
                                    : order.refund?.status === "REJECTED"
                                    ? "#FEE2E2"
                                    : "#FEF3C7",
                                color:
                                  order.refund?.status === "APPROVED" || order.refund?.status === "PROCESSED" || (!order.refund && order.price === 0)
                                    ? "#15803D"
                                    : order.refund?.status === "REJECTED"
                                    ? "#B91C1C"
                                    : "#B45309",
                                border: `1px solid ${
                                  order.refund?.status === "APPROVED" || order.refund?.status === "PROCESSED" || (!order.refund && order.price === 0)
                                    ? "#BBF7D0"
                                    : order.refund?.status === "REJECTED"
                                    ? "#FECACA"
                                    : "#FDE68A"
                                }`,
                              }}
                            >
                              {order.refund?.status === "APPROVED" || order.refund?.status === "PROCESSED" || (!order.refund && order.price === 0)
                                ? `✓ Refund: Processed (₹${typeof order.refund?.amount === "number" ? order.refund.amount : order.price})`
                                : order.refund?.status === "REJECTED"
                                ? `✕ Refund: Rejected`
                                : `⏳ Refund: Processing (₹${typeof order.refund?.amount === "number" ? order.refund.amount : order.price})`}
                            </span>
                          )}
                          {isDelivered && order.review && (
                            <span className={styles.ratedBadge}>
                              <Star size={13} fill="#059669" color="#059669" />
                              <span>Rated {order.review.rating}★</span>
                            </span>
                          )}
                        </div>

                        <div className={styles.footerButtonsGroup}>
                          {isDelivered && (
                            <>
                              {!order.review && (
                                <button
                                  type="button"
                                  className={styles.rateOrderBtn}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRateOrder(order);
                                  }}
                                >
                                  <Star size={14} color="#EA580C" />
                                  <span>Rate Order</span>
                                </button>
                              )}
                              <button
                                type="button"
                                className={styles.reorderBtn}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReorder(order);
                                }}
                              >
                                <RotateCcw size={14} />
                                <span>Reorder</span>
                              </button>
                            </>
                          )}

                          {isCancelled && (
                            <button
                              type="button"
                              className={styles.reorderBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReorder(order);
                              }}
                            >
                              <RotateCcw size={14} />
                              <span>Reorder</span>
                            </button>
                          )}

                          {isDelivered ? (
                            <a
                              href={'/invoice/order/' + order.id}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.invoiceBtn}
                              onClick={(e) => e.stopPropagation()}
                              title="Download Invoice"
                            >
                              <Receipt size={14} />
                              <span>Invoice</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className={styles.invoiceBtnDisabled}
                              onClick={(e) => e.stopPropagation()}
                              title="Invoice available after order delivery"
                            >
                              <Receipt size={14} />
                              <span>Invoice</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className={styles.viewDetailsBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectOrder(order);
                            }}
                            title={`View order details for #${order.orderId}`}
                            aria-label={`View order details for #${order.orderId}`}
                          >
                            <span>View Details</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
})}
                {renderPagination(orderPage, totalOrderPages, filteredOrders.length, setOrderPage, "orders")}
              </>

            )
          ) : (
            /* ROOM BOOKINGS TAB CONTENT */
            filteredBookings.length === 0 ? (
              <div className={styles.emptyOrdersCard}>
                <BedDouble size={48} color="#EA580C" />
                <h2 className={styles.emptyStateTitle}>
                  {searchQuery.trim()
                    ? `No bookings matching "${searchQuery.trim()}"`
                    : roomFilter === "CONFIRMED"
                    ? "No confirmed room bookings"
                    : roomFilter === "PENDING"
                    ? "No pending room bookings"
                    : roomFilter === "CANCELLED"
                    ? "No cancelled room bookings"
                    : "You haven't booked any rooms yet"}
                </h2>
                <p className={styles.emptyStateSub}>
                  {searchQuery.trim()
                    ? "Try checking for spelling errors or search with a different property title, booking reference, or city."
                    : "Looking for a comfortable, budget-friendly stay? Explore verified room stays!"}
                </p>
                {searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("global-navbar-search", { detail: { query: "" } })
                        );
                        const url = new URL(window.location.href);
                        url.searchParams.delete("query");
                        url.searchParams.delete("search");
                        window.history.replaceState(null, "", url.toString());
                      }
                    }}
                    className={styles.exploreBtn}
                  >
                    Clear Search
                  </button>
                ) : (
                  <Link href="/room-booking" className={styles.exploreBtn}>
                    Explore Rooms
                  </Link>
                )}
              </div>
            ) : (
              <>
                {paginatedBookings.map((booking) => {
                  const isSelected = selectedBooking?.id === booking.id;

                  return (
                    <article
                      key={booking.id}
                      className={`${styles.roomBookingCard} ${isSelected ? styles.roomBookingCardSelected : ""}`}
                      onClick={() => handleSelectBooking(booking)}
                    >
                      {/* Top Row: Room info & Status badge */}
                      <div className={styles.roomCardTopRow}>
                        <div className={styles.pastCardTopLeft}>
                          <div className={styles.cardImageWrapper}>
                            <Image
                              src={booking.imageUrl}
                              alt={booking.roomTitle}
                              width={72}
                              height={72}
                              className={styles.cardImage}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/images/places/place-biryani.png";
                              }}
                            />
                          </div>
                          <div className={styles.cardMetaInfo}>
                            <h3 className={styles.vendorTitle}>{booking.roomTitle}</h3>
                            <p className={styles.itemSummaryText}>
                              <MapPin size={13} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />
                              {booking.locality}, {booking.city} • Host: {booking.hostName}
                            </p>
                            <span className={styles.dateSingleLine}>Ref: #{booking.bookingRef}</span>
                          </div>
                        </div>

                        <div>
                          {booking.status === "CONFIRMED" && (
                            <span className={styles.roomStatusConfirmed}>
                              <CheckCircle2 size={14} /> Confirmed
                            </span>
                          )}
                          {booking.status === "PENDING" && (
                            <span className={styles.roomStatusPending}>
                              <Clock size={14} /> Pending Host Confirmation
                            </span>
                          )}
                          {booking.status === "CANCELLED" && (
                            <span className={styles.roomStatusCancelled}>
                              <X size={14} /> Cancelled
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Middle Row: Dates & Guests Pill */}
                      <div className={styles.roomCardMiddle}>
                        <div className={styles.roomDatesBox}>
                          <Calendar size={15} color="#EA580C" />
                          <span>{booking.checkInFormatted} &rarr; {booking.checkOutFormatted}</span>
                          <span className={styles.dotSeparator}>•</span>
                          <span>{booking.nights} {booking.nights === 1 ? "Night" : "Nights"}</span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontSize: "0.82rem", color: "#64748B", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <Users size={14} /> Max {booking.capacity} {booking.capacity === 1 ? "Guest" : "Guests"}
                          </span>
                          <span className={`${styles.roomPaymentBadge} ${booking.isPaid ? styles.paymentPaid : styles.paymentPending}`}>
                            {booking.isPaid ? "Paid Online" : "Pay at Property"}
                          </span>
                        </div>
                      </div>

                      {/* Footer Row: Price and View Listing Button */}
                      <div className={styles.roomFooterRow}>
                        <div>
                          <span className={styles.roomPriceTotal}>₹{booking.totalAmount}</span>
                          <span className={styles.roomDurationLabel}>total for {booking.nights} {booking.nights === 1 ? "night" : "nights"}</span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <Link
                            href={`/room-booking/${booking.roomId}`}
                            className={styles.viewRoomBtn}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink size={14} />
                            <span>View Room</span>
                          </Link>
                          <button
                            type="button"
                            className={styles.chevronBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectBooking(booking);
                            }}
                            title={`View booking details for #${booking.bookingRef}`}
                            aria-label={`View booking details for #${booking.bookingRef}`}
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
                {renderPagination(bookingPage, totalBookingPages, filteredBookings.length, setBookingPage, "bookings")}
              </>
            )
          )}
        </div>

        {/* Right Column: Dynamic Sidebar (Foods vs Rooms) */}
        {isSidebarOpen && (
          <>
            <div
              className={styles.mobileBackdrop}
              onClick={handleCloseSidebar}
              aria-hidden="true"
            />
            {mainCategory === "FOODS" && selectedOrder ? (
              <aside
                id="my-orders-tracking-sidebar"
                className={`${styles.trackingSidebar} ${isSidebarHighlighted ? styles.trackingSidebarHighlighted : ""}`}
              >
                <div className={styles.mobileSheetHandle} aria-hidden="true" />

                {/* Header with status pill & close */}
                <div className={styles.sidebarHeaderRow}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <span
                      className={
                        selectedOrder.status === "CANCELLED"
                          ? styles.statusPillRed
                          : selectedOrder.rawStatus === "PENDING" || selectedOrder.rawStatus === "PLACED"
                          ? styles.statusPillYellow || styles.statusPillGray
                          : styles.statusPillGreen
                      }
                      style={
                        selectedOrder.rawStatus === "PENDING" || selectedOrder.rawStatus === "PLACED"
                          ? { background: "#FEF3C7", color: "#D97706", border: "1px solid #FDE68A" }
                          : {}
                      }
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor:
                            selectedOrder.status === "CANCELLED"
                              ? "#EF4444"
                              : selectedOrder.status === "DELIVERED"
                              ? "#10B981"
                              : "#D97706",
                          flexShrink: 0,
                        }}
                      />
                      <span>{selectedOrder.statusDisplay}</span>
                    </span>

                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1E293B" }}>
                      Order #{selectedOrder.orderId}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={styles.closeSidebarBtn}
                    onClick={handleCloseSidebar}
                    aria-label="Close details"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Restaurant Meta */}
                <div className={styles.sidebarRestaurantRow}>
                  <div className={styles.sidebarRestaurantInfo}>
                    <h3 className={styles.sidebarVendorName}>{selectedOrder.vendorName}</h3>
                    <p className={styles.sidebarItemDesc}>{selectedOrder.itemSummary} • ₹{selectedOrder.price}</p>
                    <p className={styles.sidebarTime}>
                      <Clock size={13} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />
                      <span>{selectedOrder.orderDate}</span>
                    </p>
                    <div className={styles.orderIdRow}>
                      <span>Order ID: #{selectedOrder.orderId}</span>
                      <button
                        type="button"
                        className={styles.copyIconBtn}
                        onClick={() => handleCopyId(selectedOrder.id)}
                        title="Copy Order ID"
                      >
                        {copied ? <Check size={13} color="#16A34A" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>

                  <div className={styles.sidebarThumbnail}>
                    <Image
                      src={selectedOrder.imageUrl}
                      alt={selectedOrder.vendorName}
                      width={64}
                      height={64}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                      }}
                    />
                  </div>
                </div>

                {/* Delivery Partner Details - Real DB Data or Informative Unassigned state */}
                {selectedOrder.status === "CANCELLED" || selectedOrder.rawStatus === "CANCELLED" || selectedOrder.rawStatus === "REJECTED" ? (
                  <div className={styles.deliveryPartnerBox} style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
                    <div className={styles.partnerLeft}>
                      <div className={styles.partnerAvatar} style={{ background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px" }}>
                        <X size={20} color="#DC2626" />
                      </div>
                      <div className={styles.partnerInfo}>
                        <h4 className={styles.partnerName} style={{ color: "#991B1B", fontSize: "0.92rem" }}>
                          {selectedOrder.cancelledBy === "USER" ||
                          selectedOrder.deliveredLabel === "Order cancelled by you" ||
                          (selectedOrder.refund?.reason && /cancelled by (customer|user|you)/i.test(selectedOrder.refund.reason))
                            ? "Order Cancelled by You"
                            : "Order Cancelled"}
                        </h4>
                        <p className={styles.partnerRole} style={{ color: "#B91C1C" }}>
                          {selectedOrder.cancelledBy === "USER" ||
                          selectedOrder.deliveredLabel === "Order cancelled by you" ||
                          (selectedOrder.refund?.reason && /cancelled by (customer|user|you)/i.test(selectedOrder.refund.reason))
                            ? "You have cancelled this order prior to food preparation."
                            : "No delivery partner assigned. This order has been cancelled."}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : selectedOrder.partner ? (
                  <div className={styles.deliveryPartnerBox} style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
                    <div className={styles.partnerLeft}>
                      <div className={styles.partnerAvatar} style={{ background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px" }}>
                        <Truck size={22} color="#16A34A" />
                      </div>
                      <div className={styles.partnerInfo}>
                        <h4 className={styles.partnerName} style={{ color: "#15803D" }}>{selectedOrder.partner.name}</h4>
                        <p className={styles.partnerRole} style={{ color: "#166534" }}>Assigned Delivery Partner</p>
                        {(selectedOrder.partner.vehicleType || selectedOrder.partner.vehicleNumber) && (
                          <span style={{ fontSize: "0.8rem", color: "#475569", display: "block", marginTop: "2px", fontWeight: 500 }}>
                            {selectedOrder.partner.vehicleType || "Delivery Vehicle"}
                            {selectedOrder.partner.vehicleNumber ? ` (${selectedOrder.partner.vehicleNumber})` : ""}
                          </span>
                        )}
                      </div>
                    </div>

                    {selectedOrder.partner.phone && (
                      <div className={styles.partnerActions}>
                        <a
                          href={`tel:${selectedOrder.partner.phone}`}
                          className={styles.partnerActionBtn}
                          style={{ background: "#FFFFFF", border: "1px solid #BBF7D0", color: "#16A34A" }}
                          title={`Call ${selectedOrder.partner.name}`}
                        >
                          <Phone size={15} />
                        </a>
                      </div>
                    )}
                  </div>
                ) : selectedOrder.status === "DELIVERED" ? (
                  <div className={styles.deliveryPartnerBox} style={{ background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                    <div className={styles.partnerLeft}>
                      <div className={styles.partnerAvatar} style={{ background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px" }}>
                        <CheckCircle2 size={20} color="#16A34A" />
                      </div>
                      <div className={styles.partnerInfo}>
                        <h4 className={styles.partnerName} style={{ color: "#15803D", fontSize: "0.92rem" }}>
                          Order Delivered
                        </h4>
                        <p className={styles.partnerRole} style={{ color: "#166534" }}>
                          Delivered to your address on {selectedOrder.deliveredTime}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.deliveryPartnerBox} style={{ background: "#FFFBEB", border: "1px solid #FEF3C7" }}>
                    <div className={styles.partnerLeft}>
                      <div className={styles.partnerAvatar} style={{ background: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px" }}>
                        <Clock size={20} color="#D97706" />
                      </div>
                      <div className={styles.partnerInfo}>
                        <h4 className={styles.partnerName} style={{ color: "#92400E", fontSize: "0.92rem" }}>
                          Assigning Delivery Partner Shortly
                        </h4>
                        <p className={styles.partnerRole} style={{ color: "#B45309" }}>
                          The kitchen will assign a rider once food is being prepared.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Notification Alert Banner */}
                <div className={styles.alertBox}>
                  <Bell size={18} color={selectedOrder.status === "CANCELLED" ? "#DC2626" : "#047857"} style={{ flexShrink: 0 }} />
                  <div className={styles.alertText}>
                    <span className={styles.alertTitle}>
                      {selectedOrder.status === "DELIVERED"
                        ? "Order has been delivered successfully"
                        : selectedOrder.status === "CANCELLED"
                        ? (selectedOrder.cancelledBy === "USER" ||
                           selectedOrder.deliveredLabel === "Order cancelled by you" ||
                           (selectedOrder.refund?.reason && /cancelled by (customer|user|you)/i.test(selectedOrder.refund.reason))
                            ? "Order cancelled by you"
                            : "Seller has not confirmed your order")
                        : selectedOrder.rawStatus === "PENDING" || selectedOrder.rawStatus === "PLACED"
                        ? "Waiting for confirmation by seller"
                        : selectedOrder.partner?.name
                        ? `${selectedOrder.partner.name} is assigned to deliver your order`
                        : `${selectedOrder.statusDisplay} • Kitchen is preparing fresh`}
                    </span>
                    <span className={styles.alertSubtitle}>
                      {selectedOrder.status === "DELIVERED"
                        ? `Delivered on ${selectedOrder.deliveredTime}`
                        : selectedOrder.status === "CANCELLED"
                        ? (selectedOrder.cancelledBy === "USER" ||
                           selectedOrder.deliveredLabel === "Order cancelled by you" ||
                           (selectedOrder.refund?.reason && /cancelled by (customer|user|you)/i.test(selectedOrder.refund.reason))
                            ? "You have successfully cancelled this order. Any online payment will be refunded."
                            : "The kitchen partner was unable to confirm this order. Any online payment will be refunded.")
                        : selectedOrder.rawStatus === "PENDING" || selectedOrder.rawStatus === "PLACED"
                        ? "The seller will review and accept your order shortly"
                        : computeLiveArrivingIn(
                            selectedOrder.rawStatus,
                            selectedOrder.deliveryTimerStartedAt,
                            selectedOrder.deliveryDelayMinutes,
                            nowMs
                          ) === "Delayed"
                        ? "Order delivery is currently delayed"
                        : `Expected arrival in ${computeLiveArrivingIn(
                            selectedOrder.rawStatus,
                            selectedOrder.deliveryTimerStartedAt,
                            selectedOrder.deliveryDelayMinutes,
                            nowMs
                          )}`}
                    </span>
                  </div>
                </div>

                {/* Refund Status Card for Cancelled Paid Orders */}
                {selectedOrder.status === "CANCELLED" && (selectedOrder.refund || selectedOrder.isPaid || selectedOrder.price === 0) && (
                  <div
                    style={{
                      backgroundColor:
                        selectedOrder.refund?.status === "APPROVED" || selectedOrder.refund?.status === "PROCESSED" || (!selectedOrder.refund && selectedOrder.price === 0)
                          ? "#F0FDF4"
                          : selectedOrder.refund?.status === "REJECTED"
                          ? "#FEF2F2"
                          : "#FFFBEB",
                      border: `1px solid ${
                        selectedOrder.refund?.status === "APPROVED" || selectedOrder.refund?.status === "PROCESSED" || (!selectedOrder.refund && selectedOrder.price === 0)
                          ? "#BBF7D0"
                          : selectedOrder.refund?.status === "REJECTED"
                          ? "#FECACA"
                          : "#FDE68A"
                      }`,
                      borderRadius: "12px",
                      padding: "14px",
                      marginBottom: "16px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "#1E293B", letterSpacing: "0.5px" }}>
                        REFUND INFORMATION
                      </span>
                      <span
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: "6px",
                          backgroundColor:
                            selectedOrder.refund?.status === "APPROVED" || selectedOrder.refund?.status === "PROCESSED" || (!selectedOrder.refund && selectedOrder.price === 0)
                              ? "#DCFCE7"
                              : selectedOrder.refund?.status === "REJECTED"
                              ? "#FEE2E2"
                              : "#FEF3C7",
                          color:
                            selectedOrder.refund?.status === "APPROVED" || selectedOrder.refund?.status === "PROCESSED" || (!selectedOrder.refund && selectedOrder.price === 0)
                              ? "#15803D"
                              : selectedOrder.refund?.status === "REJECTED"
                              ? "#B91C1C"
                              : "#B45309",
                        }}
                      >
                        {selectedOrder.refund?.status || (selectedOrder.price === 0 ? "PROCESSED" : "PENDING")}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "4px" }}>
                      <strong>Refund Amount:</strong> ₹{typeof selectedOrder.refund?.amount === "number" ? selectedOrder.refund.amount : selectedOrder.price}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#64748B", lineHeight: 1.4 }}>
                      {selectedOrder.refund?.reason || (
                        selectedOrder.price === 0
                          ? "100% discount coupon applied (₹0 paid by customer). No refund required."
                          : "Cancelled paid order submitted for admin refund processing."
                      )}
                    </div>
                    {selectedOrder.refund?.transactionId && (
                      <div style={{ fontSize: "0.78rem", color: "#15803D", marginTop: "6px", fontWeight: 600 }}>
                        Reference / Txn ID: {selectedOrder.refund.transactionId}
                      </div>
                    )}
                    {selectedOrder.refund?.adminNote && (
                      <div style={{ fontSize: "0.78rem", color: "#64748B", marginTop: "4px", fontStyle: "italic" }}>
                        Admin Note: &ldquo;{selectedOrder.refund.adminNote}&rdquo;
                      </div>
                    )}
                  </div>
                )}

                {/* Order Items Breakdown */}
                <div className={styles.orderItemsSection}>
                  <h4 className={styles.sectionHeaderTitle}>ORDER ITEMS</h4>
                  {selectedOrder.rawItems && selectedOrder.rawItems.length > 0 ? (
                    selectedOrder.rawItems.map((item, idx) => (
                      <div key={idx} className={styles.sidebarItemCard} style={{ marginBottom: "8px" }}>
                        <div className={styles.sidebarItemThumb}>
                          <Image
                            src={item.image || selectedOrder.imageUrl}
                            alt={item.name || "Food"}
                            width={44}
                            height={44}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                            }}
                          />
                        </div>
                        <div className={styles.sidebarItemTextGroup}>
                          <span className={styles.sidebarItemName}>{item.name}</span>
                          {item.selectedAddons && item.selectedAddons.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", margin: "2px 0" }}>
                              {item.selectedAddons.map((a: any, aIdx: number) => (
                                <span
                                  key={aIdx}
                                  style={{
                                    fontSize: "0.7rem",
                                    color: "#C2410C",
                                    backgroundColor: "#FFF7ED",
                                    padding: "1px 5px",
                                    borderRadius: "4px",
                                    fontWeight: "600",
                                  }}
                                >
                                  + {a.name} (₹{a.price})
                                </span>
                              ))}
                            </div>
                          ) : item.variant ? (
                            <span className={styles.sidebarItemSub}>Variant: {item.variant}</span>
                          ) : (
                            <span className={styles.sidebarItemSub}>Fresh gourmet preparation</span>
                          )}
                          <span style={{ fontSize: "0.82rem", color: "#64748B", fontWeight: 500, marginTop: "3px" }}>
                            {item.quantity || item.qty || 1} x &nbsp;<strong style={{ color: "#0F172A", fontWeight: 700 }}>₹{item.price || 0}</strong>
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={styles.sidebarItemCard}>
                      <div className={styles.sidebarItemThumb}>
                        <Image
                          src={selectedOrder.imageUrl}
                          alt={selectedOrder.itemSummary}
                          width={44}
                          height={44}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/places/place-pizza.png";
                          }}
                        />
                      </div>
                      <div className={styles.sidebarItemTextGroup}>
                        <span className={styles.sidebarItemName}>{selectedOrder.itemSummary.split("•")[0]?.trim()}</span>
                        <span className={styles.sidebarItemSub}>{selectedOrder.itemsDetail || "Fresh culinary preparation"}</span>
                        <span style={{ fontSize: "0.82rem", color: "#64748B", fontWeight: 500, marginTop: "3px" }}>
                          1 x &nbsp;<strong style={{ color: "#0F172A", fontWeight: 700 }}>₹{selectedOrder.billBreakdown.itemTotal}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Pricing Summary with Complete GST Breakdown */}
                <div style={{ backgroundColor: "#F8FAFC", borderRadius: "12px", padding: "16px", border: "1px solid #E2E8F0" }}>
                  <OrderTaxBreakdown
                    order={selectedOrder.rawOrder || selectedOrder}
                    isPaid={selectedOrder.isPaid}
                    paymentMethod={selectedOrder.paymentMethod}
                    orderId={selectedOrder.id}
                    showInvoiceButton={true}
                  />
                </div>

                {/* Bottom CTA Buttons */}
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(selectedOrder.rawStatus === "PENDING" || selectedOrder.rawStatus === "PLACED") && (
                    <button
                      type="button"
                      className={styles.sidebarCancelBtn}
                      onClick={() => {
                        setCancelModalOrder(selectedOrder);
                        setCancelError(null);
                      }}
                    >
                      <X size={15} />
                      <span>Cancel Order</span>
                    </button>
                  )}

                  <div className={styles.sidebarActionsRow}>
                    <button
                      type="button"
                      className={styles.sidebarReorderBtn}
                      onClick={() => handleReorder(selectedOrder)}
                      style={
                        !(selectedOrder.status === "DELIVERED" || selectedOrder.rawStatus === "DELIVERED" || selectedOrder.statusDisplay?.toLowerCase().includes("delivered")) &&
                        selectedOrder.status !== "CANCELLED"
                          ? { flex: 1, width: "100%" }
                          : undefined
                      }
                    >
                      <RotateCcw size={15} />
                      <span>Reorder</span>
                    </button>

                    {selectedOrder.status === "CANCELLED" && (
                      <button
                        type="button"
                        className={styles.sidebarRateBtn}
                        onClick={() => router.push("/food-explore")}
                        style={{
                          backgroundColor: "#FFF7ED",
                          color: "#EA580C",
                          borderColor: "#FFEDD5",
                        }}
                      >
                        <Compass size={15} />
                        <span>Explore Food</span>
                      </button>
                    )}

                    {(selectedOrder.status === "DELIVERED" || selectedOrder.rawStatus === "DELIVERED" || selectedOrder.statusDisplay?.toLowerCase().includes("delivered")) && (
                      <button
                        type="button"
                        className={styles.sidebarRateBtn}
                        onClick={() => handleRateOrder(selectedOrder)}
                        style={
                          selectedOrder.review
                            ? {
                                backgroundColor: "#ECFDF5",
                                color: "#059669",
                                borderColor: "#A7F3D0",
                              }
                            : undefined
                        }
                      >
                        <Star
                          size={15}
                          fill={selectedOrder.review ? "#059669" : "none"}
                        />
                        <span>
                          {selectedOrder.review
                            ? `Rated ${selectedOrder.review.rating}★`
                            : "Rate Order"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </aside>
            ) : mainCategory === "ROOMS" && selectedBooking ? (
              <aside
                id="my-orders-tracking-sidebar"
                className={`${styles.trackingSidebar} ${isSidebarHighlighted ? styles.trackingSidebarHighlighted : ""}`}
              >
                <div className={styles.mobileSheetHandle} aria-hidden="true" />

                {/* Header with status pill & close */}
                <div className={styles.sidebarHeaderRow}>
                  <span
                    className={
                      selectedBooking.status === "CONFIRMED"
                        ? styles.roomStatusConfirmed
                        : selectedBooking.status === "PENDING"
                        ? styles.roomStatusPending
                        : styles.roomStatusCancelled
                    }
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor:
                          selectedBooking.status === "CONFIRMED"
                            ? "#10B981"
                            : selectedBooking.status === "PENDING"
                            ? "#D97706"
                            : "#EF4444",
                        flexShrink: 0,
                      }}
                    />
                    <span>{selectedBooking.status === "CONFIRMED" ? "Confirmed Booking" : selectedBooking.status === "PENDING" ? "Pending Approval" : "Cancelled Booking"}</span>
                  </span>
                  <button
                    type="button"
                    className={styles.closeSidebarBtn}
                    onClick={handleCloseSidebar}
                    aria-label="Close details"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Room Title & Host */}
                <div className={styles.sidebarRestaurantRow}>
                  <div className={styles.sidebarRestaurantInfo}>
                    <h3 className={styles.sidebarVendorName}>{selectedBooking.roomTitle}</h3>
                    <p className={styles.sidebarItemDesc}>
                      <MapPin size={13} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "3px" }} />
                      {selectedBooking.locality}, {selectedBooking.city}
                    </p>
                    <div className={styles.orderIdRow}>
                      <span>Booking Ref: #{selectedBooking.bookingRef}</span>
                      <button
                        type="button"
                        className={styles.copyIconBtn}
                        onClick={() => handleCopyId(selectedBooking.id)}
                        title="Copy Booking Ref"
                      >
                        {copied ? <Check size={13} color="#16A34A" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>

                  <div className={styles.sidebarThumbnail}>
                    <Image
                      src={selectedBooking.imageUrl}
                      alt={selectedBooking.roomTitle}
                      width={64}
                      height={64}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/places/place-biryani.png";
                      }}
                    />
                  </div>
                </div>

                {/* Host Details Box */}
                <div className={styles.deliveryPartnerBox}>
                  <div className={styles.partnerLeft}>
                    <div className={styles.partnerAvatar}>
                      <Image
                        src="/images/delivery-partner-rohit.jpg"
                        alt="Property Host"
                        width={44}
                        height={44}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div className={styles.partnerInfo}>
                      <h4 className={styles.partnerName}>{selectedBooking.hostName}</h4>
                      <p className={styles.partnerRole}>Verified Property Host</p>
                      <span className={styles.partnerRating}>
                        <ShieldCheck size={13} color="#059669" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "3px" }} />
                        <strong style={{ color: "#059669" }}>Superhost Verified</strong>
                      </span>
                    </div>
                  </div>

                  <div className={styles.partnerActions}>
                    <a
                      href={`tel:${selectedBooking.hostPhone}`}
                      className={styles.partnerActionBtn}
                      title="Call Host"
                    >
                      <Phone size={15} />
                    </a>
                    <button
                      type="button"
                      className={styles.partnerActionBtn}
                      title="Message Host"
                      onClick={() => alert(`Connecting with host ${selectedBooking.hostName}...`)}
                    >
                      <MessageSquare size={15} />
                    </button>
                  </div>
                </div>

                {/* Stay Summary Grid */}
                <div className={styles.roomStayDetailsBox}>
                  <div className={styles.roomStayItem}>
                    <span className={styles.roomStayLabel}>CHECK-IN</span>
                    <span className={styles.roomStayVal}>{selectedBooking.checkInFormatted}</span>
                    <span style={{ fontSize: "0.75rem", color: "#64748B" }}>From 12:00 PM</span>
                  </div>
                  <div className={styles.roomStayItem}>
                    <span className={styles.roomStayLabel}>CHECK-OUT</span>
                    <span className={styles.roomStayVal}>{selectedBooking.checkOutFormatted}</span>
                    <span style={{ fontSize: "0.75rem", color: "#64748B" }}>Until 11:00 AM</span>
                  </div>
                  <div className={styles.roomStayItem}>
                    <span className={styles.roomStayLabel}>DURATION</span>
                    <span className={styles.roomStayVal}>{selectedBooking.nights} {selectedBooking.nights === 1 ? "Night" : "Nights"}</span>
                  </div>
                  <div className={styles.roomStayItem}>
                    <span className={styles.roomStayLabel}>GUESTS</span>
                    <span className={styles.roomStayVal}>Up to {selectedBooking.capacity} {selectedBooking.capacity === 1 ? "Guest" : "Guests"}</span>
                  </div>
                </div>

                {/* Payment Status Alert */}
                <div className={styles.alertBox}>
                  <ShieldCheck size={18} color="#047857" style={{ flexShrink: 0 }} />
                  <div className={styles.alertText}>
                    <span className={styles.alertTitle}>
                      {selectedBooking.isPaid ? "Payment Verified" : "Pay at Property"}
                    </span>
                    <span className={styles.alertSubtitle}>
                      {selectedBooking.isPaid
                        ? "Full payment received online. Show booking ref at check-in."
                        : `Please pay ₹${selectedBooking.totalAmount} at the time of check-in (${selectedBooking.paymentMethod}).`}
                    </span>
                  </div>
                </div>

                {/* Pricing Breakdown */}
                <div className={styles.billSummaryTable}>
                  <div className={styles.billRow}>
                    <span>Rate ({selectedBooking.nights} {selectedBooking.nights === 1 ? "night" : "nights"})</span>
                    <span>₹{selectedBooking.totalAmount}</span>
                  </div>
                  <div className={styles.billRow}>
                    <span>Taxes & Service Fees</span>
                    <span style={{ color: "#059669", fontWeight: 600 }}>Included</span>
                  </div>
                  <div className={styles.billTotalRow}>
                    <span>Total Amount</span>
                    <span>₹{selectedBooking.totalAmount}</span>
                  </div>
                </div>

                {/* Bottom CTA Buttons */}
                <div className={styles.sidebarActionsRow}>
                  <Link
                    href={`/room-booking/${selectedBooking.roomId}`}
                    className={styles.sidebarReorderBtn}
                    style={{ textDecoration: "none", textAlign: "center", justifyContent: "center" }}
                  >
                    <ExternalLink size={15} />
                    <span>View Listing</span>
                  </Link>

                  <a
                    href={`tel:${selectedBooking.hostPhone}`}
                    className={styles.sidebarRateBtn}
                    style={{ textDecoration: "none", textAlign: "center", justifyContent: "center" }}
                  >
                    <Phone size={15} />
                    <span>Contact Host</span>
                  </a>
                </div>
              </aside>
            ) : null}
          </>
        )}
      </div>

      {/* Reorder Modal for Alerts, Out-of-Stock, Offline & Cart Conflict Handling */}
      <ReorderModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        onClose={() => setModalState((prev) => ({ ...prev, isOpen: false }))}
        sellerName={modalState.sellerName}
        orderNumber={pendingOrderForReorder?.orderId}
        sellerId={modalState.sellerId}
        currentCartSellerName={modalState.currentCartSellerName}
        availableItems={modalState.availableItems}
        unavailableItems={modalState.unavailableItems}
        unavailableAddons={modalState.unavailableAddons}
        errorMessage={modalState.errorMessage}
        isLoading={isReorderValidating}
        onConfirmReorder={handleExecuteReorder}
        onConfirmClearAndReorder={handleConfirmClearAndReorder}
        onConfirmPartialReorder={handleConfirmPartialReorder}
        onExploreOtherKitchens={handleExploreOtherKitchens}
        onExploreSellerMenu={handleExploreSellerMenu}
      />

      {/* Order Rating & Review Modal */}
      {ratingModalOrder && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "16px",
          }}
          onClick={() => setRatingModalOrder(null)}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "20px",
              width: "100%",
              maxWidth: "520px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              padding: "clamp(16px, 4.5vw, 24px)",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "12px",
                    backgroundColor: "#FFF7ED",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#EA580C",
                  }}
                >
                  <Star size={22} fill="#EA580C" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "#0F172A" }}>
                    {existingReview ? "Order Rating & Feedback" : "Rate Your Order"}
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Order #{ratingModalOrder.orderId} • {ratingModalOrder.vendorName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRatingModalOrder(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94A3B8",
                  padding: "4px",
                  borderRadius: "8px",
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Error Message */}
            {reviewError && (
              <div
                style={{
                  backgroundColor: "#FEF2F2",
                  border: "1px solid #FCA5A5",
                  color: "#991B1B",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  fontSize: "0.82rem",
                }}
              >
                {reviewError}
              </div>
            )}

            {/* Success Banner */}
            {isReviewSuccess && (
              <div
                style={{
                  backgroundColor: "#ECFDF5",
                  border: "1px solid #A7F3D0",
                  color: "#065F46",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <CheckCircle2 size={18} color="#059669" />
                <span>Thank you! Your feedback has been submitted successfully.</span>
              </div>
            )}

            {/* Already Reviewed Banner */}
            {existingReview && !isReviewSuccess && (
              <div
                style={{
                  backgroundColor: "#F0FDF4",
                  border: "1px solid #BBF7D0",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <ShieldCheck size={18} color="#16A34A" />
                  <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#166534" }}>
                    You have already reviewed this order
                  </span>
                </div>
                <span style={{ fontSize: "0.78rem", color: "#15803D", fontWeight: 700 }}>
                  Rated {existingReview.rating}★
                </span>
              </div>
            )}

            <form onSubmit={handleReviewSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Overall Experience Section */}
              <div
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: "14px",
                  padding: "14px 16px",
                  border: "1px solid #E2E8F0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <label
                    style={{
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      color: "#1E293B",
                      margin: 0,
                    }}
                  >
                    Overall Order Experience
                  </label>
                  <span
                    style={{
                      fontSize: "0.80rem",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "2.5px 9px",
                      borderRadius: "9999px",
                      backgroundColor:
                        overallRating >= 4
                          ? "#ECFDF5"
                          : overallRating === 3
                          ? "#FFFBEB"
                          : "#FEF2F2",
                      color:
                        overallRating >= 4
                          ? "#059669"
                          : overallRating === 3
                          ? "#D97706"
                          : "#DC2626",
                      border: `1px solid ${
                        overallRating >= 4
                          ? "#A7F3D0"
                          : overallRating === 3
                          ? "#FDE68A"
                          : "#FECACA"
                      }`,
                    }}
                  >
                    {overallRating === 5
                      ? "Excellent! 🌟"
                      : overallRating === 4
                      ? "Very Good 😊"
                      : overallRating === 3
                      ? "Good 🙂"
                      : overallRating === 2
                      ? "Fair 😐"
                      : "Poor 😞"}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const activeRating = hoverOverallRating || overallRating;
                    const isFilled = starVal <= activeRating;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        disabled={!!existingReview}
                        onClick={() => setOverallRating(starVal)}
                        onMouseEnter={() => !existingReview && setHoverOverallRating(starVal)}
                        onMouseLeave={() => !existingReview && setHoverOverallRating(0)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: existingReview ? "default" : "pointer",
                          padding: "2px",
                          transition: "transform 0.15s ease",
                          transform: !existingReview && (hoverOverallRating === starVal || overallRating === starVal) ? "scale(1.15)" : "none",
                        }}
                      >
                        <Star
                          size={28}
                          fill={isFilled ? "#F59E0B" : "none"}
                          color={isFilled ? "#F59E0B" : "#CBD5E1"}
                          strokeWidth={2}
                        />
                      </button>
                    );
                  })}
                </div>

                <textarea
                  disabled={!!existingReview}
                  value={overallComment}
                  onChange={(e) => setOverallComment(e.target.value)}
                  placeholder="Share your thoughts on the food taste, packaging quality, and delivery experience (optional)..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #CBD5E1",
                    fontSize: "0.85rem",
                    fontFamily: "inherit",
                    resize: "none",
                    boxSizing: "border-box",
                    backgroundColor: existingReview ? "#F1F5F9" : "#FFFFFF",
                    color: "#1E293B",
                    outline: "none",
                  }}
                />
              </div>

              {/* Individual Dishes Section */}
              {Object.keys(itemRatings).length > 0 && (
                <div>
                  <h4 style={{ margin: "0 0 10px 0", fontSize: "0.88rem", fontWeight: 700, color: "#334155" }}>
                    Rate Ordered Dishes
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "240px", overflowY: "auto", paddingRight: "4px" }}>
                    {Object.keys(itemRatings).map((itemId) => {
                      const item = itemRatings[itemId];
                      return (
                        <div
                          key={itemId}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                            padding: "10px 12px",
                            backgroundColor: "#FAFAFA",
                            borderRadius: "10px",
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>
                              {item.name} {item.qty && item.qty > 1 ? `(x${item.qty})` : ""}
                            </span>
                            <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0 }}>
                              {[1, 2, 3, 4, 5].map((s) => {
                                const activeItemRating = item.hoverRating || item.rating;
                                const isFilled = s <= activeItemRating;
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    disabled={!!existingReview}
                                    onClick={() =>
                                      setItemRatings((prev) => ({
                                        ...prev,
                                        [itemId]: { ...prev[itemId], rating: s },
                                      }))
                                    }
                                    onMouseEnter={() =>
                                      !existingReview &&
                                      setItemRatings((prev) => ({
                                        ...prev,
                                        [itemId]: { ...prev[itemId], hoverRating: s },
                                      }))
                                    }
                                    onMouseLeave={() =>
                                      !existingReview &&
                                      setItemRatings((prev) => ({
                                        ...prev,
                                        [itemId]: { ...prev[itemId], hoverRating: 0 },
                                      }))
                                    }
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: existingReview ? "default" : "pointer",
                                      padding: "1px",
                                    }}
                                  >
                                    <Star
                                      size={18}
                                      fill={isFilled ? "#F59E0B" : "none"}
                                      color={isFilled ? "#F59E0B" : "#CBD5E1"}
                                    />
                                  </button>
                                );
                              })}
                              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#F59E0B", marginLeft: "4px" }}>
                                {item.rating}/5
                              </span>
                            </div>
                          </div>

                          <input
                            type="text"
                            disabled={!!existingReview}
                            value={item.comment}
                            onChange={(e) =>
                              setItemRatings((prev) => ({
                                ...prev,
                                [itemId]: { ...prev[itemId], comment: e.target.value },
                              }))
                            }
                            placeholder={`Comment for ${item.name} (optional)...`}
                            style={{
                              width: "100%",
                              padding: "6px 10px",
                              borderRadius: "6px",
                              border: "1px solid #CBD5E1",
                              fontSize: "0.8rem",
                              fontFamily: "inherit",
                              boxSizing: "border-box",
                              backgroundColor: existingReview ? "#F1F5F9" : "#FFFFFF",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                <button
                  type="button"
                  onClick={() => setRatingModalOrder(null)}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    borderRadius: "10px",
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #CBD5E1",
                    color: "#475569",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  {existingReview ? "Close" : "Cancel"}
                </button>

                {!existingReview && (
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    style={{
                      flex: 1.5,
                      padding: "10px 16px",
                      borderRadius: "10px",
                      backgroundColor: "#FF6B00",
                      border: "none",
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: isSubmittingReview ? "not-allowed" : "pointer",
                      opacity: isSubmittingReview ? 0.7 : 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    {isSubmittingReview ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Star size={16} fill="#FFFFFF" />
                        <span>Submit Rating</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Professional Animated Cancel Order Modal */}
      {cancelModalOrder && (
        <CancelOrderModal
          isOpen={!!cancelModalOrder}
          onClose={() => setCancelModalOrder(null)}
          orderId={cancelModalOrder.orderId}
          sellerName={cancelModalOrder.vendorName}
          totalAmount={cancelModalOrder.price}
          onConfirmCancel={handleCancelOrder}
        />
      )}

      {/* Floating Toast Message */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            backgroundColor: "#0F172A",
            color: "#FFFFFF",
            padding: "12px 20px",
            borderRadius: "12px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "0.85rem",
            fontWeight: 600,
            zIndex: 10000,
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}


