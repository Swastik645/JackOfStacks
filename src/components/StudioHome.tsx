"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  Copy,
  Mail,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  APPROACH_PILLARS,
  AUDIENCES,
  BRAND,
  CAPABILITY_STRIP,
  FOUNDER,
  FOUNDER_HONORS,
  NOT_LIST,
  PROCESS_STEPS,
  SERVICE_LINES,
  SOCIAL_LINKS,
  STUDIO_VALUES,
  WORK_PLACEHOLDERS,
} from "@/data/brand";
import { BrandWordmark, JosMonogram, StackSuitPip } from "./BrandMark";
import { HeroJackCard } from "./HeroJackCard";
import { EnquiryModal, type EnquiryPrefill } from "./EnquiryModal";
import { CheckoutModal, type CheckoutPackage } from "./CheckoutModal";
import { EasterEggLayer } from "./EasterEggLayer";

const STUDIO_FORTUNES = [
  "♠ Aces win hands. Stacks win launches.",
  "♦ Good typography buys more trust than ten pop-ups.",
  "♣ Clean code today saves three midnight fixes tomorrow.",
  "◈ Ship honest work. Let the layout breathe—never empty.",
  "✦ Found the secret dealer stash. Keep digging.",
] as const;

export interface HomePackage extends CheckoutPackage {
  note: string;
  serviceOption: string;
  budgetOption: string;
  summaryTemplate: string;
}

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Insights", href: "#insights" },
] as const;

const PLANNED_INSIGHTS = [
  {
    tag: "Guide · Studio Note",
    title: "What a small business website actually needs at launch",
    desc: "Lead with a clear offer, mobile-first navigation, fast load speed, honest proof, and one unmistakable enquiry button.",
  },
  {
    tag: "Checklist · Studio Note",
    title: "Website redesign checklist before you touch a pixel",
    desc: "Lock your target audience, page count, copy owners, third-party integrations, and redirects before design begins.",
  },
  {
    tag: "Breakdown · Studio Note",
    title: "Crafting the JACK OF STACKS hero deck experience",
    desc: "Pairing archival playing-card art with a single-clock Bézier 3D throw, smooth scroll progress, and reduced-motion safety.",
  },
] as const;

