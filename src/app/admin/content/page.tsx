import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "../_components/AdminShell";
import { ContentManager } from "../_components/ContentManager";

export default async function AdminContentPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Website Content & Parties"
      subtitle="Manage homepage headlines, featured desserts, images, and the Parties enquiry page"
    >
      <ContentManager initialContent={data.content} initialProducts={data.products} />
    </AdminShell>
  );
}
