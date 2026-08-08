import Link from "next/link";
import { getManifest, pick } from "@/lib/collection";
import { AuctionCard } from "@/components/auction-card";

export const metadata = {
  title: "Auctions",
  description: "English and Dutch auctions settled in either currency.",
};

export default async function Auctions() {
  const { items } = await getManifest();
  const lots = pick(items, 6, 23);

  // Auction schedules are seeded off each piece so the countdowns differ, then
  // rendered client-side. The listing state itself lives on chain; this page
  // only decides which lots to surface.
  const now = Date.now();
  const seeded = lots.map((piece, i) => ({
    piece,
    kind: (i % 3 === 0 ? "dutch" : "english") as "dutch" | "english",
    endsAt: now + (i + 1) * 5.5 * 3600 * 1000,
    reserve: piece.price.usdc,
    bids: (piece.sourcePk % 7) + 1,
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight text-bone">
            Auctions
          </h1>
          <p className="mt-3 max-w-lg leading-relaxed text-bone-dim">
            Ascending lots run to a fixed close. Descending lots start high and
            fall on a schedule until someone takes them. Both settle in whichever
            currency the buyer holds.
          </p>
        </div>
        <Link
          href="/create"
          className="rounded-full border border-hairline px-5 py-2.5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
        >
          Consign a piece
        </Link>
      </header>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {seeded.map((lot, i) => (
          <AuctionCard key={lot.piece.id} {...lot} index={i} />
        ))}
      </div>
    </div>
  );
}
