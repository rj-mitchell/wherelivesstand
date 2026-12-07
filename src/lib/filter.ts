// The rankings table's "Filter by name" (src/components/RankingsTable.tsx): which places a name typed into it finds.
// Pure, so that test/filter.test.ts can check it.

/** A name as the filter compares it: without accents, curly apostrophes, case or extra spaces. */
export const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'").toLowerCase().trim().replace(/\s+/g, ' ');

export interface Alias {
  /** The country the name means, if any. */
  iso3?: string;
  /** A nation of the United Kingdom, which isn't ranked on its own. */
  nation?: string;
  /** Lumaya, the family's fictional island republic (Understudy: Lumaya), which has no figures. */
  fictional?: true;
}

/**
 * Names people type for a country that its own name doesn't contain. Each is found only as a whole name, so "UK"
 * finds the United Kingdom and not Ukraine (whose name starts with it), and "us" the United States and not Russia.
 */
export const ALIASES: Record<string, Alias> = {
  uk: { iso3: 'GBR' },
  'u.k.': { iso3: 'GBR' },
  gb: { iso3: 'GBR' },
  britain: { iso3: 'GBR' },
  'great britain': { iso3: 'GBR' },
  england: { iso3: 'GBR', nation: 'England' },
  scotland: { iso3: 'GBR', nation: 'Scotland' },
  wales: { iso3: 'GBR', nation: 'Wales' },
  'northern ireland': { iso3: 'GBR', nation: 'Northern Ireland' },
  holland: { iso3: 'NLD' },
  us: { iso3: 'USA' },
  'u.s.': { iso3: 'USA' },
  usa: { iso3: 'USA' },
  lumaya: { fictional: true },
  // Everyday names, and the names publishers give, that the map's own names don't contain (the plan of 7 December
  // 2026, Batch 4; docs/DECISIONS.md, 40). Folded as the filter folds what is typed: no accents, straight apostrophes.
  turkiye: { iso3: 'TUR' },
  'czech republic': { iso3: 'CZE' },
  'ivory coast': { iso3: 'CIV' },
  burma: { iso3: 'MMR' },
  'bosnia and herzegovina': { iso3: 'BIH' },
  'bosnia-herzegovina': { iso3: 'BIH' },
  'central african republic': { iso3: 'CAF' },
  'democratic republic of the congo': { iso3: 'COD' },
  'democratic republic of congo': { iso3: 'COD' },
  'dr congo': { iso3: 'COD' },
  drc: { iso3: 'COD' },
  'congo-kinshasa': { iso3: 'COD' },
  'republic of the congo': { iso3: 'COG' },
  'republic of congo': { iso3: 'COG' },
  'congo-brazzaville': { iso3: 'COG' },
  'dominican republic': { iso3: 'DOM' },
  'cape verde': { iso3: 'CPV' },
  swaziland: { iso3: 'SWZ' },
  'east timor': { iso3: 'TLS' },
  'republic of korea': { iso3: 'KOR' },
  'korea, rep.': { iso3: 'KOR' },
  'korea, republic of': { iso3: 'KOR' },
  "democratic people's republic of korea": { iso3: 'PRK' },
  dprk: { iso3: 'PRK' },
  'russian federation': { iso3: 'RUS' },
  'viet nam': { iso3: 'VNM' },
  'lao pdr': { iso3: 'LAO' },
  'syrian arab republic': { iso3: 'SYR' },
  'brunei darussalam': { iso3: 'BRN' },
  'kyrgyz republic': { iso3: 'KGZ' },
  'slovak republic': { iso3: 'SVK' },
  'the gambia': { iso3: 'GMB' },
  'the bahamas': { iso3: 'BHS' },
  'federated states of micronesia': { iso3: 'FSM' },
  'saint vincent and the grenadines': { iso3: 'VCT' },
  'st vincent and the grenadines': { iso3: 'VCT' },
  'saint vincent': { iso3: 'VCT' },
  'st kitts and nevis': { iso3: 'KNA' },
  'st. kitts and nevis': { iso3: 'KNA' },
  'st lucia': { iso3: 'LCA' },
  'st. lucia': { iso3: 'LCA' },
  'united states of america': { iso3: 'USA' },
  america: { iso3: 'USA' },
  uae: { iso3: 'ARE' },
  'united republic of tanzania': { iso3: 'TZA' },
  'state of palestine': { iso3: 'PSE' },
  'palestinian territories': { iso3: 'PSE' },
  'west bank and gaza': { iso3: 'PSE' },
  'holy see': { iso3: 'VAT' },
  macau: { iso3: 'MAC' },
  'hong kong sar': { iso3: 'HKG' },
  'macao sar': { iso3: 'MAC' },
};

/** The alias a typed name is, if it is one. */
export const aliasFor = (typed: string): Alias | null => {
  const q = fold(typed);
  return Object.prototype.hasOwnProperty.call(ALIASES, q) ? ALIASES[q] : null;
};

/** What the filter shows for a nation of the United Kingdom. */
export const nationNote = (nation: string) => `${nation} isn’t ranked on its own: the figures are for the United Kingdom.`;

/** Whether a place is shown for what was typed: an alias's country, or a name containing it, or its exact code. */
export function matcher(typed: string): (c: { name: string; iso3: string }) => boolean {
  const q = fold(typed);
  if (!q) return () => true;
  const alias = aliasFor(typed);
  if (alias) return c => c.iso3 === alias.iso3;
  return c => fold(c.name).includes(q) || c.iso3.toLowerCase() === q;
}
