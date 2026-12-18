export type RGB = [number, number, number]

export interface QuantizedGrid {
  width: number
  height: number
  palette: RGB[]
  /** Palette index per cell, row-major from the top-left. */
  cells: Uint8Array
  counts: number[]
}

function dist2(a: RGB, r: number, g: number, b: number) {
  const dr = a[0] - r
  const dg = a[1] - g
  const db = a[2] - b
  // Weighted toward perceived luminance so similar hues don't collapse.
  return 0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db
}

function seededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

/** Deterministic k-means++ clustering over RGBA ImageData (alpha composited onto white). */
export function quantize(image: ImageData, k: number, iterations = 16): QuantizedGrid {
  const { width, height, data } = image
  const n = width * height
  const px = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = data[i * 4 + 3] / 255
    px[i * 3] = data[i * 4] * a + 255 * (1 - a)
    px[i * 3 + 1] = data[i * 4 + 1] * a + 255 * (1 - a)
    px[i * 3 + 2] = data[i * 4 + 2] * a + 255 * (1 - a)
  }

  const rand = seededRandom(42)
  const centroids: RGB[] = []
  const first = Math.floor(rand() * n)
  centroids.push([px[first * 3], px[first * 3 + 1], px[first * 3 + 2]])

  const minD = new Float32Array(n).fill(Infinity)
  while (centroids.length < k) {
    const c = centroids[centroids.length - 1]
    let total = 0
    for (let i = 0; i < n; i++) {
      const d = dist2(c, px[i * 3], px[i * 3 + 1], px[i * 3 + 2])
      if (d < minD[i]) minD[i] = d
      total += minD[i]
    }
    if (total === 0) break
    let target = rand() * total
    let pick = 0
    for (let i = 0; i < n; i++) {
      target -= minD[i]
      if (target <= 0) {
        pick = i
        break
      }
    }
    centroids.push([px[pick * 3], px[pick * 3 + 1], px[pick * 3 + 2]])
  }

  const assign = new Uint8Array(n)
  for (let iter = 0; iter < iterations; iter++) {
    let changed = 0
    for (let i = 0; i < n; i++) {
      let best = 0
      let bestD = Infinity
      for (let c = 0; c < centroids.length; c++) {
        const d = dist2(centroids[c], px[i * 3], px[i * 3 + 1], px[i * 3 + 2])
        if (d < bestD) {
          bestD = d
          best = c
        }
      }
      if (assign[i] !== best || iter === 0) changed++
      assign[i] = best
    }
    const sums = centroids.map(() => [0, 0, 0, 0])
    for (let i = 0; i < n; i++) {
      const s = sums[assign[i]]
      s[0] += px[i * 3]
      s[1] += px[i * 3 + 1]
      s[2] += px[i * 3 + 2]
      s[3]++
    }
    sums.forEach((s, c) => {
      if (s[3] > 0) centroids[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]
    })
    if (changed === 0) break
  }

  const counts = centroids.map(() => 0)
  for (let i = 0; i < n; i++) counts[assign[i]]++

  // Drop empty clusters and order by frequency so color "A" is the main yarn.
  const order = centroids
    .map((_, i) => i)
    .filter((i) => counts[i] > 0)
    .sort((a, b) => counts[b] - counts[a])
  const remap = new Map(order.map((old, idx) => [old, idx]))
  const cells = new Uint8Array(n)
  for (let i = 0; i < n; i++) cells[i] = remap.get(assign[i]) ?? 0

  return {
    width,
    height,
    palette: order.map((i) => centroids[i].map((v) => Math.round(v)) as RGB),
    cells,
    counts: order.map((i) => counts[i]),
  }
}

export function toHex([r, g, b]: RGB) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

export function isLight([r, g, b]: RGB) {
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}

export const COLOR_LETTERS = 'ABCDEFGH'

export interface RowRun {
  letter: string
  count: number
}

export interface TapestryRow {
  row: number
  direction: 'RTL' | 'LTR'
  runs: RowRun[]
}

/** Row 1 is the bottom row. Odd rows read right-to-left, even rows left-to-right. */
export function buildRowCounter(grid: QuantizedGrid): TapestryRow[] {
  const rows: TapestryRow[] = []
  for (let r = 1; r <= grid.height; r++) {
    const y = grid.height - r
    const direction = r % 2 === 1 ? 'RTL' : 'LTR'
    const runs: RowRun[] = []
    for (let i = 0; i < grid.width; i++) {
      const x = direction === 'RTL' ? grid.width - 1 - i : i
      const letter = COLOR_LETTERS[grid.cells[y * grid.width + x]]
      const last = runs[runs.length - 1]
      if (last && last.letter === letter) last.count++
      else runs.push({ letter, count: 1 })
    }
    rows.push({ row: r, direction, runs })
  }
  return rows
}
