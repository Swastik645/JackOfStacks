import { redirect } from "next/navigation";
import { getServerAdmin } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getServerAdmin();
  if (admin) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}
