import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { SettingsManager } from "../_components/SettingsManager";

export default async function AdminSettingsPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Store Settings & Security"
      subtitle="Configure store details, WhatsApp number, opening hours, availability, and admin login"
    >
      <SettingsManager initialSettings={data.settings} currentUser={user} />
    </AdminShell>
  );
}
