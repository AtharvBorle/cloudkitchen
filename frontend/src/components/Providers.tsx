"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    getPortalFromHost,
    normalizePortalPathname,
    riderRoute,
    sellerRoute,
} from "@/lib/portal-urls";

function AuthHistorySecurityLock() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, status } = useSession();

    useEffect(() => {
        const isLoggedOut = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("logged_out") === "true";
        if (isLoggedOut || status !== "authenticated" || !session?.user) {
            return;
        }

        const host = typeof window !== "undefined" ? window.location.host : "";
        const normPath = normalizePortalPathname(pathname, host);
        const role = ((session.user as any)?.role || "USER").toUpperCase();
        const isSeller = role === "SELLER";
        const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

        const isSellerOnboarding = Boolean(
            normPath?.startsWith("/seller/registration") ||
            normPath?.startsWith("/seller/account-information") ||
            normPath?.startsWith("/seller/business-information") ||
            normPath?.startsWith("/seller/confirm-information") ||
            normPath?.startsWith("/seller/confirm-registration") ||
            normPath?.startsWith("/seller/legal-documents") ||
            normPath?.startsWith("/seller/legal-information") ||
            normPath?.startsWith("/seller/media-gallery") ||
            normPath?.startsWith("/seller/media-information") ||
            normPath?.startsWith("/seller/verification") ||
            normPath?.startsWith("/seller/revision")
        );

        if (isSeller && isSellerOnboarding) {
            return;
        }

        const targetDashboard = isSeller
            ? sellerRoute(normPath?.startsWith("/seller/res") || isMobile ? "/res/dashboard" : "/dashboard", host)
            : role === "ADMIN" || role === "SUPERADMIN"
            ? "/dashboard/admin"
            : role === "DELIVERY"
            ? riderRoute("/dashboard", host)
            : "/";

        const isAuthRoute = Boolean(
            normPath === "/login" ||
            normPath === "/auth/login" ||
            normPath === "/signup" ||
            normPath === "/auth/register/user" ||
            normPath === "/seller/login" ||
            normPath === "/seller/res/login" ||
            normPath === "/seller" ||
            normPath === "/auth/login/seller" ||
            normPath === "/delivery" ||
            normPath === "/auth/login/delivery"
        );

        if (isAuthRoute) {
            return;
        }

        const handlePopState = () => {
            const isLoggedOutNow = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("logged_out") === "true";
            if (isLoggedOutNow) {
                return;
            }

            const currentHost = window.location.host;
            const currentPath = normalizePortalPathname(window.location.pathname, currentHost);
            const isTargetAuth = Boolean(
                currentPath === "/login" ||
                currentPath === "/auth/login" ||
                currentPath === "/signup" ||
                currentPath === "/auth/register/user" ||
                currentPath === "/seller/login" ||
                currentPath === "/seller/res/login" ||
                currentPath === "/seller" ||
                currentPath === "/auth/login/seller" ||
                currentPath === "/delivery" ||
                currentPath === "/auth/login/delivery"
            );

            // Only intercept if browser back navigates to a login/auth page while authenticated
            if (isTargetAuth) {
                window.history.pushState({ authLocked: true }, "", targetDashboard);
                window.location.replace(targetDashboard);
            }
        };

        window.addEventListener("popstate", handlePopState);
        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, [status, session, pathname, router]);

    return null;
}

export function Providers({ children }: { children: ReactNode }) {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "";

    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            const target = e.target as HTMLElement;
            if (target && target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'number') {
                e.preventDefault();
                (target as HTMLInputElement).blur();
            }
        };
        document.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            document.removeEventListener('wheel', handleWheel);
        };
    }, []);

    return (
        <SessionProvider basePath="/api/auth" refetchOnWindowFocus={false}>
            <AuthHistorySecurityLock />
            {children}
        </SessionProvider>
    );
}
