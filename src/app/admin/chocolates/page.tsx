import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { ChocolatesManager } from "../_components/ChocolatesManager";

export default async function AdminChocolatesPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Chocolate Flavors & Swatches"
      subtitle="Manage global chocolate options, swatch colors, and page themes"
    >
      <ChocolatesManager initialChocolates={data.chocolates} />
    </AdminShell>
  );
}
