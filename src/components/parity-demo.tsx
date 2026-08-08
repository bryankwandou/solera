"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { useSolRate } from "@/hooks/use-sol-rate";
import { formatSol, formatUsdc, quote, type Currency } from "@/lib/price";

/**
 * A working parity calculator, not an illustration of one. It reads the same
 * rate feed and calls the same `quote()` the checkout does, so whatever it shows
 * here is what a buyer would actually be charged.
 */
export function ParityDemo() {
  const { rate, source } = useSolRate();
  const [locked, setLocked] = useState<Currency>("USDC");
  const [amount, setAmount] = useState(5);

  const q = rate ? quote({ lockedCurrency: locked, lockedAmount: amount }, rate) : null;

  const presets = locked === "USDC" ? [1, 5, 10, 31] : [0.01, 0.05, 0.25, 1];

  return (
    <div className="rounded-2xl border border-hairline bg-ink-raised p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[0.7rem] tracking-[0.15em] text-bone-muted uppercase">
          Seller locks
        </span>
        <div
          role="tablist"
          aria-label="Locked currency"
          className="relative flex rounded-full border border-hairline bg-ink p-0.5"
        >
          <span
            aria-hidden
            className={clsx(
              "absolute top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-full transition-transform duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
              locked === "USDC"
                ? "translate-x-0 bg-usdc/15"
                : "translate-x-full bg-sol/15",
            )}
          />
          {(["USDC", "SOL"] as const).map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={locked === c}
              onClick={() => {
                setLocked(c);
                setAmount(c === "USDC" ? 5 : 0.05);
              }}
              className={clsx(
                "relative z-10 w-16 rounded-full py-1.5 font-mono text-[0.72rem] transition-colors",
                locked === c
                  ? c === "USDC"
                    ? "text-usdc"
                    : "text-sol"
                  : "text-bone-muted hover:text-bone-dim",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="parity-amount"
          className="font-mono text-[0.65rem] tracking-[0.15em] text-bone-muted uppercase"
        >
          Locked amount
        </label>
        <div className="mt-2 flex items-baseline gap-2">
          <input
            id="parity-amount"
            type="number"
            min={0}
            step={locked === "USDC" ? 1 : 0.01}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
            className={clsx(
              "w-40 border-b border-hairline bg-transparent pb-1 font-display text-4xl tabular-nums outline-none transition-colors focus:border-amber",
              locked === "USDC" ? "text-usdc" : "text-sol",
            )}
          />
          <span className="font-mono text-sm text-bone-muted">{locked}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => setAmount(p)}
              className={clsx(
                "rounded-full border px-3 py-1 font-mono text-[0.7rem] transition-colors",
                amount === p
                  ? "border-amber/50 text-amber"
                  : "border-hairline text-bone-muted hover:border-hairline-strong hover:text-bone-dim",
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 border-t border-hairline pt-6">
        <span className="font-mono text-[0.65rem] tracking-[0.15em] text-bone-muted uppercase">
          Buyer may settle with
        </span>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Leg
            currency="USDC"
            value={q ? formatUsdc(q.usdc) : "—"}
            isLocked={locked === "USDC"}
          />
          <Leg
            currency="SOL"
            value={q ? formatSol(q.sol) : "—"}
            isLocked={locked === "SOL"}
          />
        </div>

        <p className="mt-5 text-[0.75rem] leading-relaxed text-bone-muted">
          {q ? (
            <>
              Derived from{" "}
              <span className="font-mono text-bone-dim">
                1 SOL = {formatUsdc(q.rate)} USDC
              </span>{" "}
              via {source}. Requoted every 20 seconds, and once more when the
              buyer signs.
            </>
          ) : (
            "Waiting on a price feed."
          )}
        </p>
      </div>
    </div>
  );
}

function Leg({
  currency,
  value,
  isLocked,
}: {
  currency: Currency;
  value: string;
  isLocked: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-xl border p-4 transition-colors duration-500",
        isLocked
          ? currency === "USDC"
            ? "border-usdc/35 bg-usdc/[0.06]"
            : "border-sol/35 bg-sol/[0.06]"
          : "border-hairline bg-ink/40",
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={clsx(
            "font-mono text-[0.68rem] tracking-wider",
            currency === "USDC" ? "text-usdc" : "text-sol",
          )}
        >
          {currency}
        </span>
        <span
          className={clsx(
            "font-mono text-[0.6rem] tracking-wider uppercase",
            isLocked ? "text-bone-dim" : "text-bone-muted",
          )}
        >
          {isLocked ? "locked" : "floats"}
        </span>
      </div>
      <p
        className={clsx(
          "mt-2 font-display text-2xl tabular-nums",
          isLocked ? "text-bone" : "text-bone-dim",
        )}
      >
        {value}
      </p>
    </div>
  );
}
