// The header, on the family kit's classes (public/family/family.css: wts-masthead, wts-nav, wts-phase): the site's
// cloth as a band across the page, holding the picture mark, the name, the family endorsement and the menu; then
// the beta banner as a grey strip. Compact, so that the map comes first (docs/DECISIONS.md).
import React from 'react';
import type { View } from '../lib/url';
import { Link } from '../lib/nav';
import { endorsement } from 'virtual:family';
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

  return (
    <header className="no-print">
      {/* The kit lays the band out: one row on a wide screen (the name and endorsement, then the menu at the far
          end); on a phone the name, then the menu on a line of its own, as on the family's other sites. */}
      <div className="wts-masthead">
        <div className="wts-masthead__inner max-w-page mx-auto px-4 md:px-8">
          <div className="wts-masthead__brand">
            {/* The picture mark links home like the name, but only the name is announced and takes focus */}
            <Link href={mapHref} tabIndex={-1} aria-hidden="true" className="wts-masthead__mark">
              <Mark />
            </Link>
            <Link href={mapHref} className="wts-masthead__name">
              Where Lives Stand
            </Link>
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
      {/* The beta banner: the kit's grey strip, its sentence in the site's column and short on a phone so that it
          stays on one line and the map comes first */}
      <div className="wts-phase">
        <p className="max-w-page mx-auto px-4 md:px-8">
          {/* The family's words (the family glossary, “Phase banner”): the tag, a space, the Beta sentence, then
              the link to the Corrections page's report section */}
          <strong className="wts-phase__tag">Beta</strong>{' '}
          <span className="sm:hidden">Still being improved.</span>
          <span className="hidden sm:inline">This site is still being improved.</span>{' '}
          <Link href="/corrections#report" className="py-0.5">Report a problem</Link>
        </p>
      </div>
    </header>
  );
};
