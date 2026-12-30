import { redirect } from "next/navigation";
import { AdminConsole } from "@/components/AdminConsole";
import { getServerAdmin } from "@/lib/auth";
import {
  getDatabaseLabel,
  listEnquiries,
  listOrders,
  listPackages,
} from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const admin = await getServerAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { tab } = await searchParams;
  const [orders, enquiries, packages] = await Promise.all([
    listOrders(),
    listEnquiries(),
    listPackages(),
  ]);

  return (
    <AdminConsole
      admin={admin}
      initialOrders={orders}
      initialEnquiries={enquiries}
      initialPackages={packages}
      dbPath={getDatabaseLabel()}
      initialTab={tab}
    />
  );
}
