export type PortalType = "customer" | "seller" | "rider";

export const SELLER_LEGAL_SLUGS = new Set([
  "termsandcondition",
  "terms",
  "tc",
  "terms-and-conditions",
  "seller-agreement",
  "privacypolicy",
  "privacy",
  "privacy-policy",
  "subscription-billing-policy",
  "subscription-policy",
  "billing-policy",
  "food-listing-policy",
  "inventory-policy",
  "listing-policy",
  "delivery-rider-agreement",
  "rider-agreement",
  "delivery-agreement",
  "cod-policy",
  "cod-settlement",
  "cod",
  "account-deletion",
  "data-rights",
  "delete-account",
  "intellectual-property",
  "ip-policy",
  "seller-content-policy",
  "contact-grievance",
  "contact",
  "grievance",
  "about",
  "about-us",
  "legal",
  "policies",
]);

export const RIDER_LEGAL_SLUGS = new Set([
  "termsandcondition",
  "terms",
  "tc",
  "terms-and-conditions",
  "rider-terms",
  "privacypolicy",
  "privacy",
  "privacy-policy",
  "operational-agreement",
  "seller-rider-agreement",
  "rider-agreement",
  "delivery-safety",
  "safety-policy",
  "delivery-responsibilities",
  "cod-policy",
  "cod-settlement",
  "cod",
  "account-deletion",
  "data-rights",
  "delete-account",
  "chatbot-support-policy",
  "support-data",
  "chatbot-attachments",
  "contact-grievance",
  "contact",
  "grievance",
  "about",
  "about-us",
  "legal",
  "policies",
]);

export const CUSTOMER_LEGAL_SLUGS = new Set([
  "termsandcondition",
  "terms",
  "tc",
  "terms-and-conditions",
  "privacypolicy",
  "privacy",
  "privacy-policy",
  "cancellation-refund-policy",
  "cancellation-policy",
  "refund-policy",
  "cancellation",
  "delivery-policy",
  "delivery-terms",
  "food-safety",
  "food-safety-allergen",
  "allergen-disclaimer",
  "cod-policy",
  "cash-on-delivery-policy",
  "cod",
  "account-deletion",
  "data-rights",
  "delete-account",
  "contact-grievance",
  "contact",
  "grievance",
  "privacy-complaints",
  "intellectual-property",
  "ip-policy",
  "user-content-policy",
  "about",
  "about-us",
  "legal-entity",
  "cookie-policy",
  "cookies",
  "cookie",
  "legal",
  "policies",
]);

export function stripPort(host?: string | null): string {
  if (!host) return "";
  return host.split(",")[0].trim().split(":")[0].toLowerCase();
}

export function getPortalFromHost(host?: string | null): PortalType {
  const clean = stripPort(host);
  if (!clean) return "customer";
  if (
    clean.startsWith("seller.") ||
    clean.startsWith("dev.seller.") ||
    clean.startsWith("seller-") ||
    clean.startsWith("dev-seller-")
  ) {
    return "seller";
  }
  if (
    clean.startsWith("rider.") ||
    clean.startsWith("dev.rider.") ||
    clean.startsWith("rider-") ||
    clean.startsWith("dev-rider-")
  ) {
    return "rider";
  }
  return "customer";
}

export function isDevDomainHost(host?: string | null): boolean {
  const clean = stripPort(host);
  if (!clean) return false;
  return (
    clean === "dev.neocloudbites.com" ||
    clean.startsWith("dev.seller.") ||
    clean.startsWith("dev.rider.") ||
    clean.startsWith("seller.dev.") ||
    clean.startsWith("rider.dev.") ||
    clean === "dev.localhost" ||
    clean.endsWith(".dev.localhost")
  );
}

export function supportsSubdomains(host?: string | null): boolean {
  const clean = stripPort(host);
  if (!clean) return false;
  if (clean === "localhost" || clean.endsWith(".localhost")) return true;
  if (clean === "neocloudbites.com" || clean.endsWith(".neocloudbites.com")) return true;
  return false;
}

export function getRootHost(host?: string | null): string {
  if (!host) return "neocloudbites.com";
  const single = host.split(",")[0].trim().toLowerCase();
  return single.replace(
    /^(?:www\.|dev\.seller\.|dev\.rider\.|seller\.dev\.|rider\.dev\.|(?:seller|rider|dev)\.)/i,
    ""
  );
}

export function getProtocolForHost(host?: string | null, explicitProto?: string | null): string {
  const clean = stripPort(host);
  if (clean === "neocloudbites.com" || clean.endsWith(".neocloudbites.com")) {
    return "https";
  }
  if (explicitProto) {
    return explicitProto.split(",")[0].trim().replace(/:$/, "");
  }
  if (clean === "localhost" || clean.endsWith(".localhost") || clean === "127.0.0.1" || /^\d+\.\d+\.\d+\.\d+$/.test(clean)) {
    return "http";
  }
  return "https";
}

