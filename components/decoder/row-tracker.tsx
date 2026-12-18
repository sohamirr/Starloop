'use client'

import { Check } from 'lucide-react'
import type { PatternRow } from '@/lib/pattern-types'
import { cn } from '@/lib/utils'

const STITCH_RE = /\b(sl st|sc3tog|sc2tog|sc|inc|dec|hdc|dc|ch|MR|FO|BLO|FLO)\b/g

function highlight(text: string) {
  const parts = text.split(STITCH_RE)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-mono font-medium text-primary">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

interface RowTrackerProps {
  rows: PatternRow[]
  done: Set<number>
  onToggle: (index: number) => void
}

export function RowTracker({ rows, done, onToggle }: RowTrackerProps) {
  return (
    <ol className="flex flex-col gap-1.5" aria-label="Row-by-row instructions">
      {rows.map((row, i) => {
        const checked = done.has(i)
        return (
          <li key={i}>
            <button
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggle(i)}
              className={cn(
                'group flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                checked ? 'border-mint/25 bg-mint/5' : 'border-transparent bg-surface hover:border-primary/40',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors',
                  checked ? 'border-mint bg-mint text-primary-foreground' : 'border-input group-hover:border-primary',
                )}
              >
                {checked && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className={cn('w-20 shrink-0 font-mono text-xs font-semibold text-cyan', checked && 'opacity-60')}>
                    {row.label}
                  </span>
                  <span
                    className={cn(
                      'min-w-0 flex-1 text-sm leading-relaxed',
                      checked && 'text-muted-foreground line-through decoration-mint/50',
                    )}
                  >
                    {highlight(row.instruction)}
                  </span>
                </span>
                {row.note && <span className="pl-0 text-xs leading-relaxed text-muted-foreground sm:pl-23">{row.note}</span>}
              </span>
              <span
                className={cn(
                  'shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums',
                  checked ? 'bg-mint/15 text-mint' : 'bg-primary/15 text-primary',
                )}
              >
                {row.stitchCount}
                <span className="sr-only"> stitches</span>
                <span aria-hidden="true"> st</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
