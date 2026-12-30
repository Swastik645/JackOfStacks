"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ScrollText } from "lucide-react";
import { EasterEggLetterModal } from "./EasterEggLetterModal";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const SUIT_GLYPHS = ["♠", "♦", "♣", "✦", "◈"];

interface DropItem {
  id: number;
  left: number;
  duration: number;
  delay: number;
  glyph: string;
  size: number;
  tone: "bronze" | "ink";
}

interface EasterEggLayerProps {
  toast: string | null;
  onTriggerKonami: () => void;
  onTriggerKeywordJack: () => void;
  activeSection: string;
  scrollPercent: number;
}

/**
 * Right-side smooth fixed-size telemetry bar, top scroll hairline,
 * left-side Secret Ledger button (replaces old left loader) opening the
 * worn burning parchment Easter Egg letter, and keyboard Easter Eggs.
 */
export function EasterEggLayer({
  toast,
  onTriggerKonami,
  onTriggerKeywordJack,
  activeSection,
  scrollPercent,
}: EasterEggLayerProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  const [drops, setDrops] = useState<DropItem[]>([]);
  const [letterOpen, setLetterOpen] = useState(false);

  // DevTools console ASCII calling card (matched to ink + bronze theme)
  useEffect(() => {
    const banner = [
      "%cJACK OF STACKS %c· BUILT BEYOND BOUNDARIES.",
      "color:#141413;background:#C4AE82;padding:4px 8px;font-weight:700;font-family:monospace;border-radius:3px 0 0 3px;",
      "color:#F0EEE8;background:#141413;padding:4px 8px;font-family:monospace;border-radius:0 3px 3px 0;",
    ];
    console.log(
      ...banner,
      "\n\n  ♠ Open the Secret Ledger on the left edge for all 7 hidden tricks.\n"
    );
  }, []);

  // Keyboard Easter Eggs: Konami Code & typing "jack"
  useEffect(() => {
    let konamiIdx = 0;
    let buffer = "";

    const spawnRain = () => {
      const next: DropItem[] = Array.from({ length: 24 }, (_, i) => ({
        id: Date.now() + i,
        left: 4 + ((i * 4.2) % 92),
        duration: 2.9 + (i % 4) * 0.52,
        delay: (i % 6) * 0.14,
        glyph: SUIT_GLYPHS[i % SUIT_GLYPHS.length],
        size: 16 + (i % 3) * 7,
        tone: i % 2 === 0 ? "bronze" : "ink",
      }));
      setDrops(next);
      window.setTimeout(() => setDrops([]), 5200);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      const expected = KONAMI[konamiIdx];
      if (key === expected) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI.length) {
          konamiIdx = 0;
          spawnRain();
          onTriggerKonami();
        }
      } else {
        konamiIdx = key === KONAMI[0] ? 1 : 0;
      }

      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        buffer = (buffer + e.key.toLowerCase()).slice(-4);
        if (buffer === "jack") {
          buffer = "";
          onTriggerKeywordJack();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onTriggerKonami, onTriggerKeywordJack]);

  return (
    <>
      {/* Top smooth scroll progress bar (ink → antique bronze) */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-ink via-brass to-brass-light will-change-transform"
      />

      {/* Secrets Ledger trigger: compact bottom-right pill on mobile/tablet, vertical left tab on xl+ */}
      <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 xl:top-1/2 xl:right-auto xl:bottom-auto xl:left-4 xl:-translate-y-1/2">
        <button
          type="button"
          onClick={() => setLetterOpen(true)}
          aria-label="Open Dealer's Secret Ledger of Easter Eggs"
          title="Secret Ledger"
          className="group flex items-center gap-2 rounded-full border border-brass/45 bg-canvas/94 px-3.5 py-2 text-ink shadow-[0_10px_28px_-12px_rgba(20,20,19,0.32)] backdrop-blur-md transition-all hover:border-ink hover:bg-ink hover:text-surface xl:flex-col xl:gap-2.5 xl:px-2 xl:py-3"
        >
          <ScrollText
            className="h-3.5 w-3.5 text-brass transition-colors group-hover:text-cyan"
            aria-hidden="true"
          />
          <span className="hidden h-4 w-px bg-brass/40 transition-colors group-hover:bg-cyan/50 xl:block" />
          <span className="font-mono text-[9px] font-medium tracking-[0.2em] uppercase xl:[writing-mode:vertical-rl] xl:rotate-180 xl:text-[8.5px] xl:tracking-[0.24em]">
            Secrets
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-brass transition-colors group-hover:bg-cyan" />
        </button>
      </div>

      {/* RIGHT SIDE: Smooth fixed-size telemetry bar (unchanged height across all sections) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-4 z-30 hidden h-[260px] w-10 -translate-y-1/2 flex-col items-center justify-between xl:flex"
      >
        <div className="flex h-[112px] w-6 items-center justify-center overflow-visible">
          <AnimatePresence mode="wait">
            <motion.span
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rotate-90 whitespace-nowrap font-mono text-[8.5px] tracking-[0.26em] text-brass uppercase"
            >
              {activeSection}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative h-28 w-[2px] overflow-hidden rounded-full bg-ink/12">
          <motion.div
            style={{ scaleY: smoothProgress }}
            className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-ink via-brass to-brass-light will-change-transform"
          />
        </div>

        <span className="w-10 text-center font-mono text-[9px] tabular-nums text-slate-dim">
          {String(scrollPercent).padStart(2, "0")}%
        </span>
      </aside>

      {/* Suit-pip rain burst matched to archival ink & bronze theme */}
      {drops.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          {drops.map((drop) => (
            <span
              key={drop.id}
              style={{
                left: `${drop.left}%`,
                fontSize: `${drop.size}px`,
                animationDuration: `${drop.duration}s`,
                animationDelay: `${drop.delay}s`,
              }}
              className={`animate-jos-suit-fall absolute top-0 drop-shadow-[0_2px_6px_rgba(20,20,19,0.22)] ${
                drop.tone === "bronze" ? "text-brass" : "text-ink"
              }`}
            >
              {drop.glyph}
            </span>
          ))}
        </div>
      )}

      {/* Theme-matched archival toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24 }}
            role="status"
            className="pointer-events-none fixed bottom-16 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-brass-light/55 bg-ink px-4 py-2.5 text-center font-mono text-[10.5px] tracking-[0.05em] text-surface shadow-[0_18px_40px_-14px_rgba(20,20,19,0.58)] sm:px-5 sm:text-[11px] xl:bottom-5"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Worn burning parchment Easter Egg letter modal */}
      <EasterEggLetterModal
        isOpen={letterOpen}
        onClose={() => setLetterOpen(false)}
      />
    </>
  );
}
