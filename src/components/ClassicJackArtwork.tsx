import React from "react";
import Image from "next/image";

/**
 * Hero card front face rendered using the exact JACK OF STACKS artwork image.
 */
export function ClassicJackFront() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[15px] bg-[#F5F3EE]">
      <Image
        src="/cards/jack-of-stacks-front.jpg"
        alt="JACK OF STACKS illustrated playing card"
        fill
        priority
        sizes="(max-width: 640px) 200px, (max-width: 1024px) 220px, 240px"
        className="object-cover object-center select-none"
        draggable={false}
      />
    </div>
  );
}

/**
 * Engraved card back matched directly to the front artwork's exact palette:
 * jet-charcoal etching ink (#141413), gunmetal grey (#3B3E42),
 * antique bronze filigree (#8E7A55 / #B39B6D), and bone linen (#F0EEE8).
 */
export function ClassicJackBack() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[15px] bg-[#141413] shadow-[inset_0_0_0_1px_rgba(179,155,109,0.45)]">
      <svg
        viewBox="0 0 300 420"
        className="block h-full w-full"
        role="img"
        aria-label="JACK OF STACKS engraved card back"
      >
        <defs>
          <linearGradient id="jos-bronze-foil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D6C7A3" />
            <stop offset="48%" stopColor="#9C875F" />
            <stop offset="100%" stopColor="#6D5D40" />
          </linearGradient>

          <pattern
            id="jos-back-engraved-lattice"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M9 0L18 9L9 18L0 9Z"
              fill="none"
              stroke="#8E7A55"
              strokeWidth="0.55"
              strokeOpacity="0.46"
            />
            <path
              d="M9 3.8L14.2 9L9 14.2L3.8 9Z"
              fill="none"
              stroke="#F0EEE8"
              strokeWidth="0.3"
              strokeOpacity="0.18"
            />
            <circle cx="9" cy="9" r="0.85" fill="#C4AE82" fillOpacity="0.55" />
          </pattern>

          <radialGradient id="jos-back-vignette" cx="50%" cy="50%" r="68%">
            <stop offset="0%" stopColor="#2E3033" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0D0D0C" stopOpacity="0.96" />
          </radialGradient>
        </defs>

        <rect width="300" height="420" fill="#141413" />
        <rect
          x="10"
          y="10"
          width="280"
          height="400"
          rx="12"
          fill="none"
          stroke="url(#jos-bronze-foil)"
          strokeWidth="1.35"
        />
        <rect
          x="18"
          y="18"
          width="264"
          height="384"
          rx="8"
          fill="url(#jos-back-engraved-lattice)"
          stroke="#F0EEE8"
          strokeOpacity="0.24"
          strokeWidth="0.8"
        />
        <rect
          x="18"
          y="18"
          width="264"
          height="384"
          rx="8"
          fill="url(#jos-back-vignette)"
          opacity="0.54"
        />
        <rect
          x="26"
          y="26"
          width="248"
          height="368"
          rx="5"
          fill="none"
          stroke="url(#jos-bronze-foil)"
          strokeOpacity="0.72"
          strokeWidth="0.95"
        />

        {/* Engraved compass sunburst */}
        <g stroke="#B39B6D" strokeWidth="0.45" opacity="0.28">
          <line x1="150" y1="36" x2="150" y2="384" />
          <line x1="36" y1="210" x2="264" y2="210" />
          <line x1="68" y1="128" x2="232" y2="292" />
          <line x1="232" y1="128" x2="68" y2="292" />
          <circle cx="150" cy="210" r="96" fill="none" strokeDasharray="2 4" />
          <circle cx="150" cy="210" r="72" fill="none" />
        </g>

        {/* Corner filigree diamonds */}
        <g fill="url(#jos-bronze-foil)">
          <path d="M38 38L43.5 32.5L49 38L43.5 43.5Z" />
          <path d="M251 38L256.5 32.5L262 38L256.5 43.5Z" />
          <path d="M38 382L43.5 376.5L49 382L43.5 387.5Z" />
          <path d="M251 382L256.5 376.5L262 382L256.5 387.5Z" />
        </g>

        {/* Top & bottom stacked chevrons */}
        <g fill="none" strokeWidth="1.3">
          <path d="M128 106L150 84L172 106" stroke="#F0EEE8" strokeOpacity="0.88" />
          <path d="M136 115L150 101L164 115" stroke="url(#jos-bronze-foil)" />
          <path d="M128 314L150 336L172 314" stroke="#F0EEE8" strokeOpacity="0.88" />
          <path d="M136 305L150 319L164 305" stroke="url(#jos-bronze-foil)" />
        </g>

        {/* Central octagonal JOS crest */}
        <polygon
          points="150,144 197,163 216,210 197,257 150,276 103,257 84,210 103,163"
          fill="#10100F"
          stroke="url(#jos-bronze-foil)"
          strokeWidth="1.6"
        />
        <polygon
          points="150,153 190,170 207,210 190,250 150,267 110,250 93,210 110,170"
          fill="none"
          stroke="#F0EEE8"
          strokeOpacity="0.28"
          strokeWidth="0.7"
        />
        <text
          x="150"
          y="214"
          textAnchor="middle"
          fill="#F5F3EE"
          fontFamily="var(--font-cormorant), Georgia, serif"
          fontSize="40"
          fontWeight="600"
          letterSpacing="5"
        >
          JOS
        </text>
        <line
          x1="124"
          y1="227"
          x2="176"
          y2="227"
          stroke="url(#jos-bronze-foil)"
          strokeWidth="0.9"
        />
        <text
          x="150"
          y="243"
          textAnchor="middle"
          fill="#C4AE82"
          fontFamily="var(--font-mono), monospace"
          fontSize="6.4"
          letterSpacing="2.6"
        >
          NO. 01 DECK
        </text>
        <text
          x="150"
          y="366"
          textAnchor="middle"
          fill="#A6A39B"
          fontFamily="var(--font-mono), monospace"
          fontSize="6.4"
          letterSpacing="3"
        >
          JACKOFSTACKS
        </text>
      </svg>
    </div>
  );
}
