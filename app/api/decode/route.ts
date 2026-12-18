import { google } from '@ai-sdk/google'
import { generateText, Output, type ModelMessage } from 'ai'
import { z } from 'zod'
import { fetchLinkContent } from '@/lib/fetch-link'
import { patternSchema, type DecodeResult, type Pattern } from '@/lib/pattern-types'
import { pickFallbackPattern } from '@/lib/sample-patterns'
import { looksLikeXva, parseXva } from '@/lib/xva'

export const maxDuration = 60

const MODEL = google('gemini-3.5-flash-lite')
const MAX_IMAGE_CHARS = 8_000_000

const requestSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('text'), text: z.string().trim().min(1).max(20_000) }),
  z.object({
    mode: z.literal('link'),
    url: z.string().trim().url().max(2048),
    pastedText: z.string().trim().max(20_000).optional(),
  }),
  z.object({
    mode: z.literal('image'),
    image: z
      .string()
      .max(MAX_IMAGE_CHARS)
      .regex(/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/),
  }),
])

const SYSTEM = `You are StarLoop AI, an expert crochet pattern technical editor.
Convert the provided crochet material into a clean, structured pattern using standard US crochet terminology only:
sc, inc, dec, dc, hdc, sl st, ch, MR (magic ring), FO, BLO/FLO when needed.

Chinese XVA shorthand: X = sc, V = inc (2 sc in one st), A = dec (sc2tog), T = hdc, F = dc, W = 3 sc in one st, M = sc3tog.
UK terms must be converted to US (UK dc = US sc, UK tr = US dc, UK htr = US hdc).

Rules:
- One entry per row/round, in order. Collapse identical consecutive plain rounds into a range label like "Rnd 6–10".
- stitchCount is the exact total number of stitches at the end of that row/round. Compute it carefully.
- Use "*...* repeat N times" for repeats.
- If information is missing, infer sensible defaults and mention assumptions in notes.
- If the source contains no crochet pattern at all, produce the most likely beginner pattern for the described project and say so in notes.`

function hasPatternContent(p: Pattern) {
  return p.rows.length > 0 && p.title.trim().length > 0
}

async function runModel(messages: ModelMessage[]): Promise<Pattern> {
  const { output } = await generateText({
    model: MODEL,
    system: SYSTEM,
    messages,
    output: Output.object({ schema: patternSchema }),
    abortSignal: AbortSignal.timeout(50_000),
  })
  if (!hasPatternContent(output)) throw new Error('Empty pattern')
  return output
}

function fallback(hint: string, reason: string): DecodeResult {
  return {
    pattern: pickFallbackPattern(hint),
    source: 'fallback',
    notice: `${reason} Showing a matching sample pattern so you can explore the studio.`,
  }
}

const AI_UNAVAILABLE = 'AI decoding is unavailable right now (no AI Gateway credentials or the request failed).'

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Please provide valid pattern text, a link, or a PNG/JPG/WebP image.' }, { status: 400 })
  }
  const input = parsed.data

  if (input.mode === 'text') {
    try {
      const pattern = await runModel([{ role: 'user', content: `Decode this crochet pattern:\n\n${input.text}` }])
      return Response.json({ pattern, source: 'ai' } satisfies DecodeResult)
    } catch (err) {
      console.error('[decode] text model error', err)
      if (looksLikeXva(input.text)) {
        const local = parseXva(input.text)
        if (local) {
          return Response.json({
            pattern: local,
            source: 'local-xva',
            notice: 'Decoded with the built-in XVA translator (AI unavailable).',
          } satisfies DecodeResult)
        }
      }
      return Response.json(fallback(input.text, AI_UNAVAILABLE))
    }
  }

  if (input.mode === 'link') {
    let title: string | null = null
    let scraped = ''
    let blocked = false
    let scrapeError: string | null = null

    try {
      const content = await fetchLinkContent(input.url)
      title = content.title
      scraped = content.text
      blocked = content.blocked
    } catch (err) {
      blocked = true
      scrapeError = err instanceof Error ? err.message : 'Could not reach that page.'
    }

    const pasted = input.pastedText ?? ''
    if (blocked && !pasted) {
      const note = `We couldn't read the pattern from that link${scrapeError ? ` (${scrapeError})` : ''}. Paste the written pattern or video transcript into the box below the link and decode again.`
      if (!title) {
        return Response.json({ ...fallback(input.url, ''), notice: note } satisfies DecodeResult)
      }
    }

    const source = [
      `Source URL: ${input.url}`,
      title && `Page title: ${title}`,
      pasted && `User-pasted pattern/transcript:\n${pasted}`,
      scraped && `Scraped page content:\n${scraped}`,
    ]
      .filter(Boolean)
      .join('\n\n')

    try {
      const pattern = await runModel([{ role: 'user', content: `Decode the crochet pattern from this source:\n\n${source}` }])
      return Response.json({
        pattern,
        source: 'ai',
        notice:
          blocked && !pasted
            ? 'Only limited page metadata was available, so this pattern is a best guess. Paste the pattern or transcript for an exact decode.'
            : undefined,
      } satisfies DecodeResult)
    } catch (err) {
      console.error('[decode] link model error', err)
      return Response.json(fallback(`${title ?? ''} ${input.url} ${pasted}`, AI_UNAVAILABLE))
    }
  }

  const [, mediaType] = input.image.match(/^data:(image\/[a-z]+);base64,/) ?? []
  const base64 = input.image.slice(input.image.indexOf(',') + 1)
  try {
    const pattern = await runModel([
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'This is a crochet chart or pattern screenshot. Read every symbol/row and convert it to written US stitch notation.',
          },
          { type: 'file', data: base64, mediaType: mediaType ?? 'image/png' },
        ],
      },
    ])
    return Response.json({ pattern, source: 'ai' } satisfies DecodeResult)
  } catch (err) {
    console.error('[decode] image model error', err)
    return Response.json(fallback('', AI_UNAVAILABLE))
  }
}
