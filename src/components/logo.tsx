import { clsx } from "clsx";

/**
 * The Solera mark: three criadera tiers, offset so the gap between them traces
 * an S, with the bottom tier running past the stack as the draw.
 *
 * `animate` staggers the tiers in on mount — used once, in the hero. Everywhere
 * else the mark is static, because a logo that moves on every page is a fidget
 * toy.
 */
export function Mark({
  className,
  animate = false,
  flat = false,
}: {
  className?: string;
  animate?: boolean;
  flat?: boolean;
}) {
  const fills = flat
    ? ["currentColor", "currentColor", "currentColor"]
    : ["url(#tierA)", "url(#tierB)", "url(#tierC)"];

  return (
    <svg
      viewBox="0 0 64 64"
      className={clsx("shrink-0", className)}
      role="img"
      aria-label="Solera"
    >
      {!flat && (
        <defs>
          <linearGradient id="tierA" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F2B65A" />
            <stop offset="1" stopColor="#E8A33D" />
          </linearGradient>
          <linearGradient id="tierB" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E08A2C" />
            <stop offset="1" stopColor="#D2761F" />
          </linearGradient>
          <linearGradient id="tierC" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C2611B" />
            <stop offset="1" stopColor="#A54D14" />
          </linearGradient>
        </defs>
      )}

      {[
        { x: 22, y: 12, w: 30 },
        { x: 12, y: 27, w: 34 },
        { x: 20, y: 42, w: 32 },
      ].map((tier, i) => (
        <rect
          key={tier.y}
          x={tier.x}
          y={tier.y}
          width={tier.w}
          height={10}
          rx={5}
          fill={fills[i]}
          style={
            animate
              ? {
                  animation: `solera-rise 620ms var(--ease-out-quart) ${i * 110}ms both`,
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        "font-display text-[1.05rem] tracking-[0.16em] uppercase text-bone",
        className,
      )}
    >
      Solera
    </span>
  );
}

export function Lockup({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <Mark className="h-6 w-6" />
      <Wordmark />
    </span>
  );
}
