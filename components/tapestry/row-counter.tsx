'use client'

import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { COLOR_LETTERS, isLight, toHex, type RGB, type TapestryRow } from '@/lib/kmeans'
import { cn } from '@/lib/utils'

interface RowCounterProps {
  rows: TapestryRow[]
  palette: RGB[]
  activeRow: number | null
  onSelect: (row: number | null) => void
}

export function RowCounter({ rows, palette, activeRow, onSelect }: RowCounterProps) {
  const current = rows.find((r) => r.row === activeRow) ?? null

  function step(delta: number) {
    const base = activeRow ?? 0
    const next = Math.min(rows.length, Math.max(1, base + delta))
    onSelect(next)
  }

  return (
    <section aria-labelledby="counter-heading" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="counter-heading" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Row counter
        </h2>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon-sm" onClick={() => step(-1)} disabled={!activeRow || activeRow <= 1}>
            <ChevronDown aria-hidden="true" />
            <span className="sr-only">Previous row</span>
          </Button>
          <span className="min-w-20 text-center font-mono text-sm tabular-nums" aria-live="polite">
            {activeRow ? `Row ${activeRow}/${rows.length}` : `— /${rows.length}`}
          </span>
          <Button variant="outline" size="icon-sm" onClick={() => step(1)} disabled={activeRow === rows.length}>
            <ChevronUp aria-hidden="true" />
            <span className="sr-only">Next row</span>
          </Button>
        </div>
      </div>

      {current && (
        <div className="flex flex-col gap-2 rounded-xl bg-mint/5 p-3 ring-1 ring-mint/25">
          <p className="flex items-center gap-1.5 text-xs text-mint">
            {current.direction === 'RTL' ? <ArrowLeft className="size-3.5" aria-hidden="true" /> : <ArrowRight className="size-3.5" aria-hidden="true" />}
            Row {current.row} · read {current.direction === 'RTL' ? 'right to left' : 'left to right'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {current.runs.map((run, i) => {
              const rgb = palette[COLOR_LETTERS.indexOf(run.letter)]
              return (
                <span
                  key={i}
                  className="rounded-md px-2 py-1 font-mono text-sm font-semibold ring-1 ring-border"
                  style={{ backgroundColor: toHex(rgb), color: isLight(rgb) ? '#181825' : '#f1f0fa' }}
                >
                  {run.count}
                  {run.letter}
                </span>
              )
            })}
          </div>
        </div>
      )}

      <ol className="flex max-h-80 flex-col gap-0.5 overflow-y-auto pr-1" aria-label="All rows, bottom to top">
        {rows.map((r) => (
          <li key={r.row}>
            <button
              type="button"
              onClick={() => onSelect(r.row === activeRow ? null : r.row)}
              aria-current={r.row === activeRow ? 'step' : undefined}
              className={cn(
                'flex w-full items-baseline gap-3 rounded-lg px-2.5 py-1.5 text-left font-mono text-xs transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring',
                r.row === activeRow && 'bg-surface text-mint',
              )}
            >
              <span className="w-14 shrink-0 text-cyan">R{r.row}</span>
              <span className="w-8 shrink-0 text-muted-foreground" aria-label={r.direction === 'RTL' ? 'right to left' : 'left to right'}>
                {r.direction === 'RTL' ? '←' : '→'}
              </span>
              <span className="min-w-0 flex-1 leading-relaxed text-pretty">
                {r.runs.map((run) => `${run.count}${run.letter}`).join(' · ')}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
