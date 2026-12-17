import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decode } from "@auth/core/jwt";
import {
  getPortalFromHost,
  getPortalOrigin,
  getProtocolForHost,
  supportsSubdomains,
  toCleanSellerSubpath,
  toCleanRiderSubpath,
  SELLER_LEGAL_SLUGS,
  RIDER_LEGAL_SLUGS,
} from "@/lib/portal-urls";

// ──────────────────────────────────────────────
// Helper: Decrypt the NextAuth v5 JWE session token to extract user role
// ──────────────────────────────────────────────
async function getSessionRole(request: NextRequest): Promise<string | null> {
  const sessionToken =
    request.cookies.get("next-auth.session-token")?.value ||
    request.cookies.get("__Secure-next-auth.session-token")?.value ||
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value;

  if (!sessionToken || sessionToken.trim() === "") return null;

  try {
    const secret =
      process.env.AUTH_SECRET ||
      process.env.NEXTAUTH_SECRET ||
      "super_secret_for_local_testing_dev_only";

    const cookieEntry =
      request.cookies.get("__Secure-authjs.session-token") ||
      request.cookies.get("authjs.session-token") ||
      request.cookies.get("__Secure-next-auth.session-token") ||
      request.cookies.get("next-auth.session-token");

    const decoded = await decode({
      token: sessionToken,
      secret,
      salt: cookieEntry?.name || "next-auth.session-token",
    });

    if (decoded && typeof decoded.role === "string") {
      return decoded.role;
    }
  } catch (err) {
    console.warn("Middleware JWT decode failed:", err);
  }

  return null;
}

function getDashboardForRole(role: string): string {
  switch (role.toUpperCase()) {
    case "SELLER":
      return "/seller/dashboard";
    case "DELIVERY":
      return "/dashboard/delivery";
    case "AGENT":
    case "ADMIN":
      return "/dashboard/admin";
    case "SUPERADMIN":
      return "/dashboard/superadmin";
    case "SUPPORT":
      return "/dashboard/support";
    case "USER":
    default:
      return "/";
  }
}

function isPublicSellerInternalPath(internalPath: string): boolean {
  return (
    internalPath === "/seller" ||
    internalPath === "/seller/login" ||
    internalPath === "/seller/res/login" ||
    internalPath.startsWith("/seller/login/") ||
    internalPath.startsWith("/seller/res/login/") ||
    internalPath === "/auth/login/seller" ||
    internalPath.startsWith("/seller/register") ||
    internalPath.startsWith("/seller/registration") ||
    internalPath.startsWith("/seller/account-information") ||
    internalPath.startsWith("/seller/business-information") ||
    internalPath.startsWith("/seller/confirm-information") ||
    internalPath.startsWith("/seller/confirm-registration") ||
    internalPath.startsWith("/seller/legal-documents") ||
    internalPath.startsWith("/seller/legal-information") ||
    internalPath.startsWith("/seller/media-gallery") ||
    internalPath.startsWith("/seller/media-information") ||
    internalPath.startsWith("/seller/verification") ||
    internalPath.startsWith("/seller/verification-status") ||
    internalPath.startsWith("/seller/reapply") ||
    internalPath.startsWith("/seller/faq") ||
    internalPath.startsWith("/seller/res/faq") ||
    internalPath.startsWith("/seller/tc") ||
    internalPath.startsWith("/seller/res/tc") ||
    internalPath.startsWith("/seller/legal")
  );
}

