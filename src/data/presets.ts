// Starting points for the dials. Each sets the eight dimension weights; nothing else.
import type { MacroCategory } from '../types/index.ts';

export type PresetId = 'balanced' | 'physical' | 'institutional' | 'remote-worker' | 'young-family' | 'rights';

export interface Preset {
  id: PresetId;
  label: string;
  /** One line on what it puts first, shown under the label. */
  summary: string;
  weights: Record<MacroCategory, number>;
}

export const PRESETS: Preset[] = [
  {
    id: 'balanced',
    label: 'Balanced',
    summary: 'Every dimension at 50%.',
    weights: { safety: 50, governance: 50, rights: 50, economy: 50, health: 50, infrastructure: 50, climate: 50, environment: 50 },
  },
  {
    // Called "Physical" until 5 December 2026; the id stays, so ?preset=physical links still work
    id: 'physical',
    label: 'Fresh air and good weather',
    summary: 'Good weather, clean air and water, health and safety first.',
    weights: { safety: 80, governance: 20, rights: 20, economy: 30, health: 85, infrastructure: 80, climate: 100, environment: 95 },
  },
  {
    // Called "Institutional" until 5 December 2026, when it was all but the same as Rights and liberties; the id
    // stays, so ?preset=institutional links still work (docs/DECISIONS.md, 31)
    id: 'institutional',
    label: 'Rule of law',
    summary: 'Clean government, courts that work and safe streets first.',
    weights: { safety: 80, governance: 100, rights: 45, economy: 60, health: 50, infrastructure: 50, climate: 15, environment: 30 },
  },
  {
    id: 'remote-worker',
    label: 'Remote worker',
    summary: 'Broadband, weather, living costs and safety first.',
    weights: { safety: 80, governance: 45, rights: 40, economy: 80, health: 50, infrastructure: 100, climate: 95, environment: 40 },
  },
  {
    id: 'young-family',
    label: 'Young family',
    summary: 'Safety, health and schooling, clean air and water first.',
    weights: { safety: 100, governance: 60, rights: 55, economy: 80, health: 100, infrastructure: 80, climate: 60, environment: 90 },
  },
  {
    id: 'rights',
    label: 'Rights and liberties',
    summary: 'A free press, free elections and equal rights first.',
    weights: { safety: 45, governance: 60, rights: 100, economy: 40, health: 55, infrastructure: 30, climate: 20, environment: 45 },
  },
];

export const presetById = (id: string): Preset | undefined => PRESETS.find(p => p.id === id);

/** The preset whose weights these are exactly, if any. */
export function matchingPreset(macro: Record<MacroCategory, number>): Preset | undefined {
  return PRESETS.find(p => (Object.keys(p.weights) as MacroCategory[]).every(c => macro[c] === p.weights[c]));
}

/**
 * Weights at random, for "Shuffle the weights": each dimension 0 to 100 in the dials' steps of 5, never all zero and
 * never a preset's. `random` is Math.random in the app; the tests pass their own.
 */
export function randomWeights(random: () => number = Math.random): Record<MacroCategory, number> {
  const ids = Object.keys(PRESETS[0].weights) as MacroCategory[];
  const macro = Object.fromEntries(ids.map(c => [c, Math.round(random() * 20) * 5])) as Record<MacroCategory, number>;
  // All zero, or by chance a preset's: nudge the first dial a step
  if (ids.every(c => macro[c] === 0) || matchingPreset(macro)) macro[ids[0]] = macro[ids[0]] === 100 ? 95 : macro[ids[0]] + 5;
  return macro;
}