export function StudioHome({ packages }: { packages: HomePackage[] }) {
  const heroRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill>({
    service: "Business Website",
  });
  const [checkoutPkg, setCheckoutPkg] = useState<HomePackage | null>(null);
  const [activeProcess, setActiveProcess] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Cool side telemetry & Easter Egg states
  const [toast, setToast] = useState<string | null>(null);
  const [xrayMode, setXrayMode] = useState(false);
  const [xrayFlashNonce, setXrayFlashNonce] = useState(0);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [externalFlipNonce, setExternalFlipNonce] = useState(0);
  const [externalReplayNonce, setExternalReplayNonce] = useState(0);
  const [activeSection, setActiveSection] = useState("01 / HERO");
  const [scrollPercent, setScrollPercent] = useState(0);
  const [heroSpot, setHeroSpot] = useState({ x: 50, y: 46 });
  const markClicksRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
  const dotClicksRef = useRef<{ count: number; last: number }>({ count: 0, last: 0 });
  const fortuneIdxRef = useRef(0);

  const showToast = React.useCallback((message: string, ms = 3000) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, ms);
  }, []);

  useEffect(() => {
    const sections: Array<[string, string]> = [
      ["top", "01 / HERO"],
      ["services", "02 / SERVICES"],
      ["work", "03 / WORK"],
      ["process", "04 / PROCESS"],
      ["about", "05 / ABOUT"],
      ["insights", "06 / INSIGHTS"],
    ];

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollPercent(Math.min(100, Math.round((y / max) * 100)));

      let current = "01 / HERO";
      for (const [id, label] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          current = label;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("jos-wireframe", wireframeMode);
    return () => {
      document.documentElement.classList.remove("jos-wireframe");
    };
  }, [wireframeMode]);

  const handleKonami = React.useCallback(() => {
    setXrayMode((prev) => !prev);
    showToast("♠ Konami unlocked — Engraved Negative mode toggled.", 4200);
  }, [showToast]);

  const handleKeywordJack = React.useCallback(() => {
    setExternalFlipNonce((n) => n + 1);
    showToast("♠ Jack summoned — card flipped.", 2600);
  }, [showToast]);

  const handleSiteMarkClick = () => {
    const now = Date.now();
    const state = markClicksRef.current;
    if (now - state.last > 1400) state.count = 0;
    state.count += 1;
    state.last = now;
    if (state.count >= 5) {
      state.count = 0;
      const msg = STUDIO_FORTUNES[fortuneIdxRef.current % STUDIO_FORTUNES.length];
      fortuneIdxRef.current += 1;
      showToast(msg, 3600);
    }
  };

  const handlePeriodTripleClick = () => {
    const now = Date.now();
    const state = dotClicksRef.current;
    if (now - state.last > 800) state.count = 0;
    state.count += 1;
    state.last = now;
    if (state.count >= 3) {
      state.count = 0;
      setExternalReplayNonce((n) => n + 1);
      setXrayFlashNonce((n) => n + 1);
      showToast("◈ Shuffle & triple etched flash.", 2600);
    }
  };

  const handleShiftCardClick = () => {
    setXrayMode((prev) => !prev);
    showToast("✦ NO. 001 — Hand-coded beyond boundaries.", 3400);
  };

  const handleToggleWireframe = () => {
    setWireframeMode((prev) => {
      const next = !prev;
      showToast(
        next ? "▦ Blueprint Wireframe ON — click dot to exit" : "Blueprint Wireframe OFF",
        2800
      );
      return next;
    });
  };

  const openEnquiry = (service = "Business Website") => {
    setCheckoutPkg(null);
    setEnquiryPrefill({ service });
    setMobileMenuOpen(false);
    setEnquiryOpen(true);
  };

  const openPackageEnquiry = (pkg: HomePackage) => {
    setCheckoutPkg(null);
    setEnquiryPrefill({
      packageId: pkg.id,
      packageName: pkg.name,
      service: pkg.serviceOption,
      budget: pkg.budgetOption,
      summary: pkg.summaryTemplate,
    });
    setMobileMenuOpen(false);
    setEnquiryOpen(true);
  };

  const openCheckout = (pkg: HomePackage) => {
    setEnquiryOpen(false);
    setMobileMenuOpen(false);
    setCheckoutPkg(pkg);
  };

  const handleSwitchToCheckout = (packageId: string) => {
    const target = packages.find((p) => p.id === packageId);
    if (target) {
      openCheckout(target);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${BRAND.email}`;
    }
  };

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <EasterEggLayer
        toast={toast}
        onTriggerKonami={handleKonami}
        onTriggerKeywordJack={handleKeywordJack}
        activeSection={activeSection}
        scrollPercent={scrollPercent}
      />

      {/* ================= TOP NAVIGATION (Site Mark + Centered Oval Pill) ================= */}
      <header className="fixed top-0 right-0 left-0 z-40 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="relative mx-auto flex h-12 max-w-7xl items-center justify-between">
          {/* Left: Standalone Site Mark (Easter Egg: 5x rapid clicks!) */}
          <a
            href="#top"
            onClick={handleSiteMarkClick}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass ${
              scrolled
                ? "border-ink/15 bg-canvas/92 shadow-xs backdrop-blur-md"
                : "border-ink/10 bg-canvas/85 backdrop-blur-sm hover:border-brass/50"
            }`}
            aria-label="JACK OF STACKS home"
            title="JACK OF STACKS"
          >
            <JosMonogram className="h-6.5 w-6.5" />
          </a>

          {/* Center: Iconic floating pill Navbar */}
          <nav
            aria-label="Primary navigation"
            className={`absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border px-1.5 py-1.5 transition-all md:flex lg:gap-1 lg:px-2 ${
              scrolled
                ? "border-ink/15 bg-canvas/92 shadow-[0_12px_34px_-14px_rgba(14,17,22,0.22)] backdrop-blur-md"
                : "border-ink/12 bg-canvas/84 shadow-[0_10px_28px_-14px_rgba(14,17,22,0.14)] backdrop-blur-md"
            }`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap rounded-full px-2 py-1.5 font-mono text-[10px] tracking-[0.11em] text-slate uppercase transition-colors hover:bg-surface hover:text-ink lg:px-4 lg:text-[11px] lg:tracking-[0.16em]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => openEnquiry("Business Website")}
              className="ml-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3.5 py-2 text-[11px] font-semibold tracking-wide text-canvas transition-colors hover:bg-ink-soft active:scale-[0.98] lg:px-4.5 lg:text-xs"
            >
              {BRAND.hero.primaryCta}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </nav>

          {/* Right spacer on desktop for visual symmetry; mobile menu trigger on narrow screens */}
          <div className="flex items-center justify-end md:w-11">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-canvas/90 text-ink backdrop-blur-md md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24 }}
              className="mt-2 overflow-hidden rounded-2xl border border-ink/12 bg-canvas/98 shadow-lg backdrop-blur-md md:hidden"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="border-b border-ink/[0.07] py-3 font-mono text-xs tracking-[0.2em] text-ink uppercase transition-colors hover:text-brass"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => openEnquiry("Business Website")}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-canvas"
                >
                  {BRAND.hero.primaryCta}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        {/* ================= 01. HERO (Fits 100% Above Fold on Every Screen!) ================= */}
        <section
          ref={heroRef}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHeroSpot({
              x: ((e.clientX - rect.left) / rect.width) * 100,
              y: ((e.clientY - rect.top) / rect.height) * 100,
            });
          }}
          className="relative flex min-h-[580px] flex-col items-center justify-center overflow-hidden bg-canvas pt-20 pb-8 sm:h-[100dvh] sm:max-h-[820px] sm:pb-6 lg:pt-20 lg:pb-7"
        >
          {/* Cool arctic blueprint grid */}
          <div
            aria-hidden="true"
            className="editorial-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_at_center,black_32%,transparent_80%)]"
          />
          {/* Archival bronze pointer spotlight matching card stock */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(520px circle at ${heroSpot.x}% ${heroSpot.y}%, rgba(142,122,85,0.1), transparent 68%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          />

          {/* UPPER TEXT — Centered headline */}
          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.15rem,4.7vw,4.1rem)] leading-[0.96] font-semibold tracking-[-0.04em] text-ink uppercase"
            >
              WE PLAY BY OUR OWN{" "}
              <span className="font-serif text-[1.08em] font-semibold tracking-[-0.01em] italic normal-case">
                Stack
              </span>
              <span
                onClick={handlePeriodTripleClick}
                title="Try clicking three times"
                className="cursor-pointer text-crimson select-none transition-colors hover:text-cyan"
              >
                .
              </span>
            </motion.h1>
          </div>

          {/* CENTER — Full-width curved 3D card throw */}
          <div className="relative z-20 my-1 w-full sm:my-2">
            <HeroJackCard
              heroRef={heroRef}
              xrayMode={xrayMode}
              xrayFlashNonce={xrayFlashNonce}
              externalFlipNonce={externalFlipNonce}
              externalReplayNonce={externalReplayNonce}
              onShiftClick={handleShiftCardClick}
            />
          </div>

          {/* LOWER TEXT — Supporting copy + CTAs guaranteed visible inside fold */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="relative z-10 mx-auto mt-2 flex max-w-2xl flex-col items-center px-6 text-center"
          >
            <p className="max-w-lg text-[13.5px] leading-snug text-slate sm:text-[15px]">
              Design, engineering and digital thinking under one roof—built sharper for ambitious businesses ready to launch.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => openEnquiry("Business Website")}
                className="btn-cool-shimmer inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-canvas shadow-[0_10px_24px_-10px_rgba(20,20,19,0.42)] transition-all hover:-translate-y-0.5 hover:bg-ink-soft active:translate-y-0"
              >
                {BRAND.hero.primaryCta}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="#services"
                className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-canvas px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brass hover:text-brass"
              >
                Packages &amp; Pricing
                <ArrowDownRight
                  className="h-4 w-4 text-brass transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.div>
        </section>

        {/* ================= 02. CAPABILITY / TRUST STRIP ================= */}
        <section
          aria-label="Core capabilities and technology stack"
          className="marquee-wrapper overflow-hidden border-y border-ink/10 bg-surface py-3.5"
        >
          <div className="flex w-max animate-stack-marquee items-center gap-8">
            {[...CAPABILITY_STRIP, ...CAPABILITY_STRIP].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-8 whitespace-nowrap"
              >
                <span className="font-mono text-[10.5px] tracking-[0.22em] text-ink/80 uppercase">
                  {item}
                </span>
                <StackSuitPip
                  className="h-3.5 w-3.5 shrink-0"
                  accentColor="#8E7A55"
                  coreColor="#F0EEE8"
                />
              </span>
            ))}
          </div>
        </section>

        {/* ================= 03. SERVICES & PACKAGES ================= */}
        <section
          id="services"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 lg:py-18"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                01 / Services &amp; Structure
              </p>
              <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Focused today. Built to grow with discipline.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate">
              Launch with one clear, dependable offer—websites and digital experiences—then expand divisions only when the process and proof earn it.
            </p>
          </div>

          {/* Service line grid */}
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {SERVICE_LINES.map((service, i) => {
              const isCore = service.priority === "now";
              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.06 }}
                  className={`flex h-full flex-col justify-between rounded-2xl border p-6 transition-all ${
                    isCore
                      ? "border-t-2 border-ink border-t-ink bg-canvas shadow-[0_14px_38px_-18px_rgba(14,17,22,0.16)]"
                      : "border-ink/10 bg-surface/70 hover:border-ink/25 hover:bg-canvas"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tracking-[0.18em] text-slate-dim">
                        {service.code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] uppercase ${
                          isCore
                            ? "bg-ink font-medium text-canvas"
                            : "border border-ink/12 bg-canvas text-slate"
                        }`}
                      >
                        {service.status}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-ink">
                      {service.name}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate">
                      {service.summary}
                    </p>
                  </div>

                  <ul className="mt-7 space-y-2 border-t border-ink/10 pt-5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs text-ink/85"
                      >
                        <span
                          className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${
                            isCore ? "bg-crimson" : "bg-brass"
                          }`}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>

          {/* Launch Packages list */}
          <div className="mt-12">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
                  Recommended Launch Packages
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Clear starting scopes under JOS DIGITAL.
                </h3>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-slate-dim">
                Quoted after estimating scope, complexity, revision rounds and integrations—always confirmed in a written proposal.
              </p>
            </div>

            <div className="mt-6 divide-y divide-ink/10 border-y border-ink/12">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="group grid items-center gap-4 py-5 transition-colors hover:bg-surface/80 sm:px-4 lg:grid-cols-[1fr_140px_auto]"
                >
                  {/* Clickable scope summary opens pre-filled Enquiry form */}
                  <button
                    type="button"
                    onClick={() => openPackageEnquiry(pkg)}
                    aria-label={`Select ${pkg.name} package and open pre-filled enquiry form`}
                    className="grid cursor-pointer items-center gap-3 text-left md:grid-cols-[1.05fr_0.95fr_1.7fr]"
                  >
                    <div>
                      <h4 className="font-display text-lg font-medium text-ink transition-colors group-hover:text-crimson">
                        {pkg.name}
                      </h4>
                      <span className="mt-0.5 inline-block font-mono text-[10px] tracking-[0.1em] text-slate-dim">
                        {pkg.deliveryEstimate}
                        {pkg.billingType === "one_time"
                          ? ` · ${pkg.depositPercent}% deposit`
                          : " · Cancel anytime"}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] tracking-[0.12em] text-slate-dim uppercase">
                      {pkg.bestFor}
                    </p>
                    <p className="text-sm leading-relaxed text-slate">
                      {pkg.deliverables}
                    </p>
                  </button>

                  {/* Price & actions grouped neatly on phones/tablets */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 lg:contents">
                    <div className="flex items-baseline gap-2 lg:flex-col lg:items-end lg:gap-0.5">
                      <span className="font-display text-lg font-semibold tracking-tight text-ink">
                        {pkg.priceLabel}
                      </span>
                      <span className="font-mono text-[9px] tracking-[0.14em] text-slate-dim uppercase">
                        {pkg.note}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => openPackageEnquiry(pkg)}
                        className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3.5 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink"
                      >
                        Enquire
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openCheckout(pkg)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-canvas uppercase transition-colors hover:bg-ink-soft"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 font-mono text-[10px] tracking-[0.1em] text-slate-dim">
              Prices above are indicative starting rates stored in the studio database. Final pricing is confirmed via written proposal after scoping.
            </p>
          </div>
        </section>

        {/* ================= 04. SELECTED WORK (HONEST PLACEHOLDERS) ================= */}
        <section
          id="work"
          className="border-t border-ink/10 bg-surface py-12 sm:py-14 lg:py-18"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                  02 / Selected Work
                </p>
                <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  Real builds, honestly labelled.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate">
                Self-initiated projects and UI concepts built by founder Swastik Chauhan—no fabricated clients, invented awards, or borrowed screenshots.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {WORK_PLACEHOLDERS.map((item) => (
                <article
                  key={item.slot}
                  className="group relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-2xl border border-ink/12 bg-canvas p-5 text-left shadow-[0_8px_24px_-18px_rgba(10,16,29,0.14)] transition-all hover:border-brass/65"
                >
                  <div
                    aria-hidden="true"
                    className="paper-grain pointer-events-none absolute inset-0 opacity-45"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[10px] rounded-[12px] border border-brass/20"
                  />

                  <div className="relative z-10 flex items-start justify-between">
                    <div className="flex flex-col items-center">
                      <span className="font-serif text-xl font-semibold leading-none text-ink/85">
                        {item.index}
                      </span>
                      <StackSuitPip
                        className="mt-1 h-3.5 w-3.5 opacity-85"
                        accentColor="#8E7A55"
                        coreColor="#FAF9F5"
                      />
                    </div>
                    <span className="rounded-full border border-ink/12 bg-surface px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-slate uppercase">
                      {item.status}
                    </span>
                  </div>

                  <div className="relative z-10 my-5">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-brass uppercase">
                      {item.slot} · {item.category}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-medium text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate">
                      {item.note}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/10 pt-3.5">
                      {item.willShow.map((spec) => (
                        <span
                          key={spec}
                          className="rounded-full border border-ink/10 bg-surface px-2.5 py-0.5 font-mono text-[9.5px] text-ink/80"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 flex items-center justify-between border-t border-ink/10 pt-4 font-mono text-[10px] font-medium tracking-[0.18em] text-ink uppercase transition-colors hover:text-brass"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 05. APPROACH ================= */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-18">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                03 / Approach
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {BRAND.coreIdea}
              </h2>
              <p className="mt-3.5 max-w-md text-sm leading-relaxed text-slate sm:text-base">
                Strategy, design and engineering belong at the same table. When they are stacked properly, every layout decision supports usability and every line of code respects the brand.
              </p>
            </div>

            <div className="space-y-3.5">
              {APPROACH_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="rounded-2xl border border-ink/10 bg-surface/70 p-6 transition-colors hover:border-brass/45 hover:bg-canvas"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium text-crimson">
                      {pillar.number}
                    </span>
                    <span className="h-px flex-1 bg-ink/10" />
                    <span className="font-mono text-[10px] tracking-[0.2em] text-brass uppercase">
                      {pillar.label}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 06. INTERACTIVE PROCESS ================= */}
        <section
          id="process"
          className="border-t border-ink/10 bg-surface py-12 sm:py-14 lg:py-18"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                04 / Process
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Seven clear steps from first message to launch.
              </h2>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Interactive numbered list */}
              <div className="divide-y divide-ink/10 border-y border-ink/12">
                {PROCESS_STEPS.map((item, idx) => {
                  const isActive = idx === activeProcess;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveProcess(idx)}
                      className={`flex w-full items-center justify-between gap-4 py-3 text-left transition-colors sm:px-4 ${
                        isActive
                          ? "bg-canvas shadow-[inset_3px_0_0_#8E7A55]"
                          : "hover:bg-canvas/60"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`font-mono text-xs font-medium ${
                            isActive ? "text-crimson" : "text-slate-dim"
                          }`}
                        >
                          {item.step}
                        </span>
                        <div>
                          <span
                            className={`block font-display text-lg font-medium ${
                              isActive ? "text-ink" : "text-ink/65"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate">
                            {item.short}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isActive
                            ? "translate-x-1 text-ink"
                            : "text-slate-dim"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Active step detail card */}
              <div className="flex flex-col justify-between rounded-2xl border border-ink/12 bg-canvas p-7 shadow-[0_18px_46px_-22px_rgba(14,17,22,0.16)] sm:p-9 lg:sticky lg:top-28 lg:h-fit">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={PROCESS_STEPS[activeProcess].step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
                      Stage {PROCESS_STEPS[activeProcess].step} of 07
                    </p>
                    <h3 className="mt-3 font-display text-3xl font-semibold text-ink">
                      {PROCESS_STEPS[activeProcess].title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-slate sm:text-base">
                      {PROCESS_STEPS[activeProcess].detail}
                    </p>
                    <div className="mt-8 border-t border-ink/10 pt-5">
                      <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
                        Key Deliverable
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-ink">
                        <span className="h-1.5 w-1.5 rounded-full bg-crimson" />
                        {PROCESS_STEPS[activeProcess].output}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 07. ABOUT PREVIEW & VALUES ================= */}
        <section
          id="about"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-18"
        >
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                05 / About
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Founder-led, direct and built for the long run.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate sm:text-base">
                JACK OF STACKS is a creative technology studio combining design, development and practical digital problem-solving. Rather than pretending to be a massive agency before one exists, you work directly with the founder—focused on clarity, thoughtful execution and dependable engineering.
              </p>

              {/* Who we serve */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {AUDIENCES.map((aud) => (
                  <div
                    key={aud.group}
                    className="rounded-xl border border-ink/10 bg-surface/70 p-4"
                  >
                    <p className="font-mono text-[10px] tracking-[0.18em] text-brass uppercase">
                      {aud.group}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink/85">
                      {aud.message}
                    </p>
                  </div>
                ))}
              </div>

              {/* Founder profile & verified recognition */}
              <div className="mt-5 rounded-2xl border border-ink/12 bg-surface/75 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.2em] text-brass uppercase">
                      Founder
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-ink">
                      {FOUNDER.name}
                    </p>
                    <p className="text-xs text-slate">{FOUNDER.role}</p>
                  </div>
                  <a
                    href={BRAND.calUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/18 bg-canvas px-3.5 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-ink uppercase transition-colors hover:border-brass hover:text-brass"
                  >
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    Book a Call
                  </a>
                </div>
                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.2em] text-slate-dim uppercase">
                  <Award className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  Selected Recognition
                </p>
                <ul className="mt-2.5 divide-y divide-ink/8">
                  {FOUNDER_HONORS.map((honor) => (
                    <li
                      key={honor.title}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2 text-xs"
                    >
                      <span className="font-medium text-ink">
                        {honor.title}
                      </span>
                      <span className="font-mono text-[10px] text-brass">
                        {honor.period}
                      </span>
                      <span className="w-full text-[11px] text-slate">
                        {honor.org}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              {/* Values */}
              <div className="rounded-2xl border border-ink/10 bg-surface/70 p-7 sm:p-8">
                <p className="font-mono text-[10px] tracking-[0.22em] text-brass uppercase">
                  Studio Values
                </p>
                <div className="mt-5 divide-y divide-ink/10">
                  {STUDIO_VALUES.map((val) => (
                    <div
                      key={val.title}
                      className="grid gap-1 py-3.5 sm:grid-cols-[120px_1fr] sm:gap-4"
                    >
                      <span className="font-display text-sm font-semibold text-ink">
                        {val.title}
                      </span>
                      <span className="text-xs leading-relaxed text-slate">
                        {val.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* What the brand is not */}
              <div className="rounded-2xl border border-ink/12 bg-canvas p-7 shadow-[0_8px_24px_-18px_rgba(14,17,22,0.12)]">
                <p className="font-mono text-[10px] tracking-[0.22em] text-slate-dim uppercase">
                  What JACK OF STACKS is not
                </p>
                <ul className="mt-4 space-y-2.5">
                  {NOT_LIST.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate"
                    >
                      <span className="mt-0.5 font-mono text-crimson">—</span>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 08. INSIGHTS PREVIEW ================= */}
        <section
          id="insights"
          className="border-t border-ink/10 bg-surface py-12 lg:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-brass uppercase">
                  06 / Insights
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Practical guides from real studio builds.
                </h2>
              </div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-slate-dim uppercase">
                No fluff · Written from real builds
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {PLANNED_INSIGHTS.map((note) => (
                <article
                  key={note.title}
                  className="rounded-xl border border-ink/10 bg-canvas p-6 shadow-[0_6px_20px_-14px_rgba(14,17,22,0.1)]"
                >
                  <span className="font-mono text-[9px] tracking-[0.2em] text-slate-dim uppercase">
                    {note.tag}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-medium leading-snug text-ink">
                    {note.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate">
                    {note.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 09. CLOSING CTA ================= */}
        <section className="relative overflow-hidden border-t border-ink/10 bg-canvas py-16 lg:py-22">
          <div
            aria-hidden="true"
            className="editorial-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_24%,transparent_76%)]"
          />
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <StackSuitPip
              className="mx-auto h-7 w-7"
              accentColor="#8E7A55"
              coreColor="#FAF9F5"
            />
            <p className="mt-4 font-mono text-[10px] tracking-[0.26em] text-brass uppercase">
              {BRAND.tagline}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.1rem,4.8vw,3.9rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-ink">
              Tell us what you&apos;re building.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate sm:text-base">
              Whether you need a sharp launch page, a full business website or a thoughtful redesign, share the rough idea and we&apos;ll reply {BRAND.responseWindow.toLowerCase()}.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => openEnquiry("Business Website")}
                className="btn-cool-shimmer inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-canvas shadow-sm transition-colors hover:bg-ink-soft active:scale-[0.98]"
              >
                {BRAND.hero.primaryCta}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={BRAND.calUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-canvas px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-brass hover:text-brass"
              >
                <Calendar className="h-4 w-4 text-brass" aria-hidden="true" />
                Book a Call
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-ink/20 bg-canvas px-5 py-3.5 font-mono text-[11px] tracking-[0.04em] text-ink transition-colors hover:border-ink sm:px-6 sm:text-xs"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                    Copied {BRAND.email}
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                    {BRAND.email}
                    <Copy className="ml-1 h-3 w-3 text-slate-dim" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ================= 10. FOOTER ================= */}
      <footer className="border-t border-ink/10 bg-surface py-10 pb-20 sm:py-12 xl:pb-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div>
              <BrandWordmark />
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-slate">
                Creative technology studio bringing design, development and digital thinking together. {BRAND.tagline}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
                  Navigate
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="transition-colors hover:text-ink"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
                  Contact
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate">
                  <li>
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="break-all transition-colors hover:text-ink"
                    >
                      {BRAND.email}
                    </a>
                  </li>
                  <li>
                    <a
                      href={BRAND.calUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                    >
                      Book a Call (Cal.com)
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </li>
                  <li>{BRAND.location}</li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openEnquiry("Business Website")}
                      className="font-medium text-ink underline decoration-brass/70 underline-offset-4 transition-colors hover:text-crimson"
                    >
                      Start a Project →
                    </button>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="font-mono text-[10px] tracking-[0.2em] text-slate-dim uppercase">
                  Social &amp; Legal
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate">
                  {SOCIAL_LINKS.map((soc) => (
                    <li key={soc.label}>
                      <a
                        href={soc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                      >
                        {soc.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                  <li className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                    <Link href="/privacy" className="text-slate-dim transition-colors hover:text-ink">
                      Privacy
                    </Link>
                    <Link href="/terms" className="text-slate-dim transition-colors hover:text-ink">
                      Terms
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-ink/10 pt-5 font-mono text-[10px] tracking-[0.16em] text-slate-dim uppercase sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2">
              © {new Date().getFullYear()} {BRAND.compact} · All rights reserved.
              <button
                type="button"
                onClick={handleToggleWireframe}
                aria-label="Toggle blueprint wireframe easter egg"
                title="Dealer's secret"
                className="h-1.5 w-1.5 cursor-pointer rounded-full bg-brass/70 transition-transform hover:scale-150 hover:bg-cyan"
              />
            </p>
            <p>{BRAND.tagline}</p>
          </div>
        </div>
      </footer>

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        prefill={enquiryPrefill}
        onSwitchToCheckout={handleSwitchToCheckout}
      />

      <CheckoutModal
        isOpen={Boolean(checkoutPkg)}
        pkg={checkoutPkg}
        onClose={() => setCheckoutPkg(null)}
      />
    </div>
  );
}
