// The header, on the family kit's classes (public/family/family.css: wts-masthead, wts-nav, wts-phase-tag): the site's
// cloth as a band across the page, holding the picture mark, the name with the kit's "Beta" tag beside it, the family
// endorsement and the menu. Compact, so that the map comes first (docs/DECISIONS.md).
import React from 'react';
import type { View } from '../lib/url';
import { Link, useLinkClicks } from '../lib/nav';
import { endorsement, phase } from 'virtual:family';
import { Mark } from './Mark';

interface Props {
  view: View;
  compareOpen: boolean;
  mapHref: string;
  compareHref: string;
}

export const Masthead: React.FC<Props> = ({ view, compareOpen, mapHref, compareHref }) => {
  // The family's header links (docs/DECISIONS.md, 21): the site's tasks first and About last. Methodology is in
  // the footer.
  const items: { href: string; label: string; current: boolean }[] = [
    { href: mapHref, label: 'Rankings', current: view === 'map' && !compareOpen },
    { href: compareHref, label: 'Compare', current: view === 'map' && compareOpen },
    { href: '/behind-the-rankings', label: 'Behind the rankings', current: view === 'behind-the-rankings' },
    { href: '/about', label: 'About', current: view === 'about' },
  ];

  // The kit's phase tag is plain HTML: the app handles a click on it, as on its own links (src/lib/nav.tsx)
  const onClick = useLinkClicks();
  return (
    <header className="no-print" onClick={onClick}>
      {/* The kit lays the band out: one row on a wide screen (the name and endorsement, then the menu at the far
          end); on a phone the name, then the menu on a line of its own, as on the family's other sites. */}
      <div className="wts-masthead">
        <div className="wts-wrap wts-masthead__inner">
          <div className="wts-masthead__brand">
            {/* The picture mark links home like the name, but only the name is announced and takes focus */}
            <Link href={mapHref} tabIndex={-1} aria-hidden="true" className="wts-masthead__mark">
              <Mark />
            </Link>
            <Link href={mapHref} className="wts-masthead__name">
              Where Lives Stand
            </Link>
            {/* The family kit's phase tag (public/family/phase.html, kit 2.8.0): "Beta" beside the name, linking to
                the report section of Corrections; a screen reader hears the glossary's whole phase banner. The
                wrapper has no box, so the kit places the link in the brand's grid. */}
            <div className="contents" dangerouslySetInnerHTML={{ __html: phase }} />
            {/* The family kit's endorsement (public/family/endorsement.html): the spine and "A Where They Stand
                project". The wrapper has no box, so the kit places the link itself under the name. */}
            <div className="contents" dangerouslySetInnerHTML={{ __html: endorsement }} />
          </div>
          <nav aria-label="Main" className="masthead-menu">
            <ul className="wts-nav">
              {items.map(item => (
                <li key={item.label}>
                  <Link href={item.href} aria-current={item.current ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};
