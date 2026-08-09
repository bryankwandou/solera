import Link from "next/link";
import { Mark } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[600px] flex-col items-start justify-center px-5 sm:px-8">
      <Mark className="h-8 w-8" animate />
      <h1 className="mt-7 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight text-bone">
        Nothing hangs here.
      </h1>
      <p className="mt-3 leading-relaxed text-bone-dim">
        The piece may have been burned, or the address was mistyped. The
        catalogue is still where you left it.
      </p>
      <Link
        href="/explore"
        className="mt-8 rounded-full bg-bone px-6 py-3 text-sm font-medium text-ink transition-transform hover:scale-[1.02]"
      >
        Back to the catalogue
      </Link>
    </div>
  );
}
