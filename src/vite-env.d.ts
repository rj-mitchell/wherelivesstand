/// <reference types="vite/client" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

declare module 'virtual:family' {
  /** The family kit's endorsement line (public/family/endorsement.html). */
  export const endorsement: string;
  /** The family kit's phase tag, "Beta" beside the site's name (public/family/phase.html, kit 2.8.0). */
  export const phase: string;
  /** The family kit's footer shelf (public/family/shelf.html). */
  export const shelf: string;
  /** The family kit's footer links and notices (public/family/footer.html), with a slot for the site's notices. */
  export const footer: string;
}

declare module 'virtual:privacy' {
  /** A block of the privacy notice from the family kit: its heading (the paragraph about Cloudflare has none), an id
   * for the heading where it has one, and its paragraphs, with links written [words](address). */
  export interface PrivacyBlock {
    heading?: string;
    id?: string;
    paragraphs: string[];
  }
  export type PrivacyBlockName = 'controller' | 'cloudflare' | 'outsideUk' | 'rights' | 'complaints' | 'measurement';
  /** The kit's blocks for the notice this build shows (src/family-privacy/privacy.json, kit 2.9.0): the plain set,
   * or the measurement set, which alone has "measurement", while measurement is on (vite.config.ts). */
  export const blocks: Partial<Record<PrivacyBlockName, PrivacyBlock>>;
}
