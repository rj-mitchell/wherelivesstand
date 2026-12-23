// A country's dossier: its score and rank under the current weights, what lifts and holds back that
// score, its eight dimensions, every indicator with its value, year, rank and publisher, key facts, and the
// countries either side of it in the rankings. Its title is the page's h1: it is open only on /country/ addresses.
import React, { useState } from 'react';
import type { ComputedCountry, IndicatorMeta, MacroCategory, MacroCategoryConfig } from '../types';
import { Dialog } from './Dialog';
import { Link } from '../lib/nav';
import { MIN_INDICATORS, ordinal } from '../lib/scoring';
import { Spine } from './family/Spine';
import { unPageHref } from '../data/unPages';
import { INDICATOR_CRITIQUES } from '../data/indexBiases';
import type { SummaryPart } from '../lib/summary';
import { shownRegion } from '../data/regions';

interface Props {
  country: ComputedCountry;
  rankedCount: number;
  categories: MacroCategoryConfig[];
  indicators: IndicatorMeta[];
  macro: Record<MacroCategory, number>;
  /** The weights are the balanced ones, every dimension at 50%, as a plain link to the page shows them. */
  balanced: boolean;
  /** The ranked countries just above and just below it, under the same weights. */
  neighbours: { above?: ComputedCountry; below?: ComputedCountry };
  /** The sentences at the top of the page, written from its figures under the same weights (src/lib/summary.ts). */
  summary: SummaryPart[];
  hrefFor: (iso3: string) => string;
  mapHref: string;
  compareHref: string;
  still?: boolean;
  onClose: () => void;
}

const KINDS: Record<number, string> = {
  1: 'Measured counts and rates',
  2: 'Composite indices',
  3: 'Expert assessments',
  4: 'Derived from measurements',
};

// Where Countries Stand's cloth, for its spine beside the link to a place's page there (src/data/unPages.ts)
const COUNTRIES_CLOTH = '#1F5F8B';

// Each index's one-line caveat from Behind the rankings, shown under its name so that a screenshot of the row carries it
// (the charity's research plan of 8 December 2026, V6; docs/DECISIONS.md, 45)
const CAVEAT: Record<string, string> = Object.fromEntries(INDICATOR_CRITIQUES.map(c => [c.id, c.caveat]));

// The publishers whose files give their own rank, by the name the page gives them (docs/DECISIONS.md, 39)
const OWN_RANK: Record<string, string> = { rsf_press_freedom: 'RSF', ti_cpi: 'Transparency International', global_peace_index: 'IEP' };

