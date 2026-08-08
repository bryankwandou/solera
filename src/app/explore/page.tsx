import Link from "next/link";
import { clsx } from "clsx";
import { getManifest, type Piece } from "@/lib/collection";
import { PieceCard } from "@/components/piece-card";

export const metadata = { title: "Explore" };

const PER_PAGE = 48;

type Search = {
  q?: string;
  collection?: string;
  sort?: string;
  page?: string;
};

export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const manifest = await getManifest();

  const rows = applyFilters(manifest.items, sp);
  const page = Math.max(1, Number(sp.page ?? 1));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const slice = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-tight text-bone">
            The catalogue
          </h1>
          <p className="mt-2 text-sm text-bone-muted">
            {rows.length.toLocaleString()}
            {rows.length !== manifest.count &&
              ` of ${manifest.count.toLocaleString()}`}{" "}
            pieces
          </p>
        </div>

        <SearchField defaultValue={sp.q} params={sp} />
      </header>

      <div className="mt-8 flex flex-wrap items-center gap-2 border-y border-hairline py-4">
        <FilterPill
          label="Everything"
          href={href({ ...sp, collection: undefined, page: undefined })}
          active={!sp.collection}
        />
        {manifest.collections.map((c) => (
          <FilterPill
            key={c}
            label={c}
            href={href({ ...sp, collection: c, page: undefined })}
            active={sp.collection === c}
          />
        ))}

        <span className="ml-auto flex items-center gap-2">
          <span className="font-mono text-[0.65rem] tracking-wider text-bone-muted uppercase">
            Sort
          </span>
          {[
            ["recent", "Newest"],
            ["oldest", "Oldest"],
            ["low", "Price ↑"],
            ["high", "Price ↓"],
          ].map(([key, label]) => (
            <FilterPill
              key={key}
              label={label}
              href={href({ ...sp, sort: key, page: undefined })}
              active={(sp.sort ?? "recent") === key}
            />
          ))}
        </span>
      </div>

      {slice.length === 0 ? (
        <p className="py-24 text-center text-bone-muted">
          Nothing matches that. Try a broader search.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {slice.map((p, i) => (
            <PieceCard key={p.id} piece={p} index={i} priority={i < 12} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-14 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={href({ ...sp, page: String(page - 1) })}
              className="rounded-full border border-hairline px-5 py-2 text-sm text-bone-dim transition-colors hover:border-amber/50"
            >
              Previous
            </Link>
          )}
          <span className="px-4 font-mono text-sm text-bone-muted">
            {page} / {pages}
          </span>
          {page < pages && (
            <Link
              href={href({ ...sp, page: String(page + 1) })}
              className="rounded-full border border-hairline px-5 py-2 text-sm text-bone-dim transition-colors hover:border-amber/50"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

function applyFilters(items: Piece[], sp: Search): Piece[] {
  let rows = items;

  if (sp.collection) {
    rows = rows.filter((p) => p.collection === sp.collection);
  }

  if (sp.q) {
    const needle = sp.q.toLowerCase();
    rows = rows.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle) ||
        p.tags.some((t) => t.toLowerCase().includes(needle)) ||
        p.hashtags.some((t) => t.toLowerCase().includes(needle)),
    );
  }

  const sort = sp.sort ?? "recent";
  const sorted = [...rows];
  if (sort === "recent") {
    sorted.sort((a, b) => b.mintedAt.localeCompare(a.mintedAt));
  } else if (sort === "oldest") {
    sorted.sort((a, b) => a.mintedAt.localeCompare(b.mintedAt));
  } else if (sort === "low") {
    sorted.sort((a, b) => a.price.usdc - b.price.usdc);
  } else if (sort === "high") {
    sorted.sort((a, b) => b.price.usdc - a.price.usdc);
  }
  return sorted;
}

function href(sp: Search) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? `/explore?${s}` : "/explore";
}

function FilterPill({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={clsx(
        "rounded-full border px-3.5 py-1.5 text-[0.78rem] transition-all duration-300",
        active
          ? "border-amber/50 bg-amber/10 text-amber"
          : "border-hairline text-bone-muted hover:border-hairline-strong hover:text-bone-dim",
      )}
    >
      {label}
    </Link>
  );
}

function SearchField({
  defaultValue,
  params,
}: {
  defaultValue?: string;
  params: Search;
}) {
  return (
    <form action="/explore" className="flex w-full max-w-sm items-center gap-2">
      {params.collection && (
        <input type="hidden" name="collection" value={params.collection} />
      )}
      {params.sort && <input type="hidden" name="sort" value={params.sort} />}
      <div className="relative flex-1">
        <input
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Search titles, tags, descriptions"
          aria-label="Search the catalogue"
          className="w-full rounded-full border border-hairline bg-ink-raised px-4 py-2.5 text-sm text-bone placeholder:text-bone-muted focus:border-amber/50 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="rounded-full border border-hairline px-4 py-2.5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
      >
        Find
      </button>
    </form>
  );
}
