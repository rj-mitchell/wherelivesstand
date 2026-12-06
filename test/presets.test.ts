// The presets and "Shuffle the weights" (src/data/presets.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, presetById, matchingPreset, randomWeights } from '../src/data/presets.ts';
import { CATEGORY_ORDER } from '../src/lib/scoring.ts';

test('the renamed presets keep their ids, so old links still work', () => {
  assert.equal(presetById('physical')?.label, 'Fresh air and good weather');
  assert.equal(presetById('institutional')?.label, 'Rule of law');
  assert.equal(presetById('rights')?.label, 'Rights and liberties');
  assert.deepEqual(PRESETS.map(p => p.id), ['balanced', 'physical', 'institutional', 'remote-worker', 'young-family', 'rights']);
});

test('Rule of law and Rights and liberties put different things first', () => {
  const law = presetById('institutional')!.weights;
  const rights = presetById('rights')!.weights;
  const top = (w: typeof law) => CATEGORY_ORDER.reduce((a, b) => (w[b] > w[a] ? b : a));
  assert.equal(top(law), 'governance');
  assert.equal(top(rights), 'rights');
  // far apart: before 5 December 2026 both put rights (100) and governance (95) first
  const distance = CATEGORY_ORDER.reduce((sum, c) => sum + Math.abs(law[c] - rights[c]), 0);
  assert.ok(distance >= 150, `only ${distance} points apart`);
  assert.notEqual(presetById('institutional')!.summary, presetById('rights')!.summary);
});

test('the shuffle sets every dial from 0 to 100 in steps of 5, never all zero and never a preset', () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 2000; i++) {
    const w = randomWeights(random);
    assert.deepEqual(Object.keys(w).sort(), [...CATEGORY_ORDER].sort());
    for (const c of CATEGORY_ORDER) assert.ok(w[c] >= 0 && w[c] <= 100 && w[c] % 5 === 0, `${c}: ${w[c]}`);
    assert.ok(CATEGORY_ORDER.some(c => w[c] > 0));
    assert.equal(matchingPreset(w), undefined);
  }
  // even if chance gives all zeros, or a preset's own weights
  assert.ok(CATEGORY_ORDER.some(c => randomWeights(() => 0)[c] > 0));
  assert.equal(matchingPreset(randomWeights(() => 0.5)), undefined);
});
