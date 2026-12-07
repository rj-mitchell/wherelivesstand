// Every ranked country in a sortable table: the text equivalent of the map, and the place to read
// across the dimensions. Follows the map's region.
import React, { useMemo, useState } from 'react';
import type { ComputedCountry, MacroCategory, MacroCategoryConfig } from '../types';
import { REGIONS, isCountryInRegion, type RegionId } from '../data/regions';
import { Link } from '../lib/nav';
import { Icon } from './Icon';
import { aliasFor, fold, matcher, nationNote } from '../lib/filter';
import { MIN_INDICATORS } from '../lib/scoring';

const SHORT: Record<MacroCategory, string> = {
  safety: 'Safety',
  governance: 'Governance',
  rights: 'Liberties',
  economy: 'Economy',
  health: 'Health',
  infrastructure: 'Infra­structure',
  climate: 'Weather',
  environment: 'Environ­ment',
};

type SortKey = 'rank' | 'name' | 'coverage' | MacroCategory;

/** How many of the indicators cover a country, from its coverage ("22/36"). */
const covered = (c: ComputedCountry) => Number(c.coverage?.split('/')[0] ?? 0);

interface Props {
  list: ComputedCountry[];
  categories: MacroCategoryConfig[];
  region: RegionId;
  onRegion: (r: RegionId) => void;
  hrefFor: (iso3: string) => string;
  selectedIso: string | null;
  /** The weights are the balanced ones, every dimension at 50%. */
  balanced: boolean;
  /** Set beside the heading and the controls from 56rem, under them on a phone: the live strip (App.tsx). */
  aside?: React.ReactNode;
}

const LUMAYA = 'https://wheretheystand.uk/understudy-lumaya/';

