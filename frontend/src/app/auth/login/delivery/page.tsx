"use client";

import { signIn, getSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PasswordInput } from "@/components/common/PasswordInput/PasswordInput";
import { discardExistingSession } from "@/lib/logout";
import { validateEmail } from "@/lib/email-validation";
import { riderRoute } from "@/lib/portal-urls";

export default function DeliveryLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [host, setHost] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setHost(window.location.host);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const emailValidation = validateEmail(email);
        if (!emailValidation.isValid) {
            setError(emailValidation.error || "Please enter a valid email address.");
            return;
        }

        setLoading(true);

        try {
            await discardExistingSession();
            const res = await signIn("credentials", {
                redirect: false,
                email: emailValidation.normalizedEmail,
                password,
                loginType: "DELIVERY",
            });

            if (res?.error) {
                if (res.error === "USER_NOT_FOUND" || res.error.includes("USER_NOT_FOUND")) {
                    setError("Account not found.");
                } else if (res.error === "INVALID_PASSWORD" || res.error.includes("INVALID_PASSWORD")) {
                    setError("Incorrect password.");
                } else if (res.error.includes("ROLE_MISMATCH_DELIVERY")) {
                    setError("Access denied. Only Delivery personnel can log in here.");
                } else {
                    setError("Invalid email or password.");
                }
            } else {
                const session = await getSession();
                const role = session?.user?.role;

                const params = new URLSearchParams(window.location.search);
                const callbackUrl = params.get("callbackUrl");
                if (callbackUrl && callbackUrl.startsWith("/")) {
                    window.location.href = callbackUrl;
                } else {
                    let redirectPath = riderRoute("/dashboard", host);
                    if (role === "SUPERADMIN") {
                        redirectPath = "/dashboard/superadmin";
                    } else if (role === "AGENT") {
                        redirectPath = "/dashboard/admin";
                    } else if (role === "SELLER") {
                        redirectPath = "/dashboard";
                    } else if (role === "USER") {
                        redirectPath = "/dashboard/user";
                    }
                    window.location.href = redirectPath;
                }
            }
        } catch (err: any) {
            setError("An unexpected error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <h2 className="auth-title" style={{ color: "var(--furniture)" }}>Delivery Portal</h2>
                <p style={{ color: "var(--text-muted)", marginBottom: "25px", marginTop: "-15px", fontSize: "0.95rem" }}>
                    Manage delivery runs and track orders
                </p>

                {error && <div className="badge badge-danger">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                            placeholder="Delivery Rider Email"
                            required
                        />
                    </div>

                    <div className="input-group" style={{ marginBottom: "16px" }}>
                        <PasswordInput
                            id="password"
                            value={password}
                            onChange={(val) => setPassword(val)}
                            placeholder="Password"
                            required
                            autoComplete="current-password"
                            minLength={6}
                        />
                    </div>

                    <button type="submit" className="btn btn-amber" disabled={loading}>
                        {loading ? "Verifying..." : "Rider Access"}
                    </button>
                </form>

                <div className="auth-footer-text">
                    <Link href={riderRoute("/forgot-password", host)} style={{ color: 'var(--text-muted)' }}>Forgot Password?</Link>
                </div>

                <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #F1F5F9", fontSize: "0.78rem", color: "#64748B", textAlign: "center", lineHeight: 1.5 }}>
                    By signing in, you agree to the{" "}
                    <Link href={riderRoute("/termsandcondition", host)} style={{ color: "#EA580C", fontWeight: 600, textDecoration: "underline" }}>
                        Rider Terms &amp; Conditions
                    </Link>
                    ,{" "}
                    <Link href={riderRoute("/privacypolicy", host)} style={{ color: "#EA580C", fontWeight: 600, textDecoration: "underline" }}>
                        Privacy Policy
                    </Link>
                    , and{" "}
                    <Link href={riderRoute("/legal", host)} style={{ color: "#EA580C", fontWeight: 600, textDecoration: "underline" }}>
                        Rider Legal Policies
                    </Link>.
                </div>
            </div>
        </div>
    );
}
