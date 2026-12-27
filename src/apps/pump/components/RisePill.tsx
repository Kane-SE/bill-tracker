import { cn } from '@/shared/lib/utils'

/**
 * The tag on a chart that needs RISE on Steam: every chart of a RISE song, and every Half-Double.
 * Neutral, so it never competes with the gold NEW; the edge keeps it readable on any art.
 */
export function RisePill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-md bg-background/85 px-1.5 py-0.5 text-[11px] font-bold leading-none tracking-wide text-foreground ring-1 ring-inset ring-foreground/50',
        className,
      )}
    >
      RISE
    </span>
  )
}