export function getPortalOrigin(
  portal: PortalType,
  currentHost?: string | null,
  explicitProto?: string | null
): string {
  const resolvedHost =
    currentHost ||
    (typeof window !== "undefined" ? window.location.host : "");

  const cleanHost = stripPort(resolvedHost);
  const proto = getProtocolForHost(
    resolvedHost,
    explicitProto || (typeof window !== "undefined" ? window.location.protocol : undefined)
  );

  // Respect explicit env overrides ONLY in non-localhost deployments
  if (cleanHost && cleanHost !== "localhost" && !cleanHost.endsWith(".localhost")) {
    if (portal === "seller" && process.env.NEXT_PUBLIC_SELLER_URL) {
      return process.env.NEXT_PUBLIC_SELLER_URL.replace(/\/+$/, "");
    }
    if (portal === "rider" && process.env.NEXT_PUBLIC_RIDER_URL) {
      return process.env.NEXT_PUBLIC_RIDER_URL.replace(/\/+$/, "");
    }
    if (portal === "customer" && process.env.NEXT_PUBLIC_CUSTOMER_URL) {
      return process.env.NEXT_PUBLIC_CUSTOMER_URL.replace(/\/+$/, "");
    }
  }

  if (!resolvedHost) {
    return portal === "seller"
      ? "https://seller.neocloudbites.com"
      : portal === "rider"
      ? "https://rider.neocloudbites.com"
      : "https://neocloudbites.com";
  }

  if (!supportsSubdomains(resolvedHost)) {
    return `${proto}://${resolvedHost}`;
  }

  const root = getRootHost(resolvedHost);
  if (isDevDomainHost(resolvedHost)) {
    if (portal === "seller") return `${proto}://dev.seller.${root}`;
    if (portal === "rider") return `${proto}://dev.rider.${root}`;
    return `${proto}://dev.${root}`;
  }

  if (portal === "seller") return `${proto}://seller.${root}`;
  if (portal === "rider") return `${proto}://rider.${root}`;
  return `${proto}://${root}`;
}

/**
 * Strips /seller prefix so links work cleanly on seller.neocloudbites.com/orders, etc.
 */
export function toCleanSellerSubpath(inputPath: string): string {
  const [rawPath, query] = inputPath.split("?");
  let path = rawPath || "/";
  if (!path.startsWith("/")) path = "/" + path;

  if (path === "/seller" || path === "/seller/") path = "/";
  else if (path === "/seller-onboarding" || path === "/seller-onboarding/") path = "/registration";
  else if (path === "/auth/login/seller") path = "/login";
  else if (path === "/seller/tc" || path === "/seller/res/tc") path = "/termsandcondition";
  else if (path.startsWith("/dashboard/seller/")) path = path.replace(/^\/dashboard\/seller/, "");
  else if (path === "/dashboard/seller") path = "/dashboard";
  else if (path.startsWith("/seller/")) path = path.replace(/^\/seller/, "");

  return query ? `${path}?${query}` : path;
}

/**
 * Converts internal rider paths (/delivery, /dashboard/delivery) to clean rider subdomain paths.
 */
export function toCleanRiderSubpath(inputPath: string): string {
  const [rawPath, query] = inputPath.split("?");
  let path = rawPath || "/";
  if (!path.startsWith("/")) path = "/" + path;

  if (path === "/delivery" || path === "/delivery/" || path === "/auth/login/delivery") {
    path = "/login";
  } else if (path === "/dashboard/delivery" || path === "/dashboard/delivery/") {
    path = "/dashboard";
  } else if (path.startsWith("/dashboard/delivery/")) {
    path = path.replace(/^\/dashboard\/delivery/, "");
  } else if (path === "/rider-legal" || path === "/rider-legal/") {
    path = "/legal";
  } else if (path.startsWith("/rider-legal/")) {
    path = path.replace(/^\/rider-legal/, "");
  }

  return query ? `${path}?${query}` : path;
}

/**
 * Returns an internal href for use inside Seller components:
 * - On seller.* subdomain -> "/dashboard", "/orders", "/login", "/termsandcondition", etc.
 * - On non-subdomain fallback (e.g. IP address) -> "/seller/dashboard", "/seller/orders", etc.
 */
export function sellerRoute(subPath: string, host?: string | null): string {
  const cleanSub = toCleanSellerSubpath(subPath);
  const resolvedHost = host ?? (typeof window !== "undefined" ? window.location.host : "");
  const portal = getPortalFromHost(resolvedHost);

  if (portal === "seller" || (supportsSubdomains(resolvedHost) && portal !== "customer")) {
    return cleanSub;
  }

  // Fallback for raw IP / non-subdomain preview
  if (!supportsSubdomains(resolvedHost) && resolvedHost) {
    const [p, q] = cleanSub.split("?");
    const prefixed = p === "/" ? "/seller" : `/seller${p}`;
    return q ? `${prefixed}?${q}` : prefixed;
  }

  return cleanSub;
}

