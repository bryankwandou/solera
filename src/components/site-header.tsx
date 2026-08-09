"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { Lockup } from "./logo";
import { WalletButton } from "./wallet-button";
import { RateTicker } from "./rate-ticker";

const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/collections", label: "Collections" },
  { href: "/create", label: "Create" },
  { href: "/auctions", label: "Auctions" },
  { href: "/provenance", label: "Provenance" },
  { href: "/parity", label: "Parity" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [lifted, setLifted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        lifted
          ? "border-b border-hairline bg-ink/85 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-8 px-5 sm:px-8">
        <Link href="/" className="group flex items-center" aria-label="Solera home">
          <Lockup className="transition-opacity group-hover:opacity-80" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "relative rounded-full px-3.5 py-1.5 text-[0.82rem] tracking-wide transition-colors",
                  active
                    ? "text-bone"
                    : "text-bone-muted hover:text-bone-dim",
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3.5 -bottom-px h-px bg-gradient-to-r from-transparent via-amber to-transparent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <RateTicker className="hidden lg:flex" />
          <WalletButton />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-bone-dim md:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={clsx(
                  "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-300",
                  open && "translate-y-[6px] rotate-45",
                )}
              />
              <span
                className={clsx(
                  "absolute inset-x-0 top-[6px] h-px bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={clsx(
                  "absolute inset-x-0 top-[12px] h-px bg-current transition-transform duration-300",
                  open && "-translate-y-[6px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        className={clsx(
          "overflow-hidden border-t border-hairline bg-ink/95 backdrop-blur-xl transition-[max-height] duration-400 md:hidden",
          open ? "max-h-80" : "max-h-0 border-t-transparent",
        )}
      >
        <nav className="flex flex-col px-5 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="border-b border-hairline/60 py-3 text-sm text-bone-dim last:border-0"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
