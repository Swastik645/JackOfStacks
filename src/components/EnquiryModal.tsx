"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  RotateCcw,
  ShoppingBag,
  X,
} from "lucide-react";
import { BRAND } from "@/data/brand";

export interface EnquiryPrefill {
  packageId?: string;
  packageName?: string;
  service: string;
  budget?: string;
  summary?: string;
}

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill: EnquiryPrefill;
  onSwitchToCheckout?: (packageId: string) => void;
}

const SERVICES = [
  "Business Website",
  "Launch Page",
  "Portfolio / Personal Site",
  "Storefront / E-Commerce",
  "Website Redesign",
  "Care Plan / Maintenance",
  "Something Else",
];

const BUDGETS = [
  "Not sure yet — let's scope it",
  "Starter / Single-page scope",
  "Multi-page business website",
  "Portfolio / Personal brand scope",
  "Custom / Storefront / Ongoing",
  "Ongoing monthly care plan",
];

function EnquiryFormBody({
  prefill,
  onClose,
  onSwitchToCheckout,
}: {
  prefill: EnquiryPrefill;
  onClose: () => void;
  onSwitchToCheckout?: (packageId: string) => void;
}) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState("");
  const [service, setService] = useState(prefill.service);
  const [budget, setBudget] = useState(prefill.budget ?? BUDGETS[0]);
  const [summary, setSummary] = useState(prefill.summary ?? "");
  const [hasPackageTag, setHasPackageTag] = useState(
    Boolean(prefill.packageName)
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !summary.trim()) {
      setError(
        "Please fill in your name, email, and a short summary of what you're building."
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          business: business.trim(),
          service,
          budget,
          packageName: hasPackageTag ? prefill.packageName : undefined,
          summary: summary.trim(),
        }),
      });
      const data = (await res.json()) as {
        enquiry?: { id: string };
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        setError(data.error ?? "Unable to save your brief right now.");
        return;
      }
      setSavedId(data.enquiry.id);
    } catch {
      setError("Network error while saving enquiry to database.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearPrefill = () => {
    setHasPackageTag(false);
    setService("Business Website");
    setBudget(BUDGETS[0]);
    setSummary("");
    setError(null);
  };

  if (savedId) {
    return (
      <div className="py-10 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-ink" />
        <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
          Brief Received
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
          Reference {savedId}
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate">
          Thanks, <span className="font-medium text-ink">{name}</span>. Your{" "}
          <span className="font-medium text-ink">{service}</span> enquiry has been logged securely. Typical reply: {BRAND.responseWindow}.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={BRAND.calUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brass hover:text-brass"
          >
            Book a Call
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-ink-soft"
          >
            Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      {hasPackageTag && prefill.packageName && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brass/35 bg-surface px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-crimson" />
            <p className="font-mono text-[10px] tracking-[0.14em] text-ink uppercase">
              Pre-filled for:{" "}
              <span className="font-semibold">{prefill.packageName}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {prefill.packageId && onSwitchToCheckout && (
              <button
                type="button"
                onClick={() => onSwitchToCheckout(prefill.packageId!)}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold tracking-[0.12em] text-crimson uppercase transition-opacity hover:opacity-80"
              >
                <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                Checkout
              </button>
            )}
            <button
              type="button"
              onClick={handleClearPrefill}
              className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-slate uppercase transition-colors hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-name"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
          >
            Name *
          </label>
          <input
            ref={nameInputRef}
            id="enq-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="enq-email"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
          >
            Email *
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@business.com"
            className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enq-business"
          className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
        >
          Business / Project Name
        </label>
        <input
          id="enq-business"
          type="text"
          value={business}
          onChange={(e) => setBusiness(e.target.value)}
          placeholder="Optional"
          className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-dim/75 transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-service"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
          >
            Service Needed
          </label>
          <select
            id="enq-service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
          >
            {SERVICES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="enq-budget"
            className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
          >
            Rough Scope / Budget
          </label>
          <select
            id="enq-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm text-ink transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
          >
            {BUDGETS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="enq-summary"
          className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-slate uppercase"
        >
          Project Summary *
        </label>
        <textarea
          id="enq-summary"
          rows={5}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="What are you building, who is it for, and any target timeline?"
          className="w-full resize-none rounded-lg border border-ink/15 bg-surface/60 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-slate-dim/75 transition-colors focus:border-ink focus:bg-canvas focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-crimson">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={`mailto:${BRAND.email}`}
          className="inline-flex items-center gap-1.5 text-xs text-slate transition-colors hover:text-ink"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          {BRAND.email}
        </a>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-ink-soft disabled:opacity-60"
        >
          {submitting ? "Saving..." : "Send Project Brief"}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-dim">
        Do not include passwords, card numbers, or IDs. By submitting, you agree to our{" "}
        <Link
          href="/terms"
          target="_blank"
          className="text-ink underline decoration-brass/70 underline-offset-2"
        >
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          target="_blank"
          className="text-ink underline decoration-brass/70 underline-offset-2"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

export function EnquiryModal({
  isOpen,
  onClose,
  prefill,
  onSwitchToCheckout,
}: EnquiryModalProps) {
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

  const formKey = `${prefill.packageName ?? "custom"}-${prefill.service}-${prefill.budget ?? "default"}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-title"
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
                  Start a Project
                </p>
                <h2
                  id="enquiry-title"
                  className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[28px]"
                >
                  {prefill.packageName
                    ? `Enquire: ${prefill.packageName}`
                    : "Tell us what you're building."}
                </h2>
                <p className="mt-1.5 text-sm text-slate">
                  {prefill.packageName
                    ? "We've pre-filled the scope details—add your contact info and tailor the notes below."
                    : `Remote-first studio · Typical reply: ${BRAND.responseWindow}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry dialog"
                className="rounded-full border border-ink/12 p-2 text-slate transition-colors hover:border-ink/40 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <EnquiryFormBody
              key={formKey}
              prefill={prefill}
              onClose={onClose}
              onSwitchToCheckout={onSwitchToCheckout}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
