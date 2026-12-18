export function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="grid size-8 grid-cols-3 gap-0.5 rounded-lg bg-card p-1.5 ring-1 ring-border"
      >
        {['bg-primary', 'bg-pink', 'bg-primary', 'bg-cyan', 'bg-mint', 'bg-cyan', 'bg-primary', 'bg-pink', 'bg-primary'].map(
          (c, i) => (
            <span key={i} className={`rounded-[2px] ${c}`} />
          ),
        )}
      </span>
      <span className="text-lg font-semibold tracking-tight">
        StarLoop <span className="text-primary">AI</span>
      </span>
    </div>
  )
}
