# Design

How Where Lives Stand looks and why: the family kit, the mark, type, colour, the layout of the map view, and the
map itself.

Where Lives Stand uses the Where They Stand family's design: a white page with no grey boxes (since kit 2.8.0, blocks
are set apart by space, a rule, or a book's spine down their edge), large headings in Source Serif 4 and Source Sans 3
for everything else. Each family site has its own cloth colour; this site's is heather
(`#5E3F63`), used for the header band, links, selected controls and the map. Corners are square or nearly so, and
there are no shadows, emoji or decorative icons.

## The family kit

The header's style and its endorsement, the footer shelf, the shared stylesheet, the typefaces and the icons come
from the charity's family kit, copied into `public/family/` and committed (the kit's version is in `public/family/VERSION`). Nobody
edits those files here: the maintainer changes the kit in the charity's repository and syncs again, from a checkout
of it beside this one.

```bash
node ../wheretheystand-charity/family/kit/sync.mjs --site lives --out public/family --privacy src/family-privacy           # update
node ../wheretheystand-charity/family/kit/sync.mjs --site lives --out public/family --privacy src/family-privacy --check   # verify
```

`--privacy src/family-privacy` also writes the blocks of the privacy notice that every family site shares, worded
once in the kit (kit 2.9.0; [DECISIONS.md](DECISIONS.md), 36): "Data controller", the paragraph about Cloudflare,
"Outside the UK", "Your rights", "Complaints" and, for the notice used while measurement is on, "Measuring visits for
Google's advertising grant". It writes its own `VERSION`, `privacy.json` (the blocks as data, which the build reads)
and the same blocks as HTML, with those of the measurement version under `measurement/`. The folder is in `src/`,
not `public/`, so that nothing serves it: the measurement version is a draft until the charity is registered and
says "charity number NNNNNNN". `vite.config.ts` hands the app the blocks of the notice the build shows, as the
virtual module `virtual:privacy`, and `KitBlock` in `src/pages/StandardPages.tsx` draws each one: its heading as the
page's `<h2>`, then its paragraphs and their links. Nobody edits those files here either.

- `head.html` goes into every page's `<head>` at build time (`vite.config.ts`): the favicons, the web manifest,
  `theme-color`, the two typefaces' preloads, the kit's stylesheets and fonts, the site's name, locale and card
  type for link previews, and the link-preview card. `publisher.html`, after it, tells search engines that Where
  They Stand publishes the site. The site writes only its own title, description, canonical address and Open Graph
  title, type, description and address.
- `endorsement.html` (the spine and "A Where They Stand project") sits under the site's name in the header, with
  `phase.html` (the "Beta" tag) beside the name, and `shelf.html` (every project, the charity line and Donate) and
  `footer.html` under it (the family's links under "About this site": About, Methodology, Use it, Corrections,
  Privacy, The small print and Source code; then the family's short independence line and the site's own notices in
  its slot, which start "Quote it, share it, use it: just say where it came from."; then "Made by Rob Mitchell") at
  the foot of every page (`src/components/SiteFooter.tsx`). The app gets the four as strings from the virtual module
  `virtual:family`, and handles a click on one of their links to this site as it does its own (`useLinkClicks` in
  `src/lib/nav.tsx`), so the weights are kept.
- The header (`src/components/Masthead.tsx`) is drawn by the kit's classes in `family.css`, as on every site in the
  family (kit 2.4.0; [DECISIONS.md](DECISIONS.md), 21): `wts-masthead` is the band, which takes the site's cloth
  from `--wts-band`; `wts-masthead__inner` goes on the site's own column; `wts-masthead__brand`, `__mark` and
  `__name` are the mark, the name and the endorsement; `wts-nav` is the menu, with the current page marked by
  `aria-current="page"`; `wts-phase-tag` is the "Beta" tag beside the name (kit 2.8.0, in place of the grey
  `wts-phase` strip under the band), which leads to `/corrections#report`, whose introduction starts "This site is
  still being improved."; a screen reader hears the glossary's whole banner ([DECISIONS.md](DECISIONS.md), 22 and
  31). The kit sets the sizes, the gaps,
  the current page's underline, the hover and the phone layout, so `src/index.css` adds nothing to the header.
- `<body class="wts-base wts-headings wts-cloth--lives">` takes the kit's page (kit 2.5.0, its lists 2.5.1, now 2.8.1;
  [DECISIONS.md](DECISIONS.md), 23): its text and heading sizes, links, lists, focus ring and the page as a column
  with the footer at its foot (`#root`, which holds the header, the main content and the footer, carries the column
  on); `wts-cloth--lives` gives the band, links and focus ring the site's heather. The kit's base has no weight, so
  any rule in `src/index.css` wins over it; Tailwind's utilities are left out of its layers for the same reason. The
  map, table, weights and dialogs (`.app-ui`) are spaced by their own utilities rather than by the kit's margins for
  running text.
