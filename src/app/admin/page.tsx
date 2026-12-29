import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";
import { AdminShell } from "./_components/AdminShell";
import { DashboardOverview } from "./_components/DashboardOverview";

export default async function AdminDashboardPage() {
  const user = await requireAdminPage();
  const data = getAdminStoreData();

  return (
    <AdminShell
      user={user}
      title="Dashboard Overview"
      subtitle="Live catalog, pricing, and store status for ChocoBerry Hub"
      actions={
        <Link
          href="/admin/products/new"
          className="rounded-full bg-berry px-4 py-2 text-xs font-bold text-cream shadow-sm transition hover:bg-berry-deep sm:text-sm"
        >
          + Add Dessert
        </Link>
      }
    >
      <DashboardOverview initialData={data} />
    </AdminShell>
  );
}
