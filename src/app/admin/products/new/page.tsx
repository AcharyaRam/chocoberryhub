import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../../_components/AdminShell";
import { ProductForm } from "../../_components/ProductForm";

export default async function NewProductPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Add New Dessert"
      subtitle="Create a new dessert with custom chocolate options, sizes, pricing, and extras"
    >
      <ProductForm
        chocolates={data.chocolates}
        sizes={data.sizes}
        extras={data.extras}
      />
    </AdminShell>
  );
}
