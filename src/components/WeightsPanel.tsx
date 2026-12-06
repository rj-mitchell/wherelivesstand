// "Your weights": the presets, the eight dimension dials and, when switched on, a dial for each indicator.
import React, { useState } from 'react';
import type { IndicatorMeta, MacroCategory, MacroCategoryConfig } from '../types';
import { PRESETS, matchingPreset } from '../data/presets';
import { Icon } from './Icon';

interface Props {
  categories: MacroCategoryConfig[];
  indicators: IndicatorMeta[];
  macro: Record<MacroCategory, number>;
  sub: Record<string, number>;
  onMacro: (cat: MacroCategory, value: number) => void;
  onPreset: (weights: Record<MacroCategory, number>) => void;
  onSub: (id: string, value: number) => void;
  onReset: () => void;
  /** Sets the dials at random ("Shuffle the weights"), and returns the weights it set. */
  onShuffle: () => Record<MacroCategory, number>;
}

const Dial: React.FC<{
  id: string;
  label: React.ReactNode;
  value: number;
  onChange: (v: number) => void;
  small?: boolean;
  /** Put before the label: the dimension's button for showing its indicators. */
  before?: React.ReactNode;
}> = ({ id, label, value, onChange, small, before }) => (
  <div className={small ? 'py-0.5' : undefined}>
    <div className="flex items-center justify-between gap-2 min-h-6">
      <span className="flex items-center gap-0.5 min-w-0">
        {before}
        <label htmlFor={id} className={small ? 'text-sm' : 'text-sm font-semibold truncate'}>
          {label}
        </label>
      </span>
      <output htmlFor={id} className="num text-sm text-muted min-w-[3ch] text-right">
        {value}%
      </output>
    </div>
    <input
      id={id}
      type="range"
      min={0}
      max={100}
      step={5}
      value={value}
      aria-valuetext={`${value} per cent`}
      onChange={e => onChange(Number(e.target.value))}
      style={{ ['--fill' as string]: `${value}%` }}
    />
  </div>
);

// Compact, so that at a laptop's height the whole panel sits beside the map without scrolling while no
// dimension is open (docs/DECISIONS.md): no introduction, the presets three to a row, and each
// dimension's indicators behind a small button beside its name. Beside the map it is as tall as the map, its
// dimensions spread evenly (App.tsx gives it the height), so its foot lines up with the map's.
export const WeightsPanel: React.FC<Props> = ({ categories, indicators, macro, sub, onMacro, onPreset, onSub, onReset, onShuffle }) => {
  const [open, setOpen] = useState<MacroCategory | null>(null);
  const preset = matchingPreset(macro);
  // The weights the last shuffle set: its note stays while the dials are as it left them
  const [shuffled, setShuffled] = useState<string | null>(null);
  const key = (m: Record<MacroCategory, number>) => categories.map(c => m[c.id]).join('-');
  const showShuffled = shuffled !== null && shuffled === key(macro);

  return (
    <section id="weights" aria-labelledby="weights-title" tabIndex={-1} className="font-sans flex-1 flex flex-col scroll-mt-4 outline-hidden">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="weights-title" className="text-lg">
          Your weights
        </h2>
        <button type="button" onClick={onReset} className="press inline-flex items-center gap-1 text-sm text-heather hover:text-ink active:text-ink cursor-pointer min-h-(--wts-target-min) pointer-coarse:min-h-(--wts-target)">
          <Icon name="reset" className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <fieldset className="mt-1.5">
        <legend className="wts-visually-hidden">Start from a preset</legend>
        <div className="grid grid-cols-[repeat(3,auto)] gap-1">
          {PRESETS.map(p => {
            const on = preset?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                title={p.summary}
                onClick={() => onPreset({ ...p.weights })}
                className={`press min-h-7 pointer-coarse:min-h-(--wts-target) px-1.5 py-0.5 text-[0.8125rem] leading-tight [text-wrap:balance] border cursor-pointer ${on ? 'bg-heather text-on-heather border-heather font-semibold' : 'bg-page border-rule hover:border-heather'}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <p className="wts-visually-hidden" aria-live="polite">
          {preset ? `${preset.label}. ${preset.summary}` : showShuffled ? '' : 'Your own weights. No preset matches the dials.'}
        </p>
      </fieldset>

      {/* Weights at random, to show how much the order depends on them. Nothing moves but the dials, and the address
          holds the weights as for any other (src/lib/url.ts) */}
      <div className="mt-1.5">
        <button
          type="button"
          onClick={() => setShuffled(key(onShuffle()))}
          className="press inline-flex items-center gap-1.5 text-sm text-heather hover:text-ink active:text-ink cursor-pointer min-h-(--wts-target-min) pointer-coarse:min-h-(--wts-target)"
        >
          <Icon name="shuffle" className="w-4 h-4" />
          Shuffle the weights
        </button>
        <p role="status" className="text-sm text-muted">
          {showShuffled ? (
            <>
              Random weights, not a recommendation. <a href="#rankings">See how far the order moves.</a>
            </>
          ) : null}
        </p>
      </div>

      <div className="mt-2 border-t border-rule flex-1 flex flex-col justify-around">
        {categories.map(cat => {
          const inCat = indicators.filter(i => i.category === cat.id);
          const expanded = open === cat.id;
          // 24 pixels square with a mouse, as beside the map on a computer; 44 on a touch screen (decision 38)
          const toggle = (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`w-${cat.id}-more`}
              aria-label={`${expanded ? 'Hide' : 'Show'} the ${inCat.length} ${inCat.length === 1 ? 'indicator' : 'indicators'} in ${cat.name}`}
              title={`${expanded ? 'Hide' : 'Show'} its ${inCat.length} ${inCat.length === 1 ? 'indicator' : 'indicators'}`}
              onClick={() => setOpen(expanded ? null : cat.id)}
              className="shrink-0 inline-flex items-center justify-center w-6 h-6 -ml-1 pointer-coarse:w-(--wts-target) pointer-coarse:h-(--wts-target) pointer-coarse:-ml-3 text-heather hover:text-ink cursor-pointer"
            >
              <Icon name="chevron" className={`w-3.5 h-3.5 motion-safe:transition-transform ${expanded ? 'rotate-90' : ''}`} />
            </button>
          );
          return (
            <div key={cat.id} className="border-b border-faint">
              <Dial id={`w-${cat.id}`} label={cat.name} value={macro[cat.id]} onChange={v => onMacro(cat.id, v)} before={toggle} />
              {/* Its contents only while open, which keeps the static HTML (prerender.tsx) small */}
              <div id={`w-${cat.id}-more`} hidden={!expanded} className="pb-2">
                {expanded && (
                  <>
                    <p className="text-sm text-muted">{cat.description}</p>
                    {/* a dial for each indicator: moving one weights the indicators separately (App.tsx) */}
                    <ul className="mt-1.5 space-y-0.5">
                      {inCat.map(ind => (
                        <li key={ind.id} className="pl-5" title={ind.source}>
                          <Dial id={`s-${ind.id}`} small label={ind.name} value={sub[ind.id] ?? 50} onChange={v => onSub(ind.id, v)} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
};
