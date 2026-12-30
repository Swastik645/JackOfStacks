import { Pool } from "pg";
import crypto from "node:crypto";
import { LAUNCH_PACKAGES } from "@/data/brand";
import {
  formatPackagePriceLabel,
  type EnquiryStatus,
  type OrderStatus,
} from "./pricing";

export interface PackageRow {
  id: string;
  name: string;
  best_for: string;
  deliverables: string;
  note: string;
  service_option: string;
  budget_option: string;
  price_cents: number;
  billing_type: "one_time" | "monthly";
  price_label: string;
  deposit_percent: number;
  delivery_estimate: string;
  summary_template: string;
  sort_order: number;
}

export interface OrderRow {
  id: string;
  package_id: string;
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
  project_notes: string | null;
  payment_method: "invoice_booking" | "bank_transfer_request";
  status: OrderStatus;
  created_at: string;
}

export interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  business_name: string | null;
  service_needed: string;
  budget_scope: string;
  package_name: string | null;
  summary: string;
  status: EnquiryStatus;
  created_at: string;
}

const globalForPg = globalThis as unknown as {
  __josPool?: Pool;
  __josInitPromise?: Promise<void>;
};

export function getDatabaseLabel(): string {
  const raw = process.env.DATABASE_URL?.trim().replace(/^["']|["']$/g, "");
  if (!raw) return "Supabase PostgreSQL (DATABASE_URL not set)";
  try {
    const parsed = new URL(raw);
    return `PostgreSQL · ${parsed.hostname}${parsed.pathname}`;
  } catch {
    return "Supabase PostgreSQL";
  }
}

export function getPool(): Pool {
  if (!globalForPg.__josPool) {
    const raw = process.env.DATABASE_URL?.trim().replace(/^["']|["']$/g, "");
    if (!raw) {
      throw new Error(
        "DATABASE_URL is not configured. Add your Supabase Postgres Pooler URI to .env.local."
      );
    }

    let useSsl = true;
    try {
      const host = new URL(raw).hostname;
      useSsl = host !== "localhost" && host !== "127.0.0.1";
    } catch {
      useSsl = true;
    }

    globalForPg.__josPool = new Pool({
      connectionString: raw,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForPg.__josPool;
}

async function initSchemaAndSyncAdmin(): Promise<void> {
  const pool = getPool();

  // Ensure tables exist (safe & idempotent even if already created via Supabase SQL Editor)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS packages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      best_for TEXT NOT NULL,
      deliverables TEXT NOT NULL,
      note TEXT NOT NULL,
      service_option TEXT NOT NULL,
      budget_option TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      billing_type TEXT NOT NULL CHECK (billing_type IN ('one_time', 'monthly')),
      price_label TEXT NOT NULL,
      deposit_percent INTEGER NOT NULL DEFAULT 50,
      delivery_estimate TEXT NOT NULL,
      summary_template TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      package_id TEXT NOT NULL REFERENCES packages(id),
      package_name TEXT NOT NULL,
      billing_type TEXT NOT NULL CHECK (billing_type IN ('one_time', 'monthly')),
      payment_plan TEXT NOT NULL CHECK (payment_plan IN ('deposit', 'full', 'monthly')),
      base_price_cents INTEGER NOT NULL,
      addons_json TEXT NOT NULL DEFAULT '[]',
      addons_total_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      amount_due_now_cents INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      business_name TEXT,
      project_notes TEXT,
      payment_method TEXT NOT NULL DEFAULT 'invoice_booking',
      status TEXT NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN ('pending_payment', 'deposit_paid', 'in_progress', 'completed', 'cancelled')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      business_name TEXT,
      service_needed TEXT NOT NULL,
      budget_scope TEXT NOT NULL,
      package_name TEXT,
      summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'replied', 'scoped', 'archived')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_admin_id ON sessions (admin_id);
  `);

  // Seed default packages if table is empty
  const { rows: countRows } = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM packages"
  );
  if (Number(countRows[0]?.count ?? 0) === 0) {
    for (let index = 0; index < LAUNCH_PACKAGES.length; index++) {
      const pkg = LAUNCH_PACKAGES[index];
      await pool.query(
        `INSERT INTO packages (
          id, name, best_for, deliverables, note, service_option, budget_option,
          price_cents, billing_type, price_label, deposit_percent, delivery_estimate,
          summary_template, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        ON CONFLICT (id) DO NOTHING`,
        [
          pkg.id,
          pkg.name,
          pkg.bestFor,
          pkg.deliverables,
          pkg.note,
          pkg.serviceOption,
          pkg.budgetOption,
          pkg.priceCents,
          pkg.billingType,
          formatPackagePriceLabel(pkg.priceCents, pkg.billingType),
          pkg.depositPercent,
          pkg.deliveryEstimate,
          pkg.summaryTemplate,
          index,
        ]
      );
    }
  }

  // Sync primary admin account from environment variables whenever .env.local changes.
  const envUsername = (process.env.ADMIN_USERNAME ?? "admin")
    .trim()
    .toLowerCase();
  const envEmail = (process.env.ADMIN_EMAIL ?? "admin@jackofstacks.com")
    .trim()
    .toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();

  if (envPassword && envPassword.length >= 8) {
    const fingerprint = crypto
      .createHash("sha256")
      .update(`${envUsername}\n${envEmail}\n${envPassword}`)
      .digest("hex");

    const { rows: metaRows } = await pool.query<{ value: string }>(
      "SELECT value FROM app_meta WHERE key = 'env_admin_fingerprint'"
    );
    const { rows: adminRows } = await pool.query<{ id: string }>(
      "SELECT id FROM admins ORDER BY created_at ASC LIMIT 1"
    );

    const existingAdmin = adminRows[0];
    if (!existingAdmin || metaRows[0]?.value !== fingerprint) {
      const salt = crypto.randomBytes(16).toString("hex");
      const derived = crypto.scryptSync(envPassword, salt, 64).toString("hex");
      const passwordHash = `scrypt$${salt}$${derived}`;

      if (!existingAdmin) {
        await pool.query(
          `INSERT INTO admins (id, username, email, password_hash, role, created_at)
           VALUES ($1, $2, $3, $4, 'admin', $5)`,
          [
            `ADM-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
            envUsername,
            envEmail,
            passwordHash,
            new Date().toISOString(),
          ]
        );
      } else {
        await pool.query(
          `UPDATE admins SET username = $1, email = $2, password_hash = $3 WHERE id = $4`,
          [envUsername, envEmail, passwordHash, existingAdmin.id]
        );
        await pool.query("DELETE FROM sessions WHERE admin_id = $1", [
          existingAdmin.id,
        ]);
      }

      await pool.query(
        `INSERT INTO app_meta (key, value) VALUES ('env_admin_fingerprint', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
        [fingerprint]
      );
    }
  }
}

export async function ensureDb(): Promise<Pool> {
  if (!globalForPg.__josInitPromise) {
    globalForPg.__josInitPromise = initSchemaAndSyncAdmin().catch((err) => {
      // Allow retry on next request if initial connection failed
      globalForPg.__josInitPromise = undefined;
      throw err;
    });
  }
  await globalForPg.__josInitPromise;
  return getPool();
}

export function generateId(prefix: "JOS" | "ENQ"): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(1000, 9999);
  const tag = crypto.randomBytes(1).toString("hex").toUpperCase();
  return `${prefix}-${year}-${num}${tag}`;
}

export async function listPackages(): Promise<PackageRow[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<PackageRow>(
    "SELECT * FROM packages ORDER BY sort_order ASC"
  );
  return rows.map((row) => ({ ...row }));
}

export async function getPackageById(
  id: string
): Promise<PackageRow | undefined> {
  const pool = await ensureDb();
  const { rows } = await pool.query<PackageRow>(
    "SELECT * FROM packages WHERE id = $1",
    [id]
  );
  return rows[0] ? { ...rows[0] } : undefined;
}

export async function listOrders(): Promise<OrderRow[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<OrderRow>(
    "SELECT * FROM orders ORDER BY created_at DESC"
  );
  return rows.map((row) => ({ ...row }));
}

export async function listEnquiries(): Promise<EnquiryRow[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<EnquiryRow>(
    "SELECT * FROM enquiries ORDER BY created_at DESC"
  );
  return rows.map((row) => ({ ...row }));
}
