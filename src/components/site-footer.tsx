import Link from "next/link";
import { Mark } from "./logo";

const COLUMNS = [
  {
    heading: "Market",
    links: [
      { href: "/explore", label: "Explore" },
      { href: "/collections", label: "Collections" },
      { href: "/auctions", label: "Auctions" },
      { href: "/activity", label: "Activity" },
    ],
  },
  {
    heading: "Create",
    links: [
      { href: "/create", label: "Mint a piece" },
      { href: "/burn", label: "Burn an edition" },
      { href: "/auctions", label: "Consign to auction" },
    ],
  },
  {
    heading: "Record",
    links: [
      { href: "/provenance", label: "How provenance carries" },
      { href: "/parity", label: "Locked parity pricing" },
      {
        href: "https://objkt.com/@nayrbryangaming/created",
        label: "The originals on Tezos",
      },
      {
        href: "https://github.com/bryankwandou/solera",
        label: "Source",
      },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-hairline">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Mark className="h-7 w-7" />
          <p className="mt-5 text-sm leading-relaxed text-bone-muted">
            A solera never empties a barrel. New work is poured onto older work,
            tier by tier, so what you draw today still carries every year behind
            it. We built a marketplace on the same idea.
          </p>
          <p className="mt-6 font-mono text-[0.7rem] tracking-wider text-bone-muted uppercase">
            Solana devnet
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <h3 className="font-mono text-[0.7rem] tracking-[0.18em] text-bone-muted uppercase">
              {col.heading}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-bone-dim transition-colors hover:text-amber"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-5 py-6 text-[0.75rem] text-bone-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Solera. Work by nayrbryanGaming, carried over from Tezos.</p>
          <p className="font-mono">
            Running on devnet. No mainnet value changes hands here.
          </p>
        </div>
      </div>
    </footer>
  );
}
