"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { RefreshCw, RotateCw } from "lucide-react";
import { ClassicJackBack, ClassicJackFront } from "./ClassicJackArtwork";

interface HeroJackCardProps {
  heroRef: React.RefObject<HTMLElement | null>;
  xrayMode?: boolean;
  xrayFlashNonce?: number;
  externalFlipNonce?: number;
  externalReplayNonce?: number;
  onShiftClick?: () => void;
}

function subscribeCoarsePointer(callback: () => void) {
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getCoarsePointerSnapshot() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function getCoarsePointerServerSnapshot() {
  return false;
}

function quadBezier(t: number, p0: number, p1: number, p2: number): number {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

export function HeroJackCard({
  heroRef,
  xrayMode = false,
  xrayFlashNonce = 0,
  externalFlipNonce = 0,
  externalReplayNonce = 0,
  onShiftClick,
}: HeroJackCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [dealKey, setDealKey] = useState(0);
  const [hasLanded, setHasLanded] = useState(false);
  const isTouchDevice = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    getCoarsePointerServerSnapshot
  );
  const cardWrapperRef = useRef<HTMLDivElement>(null);

  // Trigger flip / replay cleanly from external Easter Egg props
  const [lastFlipNonce, setLastFlipNonce] = useState(externalFlipNonce);
  const [flipCount, setFlipCount] = useState(0);
  if (externalFlipNonce !== lastFlipNonce) {
    setLastFlipNonce(externalFlipNonce);
    setFlipCount((c) => c + 1);
  }
  const effectiveFlipped = Boolean((isFlipped ? 1 : 0) ^ (flipCount % 2));

  const [lastReplayNonce, setLastReplayNonce] = useState(externalReplayNonce);
  if (externalReplayNonce !== lastReplayNonce) {
    setLastReplayNonce(externalReplayNonce);
    setIsFlipped(false);
    setHasLanded(false);
    setDealKey((prev) => prev + 1);
  }

  // Smooth multi-pulse X-Ray flash state triggered by triple-clicking headline period
  const [flashActive, setFlashActive] = useState(false);
  useEffect(() => {
    if (xrayFlashNonce === 0) return;
    const rafStart = window.requestAnimationFrame(() => setFlashActive(true));
    const timer = window.setTimeout(() => setFlashActive(false), 1820);
    return () => {
      window.cancelAnimationFrame(rafStart);
      window.clearTimeout(timer);
    };
  }, [xrayFlashNonce]);

  // Master continuous Bézier flight clock
  const flight = useMotionValue(prefersReducedMotion ? 1 : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      flight.set(1);
      return;
    }
    flight.set(0);
    const controls = animate(flight, 1, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => setHasLanded(true),
    });
    return () => controls.stop();
  }, [dealKey, flight, prefersReducedMotion]);

  const flightX = useTransform(flight, (t) => quadBezier(t, 520, 165, 0));
  const flightY = useTransform(flight, (t) => quadBezier(t, -92, 62, 0));
  const flightRotateY = useTransform(flight, (t) => {
    const inv = 1 - t;
    return 185 * inv * inv;
  });
  const flightRotateZ = useTransform(flight, (t) => {
    const inv = 1 - t;
    return 26 * inv * inv;
  });
  const flightRotateX = useTransform(flight, (t) => {
    const inv = 1 - t;
    return 14 * inv * inv;
  });
  const flightScale = useTransform(flight, (t) => 0.74 + 0.26 * t);
  const flightOpacity = useTransform(flight, [0, 0.08, 1], [0, 1, 1]);

  // Pointer tilt & cool holographic ice-foil sheen
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(30);

  const tiltSpring = { stiffness: 170, damping: 22, mass: 0.52 };
  const tiltRotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-16, 16]),
    tiltSpring
  );
  const tiltRotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [12, -12]),
    tiltSpring
  );

  const iceSheen = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `linear-gradient(125deg, transparent ${Number(x) - 36}%, rgba(196,174,130,0.22) ${Number(x) - 10}%, rgba(255,255,255,0.42) ${x}%, rgba(142,122,85,0.14) ${Number(x) + 12}%, transparent ${Number(x) + 40}%), radial-gradient(circle at ${x}% ${y}%, rgba(240,238,232,0.24) 0%, transparent 56%)`
  );

  // Spring-smoothed scroll-linked "Follow" drift along the left curve
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });
  const scrollX = useTransform(smoothScroll, (s) => quadBezier(s, 0, -120, -290));
  const scrollY = useTransform(smoothScroll, (s) => quadBezier(s, 0, 10, -64));
  const scrollRotateZ = useTransform(smoothScroll, [0, 1], [0, -20]);
  const scrollRotateY = useTransform(smoothScroll, [0, 1], [0, -22]);
  const scrollScale = useTransform(smoothScroll, [0, 1], [1, 0.84]);
  const scrollOpacity = useTransform(smoothScroll, [0, 0.82, 1], [1, 0.9, 0.25]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || isTouchDevice || !cardWrapperRef.current) return;
    const rect = cardWrapperRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    pointerX.set(relX - 0.5);
    pointerY.set(relY - 0.5);
    sheenX.set(relX * 100);
    sheenY.set(relY * 100);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
    sheenX.set(50);
    sheenY.set(30);
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.shiftKey && onShiftClick) {
      onShiftClick();
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const handleReplayThrow = () => {
    setIsFlipped(false);
    setHasLanded(false);
    setDealKey((prev) => prev + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsFlipped((prev) => !prev);
    }
  };

  const cardsSettled = hasLanded || Boolean(prefersReducedMotion);

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      {/* Compact viewport-safe height so ALL hero elements fit cleanly above the fold! */}
      <div className="relative flex h-[268px] w-full items-center justify-center sm:h-[304px] lg:h-[322px]">
        {/* Sweeping cool cyan/slate Bézier arc trail */}
        <svg
          key={`trail-${dealKey}`}
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient
              id="jos-cool-arc"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#8E7A55" stopOpacity="0.1" />
              <stop offset="28%" stopColor="#8E7A55" stopOpacity="0.52" />
              <stop offset="50%" stopColor="#141413" stopOpacity="0.38" />
              <stop offset="72%" stopColor="#8E7A55" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#8E7A55" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          <motion.path
            d="M 1450 32 Q 720 286 -10 48"
            fill="none"
            stroke="url(#jos-cool-arc)"
            strokeWidth="1.5"
            strokeDasharray="6 9"
            initial={
              prefersReducedMotion
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: 0, opacity: 0 }
            }
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.4,
              ease: [0.16, 1, 0.3, 1],
            }}
          />

          <motion.path
            d="M 1450 48 Q 720 300 -10 64"
            fill="none"
            stroke="#8E7A55"
            strokeOpacity="0.12"
            strokeWidth="1"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.5,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </svg>

        {/* Subtle antique-bronze parchment spotlight behind card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(142,122,85,0.14)_0%,rgba(250,249,245,0)_70%)]"
        />

        {/* Scroll-linked outer stage */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  x: scrollX,
                  y: scrollY,
                  rotateZ: scrollRotateZ,
                  rotateY: scrollRotateY,
                  scale: scrollScale,
                  opacity: scrollOpacity,
                }
          }
          className="card-scene relative z-10 flex items-center justify-center will-change-transform"
        >
          {/* Left companion card (obsidian-ice JOS back) */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: cardsSettled ? 1 : 0,
              x: cardsSettled ? (isHovered ? -44 : -22) : 0,
              y: cardsSettled ? (isHovered ? 10 : 6) : 0,
              rotateZ: cardsSettled ? (isHovered ? -11 : -5.5) : 0,
              scale: cardsSettled ? 0.92 : 0.88,
            }}
            transition={{
              type: "spring",
              stiffness: 115,
              damping: 20,
              opacity: { duration: 0.42 },
            }}
            className="pointer-events-none absolute h-[248px] w-[177px] overflow-hidden rounded-[14px] shadow-[0_18px_36px_-16px_rgba(10,16,29,0.3)] ring-1 ring-brass/35 will-change-transform sm:h-[280px] sm:w-[200px] sm:rounded-[15px] lg:h-[302px] lg:w-[216px]"
          >
            <ClassicJackBack />
          </motion.div>

          {/* Right companion cool frost peek card */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: cardsSettled ? 1 : 0,
              x: cardsSettled ? (isHovered ? 44 : 22) : 0,
              y: cardsSettled ? (isHovered ? 12 : 7) : 0,
              rotateZ: cardsSettled ? (isHovered ? 10 : 5.5) : 0,
              scale: cardsSettled ? 0.93 : 0.88,
            }}
            transition={{
              type: "spring",
              stiffness: 115,
              damping: 20,
              opacity: { duration: 0.42 },
            }}
            className="pointer-events-none absolute h-[248px] w-[177px] overflow-hidden rounded-[14px] border border-brass/35 bg-surface shadow-[0_16px_32px_-16px_rgba(10,16,29,0.2)] will-change-transform sm:h-[280px] sm:w-[200px] sm:rounded-[15px] lg:h-[302px] lg:w-[216px]"
          >
            <div className="flex h-full w-full flex-col justify-between p-3">
              <div className="flex justify-end">
                <span className="font-mono text-[7.5px] tracking-[0.2em] text-brass uppercase">
                  Stack · 02
                </span>
              </div>
              <div className="flex justify-end">
                <span className="h-1.5 w-1.5 rotate-45 bg-crimson" />
              </div>
            </div>
          </motion.div>

          {/* HERO MONOCHROME SKULL JACK */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    x: flightX,
                    y: flightY,
                    rotateY: flightRotateY,
                    rotateZ: flightRotateZ,
                    rotateX: flightRotateX,
                    scale: flightScale,
                    opacity: flightOpacity,
                  }
            }
            className="card-preserve-3d relative z-20 will-change-transform"
          >
            <motion.div
              animate={
                prefersReducedMotion || !hasLanded
                  ? { y: 0, rotateZ: 0 }
                  : {
                      y: [0, -5, 0],
                      rotateZ: [-0.5, 0.5, -0.5],
                    }
              }
              transition={{
                duration: 5.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="will-change-transform"
            >
              <div
                key={`card-flash-${xrayFlashNonce}`}
                ref={cardWrapperRef}
                role="button"
                tabIndex={0}
                aria-label={
                  effectiveFlipped
                    ? "Show front of Skull Jack card"
                    : "Flip Skull Jack card to reveal the engraved JOS back"
                }
                onClick={handleCardClick}
                onKeyDown={handleKeyDown}
                onPointerEnter={() => setIsHovered(true)}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className={`group relative h-[248px] w-[177px] cursor-pointer rounded-[14px] select-none focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-brass sm:h-[280px] sm:w-[200px] sm:rounded-[15px] lg:h-[302px] lg:w-[216px] ${
                  flashActive ? "jos-xray-flash" : xrayMode ? "jos-xray-card" : ""
                }`}
              >
                <motion.div
                  style={
                    prefersReducedMotion || isTouchDevice
                      ? undefined
                      : {
                          rotateX: tiltRotateX,
                          rotateY: tiltRotateY,
                        }
                  }
                  className="card-preserve-3d relative h-full w-full will-change-transform"
                >
                  <motion.div
                    animate={{ rotateY: effectiveFlipped ? 180 : 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.1 }
                        : {
                            type: "spring",
                            stiffness: 150,
                            damping: 21,
                            mass: 0.85,
                          }
                    }
                    className="card-preserve-3d relative h-full w-full will-change-transform"
                  >
                    {/* FRONT */}
                    <div className="card-face absolute inset-0 overflow-hidden rounded-[15px] shadow-[0_26px_54px_-18px_rgba(20,20,19,0.38),0_8px_20px_-8px_rgba(142,122,85,0.2)] ring-1 ring-ink/15">
                      <ClassicJackFront />
                      {!prefersReducedMotion && !isTouchDevice && (
                        <motion.div
                          aria-hidden="true"
                          style={{ background: iceSheen }}
                          className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        />
                      )}
                    </div>

                    {/* BACK */}
                    <div className="card-face card-face-back absolute inset-0 overflow-hidden rounded-[15px] shadow-[0_26px_54px_-18px_rgba(20,20,19,0.42),0_8px_20px_-8px_rgba(142,122,85,0.22)] ring-1 ring-brass/45">
                      <ClassicJackBack />
                      {!prefersReducedMotion && !isTouchDevice && (
                        <motion.div
                          aria-hidden="true"
                          style={{ background: iceSheen }}
                          className="pointer-events-none absolute inset-0 mix-blend-screen opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        />
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Grounded cool contact shadow */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: cardsSettled ? [0.22, 0.14, 0.22] : 0,
            scaleX: cardsSettled ? [1, 0.9, 1] : 0.45,
          }}
          transition={{
            duration: cardsSettled && !prefersReducedMotion ? 5.8 : 0.4,
            repeat: cardsSettled && !prefersReducedMotion ? Infinity : 0,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute bottom-0.5 left-1/2 h-3 w-44 -translate-x-1/2 rounded-full bg-ink/45 blur-lg sm:w-52"
        />
      </div>

      {/* Compact inline deck actions */}
      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setIsFlipped((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-3 py-1 font-mono text-[9px] font-medium tracking-[0.16em] text-ink uppercase transition-colors hover:border-brass hover:text-brass"
        >
          <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
          {effectiveFlipped ? "View Front" : "Flip Card"}
        </button>

        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={handleReplayThrow}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-surface px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-slate uppercase transition-colors hover:border-brass hover:text-ink"
          >
            <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
            Replay Throw
          </button>
        )}
      </div>
    </div>
  );
}
