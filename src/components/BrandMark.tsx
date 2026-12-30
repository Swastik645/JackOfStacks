import React from "react";

interface SuitPipProps {
  className?: string;
  accentColor?: string;
  coreColor?: string;
}

/**
 * Original geometric "Stack Diamond-Spade" playing-card suit mark for JACK OF STACKS.
 */
export function StackSuitPip({
  className = "h-5 w-5",
  accentColor = "currentColor",
  coreColor = "#F8FAFC",
}: SuitPipProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 3L25 12L16 21L7 12L16 3Z"
        fill={accentColor}
        stroke={accentColor}
        strokeWidth="0.75"
        strokeLinejoin="miter"
      />
      <path d="M16 7.5L20.5 12L16 16.5L11.5 12L16 7.5Z" fill={coreColor} />
      <path d="M16 10L18 12L16 14L14 12L16 10Z" fill={accentColor} />
      <path
        d="M7.5 17.5L16 26L24.5 17.5"
        stroke={accentColor}
        strokeWidth="1.9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M10.5 22.8L16 28.3L21.5 22.8"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * Compact cool-slate JOS monogram mark for nav & footer.
 */
export function JosMonogram({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="8"
        y="4"
        width="26"
        height="32"
        rx="2.5"
        fill="#E6E3DA"
        stroke="#8E7A55"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
      <rect
        x="5"
        y="7"
        width="26"
        height="30"
        rx="2.5"
        fill="#141413"
        stroke="#141413"
        strokeWidth="1.2"
      />
      <path d="M10.5 11.5L12 13L10.5 14.5L9 13L10.5 11.5Z" fill="#C4AE82" />
      <path
        d="M21 15V26.5C21 29 19 30.8 16.5 30.8C14.3 30.8 12.8 29.5 12.5 27.6"
        stroke="#FAF9F5"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <path
        d="M17.5 15H24.5"
        stroke="#FAF9F5"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <line
        x1="23"
        y1="32.5"
        x2="27"
        y2="32.5"
        stroke="#C4AE82"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Primary JACK OF STACKS typographic wordmark.
 */
export function BrandWordmark({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <JosMonogram className="h-7 w-7 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold tracking-[0.2em] text-ink uppercase">
          {compact ? "JACKOFSTACKS" : "JACK OF STACKS"}
        </span>
        {!compact && (
          <span className="mt-1 font-mono text-[9px] tracking-[0.22em] text-slate-dim uppercase">
            Built Beyond Boundaries.
          </span>
        )}
      </span>
    </span>
  );
}
