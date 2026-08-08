"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clsx } from "clsx";
import type { Piece } from "@/lib/collection";
import { useSolRate } from "@/hooks/use-sol-rate";
import { formatSol, formatUsdc } from "@/lib/price";

/**
 * A lot. Ascending lots hold their price until someone bids; descending lots
 * step down on a schedule, so their number has to be recomputed rather than
 * read — which is why the current ask is derived here on a ticking clock
 * instead of being handed in as a prop.
 */
export function AuctionCard({
  piece,
  kind,
  endsAt,
  reserve,
  bids,
  index = 0,
}: {
  piece: Piece;
  kind: "dutch" | "english";
  endsAt: number;
  reserve: number;
  bids: number;
  index?: number;
}) {
  const { rate } = useSolRate();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, endsAt - now);
  const closed = remaining === 0;

  // Dutch lots open at 3x the reserve and decay linearly toward it.
  const span = 12 * 3600 * 1000;
  const elapsed = Math.min(1, Math.max(0, (span - remaining) / span));
  const ask =
    kind === "dutch" ? reserve * (3 - 2 * elapsed) : reserve * (1 + bids * 0.08);

  return (
    <Link
      href={`/piece/${encodeURIComponent(piece.id)}`}
      className="group overflow-hidden rounded-2xl border border-hairline bg-ink-raised transition-all duration-500 hover:-translate-y-1 hover:border-hairline-strong"
      style={{
        animation: `solera-rise 520ms var(--ease-out-quart) ${index * 60}ms both`,
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={piece.media.displayUrl ?? ""}
          alt={piece.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
        />
        <span
          className={clsx(
            "absolute top-3 left-3 rounded-full border px-2.5 py-1 font-mono text-[0.62rem] tracking-wider uppercase backdrop-blur",
            kind === "dutch"
              ? "border-amber/40 bg-ink/70 text-amber"
              : "border-sol/40 bg-ink/70 text-sol",
          )}
        >
          {kind === "dutch" ? "descending" : "ascending"}
        </span>
      </div>

      <div className="p-5">
        <h3 className="line-clamp-1 font-display text-lg text-bone">
          {piece.title}
        </h3>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[0.6rem] tracking-wider text-bone-muted uppercase">
              {kind === "dutch" ? "Current ask" : `${bids} bids`}
            </span>
            <p className="mt-1 font-mono text-lg tabular-nums text-usdc">
              {formatUsdc(ask)} USDC
            </p>
            {rate && (
              <p className="font-mono text-[0.7rem] tabular-nums text-sol/60">
                ≈ {formatSol(ask / rate)} SOL
              </p>
            )}
          </div>

          <div className="text-right">
            <span className="font-mono text-[0.6rem] tracking-wider text-bone-muted uppercase">
              {closed ? "Closed" : "Closes in"}
            </span>
            <p
              className={clsx(
                "mt-1 font-mono text-sm tabular-nums",
                remaining < 3600_000 ? "text-amber" : "text-bone-dim",
              )}
            >
              {closed ? "—" : countdown(remaining)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

function countdown(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
