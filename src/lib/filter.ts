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
