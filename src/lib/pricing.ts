export interface CheckoutAddon {
  id: string;
  label: string;
  description: string;
  priceCents: number;
}

export const CHECKOUT_ADDONS: CheckoutAddon[] = [
  {
    id: "priority-turnaround",
    label: "Priority Turnaround",
    description: "Expedited scheduling and faster review cycles.",
    priceCents: 750000,
  },
  {
    id: "copywriting-support",
    label: "Copywriting & Messaging",
    description: "Structured headline, service copy and CTA drafting.",
    priceCents: 600000,
  },
  {
    id: "analytics-seo-setup",
    label: "Analytics & Search Console",
    description: "Event tracking plan, sitemap submission and indexing checks.",
    priceCents: 350000,
  },
  {
    id: "care-bundle-3mo",
    label: "3-Month Care Plan Bundle",
    description: "Pre-paid post-launch updates, checks and content edits.",
    priceCents: 1050000,
  },
];

export const ORDER_STATUSES = [
  "pending_payment",
  "deposit_paid",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ENQUIRY_STATUSES = ["new", "replied", "scoped", "archived"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export function formatMoney(cents: number, currency = "INR"): string {
  const amount = cents / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatPackagePriceLabel(
  priceCents: number,
  billingType: "one_time" | "monthly"
): string {
  const formatted = formatMoney(priceCents);
  return billingType === "monthly" ? `${formatted} / mo` : `From ${formatted}`;
}
