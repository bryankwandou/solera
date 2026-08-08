"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

const TIERS = [
  {
    label: "Made on Tezos",
    detail: "Original mint, 2022–2026. Contract and token id retained.",
  },
  {
    label: "Record extracted",
    detail: "Title, description, tags, royalties, timestamp, IPFS artifact.",
  },
  {
    label: "Reissued on Solana",
    detail: "New token, carrying a pointer back to the piece it continues.",
  },
];

/**
 * The solera cascade, drawn. Each tier fills as it scrolls into view, and the
 * connecting line draws downward between them — the same top-to-bottom motion
 * the aging system describes.
 */
export function CascadeDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative rounded-2xl border border-hairline bg-ink-raised p-6 sm:p-8">
      <ol className="relative space-y-0">
        {TIERS.map((tier, i) => (
          <li key={tier.label} className="relative flex gap-5 pb-8 last:pb-0">
            {/* connector */}
            {i < TIERS.length - 1 && (
              <span
                aria-hidden
                className="absolute top-9 left-[15px] w-px bg-gradient-to-b from-amber/50 to-amber/5"
                style={{
                  height: seen ? "calc(100% - 1.6rem)" : 0,
                  transition: `height 700ms var(--ease-out-quart) ${300 + i * 260}ms`,
                }}
              />
            )}

            <span
              className={clsx(
                "relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[0.7rem] transition-all duration-600",
                seen
                  ? "border-amber/50 bg-amber/10 text-amber"
                  : "border-hairline bg-ink text-bone-muted",
              )}
              style={{ transitionDelay: `${i * 260}ms` }}
            >
              {i + 1}
            </span>

            <div
              style={{
                opacity: seen ? 1 : 0,
                transform: seen ? "none" : "translateY(10px)",
                transition: `opacity 600ms var(--ease-out-quart) ${i * 260 + 80}ms, transform 600ms var(--ease-out-quart) ${i * 260 + 80}ms`,
              }}
            >
              <h3 className="font-display text-lg text-bone">{tier.label}</h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-bone-muted">
                {tier.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
