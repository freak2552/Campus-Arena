"use client";

import { useState } from "react";

// Sparkle positions around the logo (percent of the logo box).
const SPARKS = [
  { top: "-10%", left: "46%", size: 16, delay: 0 },
  { top: "8%", left: "-12%", size: 11, delay: 90 },
  { top: "44%", left: "-16%", size: 14, delay: 160 },
  { top: "74%", left: "-6%", size: 10, delay: 60 },
  { top: "-6%", left: "92%", size: 12, delay: 120 },
  { top: "40%", left: "100%", size: 15, delay: 200 },
  { top: "96%", left: "60%", size: 11, delay: 40 },
];

type LogoMarkProps = {
  src: string;
  accent: string;
  glow: string;
};

// Logo with a glow halo. Hover or tap fires a sparkle burst.
export default function LogoMark({ src, accent, glow }: LogoMarkProps) {
  const [burst, setBurst] = useState(0);

  const trigger = () => setBurst((count) => count + 1);

  return (
    <div
      className="relative h-20 w-20 shrink-0 cursor-pointer select-none lg:h-28 lg:w-28"
      onPointerEnter={trigger}
      onPointerDown={trigger}
    >
      <span
        aria-hidden
        className="ca2-halo pointer-events-none absolute -inset-4 rounded-full blur-md"
        style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 68%)` }}
      />

      {/* key replays the hit animation on every burst */}
      <img
        key={burst}
        src={src}
        alt="Campus Arena logo"
        draggable={false}
        className={`ca2-mark relative h-full w-full object-contain ${burst > 0 ? "ca2-mark-hit" : ""}`}
      />

      {burst > 0 &&
        SPARKS.map((spark, index) => (
          <svg
            key={`${burst}-${index}`}
            aria-hidden
            viewBox="0 0 24 24"
            width={spark.size}
            height={spark.size}
            className="ca2-spark"
            style={{
              top: spark.top,
              left: spark.left,
              animationDelay: `${spark.delay}ms`,
              color: accent,
              fill: "currentColor",
            }}
          >
            <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
          </svg>
        ))}
    </div>
  );
}
