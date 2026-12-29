import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { SizesManager } from "../_components/SizesManager";

export default async function AdminSizesPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Sizes & Servings"
      subtitle="Define reusable portion sizes like Regular, Large, or Party Pack that products can opt into"
    >
      <SizesManager initialSizes={data.sizes} />
    </AdminShell>
  );
}
