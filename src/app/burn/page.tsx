import { BurnPanel } from "@/components/burn-panel";

export const metadata = {
  title: "Burn",
  description:
    "Permanently destroy an edition you hold and close its token account.",
};

export default function BurnPage() {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-14 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-tight text-bone">
        Burn an edition
      </h1>
      <p className="mt-4 leading-relaxed text-bone-dim">
        Destroys tokens you hold and reduces the supply on chain. There is no
        undo and no recovery path — a burned edition is gone from the ledger
        permanently, and any listing referencing it stops being fillable.
      </p>

      <BurnPanel />

      <section className="mt-12 rounded-2xl border border-hairline bg-ink-raised p-6">
        <h2 className="font-mono text-[0.66rem] tracking-[0.18em] text-bone-muted uppercase">
          What burning does not do
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-bone-muted">
          <li>
            It does not remove the artwork from IPFS. The file stays pinned and
            reachable by anyone with the CID.
          </li>
          <li>
            It does not erase the record on the chain the piece was carried from.
            The Tezos original, if there was one, is untouched.
          </li>
          <li>
            It does not refund anything. Rent recovered from closing the token
            account goes back to you; the purchase price does not.
          </li>
        </ul>
      </section>
    </div>
  );
}
