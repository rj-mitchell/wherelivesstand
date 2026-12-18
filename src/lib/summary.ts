// The few sentences at the top of a country's page, written from its own figures (docs/DECISIONS.md, 47): its score
// and rank, its place among the countries ranked in its region, its highest- and lowest-ranked dimensions, and how
// many of the indicators cover it; for a place that isn't ranked, why, and its highest and lowest scores. Every figure
// is one the page shows, under the weights it is showing, so the sentences change with the weights and the data.
// Pure, like scoring.ts, so the app, the static HTML and the tests write the same words.

import type { ComputedCountry, IndicatorMeta, MacroCategoryConfig } from '../types/index.ts';
import { REGIONS, isCountryInRegion, type RegionDefinition } from '../data/regions.ts';
import { MIN_INDICATORS, ordinal } from './scoring.ts';

/** A piece of the text: words, or a country's name, which the page shows as a link to its page. */
export type SummaryPart = string | { iso3: string; name: string };

/** The names that read with "the" in running text ("the United Kingdom"), as the data spells them. */
const WITH_THE = new Set([
  'Bahamas',
  'Central African Rep.',
  'Comoros',
  'Dem. Rep. Congo',
  'Dominican Rep.',
  'Gambia',
  'Maldives',
  'Marshall Islands',
  'Netherlands',
  'Philippines',
  'Solomon Islands',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
]);

/** The regions' names in running text. */
const REGION_IN_TEXT: Partial<Record<RegionDefinition['id'], string>> = { 'middle-east': 'the Middle East' };

/** A country's region among the map's regions (src/data/regions.ts), whose tabs rank the same countries: the one its
    page names where that is one of them, otherwise the first that takes it in (Saudi Arabia: the Middle East). */
export function homeRegion(c: { iso3: string; region: string }): RegionDefinition | undefined {
  const regions = REGIONS.filter(r => r.id !== 'global' && isCountryInRegion(c, r.id));
  return regions.find(r => r.name === c.region) ?? regions[0];
}

const regionName = (r: RegionDefinition) => REGION_IN_TEXT[r.id] ?? r.name;

/** A dimension's or an indicator's name in running text: lower case, unless it has capitals of its own
    ("GDP per capita", "Peace Index"). */
const inText = (name: string) => (/^[A-Z][^A-Z]*$/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name);

const median = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
};

/** Small counts in words, as running text has them ("two of the eight dimensions"). */
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const inWords = (n: number) => WORDS[n] ?? String(n);

interface Rankings {
  /** Ranked countries best first, then the rest, as computeRankings gives them. */
  list: ComputedCountry[];
  rankedCount: number;
}

/**
 * The sentences, as parts. `balanced`: the weights are the balanced ones, as a plain link to the page has them.
 */
