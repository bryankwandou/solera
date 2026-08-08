"use client";

import { clsx } from "clsx";
import { useSolRate } from "@/hooks/use-sol-rate";
import { formatSol, formatUsdc, quote, type Currency } from "@/lib/price";

/**
 * Both legs of a listing, always shown together.
 *
 * The locked leg is the one the seller fixed and is rendered solid. The derived
 * leg is recomputed from the live rate and is rendered dimmer, with a lock glyph
 * marking which side is which. Showing only one number would hide the single
 * most important fact about a listing here: which currency it is actually
 * denominated in.
 */
export function PriceTag({
  lockedCurrency,
  lockedAmount,
  size = "md",
  className,
}: {
  lockedCurrency: Currency;
  lockedAmount: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { rate } = useSolRate();

  const type = {
    sm: { primary: "text-[0.85rem]", secondary: "text-[0.7rem]" },
    md: { primary: "text-base", secondary: "text-[0.75rem]" },
    lg: { primary: "text-2xl", secondary: "text-[0.85rem]" },
  }[size];

  if (!rate) {
    return (
      <div className={clsx("flex flex-col gap-0.5", className)}>
        <span
          className={clsx(
            "font-mono tabular-nums",
            type.primary,
            lockedCurrency === "USDC" ? "text-usdc" : "text-sol",
          )}
        >
          {lockedCurrency === "USDC"
            ? `${formatUsdc(lockedAmount)} USDC`
            : `${formatSol(lockedAmount)} SOL`}
        </span>
        <span className={clsx("text-bone-muted", type.secondary)}>
          quoting…
        </span>
      </div>
    );
  }

  const q = quote({ lockedCurrency, lockedAmount }, rate);

  const primary =
    q.locked === "USDC"
      ? { text: `${formatUsdc(q.usdc)} USDC`, tone: "text-usdc" }
      : { text: `${formatSol(q.sol)} SOL`, tone: "text-sol" };

  const secondary =
    q.derived === "USDC"
      ? { text: `≈ ${formatUsdc(q.usdc)} USDC`, tone: "text-usdc/60" }
      : { text: `≈ ${formatSol(q.sol)} SOL`, tone: "text-sol/60" };

  return (
    <div className={clsx("flex flex-col gap-0.5", className)}>
      <span
        className={clsx(
          "flex items-center gap-1.5 font-mono tabular-nums",
          type.primary,
          primary.tone,
        )}
      >
        <LockGlyph className="h-3 w-3 opacity-70" />
        {primary.text}
      </span>
      <span
        className={clsx("font-mono tabular-nums", type.secondary, secondary.tone)}
      >
        {secondary.text}
      </span>
    </div>
  );
}

function LockGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="5" width="8" height="6" rx="1.5" fill="currentColor" />
      <path
        d="M4 5V3.5a2 2 0 1 1 4 0V5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
