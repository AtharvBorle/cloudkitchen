export type PortalRole = "customer" | "seller" | "rider";
export type EnvMode = "production" | "development" | "local";

export interface PortalOriginMap {
  environment: EnvMode;
  customer: string;
  seller: string;
  rider: string;
  api: string;
}

export interface LegalPolicyMetadata {
  role: PortalRole;
  slug: string;
  aliases: string[];
  title: string;
  description: string;
  effectiveDate: string;
  lastUpdated: string;
}

export const PORTAL_ORIGINS: Record<EnvMode, PortalOriginMap> = {
  production: {
    environment: "production",
    customer: "https://neocloudbites.com",
    seller: "https://seller.neocloudbites.com",
    rider: "https://rider.neocloudbites.com",
    api: "https://api.neocloudbites.com",
  },
  development: {
    environment: "development",
    customer: "https://dev.neocloudbites.com",
    seller: "https://dev.seller.neocloudbites.com",
    rider: "https://dev.rider.neocloudbites.com",
    api: "https://dev.api.neocloudbites.com",
  },
  local: {
    environment: "local",
    customer: "http://localhost:3000",
    seller: "http://seller.localhost:3000",
    rider: "http://rider.localhost:3000",
    api: "http://localhost:5000",
  },
};

export const COMPANY_ENTITY_DETAILS = {
  entityName: "NeoCloudBites Private Limited",
  website: "https://neocloudbites.com/",
  email: "hello@neocloudbites.com",
  address:
    "Office No. 232, Blue Sapphire Business Park, Pimple Saudagar, Commercial Building 1, S. No. 71 A/1, A/2, Pimpri-Chinchwad, Pune, Maharashtra 411027, India",
  effectiveDate: "24 October 2026",
  lastUpdated: "27 October 2026",
} as const;

