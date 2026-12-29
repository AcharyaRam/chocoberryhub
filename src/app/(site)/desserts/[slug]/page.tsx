import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DessertPage } from "@/components/product/DessertPage";
import { sharing } from "@/lib/sharing";
import { startingPriceOfProduct } from "@/lib/store-types";
import { getPublicStoreData } from "@/lib/storefront";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicStoreData();
  const product = data.products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Dessert" };
  }
  const { from, varies } = startingPriceOfProduct(product);
  return {
    title: product.name,
    ...sharing(
      `${product.name} | ${data.settings.storeName}`,
      `${product.about.replace("{chocolate}", "chocolate")} ${varies ? "From " : ""}₹${from}.`,
      `/desserts/${slug}`,
    ),
  };
}

async function DynamicDessertBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublicStoreData();
  const product = data.products.find((p) => p.slug === slug);
  if (!product) notFound();
  return <DessertPage slug={slug} />;
}

export default function DynamicDessertPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-pink" />}>
      <DynamicDessertBody params={params} />
    </Suspense>
  );
}
