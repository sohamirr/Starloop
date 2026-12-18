import { COLOR_LETTERS, isLight, toHex, type QuantizedGrid } from '@/lib/kmeans'

export function ColorLegend({ grid }: { grid: QuantizedGrid }) {
  const total = grid.width * grid.height
  return (
    <section aria-labelledby="legend-heading" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <h2 id="legend-heading" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Yarn color legend
      </h2>
      <ul className="flex flex-col gap-1.5">
        {grid.palette.map((rgb, i) => {
          const hex = toHex(rgb)
          const pct = Math.round((grid.counts[i] / total) * 100)
          return (
            <li key={i} className="flex items-center gap-3 rounded-xl bg-surface p-1.5 pr-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold ring-1 ring-border"
                style={{ backgroundColor: hex, color: isLight(rgb) ? '#181825' : '#f1f0fa' }}
              >
                {COLOR_LETTERS[i]}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-mono text-sm">{hex}</span>
                <span className="text-xs text-muted-foreground">{pct}% of chart</span>
              </span>
              <span className="font-mono text-sm tabular-nums text-cyan">
                {grid.counts[i].toLocaleString()}
                <span className="text-xs text-muted-foreground"> sts</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
