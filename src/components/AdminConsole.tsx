"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Check,
  X,
} from "lucide-react";
import {
  ENQUIRY_STATUSES,
  ORDER_STATUSES,
  formatMoney,
  type EnquiryStatus,
  type OrderStatus,
} from "@/lib/pricing";
import type { EnquiryRow, OrderRow, PackageRow } from "@/lib/db";
import type { AuthAdmin } from "@/lib/auth";
import { BrandWordmark } from "./BrandMark";

interface AdminConsoleProps {
  admin: AuthAdmin;
  initialOrders: OrderRow[];
  initialEnquiries: EnquiryRow[];
  initialPackages: PackageRow[];
  dbPath: string;
  initialTab?: string;
}

type TabKey = "orders" | "enquiries" | "packages";

export function AdminConsole({
  admin,
  initialOrders,
  initialEnquiries,
  initialPackages,
  dbPath,
  initialTab,
}: AdminConsoleProps) {
  const router = useRouter();
  const defaultTab: TabKey =
    initialTab === "enquiries" || initialTab === "packages"
      ? initialTab
      : "orders";
  const [tab, setTab] = useState<TabKey>(defaultTab);
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>(initialEnquiries);
  const [packages, setPackages] = useState<PackageRow[]>(initialPackages);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      setPwError("New password must be at least 10 characters.");
      return;
    }
    setPwError(null);
    setPwSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { updated?: boolean; error?: string };
      if (!res.ok || !data.updated) {
        setPwError(data.error ?? "Failed to update password.");
        return;
      }
      setPwOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      showToast("Password updated & other sessions revoked.");
    } finally {
      setPwSaving(false);
    }
  };

  // Local editable drafts for package prices
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialPackages.map((p) => [p.id, String(p.price_cents / 100)])
    )
  );
  const [estimateDrafts, setEstimateDrafts] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(initialPackages.map((p) => [p.id, p.delivery_estimate]))
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      const [ordRes, enqRes, pkgRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/enquiries"),
        fetch("/api/packages"),
      ]);
      const [ordData, enqData, pkgData] = await Promise.all([
        ordRes.json() as Promise<{ orders: OrderRow[] }>,
        enqRes.json() as Promise<{ enquiries: EnquiryRow[] }>,
        pkgRes.json() as Promise<{ packages: PackageRow[] }>,
      ]);
      setOrders(ordData.orders);
      setEnquiries(enqData.enquiries);
      setPackages(pkgData.packages);
      showToast("Synced with Supabase PostgreSQL.");
    } finally {
      setRefreshing(false);
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { order } = (await res.json()) as { order: OrderRow };
      setOrders((prev) => prev.map((row) => (row.id === id ? order : row)));
      showToast(`Order ${id} → ${status}`);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!window.confirm(`Delete order ${id} from the database?`)) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setOrders((prev) => prev.filter((row) => row.id !== id));
      showToast(`Deleted order ${id}`);
    }
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { enquiry } = (await res.json()) as { enquiry: EnquiryRow };
      setEnquiries((prev) =>
        prev.map((row) => (row.id === id ? enquiry : row))
      );
      showToast(`Enquiry ${id} → ${status}`);
    }
  };

  const deleteEnquiry = async (id: string) => {
    if (!window.confirm(`Delete enquiry ${id} from the database?`)) return;
    const res = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setEnquiries((prev) => prev.filter((row) => row.id !== id));
      showToast(`Deleted enquiry ${id}`);
    }
  };

  const savePackage = async (pkg: PackageRow) => {
    const parsedRupees = Number(priceDrafts[pkg.id]);
    if (!Number.isFinite(parsedRupees) || parsedRupees < 1) {
      showToast("Enter a valid INR amount.");
      return;
    }
    const res = await fetch(`/api/packages/${encodeURIComponent(pkg.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        priceCents: Math.round(parsedRupees * 100),
        deliveryEstimate: estimateDrafts[pkg.id] ?? pkg.delivery_estimate,
      }),
    });
    if (res.ok) {
      const { package: updated } = (await res.json()) as {
        package: PackageRow;
      };
      setPackages((prev) =>
        prev.map((row) => (row.id === pkg.id ? updated : row))
      );
      showToast(`Updated ${updated.name} → ${updated.price_label}`);
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      database: dbPath,
      orders,
      enquiries,
      packages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jackofstacks-db-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        o.package_name.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter(
      (e) =>
        e.id.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.service_needed.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q)
    );
  }, [enquiries, search]);

  const pendingValueCents = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total_cents, 0);

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Top admin header */}
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-ink uppercase transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              Site
            </Link>
            <BrandWordmark compact />
            <span className="hidden rounded-full border border-brass/40 bg-surface px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-brass uppercase sm:inline-block">
              Supabase DBMS Console
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Export
            </button>
            <button
              type="button"
              onClick={() => setPwOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink"
            >
              <KeyRound className="h-3 w-3" aria-hidden="true" />
              Password
            </button>
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-canvas uppercase transition-colors hover:bg-ink-soft disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-crimson/35 bg-canvas px-3.5 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-crimson uppercase transition-colors hover:bg-crimson hover:text-canvas"
            >
              <LogOut className="h-3 w-3" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        {/* Protected session bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brass/35 bg-canvas px-4 py-3 text-xs text-slate">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
            <span>
              Connected to database:{" "}
              <code className="break-all rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
                {dbPath}
              </code>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-ink uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
            Signed in as {admin.username} ({admin.email})
          </span>
        </div>

        {/* Summary KPI cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-ink/10 bg-canvas p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
              Orders Table
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">
              {orders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
              Active Pipeline
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">
              {formatMoney(pendingValueCents)}
            </p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
              Enquiries Table
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">
              {enquiries.length}
            </p>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
              Packages Table
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink">
              {packages.length}
            </p>
          </div>
        </div>

        {/* Tabs & search bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-b border-ink/10 pb-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["orders", `Orders (${orders.length})`],
                ["enquiries", `Enquiries (${enquiries.length})`],
                ["packages", `Packages (${packages.length})`],
              ] as [TabKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  tab === key
                    ? "bg-ink font-medium text-canvas"
                    : "border border-ink/12 bg-canvas text-slate hover:border-ink/40 hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab !== "packages" && (
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-dim"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, email..."
                className="w-full rounded-full border border-ink/15 bg-canvas py-2 pr-4 pl-9 text-xs text-ink placeholder:text-slate-dim focus:border-ink focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Toast confirmation */}
        {toast && (
          <div
            role="status"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ink px-4 py-2 font-mono text-[11px] text-canvas"
          >
            <Check className="h-3.5 w-3.5 text-brass-light" />
            {toast}
          </div>
        )}

        {/* Table content */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-canvas shadow-[0_10px_30px_-20px_rgba(14,17,22,0.12)]">
          {tab === "orders" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead className="border-b border-ink/10 bg-surface font-mono text-[10px] tracking-[0.16em] text-slate-dim uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Package &amp; Add-ons</th>
                    <th className="px-5 py-3.5">Due Now / Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-slate"
                      >
                        No checkout orders yet. Click <strong>Book Now</strong> on any package on the homepage to create your first real database record.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const addons = JSON.parse(order.addons_json || "[]") as {
                        id: string;
                        label: string;
                      }[];
                      return (
                        <tr key={order.id} className="hover:bg-surface/50">
                          <td className="px-5 py-4 font-mono font-medium text-ink">
                            {order.id}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-ink">
                              {order.customer_name}
                            </p>
                            <p className="text-slate">{order.customer_email}</p>
                            {order.business_name && (
                              <p className="text-[11px] text-slate-dim">
                                {order.business_name}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-ink">
                              {order.package_name}
                            </p>
                            <p className="text-[11px] text-slate-dim">
                              Plan: {order.payment_plan}
                              {addons.length > 0
                                ? ` · +${addons.map((a) => a.label).join(", ")}`
                                : ""}
                            </p>
                          </td>
                          <td className="px-5 py-4 font-mono">
                            <span className="font-semibold text-crimson">
                              {formatMoney(order.amount_due_now_cents)}
                            </span>
                            <span className="block text-[10px] text-slate-dim">
                              of {formatMoney(order.total_cents)}
                              {order.billing_type === "monthly" ? "/mo" : ""}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <select
                              aria-label={`Status for order ${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="rounded-lg border border-ink/15 bg-surface px-2.5 py-1.5 font-mono text-[10px] text-ink uppercase focus:border-ink focus:outline-none"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4 font-mono text-[11px] text-slate-dim">
                            {new Date(order.created_at).toLocaleString()}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => deleteOrder(order.id)}
                              aria-label={`Delete order ${order.id}`}
                              className="inline-flex rounded-lg border border-ink/12 p-1.5 text-slate transition-colors hover:border-crimson hover:text-crimson"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "enquiries" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-xs">
                <thead className="border-b border-ink/10 bg-surface font-mono text-[10px] tracking-[0.16em] text-slate-dim uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Enquiry ID</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Service / Scope</th>
                    <th className="px-5 py-3.5">Summary</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {filteredEnquiries.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-slate"
                      >
                        No project enquiries yet. Submit the <strong>Start a Project</strong> form on the homepage to store records here.
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries.map((enq) => (
                      <tr key={enq.id} className="align-top hover:bg-surface/50">
                        <td className="px-5 py-4 font-mono font-medium text-ink">
                          {enq.id}
                          <span className="mt-1 block text-[10px] font-normal text-slate-dim">
                            {new Date(enq.created_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-ink">{enq.name}</p>
                          <p className="text-slate">{enq.email}</p>
                          {enq.business_name && (
                            <p className="text-[11px] text-slate-dim">
                              {enq.business_name}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-ink">
                            {enq.service_needed}
                          </p>
                          <p className="text-[11px] text-slate-dim">
                            {enq.budget_scope}
                          </p>
                        </td>
                        <td className="max-w-xs px-5 py-4">
                          <p className="line-clamp-3 whitespace-pre-line text-slate">
                            {enq.summary}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            aria-label={`Status for enquiry ${enq.id}`}
                            value={enq.status}
                            onChange={(e) =>
                              updateEnquiryStatus(
                                enq.id,
                                e.target.value as EnquiryStatus
                              )
                            }
                            className="rounded-lg border border-ink/15 bg-surface px-2.5 py-1.5 font-mono text-[10px] text-ink uppercase focus:border-ink focus:outline-none"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => deleteEnquiry(enq.id)}
                            aria-label={`Delete enquiry ${enq.id}`}
                            className="inline-flex rounded-lg border border-ink/12 p-1.5 text-slate transition-colors hover:border-crimson hover:text-crimson"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "packages" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-ink/10 bg-surface font-mono text-[10px] tracking-[0.16em] text-slate-dim uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Package</th>
                    <th className="px-5 py-3.5">Billing</th>
                    <th className="px-5 py-3.5">Price (INR ₹)</th>
                    <th className="px-5 py-3.5">Delivery Estimate</th>
                    <th className="px-5 py-3.5">Live Label</th>
                    <th className="px-5 py-3.5 text-right">Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-surface/50">
                      <td className="px-5 py-4">
                        <p className="font-display text-sm font-semibold text-ink">
                          {pkg.name}
                        </p>
                        <p className="font-mono text-[10px] text-slate-dim">
                          {pkg.id}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-slate uppercase">
                        {pkg.billing_type.replace("_", " ")}
                      </td>
                      <td className="px-5 py-4">
                        <input
                          type="number"
                          min={1}
                          step={500}
                          aria-label={`Price in INR for ${pkg.name}`}
                          value={priceDrafts[pkg.id] ?? ""}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [pkg.id]: e.target.value,
                            }))
                          }
                          className="w-28 rounded-lg border border-ink/15 bg-surface px-3 py-1.5 font-mono text-xs text-ink focus:border-ink focus:bg-canvas focus:outline-none"
                        />
                      </td>
                      <td className="px-5 py-4">
                        <input
                          type="text"
                          aria-label={`Delivery estimate for ${pkg.name}`}
                          value={estimateDrafts[pkg.id] ?? ""}
                          onChange={(e) =>
                            setEstimateDrafts((prev) => ({
                              ...prev,
                              [pkg.id]: e.target.value,
                            }))
                          }
                          className="w-36 rounded-lg border border-ink/15 bg-surface px-3 py-1.5 text-xs text-ink focus:border-ink focus:bg-canvas focus:outline-none"
                        />
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold text-ink">
                        {pkg.price_label}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => savePackage(pkg)}
                          className="rounded-full bg-ink px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-canvas uppercase transition-colors hover:bg-ink-soft"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* REST API endpoint quick reference */}
        <section className="mt-10 rounded-2xl border border-ink/10 bg-canvas p-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-brass uppercase">
            Live Database API Endpoints
          </p>
          <div className="mt-4 grid gap-3 font-mono text-xs sm:grid-cols-3">
            <a
              href="/api/packages"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-ink/10 bg-surface px-4 py-3 text-ink transition-colors hover:border-ink"
            >
              GET /api/packages ↗
            </a>
            <a
              href="/api/orders"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-ink/10 bg-surface px-4 py-3 text-ink transition-colors hover:border-ink"
            >
              GET /api/orders ↗
            </a>
            <a
              href="/api/enquiries"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-ink/10 bg-surface px-4 py-3 text-ink transition-colors hover:border-ink"
            >
              GET /api/enquiries ↗
            </a>
          </div>
        </section>
        {/* Change password modal */}
        {pwOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pw-title"
          >
            <div className="w-full max-w-md rounded-2xl border border-ink/12 bg-canvas p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                <h2
                  id="pw-title"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Change Admin Password
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setPwOpen(false);
                    setPwError(null);
                  }}
                  aria-label="Close password modal"
                  className="rounded-full border border-ink/12 p-1.5 text-slate hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="cp-current"
                    className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-slate uppercase"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="cp-current"
                      type={showCurrentPw ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-lg border border-ink/15 bg-surface/60 py-2.5 pr-11 pl-3.5 text-sm text-ink focus:border-ink focus:bg-canvas focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw((prev) => !prev)}
                      aria-label={
                        showCurrentPw
                          ? "Hide current password"
                          : "Show current password"
                      }
                      aria-pressed={showCurrentPw}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-slate transition-colors hover:bg-surface-alt hover:text-ink"
                    >
                      {showCurrentPw ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="cp-new"
                    className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-slate uppercase"
                  >
                    New Password (min 10 chars)
                  </label>
                  <div className="relative">
                    <input
                      id="cp-new"
                      type={showNewPw ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-lg border border-ink/15 bg-surface/60 py-2.5 pr-11 pl-3.5 text-sm text-ink focus:border-ink focus:bg-canvas focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((prev) => !prev)}
                      aria-label={
                        showNewPw ? "Hide new password" : "Show new password"
                      }
                      aria-pressed={showNewPw}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-slate transition-colors hover:bg-surface-alt hover:text-ink"
                    >
                      {showNewPw ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                {pwError && (
                  <p role="alert" className="text-xs font-medium text-crimson">
                    {pwError}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPwOpen(false)}
                    className="rounded-full border border-ink/15 px-4 py-2 text-xs text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="rounded-full bg-ink px-5 py-2 text-xs font-semibold text-canvas disabled:opacity-60"
                  >
                    {pwSaving ? "Saving..." : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
