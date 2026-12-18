'use client'

import { useState } from 'react'
import { Check, Copy, Info, Printer, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { patternToMarkdown } from '@/lib/pattern-markdown'
import type { DecodeResult, DecodeSource, Difficulty } from '@/lib/pattern-types'
import { cn } from '@/lib/utils'
import { RowTracker } from './row-tracker'

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  Beginner: 'bg-mint/15 text-mint ring-mint/30',
  Easy: 'bg-cyan/15 text-cyan ring-cyan/30',
  Intermediate: 'bg-primary/15 text-primary ring-primary/30',
  Advanced: 'bg-pink/15 text-pink ring-pink/30',
}

const SOURCE_LABEL: Record<DecodeSource, string> = {
  ai: 'AI decoded',
  preset: 'Sample preset',
  fallback: 'Demo fallback',
  'local-xva': 'XVA translator',
}

export function PatternOutput({ result, loading }: { result: DecodeResult; loading: boolean }) {
  const { pattern, source, notice } = result
  const [done, setDone] = useState<Set<number>>(() => new Set())
  const [copied, setCopied] = useState(false)

  const percent = pattern.rows.length ? Math.round((done.size / pattern.rows.length) * 100) : 0

  function toggle(i: number) {
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(patternToMarkdown(pattern))
      setCopied(true)
      toast.success('Markdown copied to clipboard')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Clipboard is unavailable in this browser.')
    }
  }

  return (
    <section
      id="pattern-card"
      aria-labelledby="pattern-title"
      aria-busy={loading}
      className={cn(
        'flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 transition-opacity md:p-6',
        loading && 'opacity-50',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <span className="rounded-full bg-surface px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {SOURCE_LABEL[source]}
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            Copy Markdown
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            <span className="hidden sm:inline">Print / Save Pattern Card</span>
            <span className="sm:hidden">Print</span>
          </Button>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="flex gap-2 rounded-xl bg-cyan/10 px-3 py-2.5 text-sm leading-relaxed text-cyan ring-1 ring-cyan/20 print:hidden"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id="pattern-title" className="text-2xl font-semibold tracking-tight text-balance">
            {pattern.title}
          </h2>
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-medium ring-1',
              DIFFICULTY_STYLE[pattern.difficulty],
            )}
          >
            {pattern.difficulty}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{pattern.summary}</p>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-surface px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">Yarn weight</dt>
            <dd className="text-sm font-medium">{pattern.yarnWeight}</dd>
          </div>
          <div className="rounded-xl bg-surface px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">Hook size</dt>
            <dd className="text-sm font-medium">{pattern.hookSize}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-2 print:hidden">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Progress · {done.size} of {pattern.rows.length} rows
          </span>
          <span className="flex items-center gap-3">
            <span className="font-mono text-mint">{percent}%</span>
            {done.size > 0 && (
              <button
                type="button"
                onClick={() => setDone(new Set())}
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" aria-hidden="true" /> Reset
              </button>
            )}
          </span>
        </div>
        <Progress value={percent} aria-label="Pattern progress" className="[&_[data-slot=progress-indicator]]:bg-mint" />
      </div>

      <RowTracker rows={pattern.rows} done={done} onToggle={toggle} />

      {pattern.notes.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</h3>
          <ul className="flex flex-col gap-1.5">
            {pattern.notes.map((n, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-pink" aria-hidden="true" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
