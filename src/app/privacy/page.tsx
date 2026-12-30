import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandWordmark } from "@/components/BrandMark";
import { BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: "Privacy Policy — JACKOFSTACKS",
  description:
    "How JACK OF STACKS collects, protects, retains, and handles project enquiry and booking data.",
};

const SECTIONS = [
  {
    title: "1. What Information We Collect",
    body: [
      `We follow strict data minimization. When you submit an enquiry or booking request on this website, we collect only the information you voluntarily provide: your name, email address, optional business or project name, selected service/package scope, optional add-ons, and project notes.`,
      `We do NOT collect or store credit/debit card numbers, CVVs, UPI PINs, banking passwords, government ID numbers (such as Aadhaar/PAN/passport), or sensitive personal health/financial records through this website.`,
    ],
  },
  {
    title: "2. Do Not Submit Sensitive Data",
    body: [
      `Please do NOT paste passwords, API keys, private credentials, payment card numbers, government ID numbers, or confidential trade secrets into any enquiry or booking form on this website. ${BRAND.name} is not responsible for sensitive information voluntarily submitted against this instruction.`,
    ],
  },
  {
    title: "3. How We Use Your Data & Legal Basis",
    body: [
      `Your information is processed on the basis of your voluntary consent and legitimate business communication, solely to: (a) respond to your enquiry; (b) prepare a written proposal, quote, or invoice; (c) deliver agreed project work and support; (d) prevent spam, fraud, or abuse; and (e) comply with applicable accounting or legal requirements.`,
      `We do NOT sell, rent, trade, or broker your personal information to third parties or advertising networks.`,
    ],
  },
  {
    title: "4. Cookies & Analytics",
    body: [
      `Public visitors are NOT tracked with advertising, retargeting, or cross-site tracking cookies.`,
      `Strictly necessary HttpOnly session cookies are used only for authenticated studio administration access. If privacy-conscious analytics are added in the future, this policy will be updated to reflect them.`,
    ],
  },
  {
    title: "5. Storage, Security & Realistic Limits",
    body: [
      `Submitted enquiries and booking requests are stored behind authenticated administration controls with hashed credentials, session expiration, and access restrictions.`,
      `While we apply reasonable technical and organizational safeguards to protect your data, no website, database, or internet transmission can be guaranteed to be 100% immune to unauthorized access, outages, or cyber incidents.`,
    ],
  },
  {
    title: "6. Third-Party Processors & External Links",
    body: [
      `To run this website and complete engagements, we may rely on reputable third-party service providers such as web hosting platforms, email providers, domain registrars, and payment processors (e.g., Razorpay, Stripe, or bank transfers when invoicing). Those providers process data under their own independent privacy policies.`,
      `External links on this site are outside our control. We are not responsible for the content, security, or privacy practices of external websites.`,
    ],
  },
  {
    title: "7. Data Retention",
    body: [
      `Enquiry and booking details are retained only for as long as reasonably necessary to respond to your request, complete active work, resolve disputes, or meet legal/tax record-keeping requirements. Unconverted spam or stale enquiries may be deleted periodically without notice.`,
    ],
  },
  {
    title: "8. Your Rights & Withdrawal of Consent",
    body: [
      `Consistent with India's Digital Personal Data Protection Act, 2023 (DPDP Act) and general global privacy standards, you may request access to, correction of, withdrawal of consent for, or deletion of personal data you have submitted (subject to mandatory legal/tax retention obligations).`,
      `To exercise any right, email ${BRAND.email} from the same email address used in your submission so we can verify your identity and prevent unauthorized requests.`,
    ],
  },
  {
    title: "9. Age Restriction (18+)",
    body: [
      `Our studio website and services are intended for adults and businesses aged 18 and older. We do not knowingly collect personal information from minors. If you believe a minor has submitted data, email ${BRAND.email} and we will delete it promptly.`,
    ],
  },
  {
    title: "10. Grievance Officer & Contact",
    body: [
      `For any privacy question, data request, or grievance regarding how your information is handled, contact: Swastik Chauhan, Grievance Contact — ${BRAND.name}, ${BRAND.email}.`,
    ],
  },
  {
    title: "11. Policy Updates",
    body: [
      `We may update this Privacy Policy periodically as our services, infrastructure, or legal requirements evolve. Changes take effect immediately when posted on this page.`,
    ],
  },
] as const;

export default function PrivacyPage() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-ink/10 bg-canvas">
        <div className="mx-auto flex h-20 max-w-4xl items-center justify-between px-6">
          <Link href="/" aria-label="JACK OF STACKS home">
            <BrandWordmark compact />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-slate uppercase transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
          Legal · Privacy
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-2 font-mono text-[11px] text-slate-dim">
          Effective: {year} · {BRAND.name} ({BRAND.compact})
        </p>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-brass/35 bg-surface px-4 py-3.5 text-xs leading-relaxed text-slate">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-brass"
            aria-hidden="true"
          />
          <p>
            We collect only what you submit to discuss or book a project, never sell your data, and never ask for card numbers or passwords in website forms.
          </p>
        </div>

        <div className="mt-10 space-y-9">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="border-b border-ink/8 pb-8 last:border-b-0"
            >
              <h2 className="font-display text-xl font-semibold text-ink">
                {sec.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate">
                {sec.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-ink/10 bg-surface p-6 text-sm text-slate">
          <p className="font-medium text-ink">Privacy requests</p>
          <p className="mt-1.5">
            Email{" "}
            <a
              href={`mailto:${BRAND.email}`}
              className="font-medium text-ink underline decoration-brass/70 underline-offset-4"
            >
              {BRAND.email}
            </a>{" "}
            · Also see our{" "}
            <Link
              href="/terms"
              className="font-medium text-ink underline decoration-brass/70 underline-offset-4"
            >
              Terms of Service
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
