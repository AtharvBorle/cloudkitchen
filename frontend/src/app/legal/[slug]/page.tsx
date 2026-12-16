import { notFound } from "next/navigation";
import { CustomerLegalPageShell } from "@/components/legal";
import { findPolicyBySlug } from "@/lib/legal-policies";

export default async function CustomerLegalSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = findPolicyBySlug("customer", slug);
  if (!policy) {
    notFound();
  }
  return <CustomerLegalPageShell slug={policy.slug} />;
}
