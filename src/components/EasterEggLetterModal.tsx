"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Flame, X } from "lucide-react";

const EASTER_EGGS = [
  {
    code: "I",
    title: "The Konami Vault",
    trigger: "↑ ↑ ↓ ↓ ← → ← → B A",
    effect: "Toggles Engraved Negative mode on the Jack card & rains antique suits across the screen.",
  },
  {
    code: "II",
    title: "Summon the Jack",
    trigger: 'Type "jack"',
    effect: "Type anywhere outside an input field to flip the hero card on command.",
  },
  {
    code: "III",
    title: "The Dealer's Fortunes",
    trigger: "5× click JOS mark",
    effect: "Tap the top-left monogram five times rapidly to draw a witty studio maxim.",
  },
  {
    code: "IV",
    title: "Edge of the Headline",
    trigger: "3× click the period (.)",
    effect: "Triple-click the bronze dot after Stack. to replay the curved throw with a smooth 3-pulse etched flash.",
  },
  {
    code: "V",
    title: "Founder's Wax Mark",
    trigger: "Shift + Click card",
    effect: "Inverts the Jack card into an archival plate and reveals the hidden edition note.",
  },
  {
    code: "VI",
    title: "Architect's Blueprint",
    trigger: "Footer bronze dot",
    effect: "Click the tiny pulsing dot beside the copyright year to toggle wireframe outlines.",
  },
  {
    code: "VII",
    title: "Under the Table",
    trigger: "Open DevTools (F12)",
    effect: "Inspect the browser console to uncover the studio's hidden calling card.",
  },
] as const;

interface EmberParticle {
  id: number;
  leftPct: number;
  size: number;
  driftX: number;
  riseY: number;
  duration: number;
  delay: number;
  color: string;
  isAsh: boolean;
}

function makeEmbers(): EmberParticle[] {
  const palette = ["#F6C46A", "#DF7A28", "#B34214", "#8E7A55", "#2B221A"];
  return Array.from({ length: 42 }, (_, i) => {
    const isAsh = i % 5 === 0;
    return {
      id: i,
      leftPct: (i * 2.38 + ((i * 7) % 5)) % 100,
      size: isAsh ? 4 + (i % 4) * 1.5 : 3 + (i % 3) * 2.2,
      driftX: (i % 2 === 0 ? 1 : -1) * (10 + (i % 7) * 6),
      riseY: 85 + (i % 6) * 32,
      duration: 0.72 + (i % 5) * 0.14,
      delay: (i % 9) * 0.08,
      color: isAsh ? "#2B2118" : palette[i % 3],
      isAsh,
    };
  });
}

const EMBERS = makeEmbers();

