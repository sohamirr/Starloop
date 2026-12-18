'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ImageDropzone } from '@/components/decoder/image-dropzone'
import { buildRowCounter, quantize } from '@/lib/kmeans'
import { cn } from '@/lib/utils'
import { ColorLegend } from './color-legend'
import { GridCanvas } from './grid-canvas'
import { RowCounter } from './row-counter'

const SAMPLES = [
  { id: 'mushroom', label: 'Mushroom', src: '/samples/mushroom.png' },
  { id: 'flower', label: 'Flower', src: '/samples/flower.png' },
]

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function sample(img: HTMLImageElement, width: number): ImageData {
  const height = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * width))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)
  return ctx.getImageData(0, 0, width, height)
}

export function TapestryStudio() {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [activeSample, setActiveSample] = useState<string | null>(SAMPLES[0].id)
  const [upload, setUpload] = useState<string | null>(null)
  const [width, setWidth] = useState(40)
  const [colors, setColors] = useState(4)
  const [activeRow, setActiveRow] = useState<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  async function useSource(src: string, sampleId: string | null) {
    try {
      setImg(await loadImage(src))
      setActiveSample(sampleId)
      setActiveRow(null)
    } catch {
      setImg(null)
    }
  }

  useEffect(() => {
    useSource(SAMPLES[0].src, SAMPLES[0].id)
  }, [])

  const grid = useMemo(() => (img ? quantize(sample(img, width), colors) : null), [img, width, colors])
  const rows = useMemo(() => (grid ? buildRowCounter(grid) : []), [grid])

  function downloadChart() {
    const canvas = canvasRef.current
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `starloop-tapestry-${width}x${grid?.height ?? 0}.png`
    a.click()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <section aria-labelledby="tapestry-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 id="tapestry-heading" className="text-2xl font-semibold tracking-tight text-balance">
            Tapestry Grid Studio
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
            Turn any image into a stitch-by-stitch color chart with a live row counter.
          </p>
        </div>

        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4">
          <ImageDropzone
            value={upload}
            onChange={(url) => {
              setUpload(url)
              if (url) useSource(url, null)
              else useSource(SAMPLES[0].src, SAMPLES[0].id)
            }}
            label="Drop an image to chart"
            hint="Simple shapes with bold colors work best"
          />

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Or try a sample</span>
            <div className="flex gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={activeSample === s.id}
                  onClick={() => {
                    setUpload(null)
                    useSource(s.src, s.id)
                  }}
                  className={cn(
                    'flex flex-1 items-center gap-2 rounded-xl border bg-surface p-1.5 pr-3 text-sm font-medium transition-colors hover:border-primary/60',
                    activeSample === s.id ? 'border-primary' : 'border-transparent',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src || '/placeholder.svg'} alt="" className="size-9 rounded-lg object-cover" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Label id="width-label">Grid width</Label>
              <span className="font-mono text-sm text-cyan tabular-nums">{width} sts</span>
            </div>
            <Slider
              aria-labelledby="width-label"
              min={20}
              max={120}
              step={1}
              value={[width]}
              onValueChange={(v) => setWidth(Array.isArray(v) ? v[0] : v)}
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Label id="colors-label">Yarn colors</Label>
              <span className="font-mono text-sm text-pink tabular-nums">{colors}</span>
            </div>
            <Slider
              aria-labelledby="colors-label"
              min={2}
              max={8}
              step={1}
              value={[colors]}
              onValueChange={(v) => setColors(Array.isArray(v) ? v[0] : v)}
            />
          </div>
        </div>

        {grid && <ColorLegend grid={grid} />}
      </section>

      <div className="flex min-w-0 flex-col gap-4">
        <section aria-label="Tapestry chart" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs text-muted-foreground">
              {grid ? `${grid.width} × ${grid.height} stitches · ${grid.width * grid.height} total` : 'Loading image…'}
            </p>
            <Button variant="outline" size="sm" onClick={downloadChart} disabled={!grid}>
              <Download aria-hidden="true" />
              Download chart PNG
            </Button>
          </div>
          <div className="overflow-auto rounded-xl bg-surface p-2">
            {grid ? (
              <GridCanvas ref={canvasRef} grid={grid} activeRow={activeRow} onRowSelect={setActiveRow} />
            ) : (
              <div className="aspect-square w-full animate-pulse rounded-lg bg-accent" />
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Click any row on the chart to highlight it. Row 1 is at the bottom.
          </p>
        </section>

        {grid && <RowCounter rows={rows} activeRow={activeRow} onSelect={setActiveRow} palette={grid.palette} />}
      </div>
    </div>
  )
}
