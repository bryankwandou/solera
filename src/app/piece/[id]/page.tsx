import Link from "next/link";
import { notFound } from "next/navigation";
import { getManifest, getPiece } from "@/lib/collection";
import { BuyPanel } from "@/components/buy-panel";
import { PieceCard } from "@/components/piece-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const piece = await getPiece(decodeURIComponent(id));
  if (!piece) return { title: "Not found" };
  return {
    title: piece.title,
    description: piece.description.slice(0, 180),
    openGraph: {
      title: piece.title,
      images: piece.media.displayUrl ? [piece.media.displayUrl] : [],
    },
  };
}

export default async function PiecePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const piece = await getPiece(decodeURIComponent(id));
  if (!piece) notFound();

  const { items } = await getManifest();
  const related = items
    .filter((p) => p.id !== piece.id && p.collection === piece.collection)
    .slice(0, 6);

  const minted = new Date(piece.mintedAt);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm text-bone-muted transition-colors hover:text-bone-dim"
      >
        <span aria-hidden>←</span> Catalogue
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-14">
        <figure className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-hairline bg-ink-panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={piece.media.artifactUrl ?? piece.media.displayUrl ?? ""}
              alt={piece.title}
              className="w-full object-contain"
              style={{ animation: "solera-rise 600ms var(--ease-out-quart) both" }}
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[0.7rem] text-bone-muted">
            <span>{piece.mime}</span>
            {piece.media.artifact && (
              <a
                href={piece.media.artifactUrl ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-amber"
              >
                Full resolution ↗
              </a>
            )}
            <a
              href={piece.origin.url}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-amber"
            >
              Original listing ↗
            </a>
          </figcaption>
        </figure>

        <div>
          {piece.collection && (
            <Link
              href={`/explore?collection=${encodeURIComponent(piece.collection)}`}
              className="font-mono text-[0.7rem] tracking-[0.15em] text-amber uppercase transition-opacity hover:opacity-75"
            >
              {piece.collection}
            </Link>
          )}

          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.08] text-bone">
            {piece.title}
          </h1>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-hairline py-4 text-sm">
            <Fact k="Edition" v={`1 of ${piece.supply}`} />
            <Fact
              k="Made"
              v={minted.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            />
            <Fact k="Royalty" v={`${(piece.royaltyBps / 100).toFixed(1)}%`} />
            <Fact k="Origin" v="Tezos" />
          </dl>

          <BuyPanel piece={piece} />

          {piece.description && (
            <section className="mt-10">
              <h2 className="font-mono text-[0.65rem] tracking-[0.18em] text-bone-muted uppercase">
                From the artist
              </h2>
              <div className="mt-4 space-y-3 text-[0.94rem] leading-relaxed whitespace-pre-line text-bone-dim">
                {piece.description}
              </div>
            </section>
          )}

          {piece.hashtags.length > 0 && (
            <section className="mt-9">
              <h2 className="font-mono text-[0.65rem] tracking-[0.18em] text-bone-muted uppercase">
                Tagged
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {piece.hashtags.map((t) => (
                  <Link
                    key={t}
                    href={`/explore?q=${encodeURIComponent(t)}`}
                    className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[0.68rem] text-bone-muted transition-colors hover:border-amber/40 hover:text-amber"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-10">
            <h2 className="font-mono text-[0.65rem] tracking-[0.18em] text-bone-muted uppercase">
              Chain of custody
            </h2>
            <ol className="mt-4 space-y-4 border-l border-hairline pl-5">
              <Custody
                label="Minted on Tezos"
                detail={`${piece.contract} · token ${piece.tokenId}`}
                date={minted.toLocaleDateString("en-GB")}
              />
              <Custody
                label="Record carried to Solana"
                detail="Title, description, tags, royalty and timestamp preserved"
                date="devnet"
              />
            </ol>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 border-t border-hairline pt-12">
          <h2 className="font-display text-xl text-bone">
            More from {piece.collection}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((p, i) => (
              <PieceCard key={p.id} piece={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-mono text-[0.62rem] tracking-[0.14em] text-bone-muted uppercase">
        {k}
      </dt>
      <dd className="mt-1 tabular-nums text-bone-dim">{v}</dd>
    </div>
  );
}

function Custody({
  label,
  detail,
  date,
}: {
  label: string;
  detail: string;
  date: string;
}) {
  return (
    <li className="relative">
      <span className="absolute top-1.5 -left-[23px] h-1.5 w-1.5 rounded-full bg-amber" />
      <p className="text-sm text-bone">{label}</p>
      <p className="mt-0.5 font-mono text-[0.7rem] break-all text-bone-muted">
        {detail}
      </p>
      <p className="mt-0.5 font-mono text-[0.68rem] text-bone-muted">{date}</p>
    </li>
  );
}
