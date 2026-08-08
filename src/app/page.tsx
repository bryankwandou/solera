import Link from "next/link";
import { getManifest, pick } from "@/lib/collection";
import { PieceCard } from "@/components/piece-card";
import { Mark } from "@/components/logo";
import { ParityDemo } from "@/components/parity-demo";
import { CascadeDiagram } from "@/components/cascade-diagram";

export default async function Home() {
  const manifest = await getManifest();
  const featured = pick(manifest.items, 12);
  const listed = manifest.items.filter((i) => i.origin.lowestAskMutez).length;

  return (
    <>
      <Hero count={manifest.count} collections={manifest.collections.length} />
      <Mechanism />
      <Featured pieces={featured} total={manifest.count} />
      <Ledger count={manifest.count} listed={listed} />
    </>
  );
}

function Hero({ count, collections }: { count: number; collections: number }) {
  return (
    <section className="relative overflow-hidden">
      {/* A slow amber wash behind the fold, standing in for the light a gallery
          puts on a wall. Kept low-contrast so it never competes with the work. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 h-[560px] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(232,163,61,0.16), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-5 pt-20 pb-24 sm:px-8 sm:pt-28">
        <div
          className="flex items-center gap-3"
          style={{ animation: "solera-rise 700ms var(--ease-out-quart) both" }}
        >
          <Mark className="h-9 w-9" animate />
          <span className="font-mono text-[0.7rem] tracking-[0.2em] text-bone-muted uppercase">
            Solana devnet
          </span>
        </div>

        <h1
          className="mt-8 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.2rem)] leading-[0.98] tracking-[-0.02em] text-bone"
          style={{
            animation: "solera-rise 800ms var(--ease-out-quart) 120ms both",
          }}
        >
          A body of work
          <br />
          <span className="bg-gradient-to-r from-amber-bright via-amber to-amber-deep bg-clip-text text-transparent">
            carried across.
          </span>
        </h1>

        <p
          className="mt-7 max-w-xl text-[1.05rem] leading-relaxed text-bone-dim"
          style={{
            animation: "solera-rise 800ms var(--ease-out-quart) 220ms both",
          }}
        >
          {count} pieces made over four years on Tezos, moved onto Solana with
          their titles, descriptions, tags and mint dates intact. Priced in USDC
          or SOL — you fix one side, the other follows the market.
        </p>

        <div
          className="mt-10 flex flex-wrap items-center gap-3"
          style={{
            animation: "solera-rise 800ms var(--ease-out-quart) 320ms both",
          }}
        >
          <Link
            href="/explore"
            className="group relative overflow-hidden rounded-full bg-bone px-6 py-3 text-sm font-medium text-ink transition-transform duration-300 hover:scale-[1.02] active:scale-[0.99]"
          >
            <span className="relative z-10">See the catalogue</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-amber-bright to-amber transition-transform duration-500 group-hover:translate-x-0" />
          </Link>
          <Link
            href="/create"
            className="rounded-full border border-hairline-strong px-6 py-3 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
          >
            Mint something new
          </Link>
        </div>

        <dl
          className="mt-16 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline bg-hairline sm:grid-cols-4"
          style={{
            animation: "solera-rise 800ms var(--ease-out-quart) 420ms both",
          }}
        >
          {[
            { k: "Pieces", v: count.toLocaleString() },
            { k: "Collections", v: collections },
            { k: "Years", v: "4" },
            { k: "Chains", v: "2" },
          ].map((s) => (
            <div key={s.k} className="bg-ink px-4 py-4">
              <dd className="font-display text-2xl tabular-nums text-bone">
                {s.v}
              </dd>
              <dt className="mt-1 font-mono text-[0.65rem] tracking-[0.15em] text-bone-muted uppercase">
                {s.k}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Mechanism() {
  return (
    <section className="mx-auto max-w-[1400px] border-t border-hairline px-5 py-24 sm:px-8">
      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <h2 className="font-mono text-[0.7rem] tracking-[0.2em] text-amber uppercase">
            Locked parity
          </h2>
          <p className="mt-5 max-w-md font-display text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.1] text-bone">
            Fix one currency. The other one moves on its own.
          </p>
          <p className="mt-5 max-w-md leading-relaxed text-bone-dim">
            A seller picks the side they want to be paid in and sets a number
            there. That side never changes. The opposite side is recomputed from
            the live rate every time it is displayed, and again at the moment a
            buyer signs. Settle in either — the escrow converts on fill and the
            seller receives exactly what they locked.
          </p>
          <Link
            href="/parity"
            className="mt-7 inline-flex items-center gap-2 text-sm text-amber transition-colors hover:text-amber-bright"
          >
            How settlement works
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ParityDemo />
      </div>

      <div className="mt-24 grid gap-16 lg:grid-cols-2 lg:items-center">
        <CascadeDiagram />
        <div className="lg:order-first">
          <h2 className="font-mono text-[0.7rem] tracking-[0.2em] text-amber uppercase">
            Carried provenance
          </h2>
          <p className="mt-5 max-w-md font-display text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.1] text-bone">
            Arriving on a new chain should not mean arriving with no history.
          </p>
          <p className="mt-5 max-w-md leading-relaxed text-bone-dim">
            Every carried piece keeps a pointer back to the contract and token it
            came from, along with its original mint timestamp. Its Solana record
            reads as a continuation rather than a first edition, and anyone can
            walk the chain of custody back to the day it was made.
          </p>
          <Link
            href="/provenance"
            className="mt-7 inline-flex items-center gap-2 text-sm text-amber transition-colors hover:text-amber-bright"
          >
            Read the record format
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Featured({
  pieces,
  total,
}: {
  pieces: Awaited<ReturnType<typeof getManifest>>["items"];
  total: number;
}) {
  return (
    <section className="mx-auto max-w-[1400px] border-t border-hairline px-5 py-24 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[clamp(1.7rem,3.4vw,2.4rem)] text-bone">
            From the catalogue
          </h2>
          <p className="mt-2 text-sm text-bone-muted">
            A cross-section of {total.toLocaleString()} pieces.
          </p>
        </div>
        <Link
          href="/explore"
          className="rounded-full border border-hairline px-5 py-2.5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
        >
          All work
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {pieces.map((p, i) => (
          <PieceCard key={p.id} piece={p} index={i} priority={i < 6} />
        ))}
      </div>
    </section>
  );
}

function Ledger({ count, listed }: { count: number; listed: number }) {
  const rows = [
    ["Source", "objkt.com · Tezos mainnet"],
    ["Creator", "tz2LB1bnJNcyQe5Fy89XJKvhCcDfovpZ2gi5"],
    ["Pieces carried", count.toLocaleString()],
    ["Had a live Tezos ask", listed.toLocaleString()],
    ["Destination", "Solana devnet"],
    ["Price band", "1–31 USDC, most at 5"],
  ];

  return (
    <section className="mx-auto max-w-[1400px] border-t border-hairline px-5 py-24 sm:px-8">
      <h2 className="font-mono text-[0.7rem] tracking-[0.2em] text-bone-muted uppercase">
        Migration record
      </h2>
      <dl className="mt-8 max-w-3xl divide-y divide-hairline border-y border-hairline">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-8"
          >
            <dt className="w-56 shrink-0 text-sm text-bone-muted">{k}</dt>
            <dd className="font-mono text-sm break-all text-bone-dim">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
