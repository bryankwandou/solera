import Link from "next/link";
import { getManifest } from "@/lib/collection";

export const metadata = { title: "Collections" };

export default async function Collections() {
  const { items, collections } = await getManifest();

  const groups = collections
    .map((name) => {
      const rows = items.filter((p) => p.collection === name);
      const dates = rows.map((r) => r.mintedAt).sort();
      return {
        name,
        count: rows.length,
        from: dates[0],
        to: dates[dates.length - 1],
        cover: rows.slice(0, 4),
        floor: Math.min(...rows.map((r) => r.price.usdc)),
      };
    })
    .sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight text-bone">
        Collections
      </h1>
      <p className="mt-3 max-w-lg leading-relaxed text-bone-dim">
        Four bodies of work, grouped the way they were grouped on Tezos. The
        divisions came with them.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {groups.map((g, i) => (
          <Link
            key={g.name}
            href={`/explore?collection=${encodeURIComponent(g.name)}`}
            className="group overflow-hidden rounded-2xl border border-hairline bg-ink-raised transition-all duration-500 hover:-translate-y-1 hover:border-hairline-strong"
            style={{
              animation: `solera-rise 520ms var(--ease-out-quart) ${i * 70}ms both`,
            }}
          >
            <div className="grid grid-cols-4 gap-px bg-hairline">
              {g.cover.map((p) => (
                <div key={p.id} className="aspect-square overflow-hidden bg-ink-panel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.media.thumbnailUrl ?? p.media.displayUrl ?? ""}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-105"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-end justify-between gap-6 p-5">
              <div>
                <h2 className="font-display text-xl text-bone">{g.name}</h2>
                <p className="mt-1.5 font-mono text-[0.72rem] text-bone-muted">
                  {g.count} pieces ·{" "}
                  {new Date(g.from).getFullYear()}–
                  {new Date(g.to).getFullYear()}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-[0.6rem] tracking-wider text-bone-muted uppercase">
                  From
                </span>
                <p className="font-mono text-sm tabular-nums text-usdc">
                  {g.floor} USDC
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