export const RankingsTable: React.FC<Props> = ({ list, categories, region, onRegion, hrefFor, selectedIso, balanced, aside }) => {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'rank', desc: false });
  const [filter, setFilter] = useState('');

  const inRegion = useMemo(() => list.filter(c => isCountryInRegion(c, region)), [list, region]);
  const ranked = inRegion.filter(c => c.rank != null);
  const indicatorCount = list.find(c => c.coverage)?.coverage?.split('/')[1];
  const unranked = inRegion.filter(c => c.rank == null);
  const regionRank = useMemo(() => new Map(ranked.map((c, i) => [c.iso3, i + 1])), [ranked]);

  // The filter finds a place by name or code among the ranked and the unranked alike: with the map, it is how a
  // place too small to pick out on the map, such as Macao, is found (docs/DECISIONS.md, 21)
  // A few other names are found too (src/lib/filter.ts): "UK" finds the United Kingdom, not Ukraine
  const q = fold(filter);
  const alias = aliasFor(filter);
  const matches = matcher(filter);
  const unrankedShown = unranked.filter(matches);

  const rows = useMemo(() => {
    const shown = ranked.filter(matches);
    const value = (c: ComputedCountry): number | string | null =>
      sort.key === 'rank' ? c.rank : sort.key === 'name' ? c.name : sort.key === 'coverage' ? covered(c) : c.dimensions[sort.key];
    return [...shown].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      if (va == null && vb == null) return (a.rank ?? 0) - (b.rank ?? 0);
      if (va == null) return 1; // missing values always last
      if (vb == null) return -1;
      const cmp = typeof va === 'string' ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      // Dimension scores read best first by default
      const natural = sort.key === 'rank' || sort.key === 'name' ? cmp : -cmp;
      return sort.desc ? -natural : natural;
    });
  }, [ranked, q, sort]);

  const header = (key: SortKey, label: React.ReactNode, title?: string) => {
    const active = sort.key === key;
    const ariaSort = active ? ((key === 'rank' || key === 'name') !== sort.desc ? 'ascending' : 'descending') : 'none';
    return (
      <th
        scope="col"
        aria-sort={ariaSort}
        className={`px-1.5 py-2 align-bottom ${key === 'name' ? 'text-left' : 'text-right'} ${key === 'rank' ? 'table-pin table-pin-rank' : key === 'name' ? 'table-pin table-pin-name' : ''}`}
      >
        <button
          type="button"
          onClick={() => setSort(s => ({ key, desc: s.key === key ? !s.desc : false }))}
          title={title ? `Sort by ${title}` : undefined}
          className={`inline-flex items-center gap-0.5 min-h-6 align-bottom font-semibold cursor-pointer hover:text-heather ${key === 'name' ? '' : 'flex-row-reverse text-right'} ${active ? 'text-ink' : 'text-muted'}`}
        >
          <span>{label}</span>
          <Icon name={active ? (sort.desc ? 'up' : 'down') : 'sort'} className={`w-3.5 h-3.5 ${active ? '' : 'opacity-50'}`} />
        </button>
      </th>
    );
  };

  const regionName = REGIONS.find(r => r.id === region)?.name ?? 'World';

  // What the filter found, said in words and read out as it changes: a note on the name typed, or why nothing shows
  let status: React.ReactNode = alias?.nation ? (
    nationNote(alias.nation)
  ) : alias?.fictional ? (
    <>
      Lumaya is fictional, so it isn’t ranked. You can run it, though: <a href={LUMAYA}>Understudy: Lumaya</a>
    </>
  ) : null;
  if (!status && q && rows.length === 0) {
    const where = region !== 'global' ? ` in ${regionName}` : '';
    const elsewhere = region !== 'global' ? ' Or choose World under Region.' : '';
    status =
      unrankedShown.length === 1
        ? `${unrankedShown[0].name} isn’t ranked${where}: it’s under “Not ranked”, below.`
        : unrankedShown.length > 1
          ? `No ranked country${where} matches “${filter.trim()}”, but some places under “Not ranked”, below, do.`
          : `We can’t find a ranked country called “${filter.trim()}”${where}. Try part of the name, or its three-letter code, such as NZL.${elsewhere}`;
  }

  return (
    <section id="rankings" aria-labelledby="rankings-title" tabIndex={-1} className="scroll-mt-4 outline-hidden">
      {/* The heading and the controls, with the live strip beside them from 56rem (the family kit's wts-ask-live) */}
      <div className="wts-ask-live">
        <div>
          <h2 id="rankings-title" className="text-2xl">
            The rankings{region !== 'global' ? `: ${regionName}` : ''}
          </h2>
          <p className="text-sm text-muted mt-1">
            {ranked.length} ranked {ranked.length === 1 ? 'country' : 'countries'}
            {region !== 'global' ? ` in ${regionName}` : ''}, under {balanced ? 'the balanced weights' : 'your weights'}. Dimension scores are
            out of 100, and Indicators says how many of the {indicatorCount} cover each country. Sort by any column.
          </p>
          {/* On a phone the two controls share the row, the filter wider, so its example shows whole */}
          <div className="mt-3 flex flex-wrap gap-2 items-end no-print max-sm:[&>div]:flex-[1_1_8rem] max-sm:[&>div:last-child]:flex-[1.5_1_11rem]">
            <div>
              <label htmlFor="table-region" className="wts-label text-sm">
                Region
              </label>
              <select id="table-region" value={region} onChange={e => onRegion(e.target.value as RegionId)} className="wts-field sm:w-44">
                {REGIONS.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="table-filter" className="wts-label text-sm">
                Filter by name
              </label>
              <input
                id="table-filter"
                type="search"
                value={filter}
                onChange={e => setFilter(e.target.value)}
                placeholder="For example, Norway"
                className="wts-field sm:w-56"
                autoComplete="off"
              />
            </div>
          </div>
          <p role="status" className="mt-3 max-w-(--wts-reading) text-[0.9375rem]">
            {status}
          </p>
        </div>
        {aside}
      </div>

      {/* On a phone the table scrolls sideways, fading at the end with more columns off screen; the rank and the
          country stay pinned at the start, with a rule at their edge once the rest has scrolled under them */}
      <div
        className="mt-4 overflow-x-auto scroll-fade-x table-pinned border-t border-ink"
        onScroll={e => e.currentTarget.toggleAttribute('data-scrolled', Math.abs(e.currentTarget.scrollLeft) > 0)}
      >
        {/* The rows' styles are set once on the table rather than on every cell, which keeps the home page's static
            HTML (prerender.tsx), with every country in it, small. The selected country's row is tinted. */}
        <table className="w-full text-sm border-collapse min-w-[44rem] [&_tbody_tr]:border-b [&_tbody_tr]:border-faint [&_tbody_tr]:bg-page [&_tbody_tr:not([data-selected])]:hover:bg-panel [&_tbody_tr[data-selected]]:bg-heather-tint [&_tbody_tr>*]:px-1.5 [&_tbody_tr>*]:py-1.5 [&_tbody_td]:text-right [&_tbody_td]:tabular-nums [&_tbody_th]:text-left [&_tbody_th]:font-normal [&_tbody_a]:text-ink">
          <caption className="wts-visually-hidden">
            Overall and dimension scores for each ranked country{region !== 'global' ? ` in ${regionName}` : ''}, under the current weights, and how many of the indicators cover it
          </caption>
          <thead className="border-b border-ink">
            <tr className="bg-page">
              {header('rank', 'Rank', 'rank')}
              {header('name', 'Country', 'name')}
              <th scope="col" className="px-1.5 py-2 text-right align-bottom font-semibold">
                {/* The same box as the sortable headings' buttons, so that every label sits on one line */}
                <span className="inline-flex items-center min-h-6 align-bottom">Score</span>
              </th>
              {categories.map(c => (
                <React.Fragment key={c.id}>{header(c.id, <abbr title={c.name} className="no-underline">{SHORT[c.id]}</abbr>, c.name)}</React.Fragment>
              ))}
              {header('coverage', 'Indicators', 'how many of the indicators cover it')}
            </tr>
          </thead>
          <tbody>
            {rows.map(c => (
              <tr key={c.iso3} data-selected={c.iso3 === selectedIso || undefined}>
                <td className="table-pin table-pin-rank text-muted">
                  {region !== 'global' ? (
                    <>
                      {regionRank.get(c.iso3)}
                      <span className="wts-visually-hidden"> in {regionName}; </span>
                      <span className="block text-xs">world {c.rank}</span>
                    </>
                  ) : (
                    c.rank
                  )}
                </td>
                <th scope="row" className="table-pin table-pin-name">
                  <Link href={hrefFor(c.iso3)}>{c.name}</Link>
                </th>
                <td className="font-semibold">{c.compositeScore?.toFixed(1)}</td>
                {categories.map(cat => (
                  <td key={cat.id}>
                    {c.dimensions[cat.id] != null ? (c.dimensions[cat.id] as number).toFixed(1) : <span className="text-muted" title="Not enough data">n/a</span>}
                  </td>
                ))}
                {/* How many of the indicators cover it, so a country ranked on few of them is plain (docs/DECISIONS.md, 39) */}
                <td className="text-muted whitespace-nowrap">{c.coverage?.replace('/', ' of ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {unrankedShown.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg">Not ranked{region !== 'global' ? ` in ${regionName}` : ''}</h3>
          <p className="text-sm text-muted mt-1">
            A country needs at least {MIN_INDICATORS} of the indicators to be ranked. Territories of another country are not listed.
          </p>
          <ul className="mt-2 grid sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
            {unrankedShown.map(c => (
              <li key={c.iso3}>
                <Link href={hrefFor(c.iso3)} className="text-ink">
                  {c.name}
                </Link>{' '}
                <span className="text-muted">{c.coverage ? `(${c.coverage.replace('/', ' of ')} indicators)` : ''}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
