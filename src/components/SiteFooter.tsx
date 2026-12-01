// The foot of every page: the family kit's shelf, then its footer (public/family/footer.html): the site's six links in
// the family's order under "About this site", and one paragraph of notices that starts with the family's short
// independence line, with the site's own sentences in the kit's slot. Terms, press and the other pages are linked
// from About.
import React from 'react';
import { useNavigate } from '../lib/nav';
import { shelf, footer } from 'virtual:family';
import { DATA_UPDATED, formatDate, measureTag } from '../config';

// The site's own notices, after the kit's independence line: the data date, the licences, and what the names and
// boundaries imply
const NOTICES =
  `Data last updated ${formatDate(DATA_UPDATED)}. The code is under AGPL-3.0 and the site’s own text under CC BY 4.0; ` +
  'each figure is under its publisher’s terms. Country names and map boundaries are those of the sources and of ' +
  'Natural Earth, and imply no view on the status of any territory or border.';

// While measuring (src/config.ts, ADS), a control that opens the family kit's banner again: not one of the six pages
// the footer links, so a second paragraph of notices (docs/DECISIONS.md, 19)
const MEASUREMENT = '<p class="wts-foot__notices"><a href="/privacy#measurement" data-wts-measure-open="">Measurement choices</a></p>';

const SLOT = '<!-- wts:notices --></p>';
if (!footer.includes(SLOT)) throw new Error('The family kit\'s footer.html has no notices slot');
const footerHtml = (measuring: boolean) => footer.replace(SLOT, `${NOTICES}</p>${measuring ? MEASUREMENT : ''}`);

export const SiteFooter: React.FC = () => {
  const navigate = useNavigate();
  // The kit's links are plain HTML: an ordinary click on one of this site's pages is handled by the app, as its own
  // links are (src/lib/nav.tsx), so the weights and the region are kept
  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    const a = (e.target as Element).closest?.('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute('download') || a.hasAttribute('data-wts-measure-open') || a.origin !== window.location.origin) return;
    e.preventDefault();
    navigate(a.pathname + a.search + a.hash);
  };
  return (
    <footer className="no-print" onClick={onClick}>
      {/* The family kit's shelf (public/family/shelf.html): every project, the charity line and its links */}
      <div dangerouslySetInnerHTML={{ __html: shelf }} />
      <div dangerouslySetInnerHTML={{ __html: footerHtml(Boolean(measureTag())) }} />
    </footer>
  );
};