export function countrySummary(
  c: ComputedCountry,
  { list, rankedCount }: Rankings,
  categories: MacroCategoryConfig[],
  indicators: IndicatorMeta[],
  balanced: boolean,
): SummaryPart[] {
  const parts: SummaryPart[] = [];
  const say = (...p: SummaryPart[]) => {
    for (const part of p) {
      // A name that ends in a full stop ("Dominican Rep.") ends the sentence with it
      const prev = parts[parts.length - 1];
      const prevText = typeof prev === 'string' ? prev : prev?.name;
      parts.push(typeof part === 'string' && prevText?.endsWith('.') && part.startsWith('.') ? part.slice(1) : part);
    }
  };
  const the = (name: string) => (WITH_THE.has(name) ? 'the ' : '');
  const name = (n: ComputedCountry): SummaryPart[] => [the(n.name), { iso3: n.iso3, name: n.name }];
  const own = `${the(c.name)}${c.name}`;
  const total = indicators.length;
  const covered = c.coverage ? Number(c.coverage.split('/')[0]) : indicators.filter(i => c.indicators?.[i.id]).length;
  const region = homeRegion(c);
  const peers = region ? list.filter(n => n.rank != null && n.compositeScore != null && isCountryInRegion(n, region.id)) : [];
  const regionMedian = peers.length ? (Math.round(median(peers.map(n => n.compositeScore as number)) * 10) / 10).toFixed(1) : null;

  if (c.rank == null || c.compositeScore == null) {
    // Why it isn't ranked, as its description says (scripts/postbuild.mjs); a place whose figures from before a war are
    // left out says so (Palestine; docs/DECISIONS.md, 30)
    const prewar = /^With the figures from before the war left out/.test(c.rawFacts?.note ?? '') ? 'with the figures from before the war left out, ' : '';
    const cover = covered ? `${covered} of the ${total} indicators cover it` : `none of the ${total} indicators cover it`;
    say(`${own.charAt(0).toUpperCase()}${own.slice(1)} is not ranked: ${prewar}${cover}, and a country needs at least ${MIN_INDICATORS}.`);
    // Its highest and lowest scores, as its table shows them
    const scored = indicators.flatMap(ind => {
      const v = c.indicators?.[ind.id];
      return v?.score != null ? [{ ind, score: Math.round(v.score) }] : [];
    });
    if (scored.length >= 2) {
      const high = scored.reduce((a, b) => (b.score > a.score ? b : a));
      const low = scored.reduce((a, b) => (b.score < a.score ? b : a));
      if (high.score > low.score) {
        say(
          ` Of the figures it has, its highest score is for ${inText(high.ind.shortName)} (${high.score} out of 100) and its lowest for ${inText(low.ind.shortName)} (${low.score} out of 100).`,
        );
      }
    }
    if (region && peers.length) {
      say(` In ${regionName(region)}, ${peers.length} ${peers.length === 1 ? 'country is' : 'countries are'} ranked, with a median score of ${regionMedian}.`);
    }
    return parts;
  }

  const weights = balanced ? 'the balanced weights' : 'your weights';
  say(`Under ${weights}, ${own} scores ${c.compositeScore.toFixed(1)} out of 100 for quality of life, ${ordinal(c.rank)} of the ${rankedCount} countries ranked.`);

  // Its place among the countries ranked in its region, and those either side of it there ("ranked countries": the
  // build's tests take "N countries ranked" for the count of the whole ranking)
  if (region && peers.length) {
    const i = peers.findIndex(n => n.iso3 === c.iso3);
    const above = peers[i - 1];
    const below = peers[i + 1];
    const where = regionName(region);
    if (peers.length === 1) say(` It is the only country ranked in ${where}.`);
    else {
      say(` Among the ${peers.length} ranked countries in ${where} it is ${ordinal(i + 1)}, `);
      if (above && below) say('just below ', ...name(above), ' and above ', ...name(below));
      else if (above) say('just below ', ...name(above));
      else say('just above ', ...name(below));
      say(`; the median score there is ${regionMedian}.`);
    }
  }

  // Its highest- and lowest-ranked dimensions, by their place among the countries with a score for each
  const dims = categories.flatMap(cat => {
    const r = c.dimensionRanks?.[cat.id];
    if (!r || c.dimensions[cat.id] == null) return [];
    const shared = list.filter(n => n.dimensionRanks?.[cat.id]?.rank === r.rank).length;
    const standing = r.total > 1 ? (r.rank - 1) / (r.total - 1) : 0;
    return [{ cat, ...r, shared, standing }];
  });
  if (dims.length >= 2) {
    const best = dims.reduce((a, b) => (b.standing < a.standing ? b : a));
    const worst = dims.reduce((a, b) => (b.standing > a.standing ? b : a));
    const place = (d: (typeof dims)[number]) => `${ordinal(d.rank)} of ${d.total}${d.shared > 1 ? `, shared by ${d.shared}` : ''}`;
    if (best.standing < worst.standing) {
      say(` Its highest-ranked dimension is ${inText(best.cat.name)} (${place(best)}), and its lowest-ranked is ${inText(worst.cat.name)} (${place(worst)}).`);
    }
  }

  // How many indicators cover it, and any dimension left out of its score for want of them: by name if one, since
  // the names have commas and "and" in them, otherwise by number (the table under it marks them n/a)
  const missing = categories.filter(cat => c.dimensions[cat.id] == null);
  const cover = covered === total ? `All ${total} indicators cover it` : `${covered} of the ${total} indicators cover it`;
  if (missing.length === 1) say(` ${cover}; ${inText(missing[0].name)} is left out of its score, because fewer than half of that dimension’s indicators do.`);
  else if (missing.length > 1) say(` ${cover}; ${inWords(missing.length)} of the ${inWords(categories.length)} dimensions are left out of its score, because fewer than half of each one’s indicators do.`);
  else say(` ${cover}.`);
  return parts;
}

/** The sentences as plain text. */
export const summaryText = (parts: SummaryPart[]) => parts.map(p => (typeof p === 'string' ? p : p.name)).join('');
