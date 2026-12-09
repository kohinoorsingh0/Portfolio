import { notFound, redirect } from "next/navigation";
import { PACKAGES } from "@/lib/demoCategories";
import { getSubCategories } from "@/lib/api";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ package: string; category: string }>;
}

export default async function CategoryRedirectPage({ params }: PageProps) {
  const { package: pkgSlug, category: catSlug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === pkgSlug);

  if (!pkg) {
    notFound();
  }

  const normalizedCat = catSlug.trim().toLowerCase();
  const subCategories = await getSubCategories();
  const matchedSub = subCategories.find((c) => c.slug === normalizedCat);

  if (matchedSub) {
    redirect(
      `/services/demos/${pkg.slug}?category=${encodeURIComponent(
        matchedSub.slug
      )}`
    );
  }

  redirect(`/services/demos/${pkg.slug}`);
}
