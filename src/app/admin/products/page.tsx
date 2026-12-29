import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { ProductsManager } from "../_components/ProductsManager";

export default async function AdminProductsPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Products & Menu"
      subtitle="Add, edit, duplicate, reorder, feature, and configure variants, sizes, and extras"
      actions={
        <Link
          href="/admin/products/new"
          className="rounded-full bg-berry px-4 py-2 text-xs font-bold text-cream shadow-sm transition hover:bg-berry-deep sm:text-sm"
        >
          + Add Dessert
        </Link>
      }
    >
      <ProductsManager initialProducts={data.products} />
    </AdminShell>
  );
}