/**
 * Returns an internal href for use inside Rider components:
 * - On rider.* subdomain -> "/dashboard", "/profile", "/login", "/termsandcondition", etc.
 * - On non-subdomain fallback -> "/dashboard/delivery", "/dashboard/delivery/profile", "/delivery", etc.
 */
export function riderRoute(subPath: string, host?: string | null): string {
  const cleanSub = toCleanRiderSubpath(subPath);
  const resolvedHost = host ?? (typeof window !== "undefined" ? window.location.host : "");
  const portal = getPortalFromHost(resolvedHost);

  if (portal === "rider") {
    return cleanSub;
  }

  // Fallback for non-subdomain preview
  const [p, q] = cleanSub.split("?");
  let fallback = p;
  if (p === "/" || p === "/login") fallback = "/delivery";
  else if (p === "/dashboard") fallback = "/dashboard/delivery";
  else if (p === "/profile") fallback = "/dashboard/delivery/profile";
  else if (RIDER_LEGAL_SLUGS.has(p.replace(/^\//, "").toLowerCase())) {
    fallback = p === "/legal" || p === "/policies" ? "/rider-legal" : `/rider-legal${p}`;
  }
  return q ? `${fallback}?${q}` : fallback;
}

/**
 * Returns a cross-portal URL (safe to use from Customer navbar/footer to Seller or Rider subdomains).
 */
export function getCrossPortalUrl(
  targetPortal: PortalType,
  subPath: string,
  currentHost?: string | null
): string {
  const resolvedHost = currentHost ?? (typeof window !== "undefined" ? window.location.host : "");
  const currentPortal = getPortalFromHost(resolvedHost);

  const normalizedSub =
    targetPortal === "seller"
      ? toCleanSellerSubpath(subPath)
      : targetPortal === "rider"
      ? toCleanRiderSubpath(subPath)
      : subPath.startsWith("/")
      ? subPath
      : `/${subPath}`;

  // Already on the target subdomain
  if (currentPortal === targetPortal && (targetPortal !== "customer" || !supportsSubdomains(resolvedHost))) {
    return normalizedSub;
  }

  if (resolvedHost && !supportsSubdomains(resolvedHost)) {
    if (targetPortal === "seller") {
      const [p, q] = normalizedSub.split("?");
      const pref = p === "/" ? "/seller" : `/seller${p}`;
      return q ? `${pref}?${q}` : pref;
    }
    if (targetPortal === "rider") {
      return riderRoute(normalizedSub, resolvedHost);
    }
    return normalizedSub;
  }

  const origin = getPortalOrigin(targetPortal, resolvedHost);
  return `${origin}${normalizedSub}`;
}

/**
 * Normalizes a browser pathname on seller.* or rider.* subdomains into canonical internal Next.js App Router path
 * so existing `pathname.startsWith("/seller/...")` or `pathname.startsWith("/dashboard/delivery")` checks work accurately.
 */
export function normalizePortalPathname(pathname?: string | null, host?: string | null): string {
  if (!pathname) return "";
  const resolvedHost = host ?? (typeof window !== "undefined" ? window.location.host : "");
  const portal = getPortalFromHost(resolvedHost);

  if (portal === "seller") {
    if (pathname === "/" || pathname === "") return "/seller";
    if (pathname.startsWith("/seller") || pathname.startsWith("/auth") || pathname.startsWith("/api")) {
      return pathname;
    }
    if (pathname === "/forgot-password") return "/auth/forgot-password";
    const slug = pathname.replace(/^\//, "").split("/")[0].toLowerCase();
    if (SELLER_LEGAL_SLUGS.has(slug)) {
      return slug === "legal" || slug === "policies" ? "/seller/legal" : `/seller/legal/${slug}`;
    }
    return `/seller${pathname}`;
  }

  if (portal === "rider") {
    if (pathname === "/" || pathname === "") return "/delivery";
    if (pathname === "/login") return "/auth/login/delivery";
    if (pathname === "/forgot-password") return "/auth/forgot-password";
    if (pathname === "/dashboard") return "/dashboard/delivery";
    if (pathname === "/profile") return "/dashboard/delivery/profile";
    const slug = pathname.replace(/^\//, "").split("/")[0].toLowerCase();
    if (RIDER_LEGAL_SLUGS.has(slug)) {
      return slug === "legal" || slug === "policies" ? "/rider-legal" : `/rider-legal/${slug}`;
    }
    return pathname;
  }

  return pathname;
}