export const LEGAL_POLICY_CATALOG: LegalPolicyMetadata[] = [
  // Customer (11 policies)
  {
    role: "customer",
    slug: "termsandcondition",
    aliases: ["terms", "tc", "terms-and-conditions"],
    title: "Terms & Conditions - Customer App",
    description:
      "Terms governing access to and use of the NeoCloudBites Customer App, ordering, payments, and delivery.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "privacypolicy",
    aliases: ["privacy", "privacy-policy"],
    title: "Privacy Policy - Customer App",
    description:
      "How NeoCloudBites collects, uses, stores, shares, protects, and deletes customer data.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "cancellation-refund-policy",
    aliases: ["cancellation-policy", "refund-policy", "cancellation"],
    title: "Cancellation & Refund Policy",
    description:
      "Rules for cancelling orders before/after seller confirmation, online payment refunds, COD rules, and complaints.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "delivery-policy",
    aliases: ["delivery-terms"],
    title: "Delivery Policy - Customer",
    description:
      "Details on seller-arranged delivery, address accuracy, indicative estimates, delays, and handover safety.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "food-safety",
    aliases: ["food-safety-allergen", "allergen-disclaimer"],
    title: "Food Safety & Allergen Disclaimer",
    description:
      "Independent seller responsibilities, FSSAI licensing, allergen/cross-contact notices, and safety reporting.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "cod-policy",
    aliases: ["cash-on-delivery-policy", "cod"],
    title: "Cash-On-Delivery Policy - Customer",
    description:
      "Availability, authorised collection, receipts, cancelled COD rules, and dispute handling.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "account-deletion",
    aliases: ["data-rights", "delete-account"],
    title: "Account Deletion & Data Rights - Customer",
    description:
      "Direct account deletion in Settings, 30-day recovery period, data covered, and retention exceptions.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "contact-grievance",
    aliases: ["contact", "grievance", "privacy-complaints"],
    title: "Contact, Grievance & Privacy Complaints",
    description:
      "Support channels, privacy complaints handling, and official legal entity contact information.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "intellectual-property",
    aliases: ["ip-policy", "user-content-policy"],
    title: "Intellectual Property & User Content Policy",
    description:
      "Ownership of platform materials, customer review/photo permissions, content standards, and reporting.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "about",
    aliases: ["about-us", "legal-entity"],
    title: "About NeoCloudBites & Legal Entity Details",
    description:
      "Information about NeoCloudBites Private Limited, platform role, corporate address, and policy scope.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "customer",
    slug: "cookie-policy",
    aliases: ["cookies", "cookie"],
    title: "Cookie & Similar Technology Policy",
    description:
      "Use of cookies and similar technologies for sessions, security, preferences, and performance.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },

  // Rider (9 policies)
  {
    role: "rider",
    slug: "termsandcondition",
    aliases: ["terms", "tc", "terms-and-conditions", "rider-terms"],
    title: "Rider Terms & Conditions",
    description:
      "Terms governing use of the NeoCloudBites Rider Portal & App for seller-authorised deliveries.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "privacypolicy",
    aliases: ["privacy", "privacy-policy"],
    title: "Privacy Policy - Rider App",
    description:
      "How NeoCloudBites handles rider account, operational, technical, and support attachment data.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "operational-agreement",
    aliases: ["seller-rider-agreement", "rider-agreement"],
    title: "Seller-Rider Operational Agreement",
    description:
      "Operational responsibilities, verification, customer data confidentiality, COD handover, and closure.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "delivery-safety",
    aliases: ["safety-policy", "delivery-responsibilities"],
    title: "Rider Delivery Responsibilities & Safety Policy",
    description:
      "Order collection, safe food handling, accurate statuses, road safety, and emergency reporting.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "cod-policy",
    aliases: ["cod-settlement", "cod"],
    title: "COD Collection & Settlement Policy - Rider",
    description:
      "Authorised COD collection, secure fund handling, seller settlement, and discrepancy reporting.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "account-deletion",
    aliases: ["data-rights", "delete-account"],
    title: "Rider Account Deletion & Data Rights",
    description:
      "Direct deletion request, seller operational closure review, 30-day recovery window, and data rights.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "chatbot-support-policy",
    aliases: ["support-data", "chatbot-attachments"],
    title: "Chatbot Attachments & Support Data Handling - Rider",
    description:
      "How support tickets, screenshots, and attachments submitted via Bitey/Support are processed and retained.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "contact-grievance",
    aliases: ["contact", "grievance"],
    title: "Contact, Grievance & Legal Entity Details - Rider",
    description:
      "Rider support escalation, privacy requests, and NeoCloudBites Private Limited contact details.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "rider",
    slug: "about",
    aliases: ["about-us"],
    title: "About NeoCloudBites - Rider App",
    description:
      "Role of NeoCloudBites technology in seller-arranged delivery workflows and corporate entity details.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },

  // Seller (10 policies)
  {
    role: "seller",
    slug: "termsandcondition",
    aliases: ["terms", "tc", "terms-and-conditions", "seller-agreement"],
    title: "Seller Agreement",
    description:
      "Agreement between NeoCloudBites Private Limited and participating sellers for kitchen operations and listings.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "privacypolicy",
    aliases: ["privacy", "privacy-policy"],
    title: "Privacy Policy - Seller App",
    description:
      "Processing of seller account, KYC/verification documents, operational, and financial information.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "subscription-billing-policy",
    aliases: ["subscription-policy", "billing-policy"],
    title: "Seller Subscription & Billing Policy",
    description:
      "Subscription plan disclosure, activation, renewal, cancellation, refunds, invoices, and taxes.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "food-listing-policy",
    aliases: ["inventory-policy", "listing-policy"],
    title: "Food Listing & Inventory Policy",
    description:
      "Listing accuracy, FSSAI licences, allergen declarations, stock management, and 5-minute confirmation rules.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "delivery-rider-agreement",
    aliases: ["rider-agreement", "delivery-agreement"],
    title: "Seller Delivery & Rider Agreement",
    description:
      "Seller appointment and verification of riders, delivery estimates, customer confidentiality, and COD handover.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "cod-policy",
    aliases: ["cod-settlement", "cod"],
    title: "COD Collection & Settlement Policy - Seller",
    description:
      "Authorising riders for COD, written settlement terms, reconciliation responsibility, and cancelled order rules.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "account-deletion",
    aliases: ["data-rights", "delete-account"],
    title: "Account Deletion & Data Rights - Seller",
    description:
      "Direct deletion without admin/other-seller approval, 30-day soft deletion, and document/record retention.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "intellectual-property",
    aliases: ["ip-policy", "seller-content-policy"],
    title: "Intellectual Property & Seller Content Policy",
    description:
      "Platform IP, seller ownership and non-exclusive licence for menus/photos, warranties, and takedown reports.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "contact-grievance",
    aliases: ["contact", "grievance"],
    title: "Contact, Grievance & Legal Entity Details - Seller",
    description:
      "Seller support channels, complaint scope, review workflow, and NeoCloudBites Private Limited details.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
  {
    role: "seller",
    slug: "about",
    aliases: ["about-us"],
    title: "About NeoCloudBites - Seller App",
    description:
      "Role of the NeoCloudBites Seller platform and official legal entity information.",
    effectiveDate: "24 October 2026",
    lastUpdated: "27 October 2026",
  },
];

export const PORTAL_ROUTE_MAPS: Record<PortalRole, Record<string, string>> = {
  customer: {
    home: "/",
    exploreFood: "/food-explore",
    cart: "/cart",
    checkout: "/checkout",
    myOrders: "/my-orders",
    trackOrder: "/track",
    login: "/login",
    signup: "/signup",
    forgotPassword: "/auth/forgot-password",
    support: "/support",
    legalHub: "/legal",
  },
  seller: {
    home: "/",
    login: "/login",
    responsiveLogin: "/res/login",
    registration: "/registration",
    forgotPassword: "/forgot-password",
    dashboard: "/dashboard",
    responsiveDashboard: "/res/dashboard",
    orders: "/orders",
    menu: "/menu",
    deliveryRiders: "/delivery/riders",
    deliverySettings: "/delivery/settings",
    settings: "/settings",
    support: "/support",
    faq: "/faq",
    legalHub: "/legal",
  },
  rider: {
    home: "/",
    login: "/login",
    forgotPassword: "/forgot-password",
    dashboard: "/dashboard",
    profile: "/profile",
    legalHub: "/legal",
  },
};

export function buildPolicyUrls(role: PortalRole, slug: string) {
  return {
    production: `${PORTAL_ORIGINS.production[role]}/${slug}`,
    development: `${PORTAL_ORIGINS.development[role]}/${slug}`,
    local: `${PORTAL_ORIGINS.local[role]}/${slug}`,
  };
}
