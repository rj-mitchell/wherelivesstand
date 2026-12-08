// Behind the rankings: the traps in combining indices, results that look wrong and the reasons, the strengths
// and blind spots of every index, and the case for leaving the weights to the reader. The commentary is in
// src/data/indexBiases.ts; its quoted figures are checked by test/critique.test.ts.
import React, { useMemo, useState } from 'react';
import type { IndicatorMeta, MacroCategoryConfig } from '../types';
import { MACRO_THEMES, INDICATOR_CRITIQUES, COUNTRY_ANOMALIES, THREE_MEASURES } from '../data/indexBiases';
import measures from '../data/measures.json';
import { Link } from '../lib/nav';
import { Page } from './Page';
import { Icon } from '../components/Icon';

interface Props {
  categories: MacroCategoryConfig[];
  indicators: IndicatorMeta[];
  hrefFor: (iso3: string) => string;
  mapHref: string;
}

const KIND: Record<number, string> = {
  1: 'Measured counts and rates',
  2: 'Composite index',
  3: 'Expert assessment',
  4: 'Derived from measurements',
};

export const BehindTheRankings: React.FC<Props> = ({ categories, indicators, hrefFor, mapHref }) => {
  const [cat, setCat] = useState('all');
  const [risk, setRisk] = useState('all');
  const [q, setQ] = useState('');
  const meta = useMemo(() => new Map(indicators.map(i => [i.id, i])), [indicators]);
  const critiques = INDICATOR_CRITIQUES.flatMap(c => (meta.get(c.id) ? [{ ...c, meta: meta.get(c.id)! }] : []));
  const shown = critiques.filter(c => {
    if (cat !== 'all' && c.meta.category !== cat) return false;
    if (risk !== 'all' && c.biasRisk !== risk) return false;
    // The page's text has curly apostrophes; a reader may type either kind
    const fold = (t: string) => t.replace(/’/g, "'").toLowerCase();
    const needle = fold(q.trim());
    return !needle || [c.meta.name, c.meta.source, c.whatItMeasures, c.blindSpot].some(t => fold(t).includes(needle));
  });

  const query = q.trim();
  const twoCol = 'lg:grid lg:grid-cols-3 lg:gap-x-10';

  return (
    <Page title="Behind the rankings">
      <div className={`${twoCol} items-start`}>
        <p className="wts-lede lg:col-span-2 !mt-0">
          No country is simply the best. Every ranking depends on what is counted and how much each thing is made to
          matter, and each of the {critiques.length} indices behind the map has its own strengths and blind spots.
        </p>
        <nav aria-label="On this page" className="wts-panel mt-4 lg:mt-0 font-sans text-[0.9375rem]">
          <p className="!my-0 font-semibold">On this page</p>
          <ul className="!my-1 !pl-0 !list-none grid gap-1 [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-6">
            <li className="!my-0"><a href="#traps">Traps in country rankings</a></li>
            <li className="!my-0"><a href="#three-measures">GDP, consumption and the HDI</a></li>
            <li className="!my-0"><a href="#odd-results">Results that look wrong</a></li>
            <li className="!my-0"><a href="#every-index">Every index</a></li>
            <li className="!my-0"><a href="#your-weights">The weights are yours</a></li>
          </ul>
        </nav>
      </div>

      <section id="traps" aria-labelledby="traps-title" className="scroll-mt-4">
        <h2 id="traps-title">Traps in country rankings</h2>
        {MACRO_THEMES.map(t => (
          <article key={t.id} className={`${twoCol} border-t border-rule pt-4 mt-4`}>
            <h3 className="!mt-0 !text-lg">{t.title}</h3>
            <div className="lg:col-span-2 [&>p:first-child]:mt-2 lg:[&>p:first-child]:mt-0">
              {t.points.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </article>
        ))}
      </section>

      {/* Why GDP per head, AIC per head and the HDI disagree (docs/DECISIONS.md, 46). AIC is context, not scored. */}
      <section id="three-measures" aria-labelledby="three-title" className="scroll-mt-4">
        <h2 id="three-title">GDP, consumption and the HDI</h2>
        <p>{THREE_MEASURES.intro}</p>
        {THREE_MEASURES.measures.map(m => (
          <article key={m.name} className={`${twoCol} border-t border-rule pt-4 mt-4`}>
            <h3 className="!mt-0 !text-lg">{m.name}</h3>
            <p className="lg:col-span-2 mt-2 lg:!mt-0">{m.text}</p>
          </article>
        ))}
        <p className="border-t border-rule pt-4 mt-4">{THREE_MEASURES.which}</p>
        <details className="mt-4 border-y border-rule">
          <summary className="py-3 cursor-pointer font-semibold">
            The {measures.count} countries, by consumption per head
          </summary>
          <div className="overflow-x-auto pb-3">
            <table className="w-full text-sm border-collapse font-sans">
              <caption className="wts-visually-hidden">
                GDP and actual individual consumption per head in {measures.year} (OECD, US dollars at current purchasing
                power parities) and the Human Development Index (UNDP), with each country’s rank among these {measures.count}
              </caption>
              <thead>
                <tr className="border-b border-ink text-left">
                  <th scope="col" className="py-1.5 pr-2 font-semibold">Country</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold text-right">Consumption (AIC) per head</th>
                  <th scope="col" className="py-1.5 px-2 font-semibold text-right">GDP per head</th>
                  <th scope="col" className="py-1.5 pl-2 font-semibold text-right">HDI</th>
                </tr>
              </thead>
              <tbody>
                {measures.rows.map(r => (
                  <tr key={r.iso3} className="border-b border-faint align-top">
                    <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                      <Link href={hrefFor(r.iso3)}>{r.name}</Link>
                    </th>
                    <td className="py-1.5 px-2 text-right num">
                      ${r.aic.toLocaleString('en-GB')} <span className="block text-muted whitespace-nowrap">{r.aicRank} of {measures.count}</span>
                    </td>
                    <td className="py-1.5 px-2 text-right num">
                      ${r.gdp.toLocaleString('en-GB')} <span className="block text-muted whitespace-nowrap">{r.gdpRank} of {measures.count}</span>
                    </td>
                    <td className="py-1.5 pl-2 text-right num">
                      {r.hdi.toFixed(3)} <span className="block text-muted whitespace-nowrap">{r.hdiRank} of {measures.count}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm text-muted mt-2">
              GDP and actual individual consumption per head in {measures.year}, in US dollars at current purchasing power
              parities, from the{' '}
              <a href="https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_NAMAIN10%40DF_TABLE1_EXPENDITURE_HCPC&df[ag]=OECD.SDD.NAD" data-wts-conversion="source_opened">
                OECD’s national accounts
              </a>
              ; the Human Development Index for {measures.year} from{' '}
              <a href="https://hdr.undp.org/data-center/human-development-index" data-wts-conversion="source_opened">UNDP</a>. Ranks
              are among these {measures.count} countries. Used under the OECD’s and UNDP’s terms, with credit to each.
            </p>
          </div>
        </details>
      </section>

      <section id="odd-results" aria-labelledby="odd-title" className="scroll-mt-4">
        <h2 id="odd-title">Results that look wrong</h2>
        <p>All ranks are from the current data, with every dial at 50%, and are among the countries ranked here, not the publishers’ own ranks.</p>
        {COUNTRY_ANOMALIES.map(a => (
          <article key={a.id} className={`${twoCol} border-t border-rule pt-4 mt-6`}>
            <div>
              <h3 className="!mt-0 !text-lg">
                <Link href={hrefFor(a.iso3)}>{a.countryName}</Link>: {a.headline}
              </h3>
              <p className="!mt-1 font-sans text-sm text-muted num">{a.rankText}</p>
            </div>
            <dl className="lg:col-span-2 mt-3 lg:mt-0 space-y-3">
              <div>
                <dt className="font-semibold">The puzzle</dt>
                <dd className="m-0">{a.whyItLooksWrong}</dd>
              </div>
              <div>
                <dt className="font-semibold">The explanation</dt>
                <dd className="m-0">{a.theRealExplanation}</dd>
              </div>
              <div>
                <dt className="font-semibold">The overall rank</dt>
                <dd className="m-0">{a.whereItBalancesOut}</dd>
              </div>
            </dl>
          </article>
        ))}
      </section>

      <section id="every-index" aria-labelledby="every-title" className="scroll-mt-4">
        <h2 id="every-title">Every index</h2>
        <p>Each index’s strengths, weaknesses and blind spot, with a judgement of how much its design could tilt the results.</p>
        <div className="mt-4 flex flex-wrap gap-3 font-sans text-sm items-end">
          <div>
            <label htmlFor="bias-cat" className="wts-label">Dimension</label>
            <select id="bias-cat" value={cat} onChange={e => setCat(e.target.value)} className="wts-field w-72">
              <option value="all">All dimensions</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bias-risk" className="wts-label">Risk of bias</label>
            <select id="bias-risk" value={risk} onChange={e => setRisk(e.target.value)} className="wts-field w-36">
              <option value="all">Any</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div>
            <label htmlFor="bias-q" className="wts-label">Search</label>
            <input id="bias-q" type="search" value={q} onChange={e => setQ(e.target.value)} className="wts-field w-56" />
          </div>
          <p className="text-muted !my-0" aria-live="polite">
            {shown.length} of {critiques.length} shown
          </p>
        </div>
        <div className="mt-4 border-t border-ink">
          {shown.map(c => (
            <details key={c.id} className="border-b border-rule group" open={query.length > 0}>
              {/* Indented by the chevron and pulled back by as much, so that where the risk of bias wraps under the
                  name it lines up with the name rather than the chevron */}
              <summary className="py-3 pl-6 cursor-pointer list-none flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="flex gap-2 -ml-6">
                  <Icon name="chevron" className="w-4 h-4 mt-1 shrink-0 motion-safe:transition-transform group-open:rotate-90 text-heather" />
                  <span>
                    <span className="font-semibold group-open:text-heather">{c.meta.name}</span>
                    <span className="block font-sans text-sm text-muted">
                      {categories.find(x => x.id === c.meta.category)?.name}, from {c.meta.source}
                    </span>
                  </span>
                </span>
                <span className="font-sans text-sm whitespace-nowrap">Risk of bias: {c.biasRisk.toLowerCase()}</span>
              </summary>
              <div className="pb-4 font-sans text-[0.9375rem]">
                <p className="!my-0">{c.whatItMeasures}</p>
                <p className="!my-0 text-muted text-sm">
                  Kind of data: {(KIND[c.meta.tier] ?? c.meta.tierLabel).toLowerCase()}.
                  {c.meta.coverage != null && <> Covers {c.meta.coverage} countries.</>}
                  {c.meta.sourceUrl && (
                    <>
                      {' '}
                      <a href={c.meta.sourceUrl} data-wts-conversion="source_opened">
                        The publisher’s page
                      </a>
                    </>
                  )}
                </p>
                <div className="grid md:grid-cols-3 gap-x-6 gap-y-2 mt-2">
                  <div>
                    <h4 className="font-sans text-base !mt-2">Strengths</h4>
                    {c.pros.map((p, i) => <p key={i} className="!my-1">{p}</p>)}
                  </div>
                  <div>
                    <h4 className="font-sans text-base !mt-2">Weaknesses</h4>
                    {c.cons.map((p, i) => <p key={i} className="!my-1">{p}</p>)}
                  </div>
                  <div>
                    <h4 className="font-sans text-base !mt-2">Blind spot</h4>
                    <p className="!my-1">{c.blindSpot}</p>
                  </div>
                </div>
              </div>
            </details>
          ))}
          {shown.length === 0 && (
            <p className="py-4 text-muted">
              No index matches {query ? <>“{query}” </> : ''}with these choices. Clear the search, or choose another
              dimension or risk of bias.
            </p>
          )}
        </div>
      </section>

      <section id="your-weights" aria-labelledby="yours-title" className="scroll-mt-4">
        <h2 id="yours-title">The weights are yours</h2>
        <p>
          Published league tables fix the weights for you. Here you decide how much each dimension counts. Priorities
          differ: a remote worker, a young family and a retired couple want different things from a country. Trade-offs
          are real: sunshine or safety, low taxes or public services, and there is no single right answer.
        </p>
        <p>
          Start from a preset such as Young family or Remote worker, or set the weight of each of the {critiques.length}{' '}
          indices yourself. <Link href={mapHref}>Go to the map and rankings</Link>.
        </p>
        <p>
          If you think an index is the wrong choice, or that we scored it wrongly, <Link href="/corrections">tell us</Link>.
        </p>
      </section>
    </Page>
  );
};
