import React, { startTransition, useLayoutEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import type { CountryData } from './types';
import countriesUrl from './data/countries.json?url';
import './index.css';

// The country figures are a separate, long-cached file (about 750 kB before compression), fetched in parallel
// with the app rather than built into it. Until they arrive, the page shows its static HTML (scripts/postbuild.mjs,
// src/prerender.tsx), which the app then replaces in the same layout.
const container = document.getElementById('root')!;
const root = ReactDOM.createRoot(container);

// An open dossier or comparison keeps the place the reader had scrolled to in its static HTML, wherever that is
// when the app takes over
const scrolled = new Map<string, number>();
const noteScroll = (e: Event) => {
  const el = e.target as HTMLElement;
  if (el instanceof HTMLElement && el.dataset.scroll) scrolled.set(el.dataset.scroll, el.scrollTop);
};
container.addEventListener('scroll', noteScroll, { capture: true, passive: true });

/** Runs once the app's page has replaced the static HTML, before the browser paints it. */
function Ready({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    container.removeEventListener('scroll', noteScroll, { capture: true });
    container.removeAttribute('data-prerendered');
    for (const [name, top] of scrolled) {
      const el = container.querySelector<HTMLElement>(`[data-scroll="${name}"]`);
      if (el && top) el.scrollTop = top;
    }
  }, []);
  return children;
}

fetch(countriesUrl)
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<Record<string, CountryData>>;
  })
  .then(countries => {
    // The app is drawn as a transition, so that the browser can still answer taps and scrolling while it works
    // (about a second on a slow phone, most of it the map and the table): the static HTML stays in place, and in use,
    // until the app's page is ready, then is swapped for it in one step.
    startTransition(() =>
      root.render(
        <React.StrictMode>
          <Ready>
            <App countries={countries} />
          </Ready>
        </React.StrictMode>,
      ),
    );
  })
  .catch(() => {
    const status = document.getElementById('boot-status');
    if (status) status.textContent = 'The figures could not be loaded. Check your connection and reload the page.';
  });
