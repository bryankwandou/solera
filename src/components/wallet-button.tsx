"use client";

import dynamic from "next/dynamic";

/**
 * The adapter button reads `window` during render, so it has to stay out of the
 * server pass. The placeholder matches its final footprint to keep the header
 * from reflowing on hydration.
 */
export const WalletButton = dynamic(
  async () =>
    (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  {
    ssr: false,
    loading: () => (
      <span className="h-9 w-[8.5rem] animate-pulse rounded-full border border-hairline bg-ink-raised" />
    ),
  },
);
