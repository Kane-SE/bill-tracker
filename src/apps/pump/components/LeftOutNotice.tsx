import { Info } from 'lucide-react'
import { countLabel } from '@/apps/pump/lib/labels'

/**
 * Above the list: how many charts the skill filter can't judge, so a RISE or new song never just
 * goes missing. The status element stays mounted while empty, so screen readers hear a change.
 */
export function LeftOutNotice({ count }: { count: number }) {
  return (
    <div role="status">
      {count > 0 && (
        <p className="mb-2 flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
          <Info className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>{countLabel(count, 'chart')} left out: no skill data</span>
        </p>
      )}
    </div>
  )
}
