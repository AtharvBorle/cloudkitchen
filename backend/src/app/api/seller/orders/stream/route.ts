import { NextRequest } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { realtimeEmitter, RealtimeOrderPayload } from "@/lib/realtime-events";
import { getCorsHeaders } from "@/lib/cors";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function OPTIONS(req: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

export async function GET(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);
  try {
    let session = await getAuthSession();
    let user = session?.user;

    // Mobile fallback: allow query param token if EventSource cannot pass Authorization header
    if (!user) {
      const { searchParams } = new URL(req.url);
      const queryToken = searchParams.get("token") || searchParams.get("accessToken");
      if (queryToken) {
        try {
          const secret = process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only";
          const decoded = jwt.verify(queryToken, secret) as any;
          if (decoded?.id) {
            const dbUser = await db.user.findUnique({
              where: { id: decoded.id },
              select: { id: true, role: true, email: true, name: true, isActive: true, deletedAt: true, isPermanentlyDeleted: true }
            });
            if (dbUser && dbUser.isActive && !dbUser.deletedAt && !dbUser.isPermanentlyDeleted) {
              user = { id: dbUser.id, role: dbUser.role, email: dbUser.email, name: dbUser.name };
            }
          }
        } catch {}
      }
    }

    if (!user) {
      return new Response(JSON.stringify({ success: false, message: "Please log in first to connect to the kitchen order stream.", error: "Please log in first to connect to the kitchen order stream." }), {
        status: 401,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }
    if (user.role !== "SELLER") {
      return new Response(JSON.stringify({ success: false, message: "Access denied. Seller account required.", error: "Access denied. Seller account required." }), {
        status: 403,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }

    const sellerProfile = await db.sellerProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!sellerProfile) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Seller profile not found. Please complete seller registration.",
          error: "Seller profile not found. Please complete seller registration.",
        }),
        {
          status: 404,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    const sellerId = sellerProfile.id;
    const sellerChannel = `seller:${sellerId}`;

    let cleanup = () => {};

    const stream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        let isClosed = false;

        const safeEnqueue = (dataStr: string) => {
          if (isClosed) return;
          try {
            controller.enqueue(encoder.encode(dataStr));
          } catch (e) {
            isClosed = true;
          }
        };

        // 1. Initial Connection Handshake
        safeEnqueue(
          `event: connected\ndata: ${JSON.stringify({
            connected: true,
            sellerId,
            message: "Real-time seller order stream established",
            timestamp: new Date().toISOString(),
          })}\n\n`
        );

        // 2. Real-time Event Listener (strictly isolated to this seller's kitchen)
        const handleOrderEvent = (payload: RealtimeOrderPayload) => {
          const eventSellerId = payload?.sellerId || payload?.order?.sellerId;
          if (!eventSellerId || String(eventSellerId) !== String(sellerId)) {
            return;
          }
          safeEnqueue(`event: order\ndata: ${JSON.stringify(payload)}\n\n`);
        };

        realtimeEmitter.on(sellerChannel, handleOrderEvent);

        // 3. Keepalive every 4s to prevent proxy/idle timeouts
        const heartbeat = setInterval(() => {
          safeEnqueue(`: keepalive ${new Date().toISOString()}\n\n`);
        }, 4000);

        cleanup = () => {
          if (isClosed) return;
          isClosed = true;
          clearInterval(heartbeat);
          realtimeEmitter.off(sellerChannel, handleOrderEvent);
          try {
            controller.close();
          } catch {}
        };

        if (req.signal) {
          req.signal.addEventListener("abort", () => {
            cleanup();
          });
        }
      },
      cancel() {
        cleanup();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform, must-revalidate, no-store",
        "Connection": "keep-alive",
        "Content-Encoding": "none",
        "X-Accel-Buffering": "no",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Seller SSE stream error:", error);
    return new Response(JSON.stringify({ error: "Failed to initialize real-time stream" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  }
}