- The page's column is the kit's `wts-wrap` (72rem with its gutter): the header's inner row, the map view and the text pages (`src/pages/Page.tsx`); the shelf and the footer keep to it by
  themselves. The map view has no wider column of its own ([DECISIONS.md](DECISIONS.md), 23).
- The kit's parts for the rest: `wts-skip` (the page's skip link, and the map's two in-page ones, shown only while
  focused), `wts-visually-hidden`, `wts-button` and `wts-button--secondary` (the zoom buttons, Close, Swap and
  Compare), `wts-field` and `wts-label` (the filters and the dialogs' menus), `wts-choice` (the map's choice of
  colour scale in a region), `wts-lede` (a text page's first paragraph), `wts-panel` (the spine down the edge of
  Use it's citations and Behind the rankings' contents), and `wts-live` with `wts-ask-live` (the live strip beside
  the rankings' heading and filter, below). `scripts/postbuild.mjs` copies `family/favicon.ico` to `/favicon.ico`.
- `measure.js` and `measure-csp.json` are the family's consent banner and Google tag loader, and the hosts the
  content security policy adds for it. While measurement is off, as it ships (`ADS` in `src/config.ts`;
  [DECISIONS.md](DECISIONS.md), 19), no page loads them. On, the banner sits at the top of the main content, or at
  the top of an open country or comparison dialog (`data-wts-measure-slot`), since the page behind a dialog is
  inert.

## The mark

The site's picture mark sits beside its name in the header, as each sister site's does (Where MPs Stand's open
book, Where Countries Stand's horseshoe of seats, Where Landlords Stand's roof over a book). It is a desk globe on
its stand: an ivory globe with a graticule, its parallels curved so that it reads as round, held in a gilt meridian
ring on a gilt stand, on a rounded heather tile with a fine gilt edge. Three of the globe's cells are shaded in
heather, pale to dark, as countries are on the map.

- Colours: the tile is heather `#5E3F63` (`#7F5585` in dark mode, the kit's lifted cloth); the edge, ring and stand
  are the kit's spine gilt `#D9BC72`; the globe is ivory `#F3EAD6`; the graticule is heather, and the cells
  `#DCCADD`, `#B99CBD` and `#8A6590`. On the header band the tile takes the other of the two heathers so that it
  stands clear of the band. In forced colours the tile and globe are drawn in `Canvas` and everything else in
  `CanvasText` (`src/index.css`).
- Drawing: `scripts/mark.mjs` draws it on a 64-unit grid and writes `public/mark.svg` and `mark-dark.svg` (for 40
  pixels and up), `mark-small.svg` and `mark-small-dark.svg` (for 16 to 32 pixels, with no gilt edge or shaded
  cells, fewer and heavier lines, on a 4-unit grid so that the stem and ring land on whole pixels at 16), and, with
  `--png`, `mark-512.png`. `src/components/Mark.tsx` draws the same shapes in the page, and `test/mark.test.ts`
  checks that the files match the script's output and that the component agrees. To change the mark, change the
  script and run it again.
- In the header it is the kit's size, 52 pixels at desktop and 44 on phones, about as tall as the name and the
  endorsement together. It links home, like the name, but is hidden from screen readers and takes no focus, so the name is
  announced once.
- `/use-it` lists the mark's files beside the family icon and the sharing image.
- The favicons and link card show the mark. The kit draws `icon.svg` and the 16, 32 and 48 pixel icons from
  `mark-small.svg`, and the 180 and 512 pixel icons and the link card from `mark.svg`, using copies in the charity's
  `brand/assets/marks/lives/`. When the mark changes, copy the new files there and rebuild the kit; don't edit
  `public/family/` here.

## Type

- Source Serif 4 for the site's name and headings.
- Source Sans 3 for running text, controls, tables and figures, with tabular numerals in tables.
- Nothing smaller than 13px (the `@theme` block in `src/index.css` sets the scale).
- Body text is the kit's `--wts-text` (17px on a phone, 18px on a computer) and headings the kit's `--wts-h1` to
  `--wts-h3`; Tailwind's `text-base`, `text-sm`, `text-xl` and `text-2xl` are those tokens.
- Running text on the text pages is held to the kit's reading measure, 46rem (`.prose-page` in `src/index.css`).
- Page text has curly apostrophes and quotation marks (’ “ ”), as the family glossary asks; straight ones are for
  code ([DECISIONS.md](DECISIONS.md), 22).

Both typefaces come from the kit and are served from this site; nothing is loaded from another host.

## Colour

Colours are CSS custom properties in `src/index.css`, most of them taken from the kit's tokens
(`public/family/family.css`), so dark mode, which follows the system setting, swaps them in one place; the site's own
colours give both values with `light-dark()`. Tailwind's default palette is not included.

| Token | Light | Dark | Use |
|---|---|---|---|
| page | `#FFFFFF` | `#111517` | Page |
| panel | `#F2F4F4` | `#1A2023` | Panels and the footer shelf |
| ink | `#1C2427` | `#E6EAEA` | Text |
| ink-muted | `#4F5A5E` | `#A9B4B7` | Secondary text |
| rule, rule-faint | `#C4CBCD`, `#DFE4E5` | `#3D474B`, `#283034` | Rules and borders |
| band, on-band | `#5E3F63`, `#FFFFFF` | `#7F5585`, `#FFFFFF` | The header band and its text |
| heather | `#5E3F63` | `#D0ADD6` | Links, selected controls, focus |
| heather-strong, heather-tint | `#482E4C`, `#EFE7F0` | `#E6D3E9`, `#33283A` | Hover and pressed states, highlighted rows, selected text |
| compare-a, compare-b | heather, ink-muted | the same | The two countries in a comparison |

## The map and rankings view

The map comes first ([DECISIONS.md](DECISIONS.md#6-the-map-comes-first)). Above it there are only the header band,
and one row with the region tabs and zoom buttons. The page's heading is visually hidden. The count of countries, the
data date and "Copy a link to this view" sit under the map.

- Under the presets, "Shuffle the weights" sets the eight dials at random (`randomWeights` in `src/data/presets.ts`:
  0 to 100 in the dials' steps of 5, never all zero and never a preset) and says "Random weights, not a
  recommendation. See how far the order moves.", the last words a link to the table; the note goes once the dials
  change again. Nothing moves but the dials, and the address holds the weights as for any other.
- The rankings' heading, its count and its two controls have the live strip beside them from 56rem and under them on
  a phone (the kit's `wts-ask-live` and `wts-live`; `src/components/LiveStrip.tsx`): "Latest changes to the figures",
  the newest two from `src/data/changes.ts` with their dates, and a link to the corrections log. It is in the static
  HTML, so it shows without JavaScript, and nothing in it moves. `test/changes.test.ts` fails if what an entry says
  of the figures stops being true.
- "Filter by name" (`src/lib/filter.ts`) finds a place by part of its name or its exact code, and a few names
  people type that its own name doesn't contain, each as a whole: "UK", "Britain" and "Great Britain" find the
  United Kingdom (not Ukraine), "Holland" the Netherlands, "US" the United States, and England, Scotland, Wales and
  Northern Ireland the United Kingdom with a note that it is ranked as a whole. "Lumaya" says it is fictional and
  links to the game. When nothing matches, a line under the controls says what happened and what to try.

- The header band holds the mark, the name and endorsement, and the menu (Rankings, Compare, Behind the rankings,
  About), as on the family's other sites, with no search. On a tablet or a computer the menu is at the far end of
  the band; on a phone (640 pixels and under) it is one line under the name down to 360 pixels wide, and on a
  narrower phone "About" wraps to a second line, never running off the edge. A place is found on the map, or by
  name with the table's "Filter by name", which covers the ranked and the unranked alike.
- The region row also scrolls sideways on a phone or tablet. Where more tabs lie off either end, that end fades
  out under an arrow that scrolls the row along when tapped, and the chosen region's tab is always scrolled into
  view. On a computer (1024 pixels and up) the tabs wrap onto a second line beside the zoom buttons instead, so
  every region shows.
- In the page's source order the map comes first, then the weights, then the table, as on a phone's screen, so a
  reader meets the presets and sliders before the long table rather than after it (decision 26). From 1024 pixels
  wide the grid places the weights in the left-hand column beside the map, as tall as the map's foot (`App.tsx`
  measures it), and the rankings under both, across the whole column. The map and the weights have a grid of their
  own, apart from the rankings, so the weights (sticky while the window is shorter than they are) stop where the map
  ends and never cover the rankings' controls (decision 38).
- The map has two skip links, shown when focused: to the weights and to the table.
- The map's hover card is as wide as its longest line, so no line wraps.

The weights panel has no introduction. Reset sits beside its heading, and the presets sit three to a row, each with
its summary in a tooltip that is also read out to screen readers. Each dimension's indicators open from a small
button beside its name, with a slider for each; moving one turns per-indicator weights on, so there is no separate
switch. The dimensions are spread evenly down to the map's foot, never shorter than their content. That button is 24
pixels square with a mouse and 44 on a touch screen (`pointer: coarse`), as the kit's targets are (decision 38).

The table of rankings scrolls sideways where it is wider than its column (on a phone or tablet; from 1024 pixels
wide every column shows). Its rank and country columns stay pinned at the start on their row's own background, with a rule at their edge once other columns have scrolled under them, so the country stays in
view; the fade marks only the far end.

The country page and the comparison are modal dialogs. While one is open, everything else on the page is `inert`
(out of reach of Tab, a screen reader's virtual cursor and the pointer), Tab stays inside it, Escape closes it and
focus returns to where it was. The close button sits in a strip of its own across the top, which doesn't scroll, so
the figures scroll under the strip rather than behind the button (decision 38).
In the page, an open dialog comes straight after the header, before the map and the footer, so that a country's page
starts with the country; being fixed to the window, it looks the same wherever it is (decision 47). Under a
country's heading, a few sentences written from its figures (`src/lib/summary.ts`) open the page.

On a country's page, on a phone (under 640 pixels), each dimension's row is a grid: its name, score, rank and weight
on one line, and its bar the whole width under them. In the table of every indicator, a figure where lower is better
(the indicator's `inverted` flag, `src/data/indicators.json`) says "lower is better" under it, since the score beside it
reads the other way. A modelled figure whose publisher gives an uncertainty interval says "likely range" and the
interval under it, and under each indicator's name and publisher is its one-line caveat from Behind the rankings
(`caveat` in `src/data/indexBiases.ts`), so that a screenshot of the row carries both (decision 45). The methodology's tables of indicators, too wide for a phone, scroll sideways with the family
kit's `wts-scroll` (kit 2.10.0): a soft shadow at whichever edge has more to see, drawn in CSS alone.

## The map

- Projection: Mercator ([DECISIONS.md](DECISIONS.md#5-the-maps-projection)). Antarctica, Greenland and the
  far-northern Arctic islands are left out of the geometry, `src/data/world-50m.json`. These are Svalbard, Jan Mayen,
  every Russian island lying wholly north of 67°N and every Canadian one wholly north of 60°N, such as Novaya Zemlya,
  the New Siberian Islands and Canada's Arctic archipelago; `test/map.test.ts` checks they stay out. The world view is
  960 by 520, scale 150, rotated 10.6° so that the land is centred (`src/lib/mapProjection.ts`); the regional views
  are in `src/data/regions.ts`. The countries' paths in that projection are made ahead of time,
  `src/data/world-paths.json` (`scripts/map_paths.mjs`), so the browser only draws them.
  St Lawrence Island, which the map's edge at 169.4°W would cut, is moved 2.82° east to lie beside Alaska.
- Boundaries: Natural Earth's de facto lines, with Crimea, Western Sahara and the Golan Heights as in its point of
  view for the UK ([DECISIONS.md](DECISIONS.md#16-boundaries-on-the-map)); `scripts/build_map.mjs` builds the file
  ([DATA.md](DATA.md#the-map)) and `test/map.test.ts` checks a town in each. The caption under the map says the
  boundaries imply no view on the status of any territory or border, and links to the methodology's account of
  them. The figures count Crimea with Russia, de facto, although the map draws it as part of Ukraine
  ([decision 34](DECISIONS.md#34-east-jerusalem-micronesia-the-weather-scores-crimea-and-the-sources-terms-the-owner-6-december-2026)).
- Scale: one hue, heather, by lightness (`src/lib/colour.ts`). In light mode low scores are pale and high scores
  dark; in dark mode the scale flips. Order reads from lightness alone, so it holds for any colour vision. The seven
  sample steps were checked for even lightness steps and contrast with the surface in both modes. The world scale
  runs from 20 or less to 90 or more; in a region it can be stretched over that region's range.
- Legend: drawn by sampling the same function, with ticks where those scores fall, so it cannot disagree with the
  map.
- Countries that are not ranked are hatched, in a pattern distinct from every step of the scale.
- Keyboard: every country in the data is a button with its name, score and rank, and Tab goes through them from A
  to Z; Enter opens the country's page, and focus draws an ink outline and shows the hover card. A country drawn
  smaller than 2 pixels each way at the current zoom and width (Vatican City, Monaco or Nauru on the whole world, and
  more of the smallest on a phone) is left out of the Tab order, since focus there would show nothing; zooming in
  brings it back, and every country is in the table, which its filter finds by name.
- The hovered, selected and focused countries' outlines are drawn again over the whole map, so that a neighbour
  drawn after them never covers part of the outline.
