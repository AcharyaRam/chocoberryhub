import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../../_components/AdminShell";
import { ProductForm } from "../../_components/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdminPage();
  const { id } = await params;
  const productId = Number(id);
  const data = getAdminStoreData();
  const product = data.products.find((p) => p.id === productId);
  if (!product) notFound();

  return (
    <AdminShell
      user={user}
      title={`Edit: ${product.name}`}
      subtitle={`/${product.slug} · Configure variants, size prices, images, and extras`}
      actions={
        <a
          href={`/desserts/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-4 py-2 text-xs font-bold text-chocolate transition hover:bg-wafer/60"
        >
          View on Storefront ↗
        </a>
      }
    >
      <ProductForm
        product={product}
        chocolates={data.chocolates}
        sizes={data.sizes}
        extras={data.extras}
      />
    </AdminShell>
  );
}
