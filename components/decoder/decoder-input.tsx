'use client'

import { useState } from 'react'
import { ImageIcon, Link2, Loader2, Sparkles, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type { DecodeRequest, Pattern } from '@/lib/pattern-types'
import { SAMPLE_PRESETS } from '@/lib/sample-patterns'
import { cn } from '@/lib/utils'
import { ImageDropzone } from './image-dropzone'

const XVA_EXAMPLE = `R1: MR 6X (6)
R2: 6V (12)
R3: (X, V)*6 (18)
R4: (2X, V)*6 (24)
R5-8: 24X (24)
R9: (2X, A)*6 (18)
R10: (X, A)*6 (12)
R11: 6A (6)`

interface DecoderInputProps {
  loading: boolean
  onDecode: (req: DecodeRequest) => void
  onPreset: (p: Pattern) => void
  activePresetTitle: string | null
}

export function DecoderInput({ loading, onDecode, onPreset, activePresetTitle }: DecoderInputProps) {
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [pasted, setPasted] = useState('')
  const [image, setImage] = useState<string | null>(null)

  const submitLabel = loading ? (
    <>
      <Loader2 className="animate-spin" aria-hidden="true" /> Decoding…
    </>
  ) : (
    <>
      <Sparkles aria-hidden="true" /> Decode pattern
    </>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <Tabs defaultValue="text" className="gap-4">
          <TabsList className="h-9! w-full bg-surface">
            <TabsTrigger value="text" className="data-active:bg-card!">
              <Type aria-hidden="true" />
              <span className="hidden sm:inline">Pattern / XVA</span>
              <span className="sm:hidden">Text</span>
            </TabsTrigger>
            <TabsTrigger value="link" className="data-active:bg-card!">
              <Link2 aria-hidden="true" />
              <span className="hidden sm:inline">YouTube / Link</span>
              <span className="sm:hidden">Link</span>
            </TabsTrigger>
            <TabsTrigger value="image" className="data-active:bg-card!">
              <ImageIcon aria-hidden="true" />
              <span className="hidden sm:inline">Chart Screenshot</span>
              <span className="sm:hidden">Chart</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text">
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (text.trim()) onDecode({ mode: 'text', text })
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="pattern-text">Pattern text or XVA shorthand</Label>
                <button
                  type="button"
                  onClick={() => setText(XVA_EXAMPLE)}
                  className="text-xs font-medium text-cyan underline-offset-4 hover:underline"
                >
                  Insert XVA example
                </button>
              </div>
              <Textarea
                id="pattern-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={'R1: MR 6X (6)\nR2: 6V (12)\nR3: (X, V)*6 (18)\n…or paste any written pattern'}
                className="min-h-48 resize-y bg-surface font-mono text-sm leading-relaxed"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <span className="font-mono text-foreground">X</span> sc ·{' '}
                <span className="font-mono text-foreground">V</span> inc ·{' '}
                <span className="font-mono text-foreground">A</span> dec ·{' '}
                <span className="font-mono text-foreground">T</span> hdc ·{' '}
                <span className="font-mono text-foreground">F</span> dc
              </p>
              <Button type="submit" disabled={loading || !text.trim()} className="h-10">
                {submitLabel}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="link">
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (url.trim()) onDecode({ mode: 'link', url: url.trim(), pastedText: pasted.trim() || undefined })
              }}
            >
              <Label htmlFor="pattern-url">YouTube or pattern blog URL</Label>
              <Input
                id="pattern-url"
                type="url"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
                className="h-10 bg-surface"
              />
              <Label htmlFor="pattern-pasted" className="text-muted-foreground">
                Transcript or pattern text (optional, used if the page blocks scraping)
              </Label>
              <Textarea
                id="pattern-pasted"
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                placeholder="Paste the written pattern or video transcript here…"
                className="min-h-24 resize-y bg-surface text-sm leading-relaxed"
              />
              <Button type="submit" disabled={loading || !url.trim()} className="h-10">
                {submitLabel}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="image">
            <div className="flex flex-col gap-3">
              <ImageDropzone value={image} onChange={setImage} />
              <Button
                type="button"
                disabled={loading || !image}
                className="h-10"
                onClick={() => image && onDecode({ mode: 'image', image })}
              >
                {submitLabel}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Instant sample presets</h2>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          {SAMPLE_PRESETS.map((preset) => {
            const active = activePresetTitle === preset.pattern.title
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPreset(preset.pattern)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-start gap-0.5 rounded-xl border bg-card px-3 py-2.5 text-left transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-ring',
                  active ? 'border-primary' : 'border-border',
                )}
              >
                <span className="text-sm font-medium">{preset.name}</span>
                <span className="text-xs text-muted-foreground">{preset.blurb}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
