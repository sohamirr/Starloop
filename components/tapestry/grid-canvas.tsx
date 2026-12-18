'use client'

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { toHex, type QuantizedGrid } from '@/lib/kmeans'

const GUTTER = 28

interface GridCanvasProps {
  grid: QuantizedGrid
  activeRow: number | null
  onRowSelect: (row: number | null) => void
}

export const GridCanvas = forwardRef<HTMLCanvasElement, GridCanvasProps>(function GridCanvas(
  { grid, activeRow, onRowSelect },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useImperativeHandle(ref, () => canvasRef.current as HTMLCanvasElement)

  const cell = Math.max(8, Math.min(22, Math.floor(880 / grid.width)))

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = GUTTER + grid.width * cell
    const h = grid.height * cell + GUTTER
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#1e1e2e'
    ctx.fillRect(0, 0, w, h)

    const colors = grid.palette.map(toHex)
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        ctx.fillStyle = colors[grid.cells[y * grid.width + x]]
        ctx.fillRect(GUTTER + x * cell, y * cell, cell, cell)
      }
    }

    ctx.lineWidth = 1
    for (let x = 0; x <= grid.width; x++) {
      ctx.strokeStyle = x % 10 === 0 ? 'rgba(24,24,37,0.75)' : 'rgba(24,24,37,0.28)'
      ctx.beginPath()
      ctx.moveTo(GUTTER + x * cell + 0.5, 0)
      ctx.lineTo(GUTTER + x * cell + 0.5, grid.height * cell)
      ctx.stroke()
    }
    for (let y = 0; y <= grid.height; y++) {
      const fromBottom = grid.height - y
      ctx.strokeStyle = fromBottom % 10 === 0 ? 'rgba(24,24,37,0.75)' : 'rgba(24,24,37,0.28)'
      ctx.beginPath()
      ctx.moveTo(GUTTER, y * cell + 0.5)
      ctx.lineTo(GUTTER + grid.width * cell, y * cell + 0.5)
      ctx.stroke()
    }

    ctx.fillStyle = '#a3a3c2'
    ctx.font = '10px "Geist Mono", ui-monospace, monospace'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    for (let r = 1; r <= grid.height; r++) {
      if (r === 1 || r % 5 === 0) ctx.fillText(String(r), GUTTER - 6, (grid.height - r) * cell + cell / 2)
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    for (let s = 1; s <= grid.width; s++) {
      if (s === 1 || s % 5 === 0) ctx.fillText(String(s), GUTTER + (grid.width - s) * cell + cell / 2, grid.height * cell + 8)
    }

    if (activeRow !== null) {
      const y = (grid.height - activeRow) * cell
      ctx.fillStyle = 'rgba(24,24,37,0.45)'
      ctx.fillRect(GUTTER, 0, grid.width * cell, y)
      ctx.fillRect(GUTTER, y + cell, grid.width * cell, grid.height * cell - y - cell)
      ctx.strokeStyle = '#50fa7b'
      ctx.lineWidth = 2
      ctx.strokeRect(GUTTER + 1, y + 1, grid.width * cell - 2, cell - 2)
    }
  }, [grid, cell, activeRow])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Tapestry chart, ${grid.width} stitches wide by ${grid.height} rows, ${grid.palette.length} colors`}
      className="mx-auto block h-auto max-w-full cursor-crosshair"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const scale = e.currentTarget.height / rect.height
        const y = (e.clientY - rect.top) * scale
        const row = grid.height - Math.floor(y / cell)
        if (row < 1 || row > grid.height) return
        onRowSelect(row === activeRow ? null : row)
      }}
    />
  )
})
