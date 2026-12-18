'use client'

import { Grid3x3, ScrollText } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PatternDecoder } from '@/components/decoder/pattern-decoder'
import { TapestryStudio } from '@/components/tapestry/tapestry-studio'
import { Wordmark } from '@/components/wordmark'

export function StudioShell() {
  return (
    <Tabs defaultValue="decoder" className="min-h-dvh gap-0">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <Wordmark />
          <TabsList className="h-10! w-full bg-card p-1 sm:w-auto">
            <TabsTrigger value="decoder" className="px-3 data-active:bg-primary! data-active:text-primary-foreground!">
              <ScrollText aria-hidden="true" />
              Pattern Decoder
            </TabsTrigger>
            <TabsTrigger value="tapestry" className="px-3 data-active:bg-primary! data-active:text-primary-foreground!">
              <Grid3x3 aria-hidden="true" />
              Tapestry Grid Studio
            </TabsTrigger>
          </TabsList>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">
        <TabsContent value="decoder">
          <PatternDecoder />
        </TabsContent>
        <TabsContent value="tapestry">
          <TapestryStudio />
        </TabsContent>
      </main>
    </Tabs>
  )
}
