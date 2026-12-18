import type { Pattern } from './pattern-types'

export interface SamplePreset {
  id: string
  name: string
  blurb: string
  pattern: Pattern
}

const flower: Pattern = {
  title: 'Layered Petal Flower',
  difficulty: 'Easy',
  yarnWeight: 'DK (3) cotton',
  hookSize: '3.5 mm (E-4)',
  summary:
    'A two-layer flower worked from a magic ring: a tight center, five rounded front petals, and five larger back petals that peek out between them.',
  rows: [
    { label: 'Rnd 1', instruction: 'MR, 6 sc in ring, sl st to first sc to join.', stitchCount: 6, note: 'Pull the ring tight before joining.' },
    { label: 'Rnd 2', instruction: 'ch 1, inc in each st around, sl st to join.', stitchCount: 12, note: null },
    { label: 'Rnd 3', instruction: 'ch 1, *sc 1, inc* repeat 6 times, sl st to join.', stitchCount: 18, note: null },
    { label: 'Rnd 4', instruction: '*ch 3, skip 2 sts, sl st in next st* repeat 6 times — creates 6 back loops for the inner petals.', stitchCount: 6, note: 'Count ch-3 spaces, not stitches.' },
    { label: 'Rnd 5', instruction: 'In each ch-3 space work (sl st, ch 1, hdc, 3 dc, hdc, ch 1, sl st).', stitchCount: 6, note: 'Front layer: 6 petals.' },
    { label: 'Rnd 6', instruction: 'Working behind petals, *ch 4, sl st around post of next Rnd 3 sl st* repeat 6 times.', stitchCount: 6, note: 'Fold front petals forward to see the posts.' },
    { label: 'Rnd 7', instruction: 'In each ch-4 space work (sl st, ch 1, hdc, 5 dc, hdc, ch 1, sl st). FO and weave in ends.', stitchCount: 6, note: 'Back layer: 6 larger petals.' },
  ],
  notes: [
    'Use a contrasting color for Rnds 1–3 for a bold center.',
    'Block lightly with steam to open the petals.',
  ],
}

const coaster: Pattern = {
  title: 'Classic Granny Motif Coaster',
  difficulty: 'Beginner',
  yarnWeight: 'Worsted (4) cotton',
  hookSize: '5.0 mm (H-8)',
  summary:
    'A flat round coaster worked with even radial increases, finished with a crisp sc border so it lies perfectly flat.',
  rows: [
    { label: 'Rnd 1', instruction: 'MR, ch 3 (counts as dc), 11 dc in ring, sl st to top of ch-3.', stitchCount: 12, note: null },
    { label: 'Rnd 2', instruction: 'ch 3, dc in same st, 2 dc in each st around, sl st to join.', stitchCount: 24, note: null },
    { label: 'Rnd 3', instruction: 'ch 3, 2 dc in next st, *dc 1, 2 dc in next* repeat around, sl st to join.', stitchCount: 36, note: null },
    { label: 'Rnd 4', instruction: 'ch 3, dc 1, 2 dc in next, *dc 2, 2 dc in next* repeat around, sl st to join.', stitchCount: 48, note: 'Stagger increases if the coaster starts to look hexagonal.' },
    { label: 'Rnd 5', instruction: 'ch 1, *sc 3, inc* repeat 12 times, sl st to join.', stitchCount: 60, note: null },
    { label: 'Rnd 6', instruction: 'ch 1, sc in each st around, sl st to join. FO and weave in ends.', stitchCount: 60, note: 'Border round — no increases.' },
  ],
  notes: ['Finished size about 4 in / 10 cm.', 'Rule of thumb: each dc round adds 12 stitches.'],
}

const sphere: Pattern = {
  title: 'Basic Amigurumi Sphere',
  difficulty: 'Beginner',
  yarnWeight: 'Worsted (4) acrylic',
  hookSize: '3.5 mm (E-4)',
  summary:
    'The foundation of almost every amigurumi: a smooth ball worked in continuous spirals with a classic 6-stitch increase and decrease progression.',
  rows: [
    { label: 'Rnd 1', instruction: 'MR, 6 sc in ring.', stitchCount: 6, note: 'Work in continuous spiral — use a stitch marker.' },
    { label: 'Rnd 2', instruction: 'inc in each st around.', stitchCount: 12, note: null },
    { label: 'Rnd 3', instruction: '*sc 1, inc* repeat 6 times.', stitchCount: 18, note: null },
    { label: 'Rnd 4', instruction: '*sc 2, inc* repeat 6 times.', stitchCount: 24, note: null },
    { label: 'Rnd 5', instruction: '*sc 3, inc* repeat 6 times.', stitchCount: 30, note: null },
    { label: 'Rnd 6–10', instruction: 'sc in each st around (5 rounds).', stitchCount: 30, note: 'Even rounds form the equator.' },
    { label: 'Rnd 11', instruction: '*sc 3, dec* repeat 6 times.', stitchCount: 24, note: 'Use invisible decreases for a smoother finish.' },
    { label: 'Rnd 12', instruction: '*sc 2, dec* repeat 6 times.', stitchCount: 18, note: 'Begin stuffing firmly now.' },
    { label: 'Rnd 13', instruction: '*sc 1, dec* repeat 6 times.', stitchCount: 12, note: null },
    { label: 'Rnd 14', instruction: 'dec 6 times. FO, thread tail through front loops and pull closed.', stitchCount: 6, note: null },
  ],
  notes: ['Finished diameter about 2.5 in / 6 cm.', 'Always work in the same direction so the spiral stays even.'],
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  { id: 'flower', name: 'Flower', blurb: 'Layered petals · magic ring', pattern: flower },
  { id: 'coaster', name: 'Coaster / Granny Motif', blurb: 'Radial increases', pattern: coaster },
  { id: 'sphere', name: 'Basic Amigurumi Sphere', blurb: '6 sc · inc · dec', pattern: sphere },
]

export function pickFallbackPattern(hint: string): Pattern {
  const h = hint.toLowerCase()
  if (/(flower|petal|bloom|daisy|rose)/.test(h)) return flower
  if (/(coaster|granny|motif|square|doily|mandala|circle)/.test(h)) return coaster
  return sphere
}