interface EasterEggLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EasterEggLetterModal({
  isOpen,
  onClose,
}: EasterEggLetterModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isBurning, setIsBurning] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const updateScrollIndicator = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      setCanScrollDown(false);
      return;
    }
    setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 12);
  }, []);

  const triggerBurnClose = React.useCallback(() => {
    if (isBurning) return;
    if (prefersReducedMotion) {
      onClose();
      return;
    }
    setIsBurning(true);
    window.setTimeout(() => {
      setIsBurning(false);
      onClose();
    }, 1280);
  }, [isBurning, onClose, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerBurnClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    const raf = window.requestAnimationFrame(updateScrollIndicator);
    window.addEventListener("resize", updateScrollIndicator);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updateScrollIndicator);
      window.cancelAnimationFrame(raf);
    };
  }, [isOpen, triggerBurnClose, updateScrollIndicator]);

  const handleScrollDownClick = () => {
    scrollRef.current?.scrollBy({ top: 180, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ledger-title"
        >
          {/* Dim charcoal backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isBurning ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: isBurning ? 1.1 : 0.25 }}
            onClick={triggerBurnClose}
            className="fixed inset-0 bg-[#10100F]/68 backdrop-blur-[3px]"
          />

          {/* Letter Stage */}
          <motion.div
            initial={{ opacity: 0, y: 20, rotate: -1.4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotate: isBurning ? 0.8 : -0.35, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md"
          >
            {/* Aged ink-splattered parchment letter — burns from bottom → top on close */}
            <motion.article
              animate={
                isBurning
                  ? {
                      clipPath: [
                        "inset(0% 0% 0% 0%)",
                        "inset(0% 0% 100% 0%)",
                      ],
                    }
                  : { clipPath: "inset(0% 0% 0% 0%)" }
              }
              transition={{ duration: 1.18, ease: [0.42, 0.05, 0.68, 0.95] }}
              className="relative overflow-hidden rounded-[6px] border border-[#141413]/45 bg-[#DDD6C9] text-[#141413] shadow-[0_30px_80px_-16px_rgba(0,0,0,0.65)]"
              style={{
                backgroundImage: `url("/cards/secret-letter-bg.jpg")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Soft inner parchment readability veil preserving ink-splatter edges & starbursts */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(235,229,218,0.82)_0%,rgba(222,214,200,0.58)_62%,rgba(20,20,19,0.08)_100%)]"
              />

              {/* Scrollable inner container with hidden scrollbar */}
              <div
                ref={scrollRef}
                onScroll={updateScrollIndicator}
                className="no-scrollbar relative z-10 max-h-[84dvh] overflow-y-auto px-5 pt-5 pb-8 sm:px-8 sm:pt-7 sm:pb-9"
              >
                {/* Close button */}
                <button
                  type="button"
                  onClick={triggerBurnClose}
                  disabled={isBurning}
                  aria-label="Burn and close secret ledger"
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/35 bg-[#F2EFE8]/85 text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F2EFE8]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Wax-style monogram crest & heading */}
                <div className="-mt-4 text-center">
                  <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C4AE82]/70 bg-[#141413] font-serif text-sm font-semibold tracking-widest text-[#F5F3EE] shadow-[0_6px_16px_rgba(20,20,19,0.35)]">
                    JOS
                  </span>
                  <p className="mt-3 font-mono text-[9px] tracking-[0.26em] text-[#4A4235] uppercase">
                    Filed Under Seal · Vol. 01
                  </p>
                  <h2
                    id="ledger-title"
                    className="mt-1 font-serif text-[30px] font-semibold leading-tight tracking-tight text-[#141413] sm:text-[34px]"
                  >
                    The Dealer&apos;s Secret Ledger
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[#38332B]">
                    Seven hidden tricks stitched into this deck. Close this letter to turn it to ash.
                  </p>
                </div>

                {/* Easter Egg command ledger */}
                <ol className="mt-6 divide-y divide-[#141413]/18 border-y border-[#141413]/28">
                  {EASTER_EGGS.map((egg) => (
                    <li key={egg.code} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-xs font-bold text-[#6E5E40]">
                            {egg.code}.
                          </span>
                          <p className="font-serif text-[16px] font-semibold leading-snug text-[#141413]">
                            {egg.title}
                          </p>
                        </div>
                        <code className="inline-block max-w-full overflow-x-auto rounded border border-[#141413]/25 bg-[#F6F3EC]/85 px-2 py-0.5 font-mono text-[9.5px] font-medium whitespace-nowrap text-[#141413]">
                          {egg.trigger}
                        </code>
                      </div>
                      <p className="mt-1 pl-5 text-[11.5px] leading-snug text-[#34302A]">
                        {egg.effect}
                      </p>
                    </li>
                  ))}
                </ol>

                {/* Signature & Burn close action */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-serif text-sm italic text-[#38332B]">
                    — Built Beyond Boundaries.
                  </p>
                  <button
                    type="button"
                    onClick={triggerBurnClose}
                    disabled={isBurning}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#8E7A55]/60 bg-[#141413] px-4 py-1.5 font-mono text-[9.5px] font-medium tracking-[0.16em] text-[#F5F3EE] uppercase transition-colors hover:bg-[#2A2B2C]"
                  >
                    <Flame className="h-3 w-3 text-[#E28A3B]" aria-hidden="true" />
                    Burn &amp; Close
                  </button>
                </div>
              </div>

              {/* Lower-region scroll cue arrow (fades cleanly when scrolled to bottom) */}
              <AnimatePresence>
                {canScrollDown && !isBurning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 flex h-16 items-end justify-center bg-[linear-gradient(to_top,rgba(214,206,191,0.92)_12%,rgba(214,206,191,0.5)_55%,transparent_100%)] pb-2.5"
                  >
                    <motion.button
                      type="button"
                      onClick={handleScrollDownClick}
                      aria-label="Scroll down for more secrets"
                      animate={{ y: [0, 3.5, 0] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#141413]/30 bg-[#F5F2EB]/92 text-[#141413] shadow-sm transition-colors hover:bg-[#141413] hover:text-[#F5F3EE]"
                    >
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>

            {/* ================= RISING FIRE LINE & EMBER PARTICLES ================= */}
            {isBurning && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 overflow-visible"
              >
                <motion.div
                  initial={{ top: "100%", opacity: 0.9 }}
                  animate={{ top: "0%", opacity: [1, 1, 0.9, 0] }}
                  transition={{
                    duration: 1.18,
                    ease: [0.42, 0.05, 0.68, 0.95],
                  }}
                  className="absolute -right-2 -left-2 h-7 -translate-y-1/2"
                >
                  <div className="h-full w-full rounded-full bg-[linear-gradient(to_top,rgba(43,33,24,0.92)_0%,rgba(179,66,20,0.95)_34%,rgba(242,166,90,0.98)_58%,rgba(255,235,175,0.65)_76%,transparent_100%)] blur-[3px]" />
                  <div className="absolute top-1/2 right-1 left-1 h-[3px] -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,transparent,#C85A17,#FFE29E,#DF7A28,#FFE9B8,#B34214,transparent)]" />
                </motion.div>

                <motion.div
                  initial={{ top: "100%" }}
                  animate={{ top: "0%" }}
                  transition={{
                    duration: 1.18,
                    ease: [0.42, 0.05, 0.68, 0.95],
                  }}
                  className="absolute right-0 left-0 h-0"
                >
                  {EMBERS.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
                      animate={{
                        x: [0, p.driftX * 0.6, p.driftX],
                        y: [4, -p.riseY * 0.55, -p.riseY],
                        opacity: [0, 1, 0],
                        scale: p.isAsh ? [0.8, 1.1, 0.3] : [1.15, 0.9, 0.15],
                        rotate: p.isAsh ? [0, 140, 280] : [0, 45, 90],
                      }}
                      transition={{
                        duration: p.duration,
                        delay: p.delay * 0.45,
                        ease: "easeOut",
                      }}
                      style={{
                        left: `${p.leftPct}%`,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        backgroundColor: p.color,
                        boxShadow: p.isAsh
                          ? "none"
                          : `0 0 ${p.size * 2.2}px ${p.color}`,
                      }}
                      className={`absolute top-0 ${
                        p.isAsh ? "rounded-[1px]" : "rounded-full"
                      }`}
                    />
                  ))}
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
