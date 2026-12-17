import type { Metadata } from "next";

import ProductPageClient from "./ProductPageClient";
import { buildMetadata } from "@/app/seo";
import { getAllProducts, getProductBySlug } from "@/redux/api/productApi";
import { isCrossLineType } from "@/types/product";

// OLD IMPLEMENTATION - Kept for reference (incompatible with Next.js static export).
// export const dynamic = "force-dynamic";
// export const revalidate = 0;

// NEW IMPLEMENTATION
export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const slugs = new Set<string>();
  const limit = 100;
  let page = 1;
  let totalPages = 1;

  try {
    do {
      const { items, pagination } = await getAllProducts({ page, limit });

      for (const product of items) {
        const slug = typeof product.slug === "string" ? product.slug.trim() : "";
        if (slug) {
          slugs.add(slug);
        }
      }

      const reportedTotalPages = Number(pagination?.totalPages);
      if (Number.isFinite(reportedTotalPages) && reportedTotalPages >= 1) {
        totalPages = reportedTotalPages;
      } else {
        break;
      }

      if (items.length === 0) {
        break;
      }

      page += 1;
    } while (page <= totalPages);
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown error fetching product list.";
    throw new Error(
      `Failed to generate static params for /products/[slug] on page ${page}: ${details}`
    );
  }

  if (slugs.size === 0) {
    throw new Error(
      "generateStaticParams for /products/[slug] received zero valid product slugs from the backend API."
    );
  }

  return Array.from(slugs, (slug) => ({ slug }));
}

function formatSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fallbackTitle = formatSlug(slug);

  try {
    const product = await getProductBySlug(slug);

    return buildMetadata({
      title: product.name,
      description:
        product.shortDescription ||
        product.description ||
        (isCrossLineType(product.productType)
          ? `Explore ${product.name} from Kaka Dikro's Cross Line collection.`
          : `Explore ${product.name} from Kaka Dikro's authentic masala collection.`),
      path: `/products/${slug}`,
      keywords: [product.name, product.category, product.brand, ...(product.tags || [])].filter(
        Boolean
      ) as string[],
      image: product.images?.[0]?.url || undefined,
    });
  } catch {
    return buildMetadata({
      title: fallbackTitle,
      description: `Explore ${fallbackTitle} from Kaka Dikro's authentic masala collection.`,
      path: `/products/${slug}`,
    });
  }
}

export default function ProductPage() {
  return <ProductPageClient />;
}
