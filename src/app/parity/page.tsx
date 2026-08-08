import { ParityDemo } from "@/components/parity-demo";

export const metadata = {
  title: "Locked parity",
  description:
    "How a listing priced in one currency stays payable in both without the seller taking on exchange risk.",
};

const STEPS = [
  {
    n: "01",
    h: "The seller fixes one side",
    p: "They choose the currency they want to end up holding and set a number in it. That number is stored on the listing and is never recalculated. A piece locked at 5 USDC is a 5 USDC piece in June and a 5 USDC piece in December.",
  },
  {
    n: "02",
    h: "The other side is derived, never stored",
    p: "The opposite leg is computed on demand from the live SOL/USDC rate. Because it is derived rather than saved, it cannot go stale in a database and it cannot disagree between the grid, the detail page and the checkout — all three call the same function against the same feed.",
  },
  {
    n: "03",
    h: "The quote expires",
    p: "A displayed quote is good for thirty seconds. Past that it is marked stale and has to be refetched before it can be signed. This is the part most dual-currency checkouts skip, and it is the part that decides whether a buyer pays the price they were shown.",
  },
  {
    n: "04",
    h: "Settlement requotes one final time",
    p: "When the buy button is pressed the rate is fetched again and the transfer amount is built from that fetch, not from whatever was on screen. The seller receives the amount they locked. Any drift between display and signature is absorbed at conversion, not passed to either party as a surprise.",
  },
];

export default function Parity() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight text-bone">
        Locked parity
      </h1>
      <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-bone-dim">
        Most marketplaces make you pick a currency and then quietly hand the
        exchange risk to whoever is on the other side of the trade. This is the
        alternative.
      </p>

      <div className="mt-12">
        <ParityDemo />
      </div>

      <ol className="mt-16 space-y-10 border-t border-hairline pt-12">
        {STEPS.map((s) => (
          <li key={s.n} className="grid gap-4 md:grid-cols-[80px_1fr]">
            <span className="font-mono text-[0.7rem] tracking-[0.18em] text-amber">
              {s.n}
            </span>
            <div>
              <h2 className="font-display text-xl text-bone">{s.h}</h2>
              <p className="mt-2.5 max-w-2xl leading-relaxed text-bone-dim">
                {s.p}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-16 rounded-2xl border border-hairline bg-ink-raised p-7">
        <h2 className="font-mono text-[0.68rem] tracking-[0.18em] text-bone-muted uppercase">
          Where the risk actually sits
        </h2>
        <p className="mt-4 leading-relaxed text-bone-dim">
          Someone has to carry the gap between quote and fill. Here it is the
          protocol, bounded by the thirty-second window and the requote at
          signing. A longer window would be friendlier and more expensive; a
          shorter one would be cheaper and would fail more often on a congested
          block. Thirty seconds is the trade we picked, and it is written down
          rather than buried.
        </p>
      </section>
    </div>
  );
}
