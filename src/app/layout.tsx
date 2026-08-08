import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WalletProviders } from "@/components/wallet-providers";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://solera.vercel.app"),
  title: {
    default: "Solera — a body of work, carried across",
    template: "%s · Solera",
  },
  description:
    "An artist-owned marketplace on Solana. Move a catalogue across chains with its provenance intact, and price it in USDC or SOL at locked parity.",
  openGraph: {
    title: "Solera",
    description:
      "Move a catalogue across chains with its provenance intact. Priced in USDC or SOL at locked parity.",
    url: "https://solera.vercel.app",
    siteName: "Solera",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Solera" },
  icons: { icon: "/brand/solera-mark.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="grain min-h-screen antialiased">
        <WalletProviders>
          <SiteHeader />
          <main className="pt-16">{children}</main>
          <SiteFooter />
        </WalletProviders>
      </body>
    </html>
  );
}
