// Every ranked country in a sortable table: the text equivalent of the map, and the place to read
// across the dimensions. Follows the map's region.
import React, { useMemo, useState } from 'react';
import type { ComputedCountry, MacroCategory, MacroCategoryConfig } from '../types';
import { REGIONS, isCountryInRegion, type RegionId } from '../data/regions';
import { Link } from '../lib/nav';
import { Icon } from './Icon';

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

type SortKey = 'rank' | 'name' | MacroCategory;

interface Props {
  list: ComputedCountry[];
  categories: MacroCategoryConfig[];
  region: RegionId;
  onRegion: (r: RegionId) => void;
  hrefFor: (iso3: string) => string;
  selectedIso: string | null;
  /** The weights are the balanced ones, every dimension at 50%. */
  balanced: boolean;
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'").toLowerCase();

export const RankingsTable: React.FC<Props> = ({ list, categories, region, onRegion, hrefFor, selectedIso, balanced }) => {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'rank', desc: false });
  const [filter, setFilter] = useState('');

  const inRegion = useMemo(() => list.filter(c => isCountryInRegion(c, region)), [list, region]);
  const ranked = inRegion.filter(c => c.rank != null);
  const unranked = inRegion.filter(c => c.rank == null);
  const regionRank = useMemo(() => new Map(ranked.map((c, i) => [c.iso3, i + 1])), [ranked]);

  // The filter finds a place by name or code among the ranked and the unranked alike: with the map, it is how a
  // place too small to pick out on the map, such as Macao, is found (docs/DECISIONS.md, 21)
  const q = fold(filter.trim());
  const matches = (c: ComputedCountry) => !q || fold(c.name).includes(q) || c.iso3.toLowerCase() === q;
  const unrankedShown = unranked.filter(matches);

  const rows = useMemo(() => {
    const shown = ranked.filter(matches);
    const value = (c: ComputedCountry): number | string | null =>
      sort.key === 'rank' ? c.rank : sort.key === 'name' ? c.name : c.dimensions[sort.key];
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

  return (
    <section id="rankings" aria-labelledby="rankings-title" tabIndex={-1} className="scroll-mt-4 outline-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="rankings-title" className="text-2xl">
            The rankings{region !== 'global' ? `: ${regionName}` : ''}
          </h2>
          <p className="text-sm text-muted mt-1">
            {ranked.length} ranked {ranked.length === 1 ? 'country' : 'countries'}
            {region !== 'global' ? ` in ${regionName}` : ''}, under {balanced ? 'the balanced weights' : 'your weights'}. Dimension scores are
            out of 100. Sort by any column.
          </p>
        </div>
        {/* On a phone the two controls share the row equally */}
        <div className="flex flex-wrap gap-2 items-end no-print max-sm:w-full max-sm:[&>div]:flex-1 max-sm:[&>div]:min-w-[9rem]">
          <div>
            <label htmlFor="table-region" className="block text-sm font-semibold">
              Region
            </label>
            <select id="table-region" value={region} onChange={e => onRegion(e.target.value as RegionId)} className="field sm:w-44">
              {REGIONS.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="table-filter" className="block text-sm font-semibold">
              Filter by name
            </label>
            <input id="table-filter" type="search" value={filter} onChange={e => setFilter(e.target.value)} className="field sm:w-52" autoComplete="off" />
          </div>
        </div>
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
          <caption className="visually-hidden">
            Overall and dimension scores for each ranked country{region !== 'global' ? ` in ${regionName}` : ''}, under the current weights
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
            </tr>
          </thead>
          <tbody>
            {rows.map(c => (
              <tr key={c.iso3} data-selected={c.iso3 === selectedIso || undefined}>
                <td className="table-pin table-pin-rank text-muted">
                  {region !== 'global' ? (
                    <>
                      {regionRank.get(c.iso3)}
                      <span className="visually-hidden"> in {regionName}; </span>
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
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={3 + categories.length} className="px-2! py-6! text-center! text-muted">
                  No ranked country matches “{filter}”.{unrankedShown.length > 0 ? ' See “Not ranked” below.' : ''}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {unrankedShown.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg">Not ranked{region !== 'global' ? ` in ${regionName}` : ''}</h3>
          <p className="text-sm text-muted mt-1">
            A country needs at least 20 of the indicators to be ranked. Territories of another country are not listed.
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
