import { StudioHome, type HomePackage } from "@/components/StudioHome";
import { listPackages } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const rows = await listPackages();
  const packages: HomePackage[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    bestFor: row.best_for,
    deliverables: row.deliverables,
    note: row.note,
    serviceOption: row.service_option,
    budgetOption: row.budget_option,
    priceCents: row.price_cents,
    billingType: row.billing_type,
    priceLabel: row.price_label,
    depositPercent: row.deposit_percent,
    deliveryEstimate: row.delivery_estimate,
    summaryTemplate: row.summary_template,
  }));

  return <StudioHome packages={packages} />;
}