export const CountryDossier: React.FC<Props> = ({
  country: c,
  rankedCount,
  categories,
  indicators,
  macro,
  balanced,
  neighbours,
  summary,
  hrefFor,
  mapHref,
  compareHref,
  still,
  onClose,
}) => {
  const [kind, setKind] = useState<number | 'all'>('all');
  const ranked = c.rank != null && c.compositeScore != null;
  const unHref = unPageHref(c.iso3);
  const shown = indicators.filter(i => kind === 'all' || i.tier === kind);
  const { above, below } = neighbours;
  const place = (n: ComputedCountry) => (
    <>
      <Link href={hrefFor(n.iso3)}>{n.name}</Link>, {ordinal(n.rank!)}
    </>
  );

  return (
    <Dialog labelledBy="dossier-title" onClose={onClose} closeHref={mapHref} variant="sheet" closeLabel="Close the dossier" still={still}>
      {/* data-scroll: the static HTML's scroll position is carried over when the app takes over (main.tsx) */}
      <div className="flex-1 overflow-y-auto" data-scroll="dossier">
        {/* A div: inside the dialog a header element would be read as a second banner landmark */}
        <div className="px-5 sm:px-7 pt-4 pb-5 border-b border-rule">
          <h1 id="dossier-title" tabIndex={-1} className="text-3xl outline-hidden">
            {c.name}
            <span className="wts-visually-hidden">: </span>
            <span className="block mt-1 font-sans text-lg font-normal text-muted">Quality of life</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            {shownRegion(c)}, country code <abbr title="ISO 3166 country code" className="no-underline">{c.iso3}</abbr>
          </p>
          {/* Its own opening, before the figures, so that the page doesn't start like every other (docs/DECISIONS.md, 47) */}
          <p id="dossier-summary" className="mt-3">
            {summary.map((part, i) => (typeof part === 'string' ? part : <Link key={i} href={hrefFor(part.iso3)}>{part.name}</Link>))}
          </p>
          {ranked ? (
            <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-2">
              <p>
                <span className="block text-sm text-muted">Overall score</span>
                <span className="num text-3xl font-semibold">{c.compositeScore!.toFixed(1)}</span>
                <span className="text-muted"> / 100</span>
              </p>
              <p>
                <span className="block text-sm text-muted">Rank</span>
                <span className="num text-3xl font-semibold">{c.rank}</span>
                <span className="text-muted"> of {rankedCount}</span>
              </p>
              {/* How many of the indicators cover it, so a country ranked on few of them is plain (docs/DECISIONS.md, 39) */}
              {c.coverage && (
                <p>
                  <span className="block text-sm text-muted">Indicators</span>
                  <span className="num text-3xl font-semibold">{c.coverage.split('/')[0]}</span>
                  <span className="text-muted"> of {c.coverage.split('/')[1]}</span>
                </p>
              )}
              <p className="text-sm text-muted basis-full">
                {balanced
                  ? 'Under the balanced weights, every dimension at 50%, where the site starts. Set your own weights and these figures change.'
                  : 'Under the weights you have set. Change them and these figures change.'}
              </p>
            </div>
          ) : (
            <p className="mt-4">
              Not ranked. {c.rawFacts?.note ?? 'Too few of the indices cover it.'}
            </p>
          )}
          {c.rawFacts?.dataNote && <p className="mt-4">{c.rawFacts.dataNote}</p>}
          <div className="mt-4 flex flex-wrap gap-2 no-print">
            <Link href={compareHref} className="wts-button">
              Compare with another country
            </Link>
          </div>
        </div>

        <div className="px-5 sm:px-7 py-6 space-y-9">
          {ranked && (
            <section aria-labelledby="standouts-title">
              <h2 id="standouts-title" className="text-xl">
                Where it stands out
              </h2>
              <p className="text-sm text-muted mt-1">
                The indicators that lift its score most and hold it back most, given its rank on each among the countries ranked here and how much
                each counts under {balanced ? 'the balanced weights' : 'your weights'}.
              </p>
              <div className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { title: 'Lifts its score most', facts: c.activeStrengths },
                  { title: 'Holds it back most', facts: c.activeWeaknesses },
                ].map(group => (
                  <div key={group.title}>
                    <h3 className="font-sans text-base border-b border-rule pb-1">{group.title}</h3>
                    {group.facts.length === 0 ? (
                      <p className="text-sm text-muted mt-2">Nothing under these weights.</p>
                    ) : (
                      <ul className="mt-1">
                        {group.facts.map(f => (
                          <li key={f.indicatorId} className="py-2 border-b border-faint">
                            <p className="flex justify-between gap-3">
                              <span className="font-semibold">{f.indicatorName}</span>
                              <span className="num whitespace-nowrap">{f.badgeText}</span>
                            </p>
                            <p className="text-sm text-muted">{f.explanation}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {c.hasData !== false && (
            <section aria-labelledby="dims-title">
              <h2 id="dims-title" className="text-xl">
                Dimensions
              </h2>
              {/* On a phone each row is a grid, the bar the whole width under the name and its figures (decision 38) */}
              <table className="mt-3 w-full text-sm border-collapse [&_tr]:max-sm:grid [&_tr]:max-sm:grid-cols-[1fr_3.5rem_5.5rem_3.75rem] [&_tr]:max-sm:items-baseline">
                <caption className="wts-visually-hidden">Dimension scores, ranks and your weights for {c.name}</caption>
                <thead>
                  <tr className="border-b border-ink text-left">
                    <th scope="col" className="py-1.5 pr-2 font-semibold">Dimension</th>
                    <th scope="col" className="py-1.5 px-2 font-semibold w-[38%] max-sm:w-auto max-sm:col-span-4 max-sm:row-start-2 max-sm:p-0"><span className="wts-visually-hidden">Bar</span></th>
                    <th scope="col" className="py-1.5 px-2 font-semibold text-right">Score</th>
                    <th scope="col" className="py-1.5 px-2 font-semibold text-right">Rank</th>
                    <th scope="col" className="py-1.5 pl-2 font-semibold text-right">Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => {
                    const v = c.dimensions[cat.id];
                    const r = c.dimensionRanks?.[cat.id];
                    return (
                      <tr key={cat.id} className="border-b border-faint">
                        <th scope="row" className="py-1.5 pr-2 text-left font-normal">{cat.name}</th>
                        <td className="py-1.5 px-2 max-sm:col-span-4 max-sm:row-start-2 max-sm:pt-0 max-sm:pb-2 max-sm:px-0" aria-hidden="true">
                          {/* Drawn in SVG rather than sized with a style, which the static HTML could not carry (prerender.tsx) */}
                          <svg className="keep-colours block w-full h-2" focusable="false">
                            <rect width="100%" height="100%" className="fill-faint" />
                            <rect width={`${v ?? 0}%`} height="100%" className="fill-heather" />
                          </svg>
                        </td>
                        <td className="py-1.5 px-2 text-right num font-semibold">{v != null ? v.toFixed(1) : <span className="text-muted font-normal">n/a</span>}</td>
                        <td className="py-1.5 px-2 text-right num whitespace-nowrap">{r ? `${r.rank} of ${r.total}` : ''}</td>
                        <td className="py-1.5 pl-2 text-right num text-muted">{macro[cat.id]}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {categories.some(cat => c.dimensions[cat.id] == null) && (
                <p className="text-sm text-muted mt-2">n/a: fewer than half of that dimension’s indicators cover {c.name}, so it is left out of the overall score.</p>
              )}
            </section>
          )}

          <section aria-labelledby="inds-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="inds-title" className="text-xl">
                Every indicator
              </h2>
              <div className="no-print">
                <label htmlFor="ind-kind" className="wts-label text-sm">
                  Show
                </label>
                <select id="ind-kind" value={kind} onChange={e => setKind(e.target.value === 'all' ? 'all' : Number(e.target.value))} className="wts-field w-60">
                  <option value="all">Every kind ({indicators.length})</option>
                  {[1, 2, 3, 4].map(t => (
                    <option key={t} value={t}>
                      {KINDS[t]} ({indicators.filter(i => i.tier === t).length})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* The rows' styles are set once on the table rather than on every cell, which keeps each country's static
                page (prerender.tsx) small */}
            <table className="mt-3 w-full text-sm border-collapse [&_tbody_tr+tr]:border-b [&_tbody_tr+tr]:border-faint [&_tbody_tr+tr]:align-top [&_tbody_tr+tr>*]:py-2 [&_tbody_th[scope=row]]:pr-2 [&_tbody_th[scope=row]]:text-left [&_tbody_th[scope=row]]:font-normal [&_tbody_td]:pl-2 [&_tbody_td:not(:last-child)]:pr-2 [&_tbody_td]:text-right [&_tbody_td]:tabular-nums [&_tbody_td:last-child]:whitespace-nowrap">
              <caption className="wts-visually-hidden">Each indicator for {c.name}: its published value and year, its score out of 100, and its rank among the {rankedCount} countries ranked here, with the publisher’s own rank where it gives one</caption>
              <thead>
                <tr className="border-b border-ink text-left">
                  <th scope="col" className="py-1.5 pr-2 font-semibold">Indicator and publisher</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold text-right">Value</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold text-right">Score</th>
                  <th scope="col" className="py-1.5 pl-2 font-semibold text-right">Rank here</th>
                </tr>
              </thead>
              {categories.map(cat => {
                const rows = shown.filter(i => i.category === cat.id);
                if (rows.length === 0) return null;
                return (
                  <tbody key={cat.id}>
                    <tr>
                      <th scope="rowgroup" colSpan={4} className="pt-4 pb-1 text-left font-semibold border-b border-rule">
                        {cat.name}
                      </th>
                    </tr>
                    {rows.map(ind => {
                      const v = c.indicators[ind.id];
                      return (
                        <tr key={ind.id}>
                          <th scope="row">
                            <span className="font-semibold">{ind.name}</span>
                            <span className="block text-muted">
                              {ind.sourceUrl ? (
                                <a href={ind.sourceUrl} data-wts-conversion="source_opened">
                                  {ind.source}
                                </a>
                              ) : (
                                ind.source
                              )}
                            </span>
                            {CAVEAT[ind.id] && <span className="block text-muted mt-0.5">{CAVEAT[ind.id]}</span>}
                          </th>
                          <td>
                            {v?.formatted ?? <span className="text-muted">No figure</span>}
                            {/* The publisher's figure reads the other way from the score beside it (decision 38) */}
                            {v && ind.inverted && <span className="block text-muted">lower is better</span>}
                            {/* The publisher's uncertainty interval for a modelled figure (decision 45) */}
                            {v?.formattedInterval && <span className="block text-muted whitespace-normal">likely range {v.formattedInterval}</span>}
                          </td>
                          <td className="font-semibold">{v?.score != null ? Math.round(v.score) : ''}</td>
                          <td>
                            {v?.rank != null ? `${v.rank} of ${v.total}` : ''}
                            {v?.publisher_rank != null && (
                              <span className="block text-muted whitespace-normal">
                                {OWN_RANK[ind.id] ?? ind.source}’s own rank: {v.publisher_rank} of {v.publisher_of}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                );
              })}
            </table>
            <p className="text-sm text-muted mt-2">
              Score: the published value rescaled from 0 (2.5th percentile of countries) to 100 (97.5th), flipped where
              lower is better. Rank here: its rank among the {rankedCount} countries ranked here that the publisher covers,
              not the publisher’s own rank, which counts every country and territory it covers
              {ranked ? '' : `; ${c.name} is not ranked, so its figures have no rank here`}. See the <Link href="/method">methodology</Link>.
              {c.coverage && <> {c.name} is covered by {c.coverage.replace('/', ' of ')} indicators.</>}
              {indicators.some(i => c.indicators[i.id]?.formattedInterval) && (
                <> Likely range: for a modelled figure, the range within which its publisher puts the true value, where it
                  gives one.</>
              )}
            </p>
          </section>

          {c.rawFacts?.keyFacts && c.rawFacts.keyFacts.length > 0 && (
            <section aria-labelledby="facts-title">
              {/* The climate behind the three weather and climate scores; the indicators' own figures are in the table above */}
              <h2 id="facts-title" className="text-xl">
                Climate where people live
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 text-sm">
                {c.rawFacts.keyFacts.map(f => (
                  <div key={f.label} className="py-1.5 border-b border-faint">
                    <dt className="text-muted">{f.label}</dt>
                    <dd className="num font-semibold m-0">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm text-muted mt-2">
                Averages for 1991 to 2020 where the country’s people live, weighted by population (WorldClim and CRU TS climate, GHS-POP population).
              </p>
            </section>
          )}

          <section aria-labelledby="more-title" className="border-t border-rule pt-5 no-print">
            <h2 id="more-title" className="text-lg">
              More on {c.name}
            </h2>
            <ul className="mt-2 space-y-2 text-sm">
              {ranked ? (
                (above || below) && (
                  <li>
                    {above && below ? (
                      <>
                        Either side of it in the rankings: {place(above)}, and {place(below)}.
                      </>
                    ) : above ? (
                      <>Just above it in the rankings: {place(above)}.</>
                    ) : (
                      <>Just below it in the rankings: {place(below!)}.</>
                    )}
                  </li>
                )
              ) : (
                <li>
                  It has no place in <Link href={mapHref}>the rankings</Link> of {rankedCount} countries, which need at
                  least {MIN_INDICATORS} of the {indicators.length} indicators each.
                </li>
              )}
              <li>
                <Link href="/method">Methodology</Link>: how the scores are worked out, and the publisher, years and
                coverage of every indicator.
              </li>
              <li>
                <Link href="/behind-the-rankings">Behind the rankings</Link>: the limits of these indices, and why some
                results look wrong.
              </li>
              {unHref && (
                <li className="flex items-center gap-2">
                  <Spine cloth={COUNTRIES_CLOTH} className="w-6 h-6" />
                  <span>
                    <a href={unHref}>Its statements and votes at the United Nations</a>, on Where Countries Stand, a
                    sister site.
                  </span>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </Dialog>
  );
};
