import { sellerRoute } from "@/lib/portal-urls";
export type NotificationCategory =
  | "all"
  | "orders"
  | "offers"
  | "stock"
  | "delivery"
  | "timings"
  | "bookings"
  | "reviews"
  | "settlements";

export type NotificationSeverity = "critical" | "warning" | "info" | "success" | "cancelled";

export interface SellerNotificationItem {
  id: string;
  category: NotificationCategory;
  settingKey: string;
  title: string;
  message: string;
  details?: string;
  timestamp: string;
  timeAgo: string;
  isRead: boolean;
  severity: NotificationSeverity;
  actionLabel?: string;
  actionHref?: string;
  metadata?: Record<string, any>;
}

export function formatNotificationMessage(rawText?: string | null): string {
  if (!rawText) return "";
  let clean = String(rawText);
  clean = clean.replace(/data:[a-zA-Z0-9+.-]+\/[a-zA-Z0-9+.-]+;base64,[^\s\r\n]*/gi, "");
  clean = clean.replace(/\[Attachment:\s*([^|\]\r\n]+)(?:\|[^\s\]\r\n]*)?\]?/gi, "📎 Attachment: $1");
  clean = clean.replace(/📎 Attachment:\s*([^|]+)\|.*$/gi, "📎 Attachment: $1");
  clean = clean.replace(/\[Attachment:\s*([^|\]\r\n]+)[^\]]*\]/gi, "📎 Attachment: $1");
  clean = clean.replace(/\s+/g, " ").trim();
  return clean;
}

export function formatNotificationTime(
  timestamp?: string | number | Date | null,
  fallback: string = "Just now"
): string {
  if (!timestamp) return fallback;

  const date = typeof timestamp === "string" || typeof timestamp === "number" ? new Date(timestamp) : timestamp;
  if (isNaN(date.getTime())) return fallback;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  // Future timestamp or less than 45 seconds ago
  if (diffSec < 45) {
    return "Just now";
  }

  // Under 1 hour (1 to 59 mins ago)
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    return `${mins} ${mins === 1 ? "min" : "mins"} ago`;
  }

  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  // Same day
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    const hours = Math.floor(diffSec / 3600);
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago • ${timeStr}`;
  }

  // Yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return `Yesterday • ${timeStr}`;
  }

  // Within 7 days
  if (diffSec < 86400 * 7) {
    const days = Math.floor(diffSec / 86400);
    return `${days} ${days === 1 ? "day" : "days"} ago • ${timeStr}`;
  }

  // Older than 7 days
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export const INITIAL_SELLER_NOTIFICATIONS: SellerNotificationItem[] = [];

export const SAMPLE_PRESET_NOTIFICATIONS: SellerNotificationItem[] = [];

export function createSampleAlert(category: NotificationCategory): SellerNotificationItem {
  const randomId = `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();

  switch (category) {
    case "orders": {
      const ordNum = Math.floor(1000 + Math.random() * 9000);
      const amount = Math.floor(250 + Math.random() * 600);
      return {
        id: randomId,
        category: "orders",
        settingKey: "orderAlerts",
        title: `New Incoming Order #${ordNum}`,
        message: `New paid order received for ₹${amount}. Ready for kitchen dispatch.`,
        details: "Auto-accepted and queued for preparation.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "success",
        actionLabel: "View Order",
        actionHref: sellerRoute(`/seller/orders/details?orderId=${ordNum}`),
      };
    }
    case "stock": {
      const items = ["Cheese Garlic Bread", "Paneer Tikka Roll", "Chocolate Lava Cake", "Farmhouse Special Pizza"];
      const chosen = items[Math.floor(Math.random() * items.length)];
      return {
        id: randomId,
        category: "stock",
        settingKey: "lowStockAlert",
        title: `Low Stock Alert: ${chosen}`,
        message: `Inventory for ${chosen} is down to critical level.`,
        details: "Consider updating available stock in menu manager.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "warning",
        actionLabel: "Restock Item",
        actionHref: sellerRoute("/seller/menu"),
      };
    }
    case "delivery": {
      const riders = ["Amit Kumar", "Suresh Patil", "Vikas Shinde", "Rohit Jadhav"];
      const rider = riders[Math.floor(Math.random() * riders.length)];
      return {
        id: randomId,
        category: "delivery",
        settingKey: "outForDeliveryAlert",
        title: `Out for Delivery: Rider ${rider}`,
        message: `${rider} has picked up order parcel and is en route to customer doorstep.`,
        details: "Live delivery GPS tracking active.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "info",
        actionLabel: "Track Dispatch",
        actionHref: sellerRoute("/seller/orders"),
      };
    }
    case "bookings": {
      const rooms = ["Executive Suite 102", "Deluxe Garden Room 204", "Penthouse Suite 301"];
      const room = rooms[Math.floor(Math.random() * rooms.length)];
      return {
        id: randomId,
        category: "bookings",
        settingKey: "bookingRequestAlert",
        title: `New Room Reservation: ${room}`,
        message: `Guest booking confirmed for ${room}. Advance payment verified.`,
        details: "Check-in time window scheduled.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "info",
        actionLabel: "View Reservation",
        actionHref: sellerRoute("/seller/booking"),
      };
    }
    case "reviews": {
      return {
        id: randomId,
        category: "reviews",
        settingKey: "negativeReviewAlert",
        title: "New 5-Star Customer Review",
        message: "Customer rated 5.0 stars: 'Amazing taste and super fast hot packaging!'",
        details: "Review posted on restaurant storefront.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "success",
        actionLabel: "View Review",
        actionHref: sellerRoute("/seller/reviews"),
      };
    }
    case "timings": {
      return {
        id: randomId,
        category: "timings",
        settingKey: "closingReminder30Min",
        title: "Kitchen Closing in 30 Minutes",
        message: "Scheduled operating hours close at 10:00 PM. Wrap up remaining order queue.",
        details: "Store will switch to offline mode automatically.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "warning",
        actionLabel: "View Schedule",
        actionHref: sellerRoute("/seller/settings"),
      };
    }
    default: {
      return {
        id: randomId,
        category: "orders",
        settingKey: "orderAlerts",
        title: "Storefront Notification",
        message: "Real-time kitchen notification received.",
        timestamp: now,
        timeAgo: "Just now",
        isRead: false,
        severity: "info",
        actionLabel: "View Details",
        actionHref: sellerRoute("/seller/dashboard"),
      };
    }
  }
}
