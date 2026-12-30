import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { BrandWordmark } from "@/components/BrandMark";
import { BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: "Terms of Service — JACKOFSTACKS",
  description:
    "Project scope, payment terms, IP ownership, anti-fraud protections, liability limits, and dispute rules for JACK OF STACKS.",
};

const SECTIONS = [
  {
    title: "1. Website Information & No Binding Offer",
    body: [
      `All service descriptions, indicative prices (in Indian Rupees / INR), delivery estimates, and add-ons displayed on this website are general guidance only and do not constitute a binding commercial offer.`,
      `Submitting an enquiry form or clicking "Book Now" submits a request only. No binding contract, project schedule, or delivery obligation exists until both parties approve a written Proposal / Statement of Work (SOW) and the required upfront deposit clears in full.`,
    ],
  },
  {
    title: "2. Scope, Revisions & Change Requests",
    body: [
      `Work is strictly limited to the pages, features, integrations, and revision rounds listed in the approved written Proposal / SOW.`,
      `Any request outside that scope—including extra pages, new functionality, major redesigns after approval, third-party API integrations, or additional revision rounds—must be approved via a written Change Request with updated fees and timeline before work begins.`,
    ],
  },
  {
    title: "3. Deposits, Payments, Handover & Refunds",
    body: [
      `Scheduling and production begin only after receipt of the agreed upfront deposit (typically 50% of the quoted build fee, or 100% of the first billing period for monthly Care Plans) in cleared funds.`,
      `Because studio time and project slots are reserved upon booking, deposits are non-refundable once discovery, planning, design, or development work has commenced. Hosting, domains, paid fonts, plugins, stock media, payment gateway fees, and third-party SaaS subscriptions are separate from studio fees and are non-refundable.`,
      `Full ownership transfer, source code release, admin credential handover, and final live launch occur strictly after 100% of all invoiced amounts are paid and cleared. Overdue invoices immediately pause active work and support with zero penalty to ${BRAND.name}.`,
    ],
  },
  {
    title: "4. Cancellation, Dormancy & Chargebacks",
    body: [
      `If a client cancels a project after work has begun, the client agrees to pay pro-rata for all completed milestones and reserved work up to the written cancellation date (not less than the non-refundable deposit).`,
      `If a client fails to provide required content, feedback, approvals, or payments for 30 consecutive calendar days, the project may be marked dormant and archived. Resuming an archived project may require a reactivation fee and updated schedule/pricing.`,
      `Initiating an unjustified payment reversal or chargeback after work has commenced or been delivered constitutes a material breach. Upon any disputed reversal, ${BRAND.name} may immediately suspend preview links, revoke deliverable licenses, retain all unpaid work, and pursue recovery of owed fees and documented costs.`,
    ],
  },
  {
    title: "5. Client Responsibilities & Content Ownership",
    body: [
      `The client is solely responsible for supplying accurate copy, business information, legal notices, product details, and timely feedback. Delays in client input extend delivery timelines day-for-day.`,
      `The client represents and warrants that all logos, images, fonts, videos, trademarks, text, and materials supplied to ${BRAND.name} are owned by the client or properly licensed for commercial web use, and contain no unlawful, defamatory, misleading, or infringing content.`,
    ],
  },
  {
    title: "6. Intellectual Property & Portfolio Rights",
    body: [
      `Until 100% of project invoices are paid in cleared funds, all concepts, wireframes, visual designs, source code, prototypes, and working files remain the exclusive property of ${BRAND.name}.`,
      `Upon full payment, the client receives rights to use the final approved deliverables for their agreed business purpose, excluding underlying open-source libraries, third-party assets (governed by their respective licenses), and ${BRAND.name}'s pre-existing reusable code, design systems, and internal tools.`,
      `Unless a separate written NDA explicitly prohibits it, ${BRAND.name} retains the right to display completed, publicly launched projects (and non-confidential process notes) in its portfolio and studio marketing.`,
    ],
  },
  {
    title: "7. Third-Party Services & Platform Risks",
    body: [
      `Websites frequently rely on third-party infrastructure such as domain registrars, hosting providers, payment gateways, email services, analytics tools, CMS platforms, and APIs. ${BRAND.name} does not control those vendors and is not liable for their downtime, pricing changes, policy changes, security incidents, account suspensions, or discontinued features.`,
    ],
  },
  {
    title: "8. No Guarantees & Client Legal Compliance",
    body: [
      `Services and this website are provided on an "as is" and "as available" basis without warranties of any kind—express or implied—beyond the written deliverables in an approved SOW.`,
      `${BRAND.name} makes zero guarantees regarding search-engine rankings, traffic volume, lead generation, sales conversions, ad performance, uninterrupted 100% uptime, or specific commercial outcomes.`,
      `The client is solely responsible for ensuring their own business, products, claims, pricing, tax compliance (including GST where applicable), consumer disclosures, and customer privacy/cookie policies comply with applicable laws.`,
    ],
  },
  {
    title: "9. Limitation of Liability",
    body: [
      `To the maximum extent permitted by applicable law, ${BRAND.name} and its founder shall not be liable for any indirect, incidental, special, punitive, or consequential damages—including lost profits, lost revenue, lost business opportunities, loss of data, downtime, or reputational harm—even if advised of the possibility of such damages.`,
      `In all cases, the total aggregate liability of ${BRAND.name} arising out of or relating to any project or this website shall never exceed the total fees actually paid by the client to ${BRAND.name} for that specific project during the three (3) months immediately preceding the event giving rise to the claim (or ₹0 for unpaid visitors using this website).`,
    ],
  },
  {
    title: "10. Indemnification",
    body: [
      `The client agrees to indemnify, defend, and hold harmless ${BRAND.name} and its founder from any third-party claims, demands, penalties, damages, losses, or reasonable legal expenses arising from: (a) client-supplied content, trademarks, or licensed materials; (b) the client's products, services, or marketing claims; (c) breach of these Terms; or (d) unlawful, fraudulent, or abusive use of any delivered website or software.`,
    ],
  },
  {
    title: "11. Fraud, Scams & Acceptable Use",
    body: [
      `${BRAND.name} strictly reserves the right to refuse, pause, or immediately terminate any enquiry, booking, or active project suspected of involving scams, phishing, fake identities, counterfeit goods, illegal activity, malware, harassment, abusive conduct, or suspicious payment methods—without liability to the client.`,
    ],
  },
  {
    title: "12. Force Majeure, Severability & Updates",
    body: [
      `${BRAND.name} is not liable for delays or failures caused by events beyond reasonable control, including internet/power/hosting outages, natural disasters, government orders, strikes, cyberattacks on third-party infrastructure, or serious illness.`,
      `If any clause in these Terms is held invalid or unenforceable by a court of competent jurisdiction, that clause shall be limited to the minimum extent necessary and all remaining provisions remain in full force.`,
      `${BRAND.name} may update these Terms at any time by posting the revised version on this page. Updated Terms apply to new enquiries and engagements going forward.`,
    ],
  },
  {
    title: "13. Governing Law & Dispute Resolution",
    body: [
      `Before starting any formal legal action, both parties agree to attempt good-faith written resolution for at least 15 calendar days by emailing ${BRAND.email}.`,
      `These Terms are governed by the laws of India. Subject to applicable law, any unresolved dispute shall fall under the exclusive jurisdiction of the competent courts in Haryana, India.`,
    ],
  },
] as const;

export default function TermsPage() {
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
          Legal · Terms &amp; Conditions
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Terms of Service
        </h1>
        <p className="mt-2 font-mono text-[11px] text-slate-dim">
          Effective: {year} · {BRAND.name} ({BRAND.compact})
        </p>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-brass/35 bg-surface px-4 py-3.5 text-xs leading-relaxed text-slate">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
            aria-hidden="true"
          />
          <p>
            Please read these Terms carefully before submitting an enquiry, booking request, or approving a proposal. By using this site or engaging {BRAND.name}, you agree to these Terms.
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
          <p className="font-medium text-ink">Questions or formal notices</p>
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
              href="/privacy"
              className="font-medium text-ink underline decoration-brass/70 underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