// ──────────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────────
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Skip Next.js internal files, API routes, and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/uploads") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Extract public host & protocol (handles reverse proxies like Nginx cleanly)
  const rawHostHeader =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    request.nextUrl.host ||
    "";
  const singleHost = rawHostHeader.split(",")[0].trim();
  const proto = getProtocolForHost(
    singleHost,
    request.headers.get("x-forwarded-proto")
  );
  const publicOrigin = singleHost ? `${proto}://${singleHost}` : request.nextUrl.origin;

  const buildPublicUrl = (pathAndSearch: string, origin = publicOrigin) =>
    new URL(pathAndSearch, origin);

  const buildRewriteUrl = (pathAndSearch: string) => {
    const rewriteUrl = request.nextUrl.clone();
    const qIdx = pathAndSearch.indexOf("?");
    if (qIdx === -1) {
      rewriteUrl.pathname = pathAndSearch || "/";
      rewriteUrl.search = "";
    } else {
      rewriteUrl.pathname = pathAndSearch.slice(0, qIdx) || "/";
      rewriteUrl.search = pathAndSearch.slice(qIdx);
    }
    return rewriteUrl;
  };

  const isRscOrPrefetch =
    request.headers.has("rsc") ||
    request.headers.has("next-router-prefetch") ||
    request.nextUrl.searchParams.has("_rsc");
  const isTopLevelGet = request.method === "GET" && !isRscOrPrefetch;

  const portal = getPortalFromHost(singleHost);

  // 2. Extract session token and decode role
  const sessionToken =
    request.cookies.get("next-auth.session-token")?.value ||
    request.cookies.get("__Secure-next-auth.session-token")?.value ||
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value;

  const isAuthenticated = Boolean(sessionToken && sessionToken.trim() !== "");
  let userRole: string | null = null;
  if (isAuthenticated) {
    userRole = await getSessionRole(request);
  }

  const hasTokenParam = Boolean(request.nextUrl.searchParams.get("token"));

  // =========================================================================
  // PORTAL 1: SELLER SUBDOMAIN (seller.neocloudbites.com, seller.localhost)
  // =========================================================================
  if (portal === "seller") {
    // Shared auth forgot/reset password routes on seller subdomain
    if (
      pathname === "/forgot-password" ||
      pathname === "/auth/forgot-password" ||
      pathname === "/auth/forget-password"
    ) {
      if (pathname === "/forgot-password") {
        const target = buildRewriteUrl(`/auth/forgot-password${search || "?type=seller"}`);
        if (!target.searchParams.has("type")) {
          target.searchParams.set("type", "seller");
        }
        return NextResponse.rewrite(target);
      }
      return NextResponse.next();
    }

    // Legal pages on seller subdomain (always public)
    const cleanSlug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
    if (SELLER_LEGAL_SLUGS.has(cleanSlug)) {
      const targetInternal =
        cleanSlug === "legal" || cleanSlug === "policies"
          ? "/seller/legal"
          : `/seller/legal/${cleanSlug}`;
      return NextResponse.rewrite(buildRewriteUrl(`${targetInternal}${search}`));
    }
    if (pathname === "/faq" || pathname === "/res/faq") {
      return NextResponse.rewrite(buildRewriteUrl(`/seller${pathname}${search}`));
    }
    if (pathname === "/res/tc") {
      return NextResponse.rewrite(buildRewriteUrl(`/seller/res/tc${search}`));
    }
    if (pathname === "/business-informaiton") {
      return NextResponse.redirect(buildPublicUrl(`/business-information${search}`));
    }
    if (pathname === "/confirm-information") {
      return NextResponse.redirect(buildPublicUrl(`/confirm-registration${search}`));
    }

    // Strip redundant /seller prefix on top-level GETs for clean URLs (seller.neocloudbites.com/orders)
    if (
      isTopLevelGet &&
      (pathname === "/seller" ||
        pathname.startsWith("/seller/") ||
        pathname === "/seller-onboarding" ||
        pathname === "/auth/login/seller" ||
        pathname === "/dashboard/seller" ||
        pathname.startsWith("/dashboard/seller/"))
    ) {
      // Allow /seller/tc -> /termsandcondition, /seller/legal -> /legal, etc.
      const cleaned = toCleanSellerSubpath(pathname);
      return NextResponse.redirect(buildPublicUrl(`${cleaned}${search}`));
    }

    // Map incoming clean seller path -> internal Next.js App Router path (/seller/...)
    let internalPath = pathname;
    if (pathname === "/") {
      internalPath = "/seller";
    } else if (pathname === "/login") {
      internalPath = "/seller/login";
    } else if (pathname === "/res/login") {
      internalPath = "/seller/res/login";
    } else if (!pathname.startsWith("/seller") && !pathname.startsWith("/auth")) {
      internalPath = `/seller${pathname}`;
    }

    const isSellerLogin =
      pathname === "/" ||
      pathname === "/login" ||
      pathname === "/res/login" ||
      internalPath === "/seller/login" ||
      internalPath === "/seller/res/login";

    const isPublic = isPublicSellerInternalPath(internalPath);

    // Authenticated Seller on login/root -> redirect straight to clean dashboard URL
    if (isAuthenticated && userRole?.toUpperCase() === "SELLER" && isSellerLogin) {
      const dashTarget = pathname === "/res/login" ? "/res/dashboard" : "/dashboard";
      return NextResponse.redirect(buildPublicUrl(`${dashTarget}${search}`));
    }

    // Protected seller routes
    if (!isPublic) {
      if (!isAuthenticated && !hasTokenParam) {
        const callbackUrl = encodeURIComponent(pathname + search);
        return NextResponse.redirect(buildPublicUrl(`/login?callbackUrl=${callbackUrl}`));
      }

      if (isAuthenticated && userRole && userRole.toUpperCase() !== "SELLER") {
        const role = userRole.toUpperCase();
        if (role === "DELIVERY") {
          const riderOrigin = getPortalOrigin("rider", singleHost, proto);
          return NextResponse.redirect(buildPublicUrl("/dashboard", riderOrigin));
        }
        const customerOrigin = getPortalOrigin("customer", singleHost, proto);
        return NextResponse.redirect(buildPublicUrl(getDashboardForRole(role), customerOrigin));
      }
    }

    return NextResponse.rewrite(buildRewriteUrl(`${internalPath}${search}`));
  }

  // =========================================================================
  // PORTAL 2: RIDER SUBDOMAIN (rider.neocloudbites.com, rider.localhost)
  // =========================================================================
  if (portal === "rider") {
    // Forgot password on rider subdomain
    if (
      pathname === "/forgot-password" ||
      pathname === "/auth/forgot-password" ||
      pathname === "/auth/forget-password"
    ) {
      if (pathname === "/forgot-password") {
        const target = buildRewriteUrl(`/auth/forgot-password${search || "?type=delivery"}`);
        if (!target.searchParams.has("type")) {
          target.searchParams.set("type", "delivery");
        }
        return NextResponse.rewrite(target);
      }
      return NextResponse.next();
    }

    // Legal pages on rider subdomain (always public)
    const cleanSlug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
    if (RIDER_LEGAL_SLUGS.has(cleanSlug)) {
      const targetInternal =
        cleanSlug === "legal" || cleanSlug === "policies"
          ? "/rider-legal"
          : `/rider-legal/${cleanSlug}`;
      return NextResponse.rewrite(buildRewriteUrl(`${targetInternal}${search}`));
    }

    // Clean URL redirects for legacy rider paths on top-level GET
    if (
      isTopLevelGet &&
      (pathname === "/delivery" ||
        pathname === "/auth/login/delivery" ||
        pathname === "/dashboard/delivery" ||
        pathname.startsWith("/dashboard/delivery/") ||
        pathname === "/rider-legal" ||
        pathname.startsWith("/rider-legal/"))
    ) {
      const cleaned = toCleanRiderSubpath(pathname);
      return NextResponse.redirect(buildPublicUrl(`${cleaned}${search}`));
    }

    // Root / and /login handling
    if (pathname === "/" || pathname === "/login") {
      if (isAuthenticated && userRole?.toUpperCase() === "DELIVERY") {
        return NextResponse.redirect(buildPublicUrl(`/dashboard${search}`));
      }
      if (pathname === "/") {
        return NextResponse.rewrite(buildRewriteUrl(`/auth/login/delivery${search}`));
      }
      return NextResponse.rewrite(buildRewriteUrl(`/auth/login/delivery${search}`));
    }

    // Protected Rider Dashboard & Profile
    let internalPath: string | null = null;
    if (pathname === "/dashboard" || pathname === "/dashboard/delivery") {
      internalPath = "/dashboard/delivery";
    } else if (pathname === "/profile" || pathname === "/dashboard/delivery/profile") {
      internalPath = "/dashboard/delivery/profile";
    } else if (pathname === "/delivery" || pathname === "/auth/login/delivery") {
      internalPath = "/auth/login/delivery";
    } else if (pathname.startsWith("/rider-legal")) {
      internalPath = pathname;
    }

    if (!internalPath) {
      // Unrecognized customer/seller route on rider subdomain -> bounce to dashboard or login
      return NextResponse.redirect(
        buildPublicUrl(isAuthenticated && userRole?.toUpperCase() === "DELIVERY" ? "/dashboard" : "/login")
      );
    }

    const isProtectedRider =
      internalPath === "/dashboard/delivery" ||
      internalPath.startsWith("/dashboard/delivery/");

    if (isProtectedRider) {
      if (!isAuthenticated) {
        const callbackUrl = encodeURIComponent(pathname + search);
        return NextResponse.redirect(buildPublicUrl(`/login?callbackUrl=${callbackUrl}`));
      }
      if (userRole && userRole.toUpperCase() !== "DELIVERY") {
        const role = userRole.toUpperCase();
        if (role === "SELLER") {
          const sellerOrigin = getPortalOrigin("seller", singleHost, proto);
          return NextResponse.redirect(buildPublicUrl("/dashboard", sellerOrigin));
        }
        const customerOrigin = getPortalOrigin("customer", singleHost, proto);
        return NextResponse.redirect(buildPublicUrl(getDashboardForRole(role), customerOrigin));
      }
    }

    return NextResponse.rewrite(buildRewriteUrl(`${internalPath}${search}`));
  }

  // =========================================================================
  // PORTAL 3: CUSTOMER / MAIN DOMAIN (neocloudbites.com, dev.neocloudbites.com, localhost)
  // =========================================================================

  // Legacy root Seller onboarding aliases -> redirect to Seller subdomain (or /seller/* on IP fallback)
  const rootSellerOnboardingAliases: Record<string, string> = {
    "/business-information": "/business-information",
    "/business-informaiton": "/business-information",
    "/account-information": "/account-information",
    "/legal-documents": "/legal-documents",
    "/media-gallery": "/media-gallery",
    "/confirm-registration": "/confirm-registration",
    "/confirm-information": "/confirm-registration",
  };
  if (rootSellerOnboardingAliases[pathname]) {
    const cleanTarget = rootSellerOnboardingAliases[pathname];
    if (supportsSubdomains(singleHost)) {
      const sellerOrigin = getPortalOrigin("seller", singleHost, proto);
      return NextResponse.redirect(buildPublicUrl(`${cleanTarget}${search}`, sellerOrigin));
    }
    return NextResponse.redirect(buildPublicUrl(`/seller${cleanTarget}${search}`));
  }

  if (pathname === "/faq") {
    return NextResponse.redirect(buildPublicUrl(`/support${search}`));
  }

  // Redirect seller & rider routes from main domain to their dedicated subdomains (when host supports subdomains)
  if (supportsSubdomains(singleHost)) {
    const isSellerPortalRequest =
      pathname === "/seller" ||
      pathname.startsWith("/seller/") ||
      pathname === "/seller-onboarding" ||
      pathname.startsWith("/seller-onboarding/") ||
      pathname === "/auth/login/seller" ||
      pathname === "/dashboard/seller" ||
      pathname.startsWith("/dashboard/seller/");

    if (isSellerPortalRequest) {
      const sellerOrigin = getPortalOrigin("seller", singleHost, proto);
      const targetPath = toCleanSellerSubpath(pathname);
      return NextResponse.redirect(buildPublicUrl(`${targetPath}${search}`, sellerOrigin));
    }

    const isRiderPortalRequest =
      pathname === "/delivery" ||
      pathname.startsWith("/delivery/") ||
      pathname === "/dashboard/delivery" ||
      pathname.startsWith("/dashboard/delivery/") ||
      pathname === "/auth/login/delivery" ||
      pathname === "/rider-legal" ||
      pathname.startsWith("/rider-legal/");

    if (isRiderPortalRequest) {
      const riderOrigin = getPortalOrigin("rider", singleHost, proto);
      const targetPath = toCleanRiderSubpath(pathname);
      return NextResponse.redirect(buildPublicUrl(`${targetPath}${search}`, riderOrigin));
    }
  }

  // Customer Legal slug aliases (/tc -> /termsandcondition, /privacy-policy -> /privacypolicy)
  if (pathname === "/tc" || pathname === "/terms-and-conditions") {
    return NextResponse.redirect(buildPublicUrl(`/termsandcondition${search}`));
  }
  if (pathname === "/privacy-policy") {
    return NextResponse.redirect(buildPublicUrl(`/privacypolicy${search}`));
  }

  // ──────────────────────────────────────────
  // LEGAL / TRULY PUBLIC PAGES — accessible to ALL roles (even non-USER)
  // ──────────────────────────────────────────
  const cleanCustomerSlug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  const isLegalPage =
    pathname === "/support" ||
    pathname.startsWith("/support/") ||
    pathname === "/terms" ||
    pathname === "/termsandcondition" ||
    pathname === "/privacy" ||
    pathname === "/privacypolicy" ||
    pathname === "/cancellation-refund-policy" ||
    pathname === "/delivery-policy" ||
    pathname === "/food-safety" ||
    pathname === "/cod-policy" ||
    pathname === "/account-deletion" ||
    pathname === "/contact-grievance" ||
    pathname === "/contact" ||
    pathname === "/intellectual-property" ||
    pathname === "/about" ||
    pathname === "/cookie-policy" ||
    pathname === "/legal" ||
    pathname.startsWith("/legal/") ||
    cleanCustomerSlug === "policies" ||
    pathname === "/track" ||
    pathname.startsWith("/track/") ||
    pathname === "/order-confirmation" ||
    pathname.startsWith("/order-confirmation/") ||
    pathname.startsWith("/auth/forgot-password") ||
    pathname.startsWith("/auth/forget-password");

  // ──────────────────────────────────────────
  // USER-FACING CONSUMER PAGES — only for USER role & unauthenticated visitors
  // ──────────────────────────────────────────
  const isUserFacingPage =
    pathname === "/" ||
    pathname.startsWith("/explore") ||
    pathname.startsWith("/food-explore") ||
    pathname.startsWith("/restaurant") ||
    pathname.startsWith("/room-booking") ||
    pathname === "/cart" ||
    pathname === "/user/cart" ||
    pathname === "/user/user-cart" ||
    pathname === "/settings-desktop" ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/shop/");

  if (isAuthenticated && userRole && !isLegalPage && isUserFacingPage) {
    const role = userRole.toUpperCase();
    if (role !== "USER") {
      if (role === "SELLER" && supportsSubdomains(singleHost)) {
        const sellerOrigin = getPortalOrigin("seller", singleHost, proto);
        return NextResponse.redirect(buildPublicUrl("/dashboard", sellerOrigin));
      }
      if (role === "DELIVERY" && supportsSubdomains(singleHost)) {
        const riderOrigin = getPortalOrigin("rider", singleHost, proto);
        return NextResponse.redirect(buildPublicUrl("/dashboard", riderOrigin));
      }
      return NextResponse.redirect(buildPublicUrl(getDashboardForRole(role)));
    }
  }

  // ──────────────────────────────────────────
  // LOGIN PAGE GUARDS
  // ──────────────────────────────────────────
  const isUserLoginPage =
    pathname === "/login" ||
    pathname === "/auth/login" ||
    pathname === "/signup" ||
    (pathname.startsWith("/auth/login") &&
      !pathname.startsWith("/auth/login/admin") &&
      !pathname.startsWith("/auth/login/delivery") &&
      !pathname.startsWith("/auth/login/seller"));
  const isSellerLoginPage =
    pathname === "/seller" ||
    pathname === "/seller/login" ||
    pathname === "/seller/res/login" ||
    pathname.startsWith("/seller/login") ||
    pathname.startsWith("/seller/res/login") ||
    pathname === "/auth/login/seller";
  const isAdminLoginPage =
    pathname === "/admin" ||
    pathname === "/auth/login/admin" ||
    pathname === "/admin/login";
  const isDeliveryLoginPage =
    pathname === "/delivery" ||
    pathname === "/auth/login/delivery";

  if (isAuthenticated && userRole) {
    const role = userRole.toUpperCase();
    if (role === "USER" && isUserLoginPage) {
      return NextResponse.redirect(buildPublicUrl("/"));
    }
    if (
      (role === "ADMIN" || role === "SUPERADMIN" || role === "AGENT" || role === "SUPPORT") &&
      isAdminLoginPage
    ) {
      return NextResponse.redirect(buildPublicUrl(getDashboardForRole(role)));
    }
    if (role === "DELIVERY" && isDeliveryLoginPage) {
      return NextResponse.redirect(buildPublicUrl("/dashboard/delivery"));
    }
    if (role === "SELLER" && isSellerLoginPage) {
      return NextResponse.redirect(buildPublicUrl("/seller/dashboard"));
    }
  }

  // ──────────────────────────────────────────
  // NON-SUBDOMAIN FALLBACK ROLE-BASED ROUTE CLASSIFICATION (IP / preview deployments)
  // ──────────────────────────────────────────
  const isPublicSellerPath = isPublicSellerInternalPath(pathname);

  const isSellerRoute =
    (pathname === "/seller" ||
      pathname.startsWith("/seller/") ||
      pathname === "/dashboard/seller" ||
      pathname.startsWith("/dashboard/seller/")) &&
    !isPublicSellerPath;

  const isPublicAdminPath =
    pathname === "/admin" ||
    pathname === "/auth/login/admin" ||
    pathname === "/admin/login";

  const isAdminRoute =
    (pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/dashboard/admin" ||
      pathname.startsWith("/dashboard/admin/") ||
      pathname === "/dashboard/superadmin" ||
      pathname.startsWith("/dashboard/superadmin/") ||
      pathname === "/dashboard/support" ||
      pathname.startsWith("/dashboard/support/")) &&
    !isPublicAdminPath;

  const isPublicDeliveryPath =
    pathname === "/delivery" ||
    pathname === "/auth/login/delivery" ||
    pathname === "/delivery-addresses-desktop" ||
    pathname === "/rider-legal" ||
    pathname.startsWith("/rider-legal/");

  const isDeliveryRoute =
    (pathname === "/delivery" ||
      pathname.startsWith("/delivery/") ||
      pathname === "/dashboard/delivery" ||
      pathname.startsWith("/dashboard/delivery/")) &&
    !isPublicDeliveryPath;

  const isUserCheckoutRoute =
    pathname === "/checkout" ||
    pathname === "/user/checkout" ||
    pathname === "/dashboard/user/checkout";

  const isUserAccountRoute =
    pathname.startsWith("/dashboard/user") ||
    (pathname.startsWith("/user/") &&
      pathname !== "/user/cart" &&
      pathname !== "/user/user-cart") ||
    pathname === "/my-orders" ||
    pathname === "/track-order" ||
    pathname === "/orders-desktop" ||
    pathname === "/order-history-desktop" ||
    pathname === "/my-subscription" ||
    pathname === "/my-subscriptions" ||
    pathname === "/my-subscriptions-desktop" ||
    pathname === "/mysubscription" ||
    pathname === "/mysubscriptions" ||
    pathname === "/subscription" ||
    pathname === "/subscriptions" ||
    pathname === "/payment-methods-desktop" ||
    pathname === "/delivery-addresses-desktop" ||
    pathname === "/notifications-desktop";

  const isUserProtectedRoute = isUserCheckoutRoute || isUserAccountRoute;

  if (!isAuthenticated) {
    if (
      (pathname === "/my-orders" || pathname === "/orders-desktop" || pathname === "/track-order") &&
      request.nextUrl.searchParams.has("orderId")
    ) {
      const orderId = request.nextUrl.searchParams.get("orderId");
      return NextResponse.redirect(
        buildPublicUrl(`/track?orderId=${encodeURIComponent(orderId || "")}`)
      );
    }

    if (isSellerRoute && hasTokenParam) {
      return NextResponse.next();
    }
    if (isSellerRoute) {
      const callbackUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        buildPublicUrl(`/seller/login?callbackUrl=${callbackUrl}`)
      );
    }
    if (isAdminRoute) {
      const callbackUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        buildPublicUrl(`/auth/login/admin?callbackUrl=${callbackUrl}`)
      );
    }
    if (isDeliveryRoute) {
      const callbackUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        buildPublicUrl(`/auth/login/delivery?callbackUrl=${callbackUrl}`)
      );
    }
    if (isUserProtectedRoute) {
      const callbackUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        buildPublicUrl(`/login?callbackUrl=${callbackUrl}`)
      );
    }
    return NextResponse.next();
  }

  if (userRole) {
    const role = userRole.toUpperCase();

    if (role === "SELLER") {
      if (isAdminRoute || isDeliveryRoute || isUserProtectedRoute) {
        return NextResponse.redirect(buildPublicUrl("/seller/dashboard"));
      }
    }

    if (role === "USER") {
      if (isSellerRoute || isAdminRoute || isDeliveryRoute) {
        return NextResponse.redirect(buildPublicUrl("/"));
      }
    }

    if (
      role === "AGENT" ||
      role === "ADMIN" ||
      role === "SUPERADMIN" ||
      role === "SUPPORT"
    ) {
      if (isSellerRoute || isDeliveryRoute || isUserProtectedRoute) {
        return NextResponse.redirect(buildPublicUrl(getDashboardForRole(role)));
      }
    }

    if (role === "DELIVERY") {
      if (isSellerRoute || isAdminRoute || isUserProtectedRoute) {
        return NextResponse.redirect(buildPublicUrl("/dashboard/delivery"));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|ico)$).*)",
  ],
};
