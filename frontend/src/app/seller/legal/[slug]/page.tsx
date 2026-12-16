import { notFound } from "next/navigation";
import { LegalPolicyViewer } from "@/components/legal";
import { findPolicyBySlug } from "@/lib/legal-policies";

export default async function SellerLegalSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = findPolicyBySlug("seller", slug);
  if (!policy) {
    notFound();
  }
  return <LegalPolicyViewer policy={policy} />;
}
