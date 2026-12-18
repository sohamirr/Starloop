import 'server-only'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

const MAX_BYTES = 1_500_000
const TIMEOUT_MS = 8000
const UA = 'Mozilla/5.0 (compatible; StarLoopAI/1.0; +https://vercel.com)'

export interface LinkContent {
  title: string | null
  text: string
  kind: 'youtube' | 'web'
  blocked: boolean
}

function isPrivateAddress(address: string): boolean {
  if (isIP(address) === 6) {
    const a = address.toLowerCase()
    if (a === '::1' || a === '::') return true
    if (a.startsWith('fc') || a.startsWith('fd') || a.startsWith('fe80')) return true
    const mapped = a.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    return mapped ? isPrivateAddress(mapped[1]) : false
  }
  const [a, b] = address.split('.').map(Number)
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  )
}

async function assertPublicUrl(raw: string): Promise<URL> {
  const url = new URL(raw)
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Only http(s) links are supported.')
  if (url.username || url.password) throw new Error('Links with credentials are not supported.')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('That host is not reachable.')
  }
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true })
  if (addresses.some((a) => isPrivateAddress(a.address))) throw new Error('That host is not reachable.')
  return url
}

async function safeFetchText(raw: string): Promise<string> {
  let current = raw
  for (let hop = 0; hop < 4; hop++) {
    const url = await assertPublicUrl(current)
    const res = await fetch(url, {
      redirect: 'manual',
      headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location')
      if (!loc) throw new Error('Redirect without location.')
      current = new URL(loc, url).toString()
      continue
    }
    if (!res.ok) throw new Error(`Request failed (${res.status}).`)
    const reader = res.body?.getReader()
    if (!reader) return ''
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BYTES) {
        await reader.cancel()
        break
      }
      chunks.push(value)
    }
    return new TextDecoder().decode(Buffer.concat(chunks))
  }
  throw new Error('Too many redirects.')
}

function decodeEntities(s: string) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
}

function htmlToText(html: string) {
  const body = html
    .replace(/<(script|style|noscript|svg|nav|footer|header|aside|form)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(body)
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

function meta(html: string, name: string) {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i')
  return html.match(re)?.[1] ? decodeEntities(html.match(re)![1]) : null
}

export function isYouTube(url: string) {
  try {
    const h = new URL(url).hostname.replace(/^www\.|^m\./, '')
    return h === 'youtube.com' || h === 'youtu.be' || h === 'music.youtube.com'
  } catch {
    return false
  }
}

async function fetchYouTube(url: string): Promise<LinkContent> {
  const html = await safeFetchText(url)
  const title = meta(html, 'og:title') ?? meta(html, 'title')
  let description = ''
  const desc = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/)
  if (desc) {
    try {
      description = JSON.parse(`"${desc[1]}"`)
    } catch {
      description = desc[1]
    }
  }

  let transcript = ''
  const track = html.match(/"captionTracks":\[\{"baseUrl":"([^"]+)"/)
  if (track) {
    try {
      const xml = await safeFetchText(JSON.parse(`"${track[1]}"`))
      transcript = decodeEntities(
        Array.from(xml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g))
          .map((m) => m[1])
          .join(' '),
      )
    } catch {
      transcript = ''
    }
  }

  const text = [description && `Video description:\n${description}`, transcript && `Transcript:\n${transcript}`]
    .filter(Boolean)
    .join('\n\n')
  return { title, text: text.slice(0, 24_000), kind: 'youtube', blocked: text.length < 80 }
}

export async function fetchLinkContent(url: string): Promise<LinkContent> {
  if (isYouTube(url)) return fetchYouTube(url)
  const html = await safeFetchText(url)
  const title = meta(html, 'og:title') ?? html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? null
  const text = htmlToText(html).slice(0, 24_000)
  return { title, text, kind: 'web', blocked: text.length < 200 }
}
