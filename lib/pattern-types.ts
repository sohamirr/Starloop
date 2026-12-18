import { z } from 'zod'

export const DIFFICULTIES = ['Beginner', 'Easy', 'Intermediate', 'Advanced'] as const

export const patternRowSchema = z.object({
  label: z.string().describe('Row or round label, e.g. "Rnd 1" or "Row 4"'),
  instruction: z
    .string()
    .describe('Instruction in standard US crochet abbreviations: sc, inc, dec, dc, hdc, sl st, ch, MR, FO'),
  stitchCount: z.number().int().min(0).describe('Total stitches at the end of this row/round'),
  note: z.string().nullable().describe('Optional short tip for this row, or null'),
})

export const patternSchema = z.object({
  title: z.string(),
  difficulty: z.enum(DIFFICULTIES),
  yarnWeight: z.string().describe('e.g. "Worsted (4)" or "DK (3)"'),
  hookSize: z.string().describe('e.g. "4.0 mm (G-6)"'),
  summary: z.string().describe('One or two sentence description of the finished piece'),
  rows: z.array(patternRowSchema).min(1),
  notes: z.array(z.string()).describe('Finishing notes, assembly tips, or abbreviations used'),
})

export type PatternRow = z.infer<typeof patternRowSchema>
export type Pattern = z.infer<typeof patternSchema>
export type Difficulty = (typeof DIFFICULTIES)[number]

export type DecodeSource = 'ai' | 'preset' | 'fallback' | 'local-xva'

export interface DecodeResult {
  pattern: Pattern
  source: DecodeSource
  notice?: string
}

export type DecodeRequest =
  | { mode: 'text'; text: string }
  | { mode: 'link'; url: string; pastedText?: string }
  | { mode: 'image'; image: string }
