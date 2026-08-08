import { getManifest } from "@/lib/collection";
import { CascadeDiagram } from "@/components/cascade-diagram";
import { ARTIST } from "@/lib/config";

export const metadata = {
  title: "Provenance",
  description:
    "What gets carried when a catalogue moves between chains, and what a carried record looks like on arrival.",
};

export default async function Provenance() {
  const { items, count, harvestedAt } = await getManifest();
  const sample = items[0];

  const carried = [
    ["Title", "Verbatim, including punctuation and casing."],
    ["Description", "The full text, with the hashtag block separated out so it can be rendered as tags instead of prose."],
    ["Tags", "Both the curated tags and the hashtags found in the description, de-duplicated."],
    ["Mint timestamp", "The original date, not the date of the reissue. A 2022 piece reads as 2022."],
    ["Royalty", "Summed across recipients and expressed in basis points."],
    ["Edition size", "Carried as-is. A one-of-one stays a one-of-one."],
    ["Artifact", "The original IPFS CID at full resolution, plus the display and thumbnail derivatives."],
    ["Origin pointer", "Contract address and token id on Tezos, so the earlier record stays reachable."],
  ];

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight text-bone">
        What carries over
      </h1>
      <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-bone-dim">
        A reissue that drops the history is just a copy. These are the fields
        that travel with a piece, and the pointer that lets anyone walk it back.
      </p>

      <div className="mt-12">
        <CascadeDiagram />
      </div>

      <section className="mt-16">
        <h2 className="font-mono text-[0.68rem] tracking-[0.18em] text-bone-muted uppercase">
          Fields preserved
        </h2>
        <dl className="mt-6 divide-y divide-hairline border-y border-hairline">
          {carried.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-4 md:grid-cols-[200px_1fr] md:gap-8">
              <dt className="text-sm text-bone">{k}</dt>
              <dd className="text-sm leading-relaxed text-bone-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16">
        <h2 className="font-mono text-[0.68rem] tracking-[0.18em] text-bone-muted uppercase">
          A carried record, in full
        </h2>
        <p className="mt-3 text-sm text-bone-muted">
          One of {count.toLocaleString()} entries, exactly as the harvester wrote
          it on {new Date(harvestedAt).toLocaleDateString("en-GB")}.
        </p>
        <pre className="mt-5 overflow-x-auto rounded-2xl border border-hairline bg-ink-panel p-5 font-mono text-[0.72rem] leading-relaxed text-bone-dim">
          {JSON.stringify(
            {
              id: sample.id,
              title: sample.title,
              collection: sample.collection,
              tags: sample.tags.slice(0, 6),
              supply: sample.supply,
              mintedAt: sample.mintedAt,
              royaltyBps: sample.royaltyBps,
              media: { artifact: sample.media.artifact },
              origin: sample.origin,
              price: sample.price,
            },
            null,
            2,
          )}
        </pre>
      </section>

      <section className="mt-16 rounded-2xl border border-hairline bg-ink-raised p-7">
        <h2 className="font-mono text-[0.68rem] tracking-[0.18em] text-bone-muted uppercase">
          Source of record
        </h2>
        <dl className="mt-5 space-y-3 text-sm">
          {[
            ["Artist", ARTIST.alias],
            ["Tezos address", ARTIST.tezos],
            ["Domain", ARTIST.tzdomain],
            ["Read from", "data.objkt.com/v3/graphql"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 sm:flex-row sm:gap-6">
              <dt className="w-36 shrink-0 text-bone-muted">{k}</dt>
              <dd className="font-mono text-[0.8rem] break-all text-bone-dim">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
