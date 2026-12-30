"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { CHECKOUT_ADDONS, formatMoney } from "@/lib/pricing";
import { BRAND } from "@/data/brand";

export interface CheckoutPackage {
  id: string;
  name: string;
  bestFor: string;
  deliverables: string;
  priceCents: number;
  billingType: "one_time" | "monthly";
  priceLabel: string;
  depositPercent: number;
  deliveryEstimate: string;
}

interface CreatedOrder {
  id: string;
  package_name: string;
  billing_type: "one_time" | "monthly";
  payment_plan: "deposit" | "full" | "monthly";
  base_price_cents: number;
  addons_json: string;
  addons_total_cents: number;
  total_cents: number;
  amount_due_now_cents: number;
  customer_name: string;
  customer_email: string;
  business_name: string | null;
  payment_method: string;
  status: string;
  created_at: string;
}

interface CheckoutModalProps {
  isOpen: boolean;
  pkg: CheckoutPackage | null;
  onClose: () => void;
}

function CheckoutBody({
  pkg,
  onClose,
}: {
  pkg: CheckoutPackage;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paymentPlan, setPaymentPlan] = useState<"deposit" | "full">(
    pkg.billingType === "monthly" ? "full" : "deposit"
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "invoice_booking" | "bank_transfer_request"
  >("invoice_booking");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<CreatedOrder | null>(null);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addonObjects = CHECKOUT_ADDONS.filter((a) =>
    selectedAddons.includes(a.id)
  );
  const addonsTotalCents = addonObjects.reduce(
    (sum, a) => sum + a.priceCents,
    0
  );
  const totalCents = pkg.priceCents + addonsTotalCents;
  const dueNowCents =
    pkg.billingType === "monthly" || paymentPlan === "full"
      ? totalCents
      : Math.round((totalCents * pkg.depositPercent) / 100);
  const balanceLaterCents = totalCents - dueNowCents;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setError("Please enter your full name and email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          paymentPlan: pkg.billingType === "monthly" ? "monthly" : paymentPlan,
          addonIds: selectedAddons,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          businessName: businessName.trim(),
          projectNotes: projectNotes.trim(),
          paymentMethod,
        }),
      });
      const data = (await res.json()) as { order?: CreatedOrder; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? "Unable to save booking right now.");
        return;
      }
      setOrder(data.order);
      setStep(3);
    } catch {
      setError("Network error while saving order to database.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 3 && order) {
    const parsedAddons = JSON.parse(order.addons_json || "[]") as {
      id: string;
      label: string;
      priceCents: number;
    }[];

    return (
      <div className="mt-6">
        <div className="rounded-2xl border border-ink/12 bg-surface p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-ink" />
          <p className="mt-3 font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
            Booking Request Received
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
            Order {order.id}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate">
            Your booking reference is logged with status{" "}
            <span className="font-mono font-medium text-crimson">
              pending_payment
            </span>
            . No card was charged—we&apos;ll review your scope and send a written proposal &amp; invoice to{" "}
            <span className="font-medium text-ink">{order.customer_email}</span>.
          </p>
        </div>

        <div className="mt-5 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-canvas px-5 text-sm">
          <div className="flex justify-between py-3">
            <span className="text-slate">{order.package_name}</span>
            <span className="font-mono text-ink">
              {formatMoney(order.base_price_cents)}
              {order.billing_type === "monthly" ? " / mo" : ""}
            </span>
          </div>
          {parsedAddons.map((item) => (
            <div key={item.id} className="flex justify-between py-3">
              <span className="text-slate">+ {item.label}</span>
              <span className="font-mono text-ink">
                {formatMoney(item.priceCents)}
              </span>
            </div>
          ))}
          <div className="flex justify-between py-3 font-medium">
            <span className="text-ink">Total Scope</span>
            <span className="font-mono text-ink">
              {formatMoney(order.total_cents)}
              {order.billing_type === "monthly" ? " / mo" : ""}
            </span>
          </div>
          <div className="flex justify-between py-3.5 font-semibold">
            <span className="text-ink">
              Amount Due to Book (
              {order.payment_plan === "deposit"
                ? `${pkg.depositPercent}% deposit`
                : order.payment_plan === "monthly"
                  ? "first month"
                  : "full"}
              )
            </span>
            <span className="font-mono text-crimson">
              {formatMoney(order.amount_due_now_cents)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print Receipt
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-ink-soft"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Compact step progress */}
      <div className="mb-6 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
        <span
          className={`inline-flex items-center gap-1.5 ${
            step === 1 ? "font-semibold text-ink" : "text-slate-dim"
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] ${
              step === 1
                ? "bg-ink text-canvas"
                : "border border-ink/20 bg-surface text-ink"
            }`}
          >
            {step > 1 ? <Check className="h-3 w-3" /> : "1"}
          </span>
          Scope &amp; Add-ons
        </span>
        <span className="h-px flex-1 bg-ink/12" />
        <span
          className={`inline-flex items-center gap-1.5 ${
            step === 2 ? "font-semibold text-ink" : "text-slate-dim"
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] ${
              step === 2
                ? "bg-ink text-canvas"
                : "border border-ink/20 text-slate-dim"
            }`}
          >
            2
          </span>
          Details &amp; Confirm
        </span>
      </div>

      {step === 1 ? (
        <div className="space-y-5">
          {/* Selected package summary */}
          <div className="rounded-xl border border-ink/12 bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-brass uppercase">
                  {pkg.deliveryEstimate} · {pkg.bestFor}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                  {pkg.name}
                </h3>
              </div>
              <span className="font-mono text-base font-semibold text-ink">
                {pkg.priceLabel}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate">
              {pkg.deliverables}
            </p>
          </div>

          {/* Payment schedule toggle (for one-time packages) */}
          {pkg.billingType === "one_time" && (
            <div>
              <p className="mb-2 font-mono text-[10px] tracking-[0.18em] text-slate uppercase">
                Booking Payment Option
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentPlan("deposit")}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    paymentPlan === "deposit"
                      ? "border-ink bg-surface shadow-xs"
                      : "border-ink/12 hover:border-ink/30"
                  }`}
                >
                  <p className="text-xs font-semibold text-ink">
                    {pkg.depositPercent}% Deposit to Book
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-crimson">
                    {formatMoney(
                      Math.round((totalCents * pkg.depositPercent) / 100)
                    )}{" "}
                    due now
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentPlan("full")}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    paymentPlan === "full"
                      ? "border-ink bg-surface shadow-xs"
                      : "border-ink/12 hover:border-ink/30"
                  }`}
                >
                  <p className="text-xs font-semibold text-ink">
                    Pay Full Scope
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate">
                    {formatMoney(totalCents)} total
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Optional add-ons */}
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-[0.18em] text-slate uppercase">
              Optional Add-ons
            </p>
            <div className="space-y-2">
              {CHECKOUT_ADDONS.map((addon) => {
                const checked = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={checked}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      checked
                        ? "border-ink bg-surface"
                        : "border-ink/10 hover:border-ink/30"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-ink bg-ink text-canvas"
                            : "border-ink/25 bg-canvas"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <div>
                        <span className="block text-xs font-semibold text-ink">
                          {addon.label}
                        </span>
                        <span className="block text-[11px] text-slate">
                          {addon.description}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium text-ink">
                      +{formatMoney(addon.priceCents)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live totals bar */}
          <div className="flex items-center justify-between rounded-xl border border-ink/12 bg-surface px-4 py-3.5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-slate-dim uppercase">
                Total Scope: {formatMoney(totalCents)}
                {pkg.billingType === "monthly" ? " / mo" : ""}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                Due to book:{" "}
                <span className="font-mono text-crimson">
                  {formatMoney(dueNowCents)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-ink-soft"
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="co-name"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
              >
                Full Name *
              </label>
              <input
                id="co-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="co-email"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
              >
                Email *
              </label>
              <input
                id="co-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@business.com"
                className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="co-business"
              className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
            >
              Business / Brand Name
            </label>
            <input
              id="co-business"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] tracking-[0.18em] text-slate uppercase">
              Payment Arrangement
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("invoice_booking")}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                  paymentMethod === "invoice_booking"
                    ? "border-ink bg-surface font-medium text-ink"
                    : "border-ink/12 text-slate hover:border-ink/30"
                }`}
              >
                Send Payment Invoice (Card / UPI)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("bank_transfer_request")}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                  paymentMethod === "bank_transfer_request"
                    ? "border-ink bg-surface font-medium text-ink"
                    : "border-ink/12 text-slate hover:border-ink/30"
                }`}
              >
                Direct Bank Transfer Request
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="co-notes"
              className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
            >
              Project Notes
            </label>
            <textarea
              id="co-notes"
              rows={3}
              value={projectNotes}
              onChange={(e) => setProjectNotes(e.target.value)}
              placeholder="Any target launch date, reference URLs or specific goals?"
              className="w-full resize-none rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 focus:border-ink focus:bg-canvas focus:outline-none"
            />
          </div>

          {/* Itemized Checkout Summary */}
          <div className="rounded-xl border border-ink/12 bg-surface px-4 py-3 text-xs">
            <div className="flex justify-between py-1">
              <span className="text-slate">{pkg.name}</span>
              <span className="font-mono text-ink">
                {formatMoney(pkg.priceCents)}
              </span>
            </div>
            {addonObjects.map((a) => (
              <div key={a.id} className="flex justify-between py-1">
                <span className="text-slate">+ {a.label}</span>
                <span className="font-mono text-ink">
                  {formatMoney(a.priceCents)}
                </span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-ink/10 pt-2 text-sm font-semibold">
              <span className="text-ink">Due to Book</span>
              <span className="font-mono text-crimson">
                {formatMoney(dueNowCents)}
              </span>
            </div>
            {balanceLaterCents > 0 && (
              <p className="mt-1 text-right font-mono text-[10px] text-slate-dim">
                Remaining {formatMoney(balanceLaterCents)} billed at milestone
                handover
              </p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-surface/70 px-3 py-2 text-[11px] leading-snug text-slate">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass"
              aria-hidden="true"
            />
            <span>
              No card details are collected here. By confirming, you agree to our{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-medium text-ink underline decoration-brass/70 underline-offset-2"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="font-medium text-ink underline decoration-brass/70 underline-offset-2"
              >
                Privacy Policy
              </Link>
              . We&apos;ll send a written proposal &amp; invoice from{" "}
              <span className="font-mono text-ink">{BRAND.email}</span>.
            </span>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-crimson">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-semibold text-canvas transition-colors hover:bg-ink-soft disabled:opacity-60"
            >
              {submitting
                ? "Saving booking..."
                : `Confirm Booking · ${formatMoney(dueNowCents)}`}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function CheckoutModal({ isOpen, pkg, onClose }: CheckoutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && pkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-ink/12 bg-canvas p-5 shadow-[0_32px_90px_-16px_rgba(14,17,22,0.25)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
                  Package Checkout
                </p>
                <h2
                  id="checkout-title"
                  className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[26px]"
                >
                  Book {pkg.name}
                </h2>
                <p className="mt-1 text-xs text-slate">
                  Indicative starting rate — confirmed before work begins via written proposal.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout dialog"
                className="rounded-full border border-ink/12 p-2 text-slate transition-colors hover:border-ink/40 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <CheckoutBody key={pkg.id} pkg={pkg} onClose={onClose} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
