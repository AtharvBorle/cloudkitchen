"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, AlertCircle } from "lucide-react";
import { PasswordInput } from "@/components/common/PasswordInput/PasswordInput";
import { fetchApi } from "@/lib/fetch-api";
import { updateCachedProfile } from "@/hooks/useSellerProfile";
import { discardExistingSession } from "@/lib/logout";
import { validateEmail } from "@/lib/email-validation";
import { sellerRoute } from "@/lib/portal-urls";
import styles from "./ResSellerLogin.module.css";

export interface ResSellerLoginProps {
  onSuccess?: () => void;
  onboardingHref?: string;
  forgotPasswordHref?: string;
  termsHref?: string;
  privacyHref?: string;
}

export const ResSellerLogin: React.FC<ResSellerLoginProps> = ({
  onSuccess,
  onboardingHref,
  forgotPasswordHref,
  termsHref,
  privacyHref,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: authStatus } = useSession();
  const [host, setHost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHost(window.location.host);
    }
  }, []);

  const resolvedOnboardingHref = onboardingHref || sellerRoute("/registration", host);
  const resolvedForgotPasswordHref = forgotPasswordHref || sellerRoute("/forgot-password?type=seller", host);
  const resolvedTermsHref = termsHref || sellerRoute("/termsandcondition", host);
  const resolvedPrivacyHref = privacyHref || sellerRoute("/privacypolicy", host);

  useEffect(() => {
    if (authStatus === "authenticated" && session?.user?.role === "SELLER") {
      const explicitCallback = searchParams?.get("callbackUrl");
      router.replace(explicitCallback || sellerRoute("/res/dashboard", host));
    }
  }, [authStatus, session, router, searchParams, host]);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (authStatus === "loading") {
    return <div className={styles.pageContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#FFFBF7' }}>Loading...</div>;
  }

  if (authStatus === "authenticated" && session?.user?.role === "SELLER") {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMessage("Please enter your email or mobile number.");
      return;
    }

    let normalizedIdentifier = trimmed;
    if (trimmed.includes("@")) {
      const emailValidation = validateEmail(trimmed);
      if (!emailValidation.isValid) {
        setErrorMessage(emailValidation.error || "Please enter a valid email address.");
        return;
      }
      normalizedIdentifier = emailValidation.normalizedEmail;
    } else {
      const digits = trimmed.replace(/\D/g, "");
      if (digits.length < 10) {
        setErrorMessage("Please enter a valid 10-digit mobile number or email address.");
        return;
      }
      normalizedIdentifier = digits.length > 10 ? digits.slice(-10) : digits;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      await discardExistingSession();
      const res = await signIn("credentials", {
        redirect: false,
        email: normalizedIdentifier,
        password: password.trim(),
        loginType: "SELLER",
      });

      if (res?.error) {
        if (res.error === "USER_NOT_FOUND" || res.error.includes("USER_NOT_FOUND")) {
          setErrorMessage("Owner account not found. Please start onboarding.");
        } else if (res.error.includes("ACCOUNT_DELETED")) {
          setErrorMessage("This seller account has been permanently deleted.");
        } else if (res.error === "INVALID_PASSWORD" || res.error.includes("INVALID_PASSWORD")) {
          setErrorMessage("Incorrect password. Please try again.");
        } else if (res.error.includes("ROLE_MISMATCH")) {
          setErrorMessage("Access denied. This portal is strictly for Seller/Owner accounts.");
        } else {
          setErrorMessage("Invalid credentials. Please verify your email/mobile number and password.");
        }
      } else {
        if (onSuccess) {
          onSuccess();
        } else {
          try {
            const profRes = await fetchApi("/api/seller/profile");
            if (profRes.ok) {
              const profJson = await profRes.json();
              const user = profJson.data?.user || profJson.user;
              const profile = profJson.data?.profile || profJson.profile;
              const vStatus = profile?.verificationStatus;

              updateCachedProfile({
                user,
                profile,
                isOnline: profile?.isOnline ?? true,
              });

              const explicitCallback = searchParams?.get("callbackUrl");

              if (vStatus === "APPROVED") {
                router.push(explicitCallback || sellerRoute("/res/dashboard", host));
              } else if (vStatus === "REVISION") {
                router.push(
                  explicitCallback && explicitCallback.includes("/revision")
                    ? explicitCallback
                    : sellerRoute("/revision", host)
                );
              } else if (vStatus === "REJECTED" || vStatus === "PENDING") {
                router.push(
                  explicitCallback &&
                    (explicitCallback.includes("/verification") ||
                      explicitCallback.includes("/registration"))
                    ? explicitCallback
                    : sellerRoute("/verification-status", host)
                );
              } else {
                router.push(explicitCallback || sellerRoute("/verification-status", host));
              }
            } else {
              router.push(sellerRoute("/registration", host));
            }
          } catch (routeErr) {
            console.error("Post-login status check error:", routeErr);
            router.push(sellerRoute("/verification-status", host));
          }
        }
      }
    } catch (err) {
      setErrorMessage("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.screenWrapper}>
      <div className={styles.mobileFrame}>
        {/* Top Header: Logo & Title */}
        <header className={styles.headerArea}>
          <Link href="/" className={styles.logoBadgeWrapper} aria-label="Neo Cloud Bites Home">
            <div className={styles.logoBadge}>
              <Image
                src="/images/seller-login-badge.png"
                alt="Neo Cloud Bites Logo"
                width={56}
                height={56}
                className={styles.badgeImage}
                priority
              />
            </div>
          </Link>
          <span className={styles.brandLabel}>Neo Cloud Bites</span>
          <h1 className={styles.title}>Owner Login</h1>
          <p className={styles.subtitle}>
            Sign in to manage your cloud kitchen, orders, and onboarding.
          </p>
        </header>

        {/* Login Form Card */}
        <form onSubmit={handleSubmit} className={styles.formCard}>
          {searchParams?.get("deletion_scheduled") === "true" && (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "12px 14px",
                backgroundColor: "#FEF2F2",
                border: "1px solid #FCA5A5",
                borderRadius: "10px",
                fontSize: "0.85rem",
                color: "#991B1B",
                lineHeight: "1.4",
                marginBottom: "8px",
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong>Account Deletion Scheduled:</strong> Your kitchen is currently offline. You have a 30-day grace period to restore your account simply by logging back in.
              </div>
            </div>
          )}

          {errorMessage && (
            <div className={styles.errorMessage} role="alert">
              {errorMessage}
            </div>
          )}

          {/* Owner Email / Mobile Number Field */}
          <div className={styles.fieldGroup}>
            <label htmlFor="resOwnerEmail" className={styles.label}>
              Owner Email / Mobile Number
            </label>
            <div className={styles.inputWrapper}>
              <Mail size={18} className={styles.fieldIcon} />
              <input
                id="resOwnerEmail"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="owner@cloudkitchen.com or 10-digit mobile"
                className={styles.input}
                required
                autoComplete="username"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className={styles.fieldGroup}>
            <PasswordInput
              id="resOwnerPassword"
              label="Password"
              required
              showLeftIcon
              placeholder="••••••••"
              value={password}
              onChange={(val) => setPassword(val)}
              autoComplete="current-password"
            />
          </div>

          {/* Forgot Password Link */}
          <div className={styles.optionsRow} style={{ justifyContent: "flex-end" }}>
            <Link href={resolvedForgotPasswordHref} className={styles.forgotPasswordLink}>
              Forgot Password?
            </Link>
          </div>

          {/* Submit Sign In Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={styles.loginBtn}
          >
            {isLoading ? (
              <div className={styles.spinner} aria-label="Loading" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={18} strokeWidth={2.4} />
              </>
            )}
          </button>
        </form>

        {/* Bottom Section: Divider & Onboarding CTA */}
        <div className={styles.bottomSection}>
          <div className={styles.dividerRow}>
            <div className={styles.dividerLine} />
            <span className={styles.dividerText}>New to Neo Cloud Room?</span>
          </div>

          <Link href={resolvedOnboardingHref} className={styles.onboardingBtn}>
            Start Onboarding
          </Link>
        </div>

        {/* Footer Legal Terms */}
        <footer className={styles.footerArea}>
          <p className={styles.legalText}>
            By signing in, you agree to our{" "}
            <Link href={resolvedTermsHref} className={styles.legalLink}>
              Seller Agreement
            </Link>{" "}
            and{" "}
            <Link href={resolvedPrivacyHref} className={styles.legalLink}>
              Privacy Policy
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default ResSellerLogin;
