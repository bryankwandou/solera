"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { useSolRate } from "@/hooks/use-sol-rate";

/**
 * The live SOL/USDC rate, shown in the header because it is the number that
 * moves every derived price on the site. Putting it anywhere else would leave
 * buyers wondering why a SOL figure shifted between two pages.
 */
export function RateTicker({ className }: { className?: string }) {
  const { rate, source } = useSolRate();
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const [prev, setPrev] = useState<number | null>(null);

  useEffect(() => {
    if (rate == null) return;
    if (prev != null && rate !== prev) {
      setFlash(rate > prev ? "up" : "down");
      const t = setTimeout(() => setFlash(null), 700);
      return () => clearTimeout(t);
    }
    setPrev(rate);
  }, [rate, prev]);

  return (
    <div
      className={clsx(
        "items-center gap-2 rounded-full border border-hairline bg-ink-raised/60 px-3 py-1.5",
        className,
      )}
      title={rate ? `Rate source: ${source}` : "Fetching rate"}
    >
      <span
        className={clsx(
          "h-1.5 w-1.5 rounded-full transition-colors",
          rate ? "bg-sol" : "bg-bone-muted",
        )}
        style={rate ? { boxShadow: "0 0 8px #86e0b0" } : undefined}
      />
      <span className="text-[0.7rem] tracking-wider text-bone-muted uppercase">
        SOL
      </span>
      <span
        className={clsx(
          "font-mono text-[0.78rem] tabular-nums transition-colors duration-500",
          flash === "up" && "text-sol",
          flash === "down" && "text-amber-deep",
          !flash && "text-bone-dim",
        )}
      >
        {rate ? `$${rate.toFixed(2)}` : "—"}
      </span>
    </div>
  );
}
