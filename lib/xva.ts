import type { Pattern, PatternRow } from './pattern-types'

/**
 * Chinese XVA crochet shorthand:
 * X = sc, V = inc (2 sc in one st), A = dec (sc2tog), T = hdc, F = dc,
 * W = 3 sc in one st, M = sc3tog.
 */
const SYMBOLS: Record<string, { us: string; produces: number }> = {
  X: { us: 'sc', produces: 1 },
  V: { us: 'inc', produces: 2 },
  A: { us: 'dec', produces: 1 },
  T: { us: 'hdc', produces: 1 },
  F: { us: 'dc', produces: 1 },
  W: { us: '3 sc in next st', produces: 3 },
  M: { us: 'sc3tog', produces: 1 },
}

interface Token {
  sym: string
  count: number
}

function parseSequence(seq: string): Token[] {
  const tokens: Token[] = []
  const re = /(\d+)?\s*([XVATFWM])\s*(?:[*x×]?\s*(\d+))?/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(seq)) !== null) {
    const sym = m[2].toUpperCase()
    const count = Number(m[1] ?? m[3] ?? 1)
    tokens.push({ sym, count: Math.max(1, count) })
  }
  return tokens
}

function describe(tokens: Token[]): string {
  return tokens
    .map((t) => {
      const s = SYMBOLS[t.sym]
      if (t.sym === 'V' || t.sym === 'A') return t.count > 1 ? `${s.us} ${t.count} times` : s.us
      return `${s.us} ${t.count}`
    })
    .join(', ')
}

function produced(tokens: Token[]): number {
  return tokens.reduce((sum, t) => sum + SYMBOLS[t.sym].produces * t.count, 0)
}

function parseLine(raw: string, index: number): PatternRow | null {
  const line = raw.trim()
  if (!line) return null

  const labelMatch = line.match(/^(?:r(?:nd|ound|ow)?|第)?\s*(\d+(?:\s*[-–~]\s*\d+)?)\s*(?:圈|行)?\s*[:：.)]\s*/i)
  const label = labelMatch ? `Rnd ${labelMatch[1].replace(/\s/g, '')}` : `Rnd ${index + 1}`
  let body = labelMatch ? line.slice(labelMatch[0].length) : line

  const declared = body.match(/[(（]\s*(\d+)\s*[)）]\s*$/)
  body = declared ? body.slice(0, declared.index).trim() : body

  if (/^(MR|magic ring|环起)/i.test(body)) {
    const rest = body.replace(/^(MR|magic ring|环起)\s*/i, '')
    const tokens = parseSequence(rest)
    const count = declared ? Number(declared[1]) : produced(tokens) || 6
    return { label, instruction: `MR, ${count} sc in ring.`, stitchCount: count, note: null }
  }

  const repeat = body.match(/^[(（\[]\s*(.+?)\s*[)）\]]\s*[*x×]\s*(\d+)/i)
  if (repeat) {
    const inner = parseSequence(repeat[1])
    if (!inner.length) return null
    const times = Number(repeat[2])
    const count = declared ? Number(declared[1]) : produced(inner) * times
    return { label, instruction: `*${describe(inner)}* repeat ${times} times.`, stitchCount: count, note: null }
  }

  const tokens = parseSequence(body)
  if (!tokens.length) return null
  const count = declared ? Number(declared[1]) : produced(tokens)
  const allSame = tokens.length === 1
  const t = tokens[0]
  let instruction: string
  if (allSame && t.sym === 'V') instruction = `inc in each st around (${t.count} times).`
  else if (allSame && t.sym === 'A') instruction = `dec ${t.count} times.`
  else if (allSame) instruction = `${SYMBOLS[t.sym].us} in each st around (${t.count} sts).`
  else instruction = `${describe(tokens)}.`

  return { label, instruction, stitchCount: count, note: null }
}

export function looksLikeXva(text: string): boolean {
  const lines = text.split(/\n/).filter((l) => l.trim())
  if (!lines.length) return false
  const hits = lines.filter((l) => /(\d+\s*[XVATF]\b|[XVATF]\s*[*x×]\s*\d+|[(（][XVATF ,，]+[)）])/i.test(l))
  return hits.length / lines.length >= 0.5
}

export function parseXva(text: string): Pattern | null {
  const rows = text
    .split(/\n/)
    .map((l, i) => parseLine(l, i))
    .filter((r): r is PatternRow => r !== null)

  if (!rows.length) return null

  return {
    title: 'Decoded XVA Pattern',
    difficulty: rows.length > 12 ? 'Intermediate' : 'Easy',
    yarnWeight: 'Worsted (4) — adjust to your project',
    hookSize: '3.5 mm (E-4)',
    summary: `Converted ${rows.length} rounds of Chinese XVA shorthand into US crochet terms.`,
    rows,
    notes: ['X = sc · V = inc · A = dec · T = hdc · F = dc', 'Stitch counts computed from the shorthand; double-check against your chart.'],
  }
}
