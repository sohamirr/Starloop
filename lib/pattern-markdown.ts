import type { Pattern } from './pattern-types'

export function patternToMarkdown(p: Pattern): string {
  const lines = [
    `# ${p.title}`,
    '',
    `**Difficulty:** ${p.difficulty}  `,
    `**Yarn:** ${p.yarnWeight}  `,
    `**Hook:** ${p.hookSize}`,
    '',
    p.summary,
    '',
    '## Instructions',
    '',
    ...p.rows.map((r) => `- **${r.label}:** ${r.instruction} _(${r.stitchCount} sts)_${r.note ? ` — ${r.note}` : ''}`),
  ]
  if (p.notes.length) lines.push('', '## Notes', '', ...p.notes.map((n) => `- ${n}`))
  lines.push('', '_Decoded with StarLoop AI_')
  return lines.join('\n')
}
