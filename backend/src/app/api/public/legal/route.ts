import { NextResponse } from "next/server";
import { getCorsHeaders } from "@/lib/cors";
import {
  COMPANY_ENTITY_DETAILS,
  LEGAL_POLICY_CATALOG,
  PORTAL_ORIGINS,
  buildPolicyUrls,
  type PortalRole,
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
    const roleParam = searchParams.get("role")?.toLowerCase() as PortalRole | undefined;
    const slugParam = searchParams.get("slug")?.toLowerCase().trim();

    if (roleParam && !["customer", "seller", "rider"].includes(roleParam)) {
      return NextResponse.json(
        { success: false, message: "Invalid role parameter. Use customer, seller, or rider.", error: "Invalid role parameter." },
        { status: 400, headers }
      );
    }

    let items = LEGAL_POLICY_CATALOG.filter((doc) => (!roleParam ? true : doc.role === roleParam));

    if (slugParam) {
      items = items.filter(
        (doc) => doc.slug === slugParam || doc.aliases.includes(slugParam)
      );
      if (items.length === 0) {
        return NextResponse.json(
          { success: false, message: `No legal policy found for slug '${slugParam}'.`, error: `No legal policy found for slug '${slugParam}'.` },
          { status: 404, headers }
        );
      }
    }

    const policies = items.map((doc) => ({
      ...doc,
      path: `/${doc.slug}`,
      legalHubUrls: {
        production: `${PORTAL_ORIGINS.production[doc.role]}/legal`,
        development: `${PORTAL_ORIGINS.development[doc.role]}/legal`,
        local: `${PORTAL_ORIGINS.local[doc.role]}/legal`,
      },
      urls: buildPolicyUrls(doc.role, doc.slug),
    }));

    return NextResponse.json(
      {
        success: true,
        message: "Legal policy directory fetched successfully.",
        data: {
          company: COMPANY_ENTITY_DETAILS,
          totalCount: policies.length,
          policies,
        },
      },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("Legal directory fetch error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch legal policies directory.", error: "Failed to fetch legal policies directory." },
      { status: 500, headers }
    );
  }
}
