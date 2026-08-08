import Link from "next/link";
import { clsx } from "clsx";
import type { Piece } from "@/lib/collection";
import { PriceTag } from "./price-tag";

export function PieceCard({
  piece,
  index = 0,
  priority = false,
}: {
  piece: Piece;
  index?: number;
  priority?: boolean;
}) {
  const src = piece.media.displayUrl ?? piece.media.thumbnailUrl ?? undefined;

  return (
    <Link
      href={`/piece/${encodeURIComponent(piece.id)}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-hairline bg-ink-raised transition-all duration-500 hover:-translate-y-1 hover:border-hairline-strong hover:shadow-[0_18px_50px_-20px_rgba(232,163,61,0.28)]"
      style={{
        animation: `solera-rise 520ms var(--ease-out-quart) ${Math.min(index, 11) * 45}ms both`,
      }}
    >
      <div className="relative aspect-square overflow-hidden bg-ink-panel">
        {src ? (
          // Media lives on IPFS at arbitrary dimensions, so this stays a plain
          // <img> rather than next/image — the optimiser cannot size what it
          // cannot inspect ahead of time.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={piece.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-bone-muted">
            <span className="font-mono text-xs">no preview</span>
          </div>
        )}

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {piece.supply > 1 && (
          <span className="absolute top-2.5 right-2.5 rounded-full border border-hairline bg-ink/80 px-2 py-0.5 font-mono text-[0.65rem] text-bone-dim backdrop-blur">
            ×{piece.supply}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-h-[2.6rem]">
          <h3 className="line-clamp-2 font-display text-[0.95rem] leading-snug text-bone">
            {piece.title}
          </h3>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <PriceTag
            lockedCurrency={piece.price.lockedCurrency}
            lockedAmount={piece.price.usdc}
            size="sm"
          />
          <OriginChip chain={piece.origin.chain} />
        </div>
      </div>
    </Link>
  );
}

/** Marks where a piece came from. Carried-over work keeps its old address. */
function OriginChip({ chain }: { chain: "tezos" | "solana" }) {
  return (
    <span
      className={clsx(
        "rounded-full border px-2 py-0.5 font-mono text-[0.6rem] tracking-wider uppercase",
        chain === "tezos"
          ? "border-amber/25 text-amber/70"
          : "border-sol/25 text-sol/70",
      )}
      title={
        chain === "tezos"
          ? "Carried over from Tezos with its original record"
          : "Minted natively on Solana"
      }
    >
      {chain === "tezos" ? "carried" : "native"}
    </span>
  );
}
