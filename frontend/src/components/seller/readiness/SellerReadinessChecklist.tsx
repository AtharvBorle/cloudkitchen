"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Camera,
  Image as ImageIcon,
  MapPin,
  CreditCard,
  Truck,
  Utensils,
  X,
  UploadCloud,
  Check,
  Loader2,
  Sparkles,
  ArrowRight,
  Edit3,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Lock,
  Tag,
  Eye,
  EyeOff,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { fetchApi } from "@/lib/fetch-api";
import { validateUpiId } from "@/lib/upi-validation";
import { compressImage } from "@/lib/image-compression";
import { MAX_DISH_DESCRIPTION_WORDS, countDishDescriptionWords } from "@/lib/dish-validation";
import { useRoomModule } from "@/context/RoomModuleContext";
import styles from "./SellerReadinessChecklist.module.css";
import { sellerRoute } from "@/lib/portal-urls";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB

interface SubscriptionPlanOption {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  features: string[];
  category: string;
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("razorpay-checkout-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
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

export interface ReadinessItem {
  id:
    | "platform_subscription"
    | "card_photo"
    | "cover_image"
    | "delivery_radius"
    | "operating_hours"
    | "upi_payment"
    | "delivery_person"
    | "menu_items";
  step: number;
  title: string;
  description: string;
  isCompleted: boolean;
  value?: any;
  count?: number;
}

export interface SellerReadinessChecklistProps {
  onCompleted?: () => void;
  onSubscriptionActivated?: () => void;
  initialChecklist?: ReadinessItem[];
}

const DEFAULT_ITEMS: ReadinessItem[] = [
  {
    id: "platform_subscription",
    step: 1,
    title: "Choose platform subscription & pay",
    description:
      "Select your NeoCloudBites partner subscription plan and complete payment first to unlock store setup and orders.",
    isCompleted: false,
  },
  {
    id: "card_photo",
    step: 2,
    title: "Kitchen card grid photo upload",
    description: "Upload your kitchen's signature card photo that appears on customer search grids and the explore page.",
    isCompleted: false,
  },
  {
    id: "cover_image",
    step: 3,
    title: "Storefront cover image upload",
    description: "Upload a vibrant wide hero cover image that welcomes customers when they open your kitchen page.",
    isCompleted: false,
  },
  {
    id: "delivery_radius",
    step: 4,
    title: "Review delivery radius",
    description: "Review and configure your operational delivery range (1 to 15 km) to receive orders within your service area.",
    isCompleted: false,
    value: 5.0,
  },
  {
    id: "operating_hours",
    step: 5,
    title: "Review operating hrs",
    description: "Review and save your weekly opening & closing schedule to ensure orders only arrive while you're open.",
    isCompleted: false,
  },
  {
    id: "upi_payment",
    step: 6,
    title: "Add upi to get payments",
    description: "Set your valid UPI ID (e.g. yourkitchen@upi) to receive direct customer payments & counter settlements.",
    isCompleted: false,
  },
  {
    id: "delivery_person",
    step: 7,
    title: "Add delivery person",
    description: "Add at least one delivery rider to your fleet to assign deliveries and fulfill customer food packages.",
    isCompleted: false,
    count: 0,
  },
  {
    id: "menu_items",
    step: 8,
    title: "Add Items in Menu",
    description: "Create at least one dish in your kitchen menu so hungry customers can explore, order, and pay.",
    isCompleted: false,
    count: 0,
  },
];

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function SellerReadinessChecklist({
  onCompleted,
  onSubscriptionActivated,
  initialChecklist,
}: SellerReadinessChecklistProps) {
  const router = useRouter();
  const { isRoomEnabled } = useRoomModule();
  const [loading, setLoading] = useState(!initialChecklist);
  const [items, setItems] = useState<ReadinessItem[]>(initialChecklist || DEFAULT_ITEMS);
  const [activeModal, setActiveModal] = useState<ReadinessItem["id"] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Modal 1: Card Grid Photo state
  const [cardFile, setCardFile] = useState<File | null>(null);
  const [cardPreview, setCardPreview] = useState<string>("");
  const cardInputRef = useRef<HTMLInputElement>(null);

  // Modal 2: Storefront Cover Image state
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string>("");
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Modal 3: Delivery Radius state
  const [deliveryRadius, setDeliveryRadius] = useState<number>(5.0);

  // Modal 4: Operating Hours state
  const [operatingHours, setOperatingHours] = useState<
    Array<{ day: string; openTime: string; closeTime: string; isOpen: boolean }>
  >(() =>
    DAYS_OF_WEEK.map((day) => ({
      day,
      openTime: "09:00",
      closeTime: "23:00",
      isOpen: true,
    }))
  );

  // Modal 5: UPI ID state
  const [upiId, setUpiId] = useState<string>("");

  // Real-time UPI ID validation
  const upiValidation = useMemo(() => {
    if (!upiId || !upiId.trim()) return { isValid: false, error: "" };
    return validateUpiId(upiId);
  }, [upiId]);

  // Modal 6: Delivery Person state
  const [riderForm, setRiderForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    vehicleType: "BIKE",
    vehicleNumber: "",
  });

  // Modal 7: Menu Item state
  const [menuForm, setMenuForm] = useState({
    name: "",
    price: "",
    categoryName: "Main Course",
    foodType: "VEG",
    description: "",
  });
  const [menuImageFile, setMenuImageFile] = useState<File | null>(null);
  const [menuImagePreview, setMenuImagePreview] = useState<string>("");
  const menuInputRef = useRef<HTMLInputElement>(null);

  // Modal 7 (Add Delivery Person) password visibility toggle
  const [showRiderPassword, setShowRiderPassword] = useState(false);

  // Modal 0: Platform Subscription & Payment state
  const [plans, setPlans] = useState<SubscriptionPlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const loadPlansForStep = async () => {
    setLoadingPlans(true);
    try {
      const res = await fetchApi("/api/seller/subscription/plans");
      if (res.ok) {
        const json = await res.json();
        const rawList: SubscriptionPlanOption[] = json.data || json || [];
        const visible = isRoomEnabled
          ? rawList
          : rawList.filter((p) => p.category === "FOOD" || !p.category);
        setPlans(visible);
        if (visible.length > 0 && !visible.some((p) => p.id === selectedPlanId)) {
          setSelectedPlanId(visible[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch subscription plans:", err);
    } finally {
      setLoadingPlans(false);
    }
  };

  // Fetch current readiness status
  const loadReadiness = async () => {
    try {
      setLoading(true);
      const res = await fetchApi("/api/seller/readiness");
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        if (Array.isArray(data.checklist)) {
          // Merge API checklist statuses with local descriptions
          const merged = DEFAULT_ITEMS.map((def) => {
            const match = data.checklist.find((c: any) => c.id === def.id);
            return match ? { ...def, ...match } : def;
          });
          setItems(merged);

          // Populate edit values
          data.checklist.forEach((item: any) => {
            if (item.id === "card_photo" && item.value) setCardPreview(item.value);
            if (item.id === "cover_image" && item.value) setBannerPreview(item.value);
            if (item.id === "delivery_radius" && item.value) setDeliveryRadius(Number(item.value) || 5.0);
            if (item.id === "upi_payment" && item.value) setUpiId(item.value);
            if (item.id === "operating_hours" && item.value) {
              try {
                const parsed = typeof item.value === "string" ? JSON.parse(item.value) : item.value;
                if (Array.isArray(parsed) && parsed.length > 0) setOperatingHours(parsed);
              } catch {}
            }
          });

          if (data.isReadinessCompleted) {
            setShowCelebration(true);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load readiness status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReadiness();
  }, []);

  const completedCount = items.filter((it) => it.isCompleted).length;
  const progressPercent = Math.round((completedCount / items.length) * 100);
  const isSubscriptionDone = Boolean(
    items.find((it) => it.id === "platform_subscription")?.isCompleted
  );

  // Open appropriate edit modal for an item
  const handleOpenEditModal = (item: ReadinessItem) => {
    if (item.id !== "platform_subscription" && !isSubscriptionDone) {
      setErrorMessage("Please choose a platform subscription and complete payment (Step 1) first.");
      setActiveModal("platform_subscription");
      loadPlansForStep();
      return;
    }
    if (item.id === "platform_subscription") {
      if (item.isCompleted) {
        router.push(sellerRoute("/seller/payment"));
        return;
      }
      setErrorMessage("");
      setCouponError("");
      setActiveModal("platform_subscription");
      loadPlansForStep();
      return;
    }
    if (item.id === "menu_items") {
      router.push(sellerRoute("/seller/edit-menu?from=readiness"));
      return;
    }
    setErrorMessage("");
    setActiveModal(item.id);

    // Initialize fields based on existing values
    if (item.id === "card_photo" && item.value && !cardPreview) {
      setCardPreview(item.value);
    } else if (item.id === "cover_image" && item.value && !bannerPreview) {
      setBannerPreview(item.value);
    } else if (item.id === "delivery_radius" && item.value) {
      setDeliveryRadius(Number(item.value) || 5.0);
    } else if (item.id === "upi_payment" && item.value) {
      setUpiId(item.value);
    }
  };

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || plans[0],
    [plans, selectedPlanId]
  );

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !selectedPlan) return;
    setCouponError("");
    setIsApplyingCoupon(true);
    try {
      const res = await fetchApi("/api/seller/subscriptions/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          planId: selectedPlan.id,
        }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data);
      } else {
        setAppliedCoupon(null);
        setCouponError(data.message || "Invalid coupon code");
      }
    } catch {
      setCouponError("Unable to validate coupon right now.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleSubscriptionPayment = async () => {
    if (!selectedPlan) {
      setErrorMessage("Please select a subscription plan.");
      return;
    }
    setErrorMessage("");
    setIsProcessingPayment(true);
    try {
      const orderRes = await fetchApi("/api/seller/subscription/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          couponCode: appliedCoupon ? couponCode.trim().toUpperCase() : undefined,
        }),
      });
      const orderJson = await orderRes.json();
      const orderData = orderJson.data || orderJson;
      if (!orderRes.ok) {
        setErrorMessage(orderJson.message || orderJson.error || "Failed to initiate subscription payment.");
        setIsProcessingPayment(false);
        return;
      }

      if (orderData.isFree || orderData.amount === 0) {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("subscription-updated"));
        }
        setActiveModal(null);
        await loadReadiness();
        onSubscriptionActivated?.();
        setIsProcessingPayment(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !(window as any).Razorpay) {
        setErrorMessage("Failed to load Razorpay checkout. Please check your internet connection.");
        setIsProcessingPayment(false);
        return;
      }

      const options = {
        key: orderData.key,
        amount: Math.round(Number(orderData.amount) * 100),
        currency: "INR",
        name: "NeoCloudBites",
        description: `${selectedPlan.name} Subscription`,
        order_id: orderData.orderId,
        handler: async (response: any) => {
          try {
            const verifyRes = await fetchApi("/api/seller/subscription/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                amountPaid: orderData.amount,
              }),
            });
            if (verifyRes.ok) {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new Event("subscription-updated"));
              }
              setActiveModal(null);
              await loadReadiness();
              onSubscriptionActivated?.();
            } else {
              const vData = await verifyRes.json();
              setErrorMessage(vData.message || "Payment verification failed. Please contact support.");
            }
          } catch {
            setErrorMessage("An error occurred during payment verification.");
          } finally {
            setIsProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
          },
        },
        theme: { color: "#FF5500" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (resp: any) => {
        setErrorMessage(resp?.error?.description || "Payment was cancelled or declined.");
        setIsProcessingPayment(false);
      });
      rzp.open();
    } catch (err: any) {
      setErrorMessage(err?.message || "Payment gateway error. Please try again.");
      setIsProcessingPayment(false);
    }
  };

  // 1. Submit Card Grid Photo
  const handleSubmitCardPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardFile && !cardPreview) {
      setErrorMessage("Please select an image file to upload for your kitchen card.");
      return;
    }
    if (cardFile && cardFile.size > MAX_IMAGE_SIZE) {
      setErrorMessage(`Kitchen card image size must not exceed 10MB. Selected file is ${(cardFile.size / (1024 * 1024)).toFixed(1)}MB.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      if (cardFile) {
        const compressed = await compressImage(cardFile, { maxDimension: 1200, quality: 0.85 });
        const fd = new FormData();
        fd.append("cardImageFile", compressed);
        const res = await fetchApi("/api/seller/profile", { method: "POST", body: fd });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to upload card grid photo");
        }
      }
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error uploading card grid image");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Submit Storefront Cover Banner
  const handleSubmitCoverImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerFile && !bannerPreview) {
      setErrorMessage("Please select an image file for your storefront cover.");
      return;
    }
    if (bannerFile && bannerFile.size > MAX_IMAGE_SIZE) {
      setErrorMessage(`Storefront cover image size must not exceed 10MB. Selected file is ${(bannerFile.size / (1024 * 1024)).toFixed(1)}MB.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      if (bannerFile) {
        const compressed = await compressImage(bannerFile, { maxDimension: 1600, quality: 0.85 });
        const fd = new FormData();
        fd.append("bannerImageFile", compressed);
        const res = await fetchApi("/api/seller/profile", { method: "POST", body: fd });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to upload cover banner");
        }
      }
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error uploading cover banner");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Submit Delivery Radius Review
  const handleSubmitDeliveryRadius = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const res = await fetchApi("/api/seller/readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "delivery_radius",
          deliveryRadiusKm: deliveryRadius,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update delivery radius");
      }
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error saving delivery radius");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Submit Operating Hours Review
  const handleSubmitOperatingHours = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const res = await fetchApi("/api/seller/readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "operating_hours",
          operatingHours: operatingHours,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update operating hours");
      }
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error saving operating hours");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 5. Submit UPI ID
  const handleSubmitUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateUpiId(upiId);
    if (!validation.isValid) {
      setErrorMessage(validation.error || "Please enter a valid UPI ID (e.g. cloudbites@okhdfcbank or 9876543210@paytm)");
      return;
    }

    const cleanUpi = validation.normalizedUpi || validation.cleanUpi || upiId.trim();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const res = await fetchApi("/api/seller/readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "upi_payment",
          upiId: cleanUpi,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || err.error || "Failed to save UPI ID");
      }
      setUpiId(cleanUpi);
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error saving UPI ID");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 6. Submit Add Delivery Person
  const handleSubmitDeliveryPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, phone, email, password, vehicleType, vehicleNumber } = riderForm;

    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setErrorMessage("Name, 10-digit mobile number, email, and password are required.");
      return;
    }
    const rawDigits = phone.replace(/\D/g, "");
    if (rawDigits.length !== 10) {
      setErrorMessage("Phone number must be exactly 10 digits.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const res = await fetchApi("/api/seller/delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: rawDigits,
          email: email.trim().toLowerCase(),
          password: password,
          vehicleType: vehicleType || "BIKE",
          vehicleNumber: vehicleNumber.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to add delivery rider");
      }

      setRiderForm({
        name: "",
        phone: "",
        email: "",
        password: "",
        vehicleType: "BIKE",
        vehicleNumber: "",
      });
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error adding delivery person");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 7. Submit Add Menu Item
  const handleSubmitMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, price, categoryName, foodType, description } = menuForm;
    if (!name.trim()) {
      setErrorMessage("Item / Dish name is required.");
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setErrorMessage("Please enter a valid price in ₹ greater than 0.");
      return;
    }
    if (!description.trim()) {
      setErrorMessage("Please enter a short dish description.");
      return;
    }
    const descWordCount = countDishDescriptionWords(description);
    if (descWordCount > MAX_DISH_DESCRIPTION_WORDS) {
      setErrorMessage(`Description must not exceed ${MAX_DISH_DESCRIPTION_WORDS} words. Currently ${descWordCount} words.`);
      return;
    }
    if (menuImageFile && menuImageFile.size > MAX_IMAGE_SIZE) {
      setErrorMessage(`Dish image size must not exceed 10MB. Selected file is ${(menuImageFile.size / (1024 * 1024)).toFixed(1)}MB.`);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("price", String(numPrice));
      fd.append("description", description.trim());
      fd.append("category", categoryName || "Main Course");
      fd.append("itemType", foodType || "VEG");
      fd.append("stockQuantity", "50");

      if (menuImageFile) {
        const compressed = await compressImage(menuImageFile, { maxDimension: 1000, quality: 0.85 });
        fd.append("image", compressed);
      }

      const res = await fetchApi("/api/seller/menu", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create menu item");
      }

      setMenuForm({
        name: "",
        price: "",
        categoryName: "Main Course",
        foodType: "VEG",
        description: "",
      });
      setMenuImageFile(null);
      setMenuImagePreview("");
      setActiveModal(null);
      await loadReadiness();
    } catch (err: any) {
      setErrorMessage(err.message || "Error creating menu item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getItemIcon = (id: ReadinessItem["id"]) => {
    switch (id) {
      case "platform_subscription":
        return <ShieldCheck size={20} />;
      case "card_photo":
        return <Camera size={20} />;
      case "cover_image":
        return <ImageIcon size={20} />;
      case "delivery_radius":
        return <MapPin size={20} />;
      case "operating_hours":
        return <Clock size={20} />;
      case "upi_payment":
        return <CreditCard size={20} />;
      case "delivery_person":
        return <Truck size={20} />;
      case "menu_items":
        return <Utensils size={20} />;
      default:
        return <CheckCircle2 size={20} />;
    }
  };

  const getActionBtnText = (item: ReadinessItem) => {
    if (item.isCompleted) {
      switch (item.id) {
        case "platform_subscription":
          return "Manage Plan";
        case "card_photo":
          return "Change Photo";
        case "cover_image":
          return "Change Cover";
        case "delivery_radius":
          return "Edit Radius";
        case "operating_hours":
          return "Edit Hours";
        case "upi_payment":
          return "Edit UPI";
        case "delivery_person":
          return "Add Another Rider";
        case "menu_items":
          return "Add Another Dish";
        default:
          return "Edit";
      }
    } else {
      switch (item.id) {
        case "platform_subscription":
          return "Choose Plan & Pay";
        case "card_photo":
          return "Upload Card Photo";
        case "cover_image":
          return "Upload Cover Banner";
        case "delivery_radius":
          return "Review Radius";
        case "operating_hours":
          return "Review Hours";
        case "upi_payment":
          return "Add UPI ID";
        case "delivery_person":
          return "Add Delivery Person";
        case "menu_items":
          return "Add Items in Menu";
        default:
          return "Complete Step";
      }
    }
  };

  return (
    <div className={styles.container}>
      {/* 1. Header Banner */}
      <div className={styles.headerCard}>
        <div className={styles.headerTop}>
          <div className={styles.titleArea}>
            <div className={styles.badgePill}>
              <Sparkles size={14} /> Partner Onboarding Readiness
            </div>
            <h1 className={styles.title}>Complete readiness to get started</h1>
            <p className={styles.subtitle}>
              Welcome to Neo Cloud Bites! First choose your platform subscription plan and complete payment, then complete the remaining setup tasks below to launch your kitchen.
            </p>
          </div>

          <div className={styles.progressCircleArea}>
            <span className={styles.progressRatio}>
              {completedCount}/{items.length}
            </span>
            <span className={styles.progressLabel}>Tasks Ready</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className={styles.progressBarTrack}>
          <div
            className={styles.progressBarFill}
            style={{ width: `${Math.max(6, progressPercent)}%` }}
          />
        </div>
      </div>

      {/* 2. Checklist items list */}
      <div className={styles.checklistGrid}>
        {items.map((item) => {
          const isDone = item.isCompleted;
          const isLocked = item.id !== "platform_subscription" && !isSubscriptionDone;

          return (
            <div
              key={item.id}
              className={`${styles.stepCard} ${
                isDone ? styles.stepCardCompleted : isLocked ? styles.stepCardLocked : ""
              }`}
            >
              <div className={styles.stepLeft}>
                <div
                  className={`${styles.stepNumberCircle} ${
                    isDone ? styles.stepNumberCircleCompleted : ""
                  }`}
                >
                  {isDone ? <Check size={22} /> : isLocked ? <Lock size={17} /> : item.step}
                </div>

                <div className={styles.stepInfo}>
                  <div className={styles.stepTitleRow}>
                    <h3 className={styles.stepTitle}>
                      {item.step}. {item.title}
                    </h3>
                    {isDone ? (
                      <span className={styles.statusBadgeCompleted}>
                        <Check size={12} /> Completed
                      </span>
                    ) : isLocked ? (
                      <span className={styles.statusBadgeLocked}>
                        <Lock size={11} /> Complete Step 1 First
                      </span>
                    ) : (
                      <span className={styles.statusBadgePending}>
                        <Clock size={12} /> Action Required
                      </span>
                    )}
                  </div>

                  <p className={styles.stepDesc}>{item.description}</p>

                  {/* Contextual preview values when completed */}
                  {isDone && item.id === "platform_subscription" && (
                    <span className={styles.stepPreviewValue}>
                      💳 Active Plan: <strong>{item.value || "Subscribed"}</strong>
                    </span>
                  )}
                  {isDone && item.id === "card_photo" && item.value && (
                    <img src={item.value} alt="Card Preview" className={styles.previewThumb} />
                  )}
                  {isDone && item.id === "cover_image" && item.value && (
                    <img src={item.value} alt="Cover Preview" className={styles.previewThumb} style={{ width: 72 }} />
                  )}
                  {isDone && item.id === "delivery_radius" && (
                    <span className={styles.stepPreviewValue}>
                      📍 Set to: <strong>{item.value} km radius</strong>
                    </span>
                  )}
                  {isDone && item.id === "upi_payment" && item.value && validateUpiId(item.value).isValid && (
                    <span className={styles.stepPreviewValue}>
                      💳 UPI ID: <strong>{item.value}</strong>
                    </span>
                  )}
                  {isDone && item.id === "delivery_person" && item.count !== undefined && (
                    <span className={styles.stepPreviewValue}>
                      🛵 <strong>{item.count} delivery rider{item.count > 1 ? "s" : ""} active</strong>
                    </span>
                  )}
                  {isDone && item.id === "menu_items" && item.count !== undefined && (
                    <span className={styles.stepPreviewValue}>
                      🍲 <strong>{item.count} dish{item.count > 1 ? "es" : ""} in menu</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.stepRight}>
                <button
                  type="button"
                  disabled={isLocked}
                  title={isLocked ? "Complete Step 1 (Choose platform subscription & pay) first" : undefined}
                  onClick={() => handleOpenEditModal(item)}
                  className={
                    isLocked
                      ? styles.actionBtnLocked
                      : `${styles.actionBtn} ${isDone ? styles.actionBtnCompleted : ""}`
                  }
                >
                  {isLocked ? <Lock size={15} /> : isDone ? <Edit3 size={15} /> : getItemIcon(item.id)}
                  <span>{isLocked ? "Locked (Pay Step 1)" : getActionBtnText(item)}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* 3. INTERACTIVE EDIT MODALS (OPENED IN EDIT MODE ON BUTTON CLICK) */}
      {/* ============================================================== */}

      {/* Modal 0: Platform Subscription Plan & Payment (Step 1) */}
      {activeModal === "platform_subscription" && (
        <div className={styles.modalOverlay} onClick={() => !isProcessingPayment && setActiveModal(null)}>
          <div className={styles.modalCard} style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <ShieldCheck size={20} />
                </div>
                <h2 className={styles.modalTitle}>Choose Platform Subscription & Pay</h2>
              </div>
              <button
                type="button"
                disabled={isProcessingPayment}
                onClick={() => setActiveModal(null)}
                className={styles.modalCloseBtn}
              >
                <X size={20} />
              </button>
            </div>

            {loadingPlans ? (
              <div style={{ padding: "32px 16px", textAlign: "center", color: "#64748b" }}>
                <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 8px" }} />
                <div>Loading subscription plans...</div>
              </div>
            ) : plans.length === 0 ? (
              <div style={{ padding: "24px", textAlign: "center", color: "#dc2626" }}>
                No active subscription plans found. Please contact support.
              </div>
            ) : (
              <>
                <div className={styles.planSelectGrid}>
                  {plans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setAppliedCoupon(null);
                          setCouponError("");
                          setErrorMessage("");
                        }}
                        className={`${styles.planOptionCard} ${
                          isSelected ? styles.planOptionCardSelected : ""
                        }`}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <strong style={{ fontSize: "0.96rem", color: "#0f172a" }}>{plan.name}</strong>
                          <span style={{ fontSize: "0.75rem", color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: 999 }}>
                            {plan.durationMonths === 12 ? "1 Year" : `${plan.durationMonths} Mo`}
                          </span>
                        </div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#ff5500" }}>
                          ₹{Number(plan.price).toLocaleString("en-IN")}
                        </div>
                        {Array.isArray(plan.features) && plan.features.length > 0 && (
                          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                            {plan.features.slice(0, 3).map((f, i) => (
                              <li key={i} style={{ fontSize: "0.78rem", color: "#475569", display: "flex", alignItems: "center", gap: 5 }}>
                                <Check size={12} color="#16a34a" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedPlan && (
                  <>
                    <div className={styles.couponBoxRow}>
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Promo coupon code (optional)"
                        disabled={Boolean(appliedCoupon)}
                        className={styles.formInput}
                        style={{ flex: 1 }}
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponCode("");
                            setCouponError("");
                          }}
                          className={styles.cancelBtn}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={!couponCode.trim() || isApplyingCoupon}
                          className={styles.cancelBtn}
                          style={{ borderColor: "#ff5500", color: "#ff5500" }}
                        >
                          {isApplyingCoupon ? "Applying..." : "Apply"}
                        </button>
                      )}
                    </div>
                    {couponError && (
                      <div style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: 6 }}>{couponError}</div>
                    )}
                    {appliedCoupon && (
                      <div style={{ color: "#16a34a", fontSize: "0.82rem", marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
                        <Tag size={13} /> Coupon {couponCode} applied — saved ₹{Number(appliedCoupon.discount || 0).toLocaleString("en-IN")}!
                      </div>
                    )}

                    <div className={styles.priceSummaryBox}>
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                        <span>{selectedPlan.name}</span>
                        <span>₹{Number(selectedPlan.price).toLocaleString("en-IN")}</span>
                      </div>
                      {appliedCoupon && Number(appliedCoupon.discount) > 0 && (
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#16a34a" }}>
                          <span>Coupon Discount</span>
                          <span>− ₹{Number(appliedCoupon.discount).toLocaleString("en-IN")}</span>
                        </div>
                      )}
                      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1rem", color: "#0f172a", borderTop: "1px dashed #cbd5e1", paddingTop: 6 }}>
                        <span>Total Payable</span>
                        <span style={{ color: "#ff5500" }}>
                          ₹{Number(appliedCoupon ? appliedCoupon.finalPrice : selectedPlan.price).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {errorMessage && (
                  <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: 10, fontWeight: 600 }}>
                    {errorMessage}
                  </div>
                )}

                <div className={styles.modalActions}>
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={() => setActiveModal(null)}
                    className={styles.cancelBtn}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isProcessingPayment || !selectedPlan}
                    onClick={handleSubscriptionPayment}
                    className={styles.saveBtn}
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : Number(appliedCoupon ? appliedCoupon.finalPrice : selectedPlan?.price) <= 0 ? (
                      <>
                        <Check size={16} />
                        <span>Activate Free Plan</span>
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} />
                        <span>
                          Pay ₹{Number(appliedCoupon ? appliedCoupon.finalPrice : selectedPlan?.price || 0).toLocaleString("en-IN")} &amp; Continue
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal 1: Kitchen Card Grid Photo */}
      {activeModal === "card_photo" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <Camera size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Kitchen Card Grid Photo</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 2 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitCardPhoto}>
              <div
                className={styles.dropzone}
                onClick={() => cardInputRef.current?.click()}
              >
                <UploadCloud size={36} className={styles.dropzoneIcon} />
                <h4 className={styles.dropzoneTitle}>Click to choose or drop kitchen photo</h4>
                <p className={styles.dropzoneHint}>Recommended: 4:3 ratio, clean food preparation photo (PNG, JPG, WebP up to 10MB)</p>
                <input
                  ref={cardInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      if (f.size > MAX_IMAGE_SIZE) {
                        setErrorMessage(`Kitchen card image size must not exceed 10MB. Selected file is ${(f.size / (1024 * 1024)).toFixed(1)}MB.`);
                        e.target.value = "";
                        setCardFile(null);
                        setCardPreview("");
                        return;
                      }
                      setErrorMessage("");
                      setCardFile(f);
                      setCardPreview(URL.createObjectURL(f));
                    }
                  }}
                />
              </div>

              {cardPreview && (
                <div className={styles.previewContainer}>
                  <img src={cardPreview} alt="Kitchen Card Preview" className={styles.previewImg} />
                  <button
                    type="button"
                    onClick={() => {
                      setCardFile(null);
                      setCardPreview("");
                    }}
                    className={styles.previewRemoveBtn}
                  >
                    Remove
                  </button>
                </div>
              )}

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Save & Upload Photo</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Storefront Cover Image */}
      {activeModal === "cover_image" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <ImageIcon size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Storefront Cover Image</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 3 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitCoverImage}>
              <div
                className={styles.dropzone}
                onClick={() => bannerInputRef.current?.click()}
              >
                <UploadCloud size={36} className={styles.dropzoneIcon} />
                <h4 className={styles.dropzoneTitle}>Click to choose or drop storefront banner</h4>
                <p className={styles.dropzoneHint}>Recommended: 16:9 wide banner, high resolution hero cover image (PNG, JPG, WebP up to 10MB)</p>
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      if (f.size > MAX_IMAGE_SIZE) {
                        setErrorMessage(`Storefront cover image size must not exceed 10MB. Selected file is ${(f.size / (1024 * 1024)).toFixed(1)}MB.`);
                        e.target.value = "";
                        setBannerFile(null);
                        setBannerPreview("");
                        return;
                      }
                      setErrorMessage("");
                      setBannerFile(f);
                      setBannerPreview(URL.createObjectURL(f));
                    }
                  }}
                />
              </div>

              {bannerPreview && (
                <div className={styles.previewContainer}>
                  <img src={bannerPreview} alt="Cover Banner Preview" className={styles.previewImg} />
                  <button
                    type="button"
                    onClick={() => {
                      setBannerFile(null);
                      setBannerPreview("");
                    }}
                    className={styles.previewRemoveBtn}
                  >
                    Remove
                  </button>
                </div>
              )}

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Save & Upload Cover</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Review Delivery Radius */}
      {activeModal === "delivery_radius" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Review Delivery Radius</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 4 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDeliveryRadius}>
              <div className={styles.radiusDisplayCard}>
                <div className={styles.radiusValueBig}>{deliveryRadius} km</div>
                <p className={styles.radiusHint}>
                  Customers within <strong>{deliveryRadius} km</strong> from your outlet coordinates can view your kitchen and place orders.
                </p>
                {(() => {
                  const pct = ((deliveryRadius - 1) / (15 - 1)) * 100;
                  const standardPct = ((5 - 1) / (15 - 1)) * 100;
                  return (
                    <>
                      <input
                        type="range"
                        min="1"
                        max="15"
                        step="0.5"
                        value={deliveryRadius}
                        onChange={(e) => setDeliveryRadius(parseFloat(e.target.value))}
                        className={styles.radiusSlider}
                        style={{
                          background: `linear-gradient(to right, #ea580c 0%, #ea580c ${pct}%, #cbd5e1 ${pct}%, #cbd5e1 100%)`,
                        }}
                      />
                      <div className={styles.radiusLabelsTrack}>
                        <div className={styles.radiusLabelLeft}>
                          <strong>1 km</strong>
                          <span>Hyperlocal</span>
                        </div>
                        <div
                          className={styles.radiusLabelStandard}
                          style={{
                            left: `calc(10px + ${(standardPct / 100).toFixed(4)} * (100% - 20px))`,
                            color: deliveryRadius === 5 ? "#c2410c" : "#64748b",
                          }}
                        >
                          <span className={styles.radiusTick} />
                          <strong>5 km</strong>
                          <span>Standard</span>
                        </div>
                        <div className={styles.radiusLabelRight}>
                          <strong>15 km</strong>
                          <span>Maximum</span>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Confirm Delivery Radius</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Review Operating Hours */}
      {activeModal === "operating_hours" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <Clock size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Review Operating Hours</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 5 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitOperatingHours}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>Set open & close hours per day</span>
                <button
                  type="button"
                  onClick={() => {
                    setOperatingHours(
                      DAYS_OF_WEEK.map((day) => ({
                        day,
                        openTime: "09:00",
                        closeTime: "23:00",
                        isOpen: true,
                      }))
                    );
                  }}
                  style={{
                    background: "none",
                    border: "1px solid #fed7aa",
                    color: "#ea580c",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Apply 09:00 AM – 11:00 PM to all
                </button>
              </div>

              <div className={styles.hoursDayList}>
                {operatingHours.map((row, idx) => (
                  <div key={row.day} className={styles.hoursDayRow}>
                    <span className={styles.dayName}>{row.day}</span>
                    <div className={styles.dayTimeInputs}>
                      <input
                        type="time"
                        value={row.openTime}
                        disabled={!row.isOpen}
                        onChange={(e) => {
                          const updated = [...operatingHours];
                          updated[idx].openTime = e.target.value;
                          setOperatingHours(updated);
                        }}
                        className={styles.timeInput}
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={row.closeTime}
                        disabled={!row.isOpen}
                        onChange={(e) => {
                          const updated = [...operatingHours];
                          updated[idx].closeTime = e.target.value;
                          setOperatingHours(updated);
                        }}
                        className={styles.timeInput}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...operatingHours];
                        updated[idx].isOpen = !updated[idx].isOpen;
                        setOperatingHours(updated);
                      }}
                      className={`${styles.dayToggleBtn} ${
                        row.isOpen ? styles.dayToggleOpen : styles.dayToggleClosed
                      }`}
                    >
                      {row.isOpen ? "Open" : "Closed"}
                    </button>
                  </div>
                ))}
              </div>

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Confirm Operating Hours</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5: Add UPI ID */}
      {activeModal === "upi_payment" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <CreditCard size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Add UPI ID to Get Payments</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 6 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitUpi}>
              <div className={styles.formGroup}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label className={styles.formLabel}>Your Business UPI ID</label>
                  <span style={{ fontSize: "0.75rem", color: upiId.length > 50 ? "#ef4444" : "#94a3b8" }}>
                    {upiId.length}/50
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. cloudbites@okhdfcbank or 9876543210@paytm"
                  value={upiId}
                  maxLength={50}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => {
                    setUpiId(e.target.value.trim().toLowerCase());
                    if (errorMessage) setErrorMessage("");
                  }}
                  className={styles.formInput}
                  style={
                    upiId.trim() && !upiValidation.isValid
                      ? { borderColor: "#fca5a5" }
                      : upiValidation.isValid
                      ? { borderColor: "#86efac" }
                      : undefined
                  }
                  required
                />
                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  This UPI ID will receive customer counter payments, QR scan payments, and settlement transfers.
                </span>

                {/* Real-time Inline validation hint when invalid */}
                {upiId.trim() && !upiValidation.isValid && (
                  <span style={{ fontSize: "0.78rem", color: "#ef4444", fontWeight: 500, marginTop: "4px", display: "block" }}>
                    {upiValidation.error}
                  </span>
                )}
              </div>

              {upiValidation.isValid && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    padding: "16px",
                    backgroundColor: "#f8fafc",
                    border: "1px solid #bbf7d0",
                    borderRadius: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <QRCodeCanvas
                    value={`upi://pay?pa=${encodeURIComponent(upiValidation.normalizedUpi || upiId.trim())}&pn=CloudKitchen&cu=INR`}
                    size={120}
                  />
                  <span style={{ fontSize: "0.8rem", color: "#16a34a", fontWeight: 700 }}>
                    ✓ Valid UPI QR Format
                  </span>
                </div>
              )}

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !upiValidation.isValid}
                  className={styles.saveBtn}
                  style={
                    !upiValidation.isValid
                      ? { opacity: 0.6, cursor: "not-allowed" }
                      : undefined
                  }
                >
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Save UPI ID</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 6: Add Delivery Person */}
      {activeModal === "delivery_person" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <Truck size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Add Delivery Person</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 7 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDeliveryPerson}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Rider Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={riderForm.name}
                  onChange={(e) => setRiderForm({ ...riderForm, name: e.target.value })}
                  className={styles.formInput}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Phone Number (10 Digits) *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    value={riderForm.phone}
                    onChange={(e) => setRiderForm({ ...riderForm, phone: e.target.value })}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Email Address *</label>
                  <input
                    type="email"
                    placeholder="e.g. rider@cloudkitchen.com"
                    value={riderForm.email}
                    onChange={(e) => setRiderForm({ ...riderForm, email: e.target.value })}
                    className={styles.formInput}
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Login Password *</label>
                  <div className={styles.passwordInputWrapper}>
                    <input
                      type={showRiderPassword ? "text" : "password"}
                      placeholder="Password for rider app"
                      value={riderForm.password}
                      onChange={(e) => setRiderForm({ ...riderForm, password: e.target.value })}
                      className={`${styles.formInput} ${styles.passwordInputField}`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRiderPassword((prev) => !prev)}
                      className={styles.passwordToggleBtn}
                      aria-label={showRiderPassword ? "Hide password" : "Show password"}
                      title={showRiderPassword ? "Hide password" : "Show password"}
                    >
                      {showRiderPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Vehicle Type</label>
                  <select
                    value={riderForm.vehicleType}
                    onChange={(e) => setRiderForm({ ...riderForm, vehicleType: e.target.value })}
                    className={styles.formInput}
                  >
                    <option value="BIKE">Motorcycle / Bike</option>
                    <option value="SCOOTER">Scooter / Scooty</option>
                    <option value="ELECTRIC">Electric Bike / EV</option>
                    <option value="BICYCLE">Bicycle</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Vehicle Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. MH 12 AB 1234"
                  value={riderForm.vehicleNumber}
                  onChange={(e) => setRiderForm({ ...riderForm, vehicleNumber: e.target.value })}
                  className={styles.formInput}
                />
              </div>

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Add Delivery Person</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 7: Add Items in Menu */}
      {activeModal === "menu_items" && (
        <div className={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIconCircle}>
                  <Utensils size={20} />
                </div>
                <div>
                  <h3 className={styles.modalTitle}>Add Item to Menu</h3>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Step 8 of 8</span>
                </div>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className={styles.modalCloseBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitMenuItem}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Dish / Item Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Butter Chicken or Paneer Butter Masala"
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  className={styles.formInput}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 249"
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Food Type *</label>
                  <select
                    value={menuForm.foodType}
                    onChange={(e) => setMenuForm({ ...menuForm, foodType: e.target.value })}
                    className={styles.formInput}
                  >
                    <option value="VEG">Veg (Green Dot 🥦)</option>
                    <option value="NON_VEG">Non-Veg (Red Dot 🍗)</option>
                    <option value="JAIN">Jain Food</option>
                    <option value="VEGAN">Vegan</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Category</label>
                <select
                  value={menuForm.categoryName}
                  onChange={(e) => setMenuForm({ ...menuForm, categoryName: e.target.value })}
                  className={styles.formInput}
                >
                  <option value="Main Course">Main Course</option>
                  <option value="Starters">Starters & Appetizers</option>
                  <option value="Thali">Thali & Combos</option>
                  <option value="Biryani">Biryani & Rice</option>
                  <option value="Breads">Roti & Breads</option>
                  <option value="Desserts">Desserts & Sweets</option>
                  <option value="Beverages">Beverages & Shakes</option>
                  <option value="Snacks">Snacks & Fast Food</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <label className={styles.formLabel} style={{ marginBottom: 0 }}>Description *</label>
                  {(() => {
                    const count = countDishDescriptionWords(menuForm.description);
                    const isOverLimit = count > MAX_DISH_DESCRIPTION_WORDS;
                    return (
                      <span style={{ fontSize: "0.75rem", color: isOverLimit ? "#EF4444" : "#64748B", fontWeight: isOverLimit ? 700 : 500 }}>
                        {count}/{MAX_DISH_DESCRIPTION_WORDS} words
                      </span>
                    );
                  })()}
                </div>
                <textarea
                  placeholder={`Describe your dish, key ingredients, preparation style, and spice level (max ${MAX_DISH_DESCRIPTION_WORDS} words)...`}
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className={styles.formTextarea}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Dish Photo (Recommended)</label>
                <div
                  className={styles.dropzone}
                  style={{ padding: "16px" }}
                  onClick={() => menuInputRef.current?.click()}
                >
                  <UploadCloud size={28} className={styles.dropzoneIcon} />
                  <p className={styles.dropzoneHint}>Click to select mouth-watering dish photo (up to 10MB)</p>
                  <input
                    ref={menuInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        if (f.size > MAX_IMAGE_SIZE) {
                          setErrorMessage(`Dish image size must not exceed 10MB. Selected file is ${(f.size / (1024 * 1024)).toFixed(1)}MB.`);
                          e.target.value = "";
                          setMenuImageFile(null);
                          setMenuImagePreview("");
                          return;
                        }
                        setErrorMessage("");
                        setMenuImageFile(f);
                        setMenuImagePreview(URL.createObjectURL(f));
                      }
                    }}
                  />
                </div>
                {menuImagePreview && (
                  <div className={styles.previewContainer} style={{ marginTop: 8 }}>
                    <img src={menuImagePreview} alt="Dish Preview" className={styles.previewImg} style={{ maxHeight: 140 }} />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuImageFile(null);
                        setMenuImagePreview("");
                      }}
                      className={styles.previewRemoveBtn}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div style={{ color: "#ef4444", fontSize: "0.85rem", marginTop: "12px", fontWeight: "600" }}>
                  {errorMessage}
                </div>
              )}

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setActiveModal(null)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.saveBtn}>
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  <span>Save & Add to Menu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. CELEBRATION / READINESS COMPLETED MODAL */}
      {/* ============================================================== */}
      {showCelebration && (
        <div className={styles.modalOverlay}>
          <div className={styles.celebrateCard}>
            <div className={styles.celebrateIconCircle}>
              <CheckCircle2 size={42} />
            </div>
            <h2 className={styles.celebrateTitle}>Readiness Completed! 🎉</h2>
            <p className={styles.celebrateDesc}>
              Congratulations! All {items.length} readiness tasks (including subscription, storefront setup,
              delivery radius, operating hours, UPI, delivery team, and menu dishes) are complete.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowCelebration(false);
                if (onCompleted) {
                  onCompleted();
                } else {
                  router.push(sellerRoute("/seller/dashboard"));
                }
              }}
              className={styles.celebrateBtn}
            >
              Continue to Seller Dashboard →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
