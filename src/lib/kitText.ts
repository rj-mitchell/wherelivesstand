// A paragraph of the family kit's privacy blocks (src/family-privacy/privacy.json): plain text with links written
// [words](address), where the address starts https:// or mailto:, as the kit's privacy.mjs writes them.

export type KitPart = string | { words: string; href: string };

/** A paragraph as its runs of text and its links, in order. */
export function kitParts(text: string): KitPart[] {
  return text
    .split(/(\[[^\]]+\]\((?:https:\/\/|mailto:)[^)\s]+\))/)
    .filter(part => part !== '')
    .map(part => {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
      return m ? { words: m[1], href: m[2] } : part;
    });
}

/** A paragraph as a reader sees it: each link as its words. */
export const kitWords = (text: string): string =>
  kitParts(text)
    .map(part => (typeof part === 'string' ? part : part.words))
    .join('');
