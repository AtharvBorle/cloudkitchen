"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Trash2, Compass, ArrowRight } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import { Footer } from "@/components/explore-desktop/footer";
import {
  FavouriteItem,
  FAVOURITES_UPDATED_EVENT,
  clearAllFavourites,
  getFavouriteItems,
  removeFavouriteItem,
  syncFavouritesFromBackend,
} from "@/lib/favourites";

export default function FavouritesPage() {
  const router = useRouter();
  const [items, setItems] = useState<FavouriteItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  const loadItems = () => {
    setItems(getFavouriteItems());
  };

  useEffect(() => {
    setIsMounted(true);
    loadItems();
    syncFavouritesFromBackend(true);

    const handleUpdate = () => loadItems();
    window.addEventListener(FAVOURITES_UPDATED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(FAVOURITES_UPDATED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#F8FAFC" }}>
      <Navbar />

      <main
        style={{
          flex: 1,
          width: "100%",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "28px 16px 56px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h1 style={{ margin: 0, fontSize: "clamp(1.4rem, 3vw, 1.9rem)", fontWeight: 800, color: "#0F172A" }}>
                My Favourites
              </h1>
              {isMounted && (
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "#EA580C",
                    backgroundColor: "#FFF7ED",
                    border: "1px solid #FED7AA",
                    padding: "3px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {items.length} {items.length === 1 ? "saved item" : "saved items"}
                </span>
              )}
            </div>
            <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "#64748B" }}>
              Quickly revisit your liked dishes and featured collections anytime.
            </p>
          </div>

          {isMounted && items.length > 0 && (
            <button
              type="button"
              onClick={() => clearAllFavourites()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "10px",
                border: "1px solid #FECACA",
                backgroundColor: "#FEF2F2",
                color: "#DC2626",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Trash2 size={14} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {!isMounted ? null : items.length === 0 ? (
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2E8F0",
              borderRadius: "18px",
              padding: "56px 20px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "#FFF1F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Heart size={30} color="#EF4444" strokeWidth={2} />
            </div>
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#0F172A" }}>
              No favourites saved yet
            </h2>
            <p style={{ margin: 0, maxWidth: "400px", fontSize: "0.9rem", color: "#64748B", lineHeight: 1.5 }}>
              Tap the heart icon on any featured collection or dish to save it here for quick access on both mobile and desktop.
            </p>
            <Link
              href="/explore-desktop"
              style={{
                marginTop: "6px",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 20px",
                borderRadius: "12px",
                backgroundColor: "#FF5500",
                color: "#FFFFFF",
                fontSize: "0.9rem",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 12px rgba(255, 85, 0, 0.25)",
              }}
            >
              <Compass size={17} />
              <span>Explore Food</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "18px",
            }}
          >
            {items.map((item) => (
              <article
                key={item.id}
                onClick={() => router.push(item.link || "/explore-desktop")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(item.link || "/explore-desktop");
                  }
                }}
                style={{
                  position: "relative",
                  borderRadius: "16px",
                  overflow: "hidden",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ position: "relative", width: "100%", height: "170px", backgroundColor: "#F1F5F9" }}>
                  <img
                    src={item.image || "/images/places/place-pizza.png"}
                    alt={item.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  {item.badge && (
                    <span
                      style={{
                        position: "absolute",
                        top: "10px",
                        left: "10px",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        backgroundColor: "rgba(15, 23, 42, 0.78)",
                        color: "#FFFFFF",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.title} from favourites`}
                    title="Remove from favourites"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFavouriteItem(item.id);
                    }}
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      border: "none",
                      backgroundColor: "rgba(255, 255, 255, 0.94)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.14)",
                    }}
                  >
                    <Heart size={18} color="#EF4444" fill="#EF4444" strokeWidth={2} />
                  </button>
                </div>

                <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      color: "#0F172A",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.title}
                  </h3>
                  <ArrowRight size={16} color="#EA580C" style={{ flexShrink: 0 }} />
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
