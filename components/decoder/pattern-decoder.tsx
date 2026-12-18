'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import type { DecodeRequest, DecodeResult } from '@/lib/pattern-types'
import { SAMPLE_PRESETS } from '@/lib/sample-patterns'
import { DecoderInput } from './decoder-input'
import { PatternOutput } from './pattern-output'

export function PatternDecoder() {
  const [result, setResult] = useState<DecodeResult>({ pattern: SAMPLE_PRESETS[0].pattern, source: 'preset' })
  const [resultKey, setResultKey] = useState(0)
  const [loading, setLoading] = useState(false)

  function show(next: DecodeResult) {
    setResult(next)
    setResultKey((k) => k + 1)
  }

  async function decode(request: DecodeRequest) {
    setLoading(true)
    try {
      const res = await fetch('/api/decode', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(request),
      })
      const data = (await res.json()) as DecodeResult | { error: string }
      if (!res.ok || 'error' in data) {
        toast.error('error' in data ? data.error : 'Decoding failed.')
        return
      }
      show(data)
      if (data.source === 'ai') toast.success('Pattern decoded')
    } catch {
      toast.error('Network error — please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section aria-labelledby="decoder-heading" className="flex flex-col gap-4 print:hidden">
        <div className="flex flex-col gap-1">
          <h1 id="decoder-heading" className="text-2xl font-semibold tracking-tight text-balance">
            Pattern Decoder
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
            Turn messy pattern text, XVA shorthand, links, or chart screenshots into clean US stitch notation.
          </p>
        </div>
        <DecoderInput
          loading={loading}
          onDecode={decode}
          onPreset={(pattern) => show({ pattern, source: 'preset' })}
          activePresetTitle={result.source === 'preset' ? result.pattern.title : null}
        />
      </section>

      <PatternOutput key={resultKey} result={result} loading={loading} />
    </div>
  )
}
