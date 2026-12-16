import { NextResponse } from "next/server";
import { getCorsHeaders } from "@/lib/cors";
import {
  PORTAL_ORIGINS,
  PORTAL_ROUTE_MAPS,
  LEGAL_POLICY_CATALOG,
  buildPolicyUrls,
  type PortalRole,
  type EnvMode,
} from "@/lib/portal-legal-catalog";

export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

export async function GET(req: Request) {
  const headers = getCorsHeaders(req);
  try {
    const { searchParams } = new URL(req.url);
    const envParam = searchParams.get("env") as EnvMode | null;
    const portalParam = searchParams.get("portal") as PortalRole | null;

    if (envParam && !["production", "development", "local"].includes(envParam)) {
      return NextResponse.json(
        { success: false, message: "Invalid env query parameter. Use production, development, or local.", error: "Invalid env query parameter." },
        { status: 400, headers }
      );
    }
    if (portalParam && !["customer", "seller", "rider"].includes(portalParam)) {
      return NextResponse.json(
        { success: false, message: "Invalid portal query parameter. Use customer, seller, or rider.", error: "Invalid portal query parameter." },
        { status: 400, headers }
      );
    }

    const roles: PortalRole[] = portalParam ? [portalParam] : ["customer", "seller", "rider"];
    const origins = envParam ? { [envParam]: PORTAL_ORIGINS[envParam] } : PORTAL_ORIGINS;

    const portals: Record<string, any> = {};
    for (const role of roles) {
      const legalRoutes = LEGAL_POLICY_CATALOG.filter((doc) => doc.role === role).map((doc) => ({
        slug: doc.slug,
        path: `/${doc.slug}`,
        title: doc.title,
        urls: buildPolicyUrls(role, doc.slug),
      }));

      portals[role] = {
        origins: envParam
          ? { [envParam]: PORTAL_ORIGINS[envParam][role] }
          : {
              production: PORTAL_ORIGINS.production[role],
              development: PORTAL_ORIGINS.development[role],
              local: PORTAL_ORIGINS.local[role],
            },
        routes: PORTAL_ROUTE_MAPS[role],
        legalRoutes,
      };
    }

    return NextResponse.json(
      {
        success: true,
        message: "Portal origins and route structure retrieved successfully.",
        data: { origins, portals },
      },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("Portal routes catalog error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load portal routes catalog.", error: "Failed to load portal routes catalog." },
      { status: 500, headers }
    );
  }
}
