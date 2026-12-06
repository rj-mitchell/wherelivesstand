// The home page's live strip (the family kit's wts-live, kit 2.8.0), beside the rankings' heading and filter: the
// latest two changes to the figures, each with its date, from src/data/changes.ts, and a link to the corrections log.
// Facts with their dates only: nothing in it counts up or moves. It is part of the static HTML, so it shows without
// JavaScript.
import React from 'react';
import { Link } from '../lib/nav';
import { CHANGES } from '../data/changes';
import { formatDate } from '../config';

export const LiveStrip: React.FC = () => (
  <aside className="wts-live" aria-labelledby="live-title">
    <p id="live-title" className="wts-live__label">
      Latest changes to the figures
    </p>
    <ul className="wts-live__list">
      {CHANGES.slice(0, 2).map(c => (
        <li key={c.line}>
          <span className="wts-live__meta">{formatDate(c.date)}</span>
          <Link href={c.href}>{c.line}</Link>
        </li>
      ))}
    </ul>
    <p className="wts-live__more">
      <Link href="/corrections#log">Every correction we’ve made</Link>
    </p>
  </aside>
);
