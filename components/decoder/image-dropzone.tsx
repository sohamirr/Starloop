'use client'

import { useId, useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const MAX_DIMENSION = 1600

/** Downscale to keep payloads under serverless body limits. */
async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.88)
}

interface ImageDropzoneProps {
  value: string | null
  onChange: (dataUrl: string | null) => void
  label?: string
  hint?: string
}

export function ImageDropzone({
  value,
  onChange,
  label = 'Drop a chart screenshot',
  hint = 'PNG, JPG, or WebP — symbol charts, diagrams, or photos of written patterns',
}: ImageDropzoneProps) {
  const inputId = useId()
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error('Image is too large (max 15 MB).')
      return
    }
    try {
      onChange(await fileToDataUrl(file))
    } catch {
      toast.error('Could not read that image.')
    }
  }

  if (value) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-border bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt="Uploaded chart preview" className="mx-auto max-h-64 w-auto object-contain" />
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-background/90 text-foreground ring-1 ring-border hover:bg-background"
        >
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">Remove image</span>
        </button>
      </div>
    )
  }

  return (
    <label
      htmlFor={inputId}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFile(e.dataTransfer.files[0])
      }}
      className={cn(
        'flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-surface px-4 py-8 text-center transition-colors focus-within:outline-2 focus-within:outline-ring',
        dragging ? 'border-primary bg-primary/10' : 'border-input hover:border-primary/60',
      )}
    >
      <UploadCloud className="size-6 text-primary" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs leading-relaxed text-muted-foreground text-pretty">or click to browse · {hint}</span>
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </label>
  )
}
