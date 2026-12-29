import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { ExtrasManager } from "../_components/ExtrasManager";

export default async function AdminExtrasPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Extras & Add-ons"
      subtitle="Manage toppings and add-ons, then assign them per dessert in the Product Editor"
    >
      <ExtrasManager initialExtras={data.extras} products={data.products} />
    </AdminShell>
  );
}
