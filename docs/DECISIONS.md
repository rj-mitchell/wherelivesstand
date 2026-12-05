# Decisions

The product decisions behind Where Lives Stand: what was decided, why, and when. How each one is carried out is in
[DESIGN.md](DESIGN.md), [DATA.md](DATA.md) and [URLS.md](URLS.md). Add new decisions at the end with the next number,
and keep the numbers, since other documents refer to them.

All of them are confirmed by the project's owner.

### 1. Design

The site uses the Where They Stand family's design ([DESIGN.md](DESIGN.md)) and keeps every feature: the weights,
presets and per-indicator sliders, the map, the table, the country pages, the comparison and Behind the rankings
(6 November 2026).

### 2. Typefaces

Headings are set in Source Serif 4 and everything else in Source Sans 3, the family's typefaces, so that the
sister sites look alike (6 November 2026).

### 3. Licence for the code

AGPL-3.0, as for the sister sites ([LICENSE](../LICENSE)). The publishers' figures stay under their own terms, and the
name and mark are not covered (6 November 2026).

### 4. Name

Where Lives Stand, at wherelivesstand.com, a Where They Stand project (6 November 2026).

### 5. The map's projection

Mercator, so that small, densely populated countries such as those in Europe are large enough to see and select. An
equal-area projection was considered and set aside. Antarctica, Greenland and the far-northern Arctic islands are
left off the map because Mercator makes them enormous; Greenland is not in the data in any case (6 November 2026).

### 6. The map comes first

As little as possible sits above the map: the header band, a one-line beta banner and the region tabs, with no
visible heading or introduction. The weights sit beside the map on a laptop and under it on a phone, compact enough
that the panel's foot is level with the map's. [DESIGN.md](DESIGN.md#the-map-and-rankings-view) describes the
layout (6 November 2026, refined 8 November 2026).

### 7. Preset names

Two presets have plain names, Rights and liberties and Remote worker, written `rights` and `remote-worker` in
addresses (6 November 2026).

### 8. Territories

Territories of another country (the Faroe Islands, Jersey, Puerto Rico and the like) are not ranked separately,
because most sources report them under the country they belong to. On the map they are hatched and their hover card
says "not ranked separately"; selecting one, or opening its address, goes to the country it belongs to
(6 November 2026). Places that the publishers report separately, such as Hong Kong and Taiwan, are not territories
in this sense: decision 17 covers them.

### 9. The colour scale

One hue, heather, by lightness, so that the order reads from lightness alone whatever a reader's colour vision
([DESIGN.md](DESIGN.md#the-map)) (6 November 2026).

### 10. Country addresses

Every country has one canonical address, `/country/<ISO3>` with the code in capitals (`/country/GBR`). Other forms
are rewritten to it, and sister sites link to it ([URLS.md](URLS.md)) (6 November 2026).

### 11. No imputation

Nothing is imputed: a country a source does not cover shows "n/a" for that indicator, and observations older than
2015 are dropped ([DATA.md](DATA.md#method)) (recorded 6 November 2026).

### 12. Who is ranked

A country is ranked only if it has at least 20 of the 34 indicators. A dimension with fewer than half of its
indicators is left out of that country's score, so that no dimension rests on one value (recorded 6 November 2026).

### 13. V-Dem's religious-freedom score

Averaged over V-Dem's last three years (2023 to 2025), because it rests on a single question rated by a handful of
experts per country and moves a lot from year to year. It is the only averaged value (recorded 6 November 2026).

### 14. Licence for the site's own text

The text the site writes (its pages, the methodology and Behind the rankings) is licensed under CC BY 4.0, as on
Where MPs Stand and Where Landlords Stand, and stated on the terms page. The figures stay under their publishers'
terms, and the name and mark are not covered (6 November 2026).

### 15. The mark

The site has a picture mark beside its name, as its sister sites do: a desk globe on its stand, in gilt, on a heather
tile. It is no taller than the name and the endorsement, so that the map stays where decision 6 puts it. The favicons
show it too, and the press page offers it (6 November 2026; [DESIGN.md](DESIGN.md#the-mark)).

### 16. Boundaries on the map

The map follows Natural Earth's de facto boundaries at 1:50 million, except in three places, which are drawn as in
Natural Earth's point of view for the United Kingdom (version 5.1.1): Crimea is part of Ukraine; Western Sahara is one
area, apart from Morocco; and the Golan Heights are apart from Israel, an area of their own that is not ranked. That
point of view is not used whole: it is published only at 1:10 million, and it draws Kosovo as part of Serbia and
Abkhazia and South Ossetia apart from Georgia, neither of which is the UK's position. Elsewhere the de facto lines
stay, as they do in that point of view; Aksai Chin, for example, is drawn as part of China. Northern Cyprus and
Somaliland keep their own outlines but are counted with Cyprus and Somalia, so Northern Cyprus no longer has a page of
its own (`/country/CYN` goes to `/country/CYP`). The map's caption and the methodology say that the boundaries are
drawn for illustration and imply no view on the status of any territory or border. `scripts/build_map.mjs` builds the
map ([DATA.md](DATA.md#the-map)) (18 November 2026; confirmed by the owner on 19 November 2026).

### 17. Places reported separately

Places that the publishers report separately from the state that claims or governs them (Hong Kong, Macao, Taiwan,
Kosovo and Palestine) are shown as places of their own, with their own page, and are ranked like any country when
they have at least 20 of the 34 indicators (decision 12). A publisher's figure for one of them is used as the
publisher gives it, and never taken from the row of the state that claims or governs it. This differs from decision
8: territories such as the Faroe Islands, Jersey and Puerto Rico are reported by most publishers under the country
they belong to, so they stay unranked and open that country, while these places are reported apart and so are
treated apart. It follows how the publishers report and implies no view on any place's status, as with the map's
boundaries (decision 16). A place with too few indicators to be ranked still shows every figure that covers it
([DATA.md](DATA.md#method)) (19 November 2026).

### 18. If you're named

The site names no people: it names countries and the publishers whose figures it uses. So it has no separate "If
you're named" page. The family glossary's page is a section of the Corrections page, headed "If you're named"
(`/corrections#named`), with the routes "Errors" and "Unfair descriptions" and the response times in the glossary's
words, and About links to it as "If you're named on this site". The footer keeps the family's six links, so every
page reaches About, Methodology, Corrections, Accessibility and Privacy directly, and "If you're named" through
Corrections (the charity's review plan of 21 November 2026, C4) (21 November 2026).

### 19. Measurement for Google Ad Grants, built and switched off

The charity will apply for Google Ad Grants once it is registered, which needs the Google tag on the sites to count
conversions (the charity's review plan, Part D; its `family/MEASUREMENT.md`). It is built now and off, so the site is
what it was until the owner turns it on. The switch is `ADS` in `src/config.ts`, set at build time and changed in a
pull request, rather than an environment variable in Cloudflare's build settings, so that what is live is always
what the repository says. Off, the pages differ from before only in the kit's version and its inert
`data-wts-conversion` marks, and `public/_headers` is unchanged. On, `scripts/postbuild.mjs` adds the kit's
`measure.js` to every page's head and the kit's Google hosts to the policy in `dist/_headers`; the footer gains
"Measurement choices" on a line of its own after the notices (a control, not a page, so the footer keeps the
family's six links); the privacy page is the measurement version in the glossary's "once registered" words, which
the build refuses while it still says `NNNNNNN` or "(draft". What is measured: a publisher's source opened (an
indicator's publisher in a country's dossier, and each index's publisher on Behind the rankings) and the Donate link
in the kit's shelf. Nothing else: no page views, and never the weights or the countries looked at. The country and
comparison dialogs make the page behind them inert, so the banner moves to the top of an open dialog
(`data-wts-measure-slot`): a reader who lands on a country page can still reach it (21 November 2026).

### 20. Links to a place's page on Where Countries Stand

Where Countries Stand gave a page to each place in the UN's record on 22 November 2026 (its decision 29): the UN's
193 Member States, its two non-member observer States (the State of Palestine and the Holy See) and Kosovo. A place's
page here links to its page there, "Its statements and votes at the United Nations", in words that name no country,
because the two sites name some places differently (this site follows the publishers, "Palestine", "Vatican City";
that one the UN, "State of Palestine", "Holy See"). Places this site shows apart because the publishers report them
apart (decision 17) but that the UN's record does not treat as speakers (Hong Kong, Macao, Taiwan, Western Sahara),
and the Cook Islands and Niue, have no page there and so no link; before, every page linked to a search there for its
name, which on those pages promised statements that do not exist. Neither site's choice implies a view on any place's
status (22 November 2026).

### 21. The family's header and menu

The six sites of the family share one header from kit 2.4.0: the same band, name, endorsement, menu and beta strip,
drawn by the kit's classes (`wts-masthead`, `wts-nav`, `wts-phase`) rather than by each site's own styles, with at
most five links in the menu, the site's main tasks first and About last, and Methodology in the footer rather than
the header (the family glossary, "Header links"). Here the menu is Rankings, Compare, Behind the rankings, About:
"Map and rankings" became "Rankings", and Methodology left the header; it stays in the footer of every page, second
of the family's six links (decision 18), and About and each country's page still link to it. The search, "Find a
country", has left the header too (the owner, 1 December 2026: "bring Where Lives Stand into parity as well,
removing the 'find a country'"), so the band holds what the other sites' do. A place is still found on the map, or by
name with the table's "Filter by name", which now covers the unranked places as well as the ranked, so that one too
small to pick out on the map, such as Macao, is found there. Before, the menu was one row that scrolled sideways on a
phone, with its last items off the right-hand edge; now it is one line down to 360 pixels wide, wraps "About" to a
second line on a narrower phone, and never runs off the edge. The beta banner is the kit's grey strip, still one line so that the map comes
first (decision 6) ([DESIGN.md](DESIGN.md#the-family-kit)) (1 December 2026).

### 22. The family's words

The owner reviewed where the six sites' wording had drifted apart and agreed one set of words (1 December 2026); the
standard is the charity's family glossary (`family/GLOSSARY.md`) as revised that day, and where the site and the
glossary disagreed the site changed. Here:

- The beta banner says "Beta", a space, "This site is still being improved." (on a phone "Still being improved."),
  then "Report a problem". Before, it added "so figures and methods may change", and the tag ran into the sentence.
- The site is served by Cloudflare alone and has no server to take a report form, so, as the glossary allows for
  it, the Corrections page's "Reporting a problem" section (`/corrections#report`) gives the email address and what
  to put in the email. The banner's link and the 404 page's "please tell us" lead there.
- A page reached from the footer has the link's word as its title and heading: "About" (was "About Where Lives
  Stand"), "Corrections" (was "Corrections and problems"), "Accessibility" (was "Accessibility statement") and
  "Privacy" (was "Privacy notice"). "Press and citing" became "Press", the name About links to it by.
- Corrections: the log is headed "Corrections log" (was "Corrections made"); after the response times comes the
  family's sentence on what comes first; and the words that were linked as "impartiality policy" now say where the
  link goes, Where They Stand's corrections page, which summarises the policy.
- About: "Running the site" (was "Who runs it") in the glossary's words, which end "a Where They Stand project"
  rather than "a project of Where They Stand"; "More about the site" (was "Other pages").
- Privacy follows the family's skeleton: the first sentence "This site uses no cookies, advertising or tracking, and
  needs no account.", "Last updated" under it, "Data controller", what is kept, "Your rights", and a link to the
  Information Commissioner's Office's complaints page. The measurement version (decision 19) has the same headings.
- Accessibility: "We reply within 5 working days, and decide within 20 working days." (was "We aim to reply within
  five working days"), the sections named as on the other sites ("Standard and testing", "Known limitations",
  "Reporting a problem"), and a link to the Equality Advisory and Support Service. Its line on JavaScript was wrong
  since the pages were prerendered, and now says what a reader without it sees: the figures under the balanced
  weights.
- The skip link is "Skip to main content"; the 404 page has the family's sentence, the site's three main links and
  the request to report a broken link; the footer's licence sentence is "The code is under AGPL-3.0 and the site's
  own text under CC BY 4.0; each figure is under its publisher's terms."
- Page text has curly apostrophes and quotation marks, in the pages, the dataset's names and descriptions
  (`scripts/build_dataset.py`, `SOURCES.md`, "Côte d’Ivoire") and the page descriptions; the two filters match a
  straight apostrophe typed by a reader. Straight ones stay in code.

The site still writes as "we". `test/build/pages.test.ts` pins these words in the built pages (1 December 2026).

### 23. The family's page, type, buttons and fields (kit 2.5.0)

The owner agreed to bring the six sites into line wherever they had drifted apart (1 December 2026), and the family
kit 2.5.0 now holds the parts each site had built for itself. Where the kit's value and the site's differed, the
kit's was taken ([DESIGN.md](DESIGN.md#the-family-kit)):

- The column is the family's: 72rem with the kit's gutter (16px on a phone, 48px on a computer), for the header,
  the beta banner, the map view, the text pages and the footer alike; the owner agreed the move to 72rem with the
  rest of the kit. It was 84rem with a 32px gutter, so on a computer the name, the text and the footer start further
  in, at the same place as on the other sites. The map view takes the same column, with no wider one of its own,
  since every part of a page lines up with the header (the family glossary, Design). From about 1200 pixels wide the
  map is 664 pixels across rather than 808 (at 1280) or 856 (at 1440); at 1024 it is the same size as before. So that
  nothing else is lost in the narrower column, on a computer the region tabs wrap onto a second line beside the zoom
  buttons rather than scrolling, so every region shows, and the rankings table runs under both the weights and the
  map, across the whole column, so every column of it shows from 1024 pixels wide. The weights no longer stay in
  view beside the table as it scrolls; they stay beside the map.
- Running text is held to the kit's reading measure, 46rem (was 52rem), and a page's first paragraph is the kit's
  lede. Body text is 17px on a phone and 18px on a computer (was 17px everywhere); headings take the kit's sizes
  (a text page's title 32 to 44px, a section 24 to 30px).
- Links are heather and underlined, and no longer turn ink under the pointer; the underline thickens instead. Focus
  is the kit's heather ring.
- Buttons and fields are the kit's: 44px tall, with a 1px edge that meets 3:1 contrast (the site's fields were
  40px with a grey fill and a 1.6:1 edge). The zoom buttons, the dialogs' Close and Swap and the country page's
  Compare are the kit's buttons; the region tabs are 44px tall (36px with a mouse on a computer, as before),
  and the presets and Reset reach 44px on a touch screen.
- The skip link, visually hidden text, the footer's links and notices (now under the family's "About this site",
  starting with the family's short independence line), the web manifest, the font preloads, the sharing tags and
  the description of who publishes the site are the kit's, and the site's own copies are gone.

`test/build/pages.test.ts` pins the kit's head, publisher and skip link in the built pages (2 December 2026).

Kit 2.5.1 (2 December 2026) keeps the space between list items for plain lists only, so the footer's shelf sits a
few pixels tighter and the site's own lists in the map, the table and the dialogs no longer need `li` in their
`.app-ui` margin rule.

### 24. The owner's decisions of 2 December 2026

The owner settled the points the family glossary had left open (the owner, 2 December 2026), and they are rows in
the charity's `family/GLOSSARY.md`; family kit 2.5.2 came with them, changing nothing this site shows. Here:

- "The legal basis, on the privacy page": Privacy has a "Legal basis" section, before "Your rights", saying the site
  relies on legitimate interests for what it handles to run itself: the emails people send, with their reports of
  problems and corrections, and Cloudflare's handling of each request to deliver the site and keep it secure. The
  measurement version (decision 19) has the same section; it already said that the legal basis for measurement is
  your consent, so that is not said twice. Both dates are 2 December 2026.
- "Liability, in the Terms": already the glossary's sentence for a site that writes no briefings, "To the extent the
  law allows, Where They Stand is not liable for any loss arising from use of, or reliance on, the site."; unchanged.
- Already so, and checked: "Home page title" ("Where Lives Stand: quality of life, country by country", in the
  title, `og:title` and the title the app sets); "The mark in the header" (a link home, out of the tab order and
  hidden from screen readers, beside the name); "The About page's opening" (the `wts-lede` paragraph); "The press
  page" ("Press" as About's link, the title and the heading, decision 22).
- Not applicable: "Impartiality" (the site has no section on staying fair to parties; Corrections' link to the
  charity's impartiality policy goes to Where They Stand's corrections page, which summarises it); "Menu groups"
  (the menu has no groups); "The kinds of briefing" (the site has no question box).

`test/build/pages.test.ts` pins the legal basis and the liability sentence in the built pages, and
`test/measure.test.ts` the measurement version's "Legal basis".

### 25. The privacy notices after the owner's privacy audit (the owner, 2 December 2026)

The owner had the family's privacy notices audited and asked for the changes to be made at once. Both notices, the
live one and the draft for when measurement is on (decision 19), are dated 2 December 2026 and now:

- Say that Cloudflare, Inc. hosts the site on its network, as our processor; that its analytics and visitor
  tracking are turned off; and that if it has to check that a visitor isn't an automated program it may set a
  short-lived security cookie for that purpose only. The first sentence still says the site uses no cookies, as the
  glossary has it; the security cookie is the exception the notice explains. The site is a Cloudflare Worker serving
  static files, so there is no server, AI or backup to describe.
- Say that email to admin@wherelivesstand.com passes through Cloudflare's email routing to the charity's email
  account at Google (Gmail).
- Have an "Outside the UK" section, before "Legal basis" (the site has no "Other organisations" section): Cloudflare
  in the United States, certified under the UK Extension to the EU–US Data Privacy Framework, with the EU standard
  contractual clauses and the UK Addendum in its data processing addendum (linked); email kept by Google, also
  certified under the UK Extension; and that people can ask for a copy of these safeguards. The draft adds that what
  the Google tag sends goes to Google LLC, in the United States.
- Name the rights to a copy, correction, deletion and restriction in "Your rights", with the right to object to
  what rests on legitimate interests in its own paragraph; the draft also says consent to measurement can be
  withdrawn at any time without affecting measurement made before.
- Have a "Complaints" section after "Your rights": complain to us first, we acknowledge within 30 days, keep people
  told and tell them the outcome, and they can complain to the Information Commission (the ICO), which now appears
  once.

In the draft, Google is named as Google LLC where it is said to receive the measurement, and "no cookie is set"
became "Google sets no cookie", since Cloudflare's security cookie is possible either way. The draft already said
that the choice is kept in the reader's own browser storage, that the "_gcl_" cookies last 90 days, and how to
withdraw. No code changed: the site sets no cookie or storage itself, and the only storage code is the kit's
measure.js consent record, which is off.

`test/build/pages.test.ts` pins the new parts of the live notice, and `test/measure.test.ts` those of the draft.

### 26. The UX audit of December 2026 (the owner, 3 December 2026)

The owner had the family's sites audited for usability and asked for its points to be taken up unless there was a
compelling reason not to. Here:

- On the map and rankings view the weights now come before the table in the page: the map, then the weights, then
  the 186 rows of rankings. On a phone a reader met the presets and sliders only after scrolling past the whole table;
  now they sit straight under the map, as decision 6 says. On a computer nothing moves: the weights stay beside the
  map and the table under both (decision 23). The map's first skip link goes to the weights, the second to the
  table. `test/build/pages.test.ts` and `scripts/a11y.mjs` check the order.
- Copy slips on the methodology and Behind the rankings, fixed where they are written: the method page's link to
  WHO's road deaths lost the closing parenthesis of its address, which left a stray ")" after the indicator's name
  (`src/lib/markdown.tsx` now keeps parentheses that come in pairs); the climate indicator's publisher read "Derived
  from WorldClim 2.1 normals + GeoNames city populations", so Behind the rankings said "from Derived from"; the
  units wrote ranges with hyphens and "=" ("Score 1-5 (lower = more peaceful)", "per 100k") where the site writes "1
  to 5", "lower is" and "per 100,000", and negative numbers with a hyphen rather than a minus sign; the Gini's
  description said "(0 = equal)"; and "The rest are composite indices" counted climate comfort, which is derived
  from measurements. `scripts/build_dataset.py` also wrote a straight apostrophe that had been corrected by hand in
  `SOURCES.md`, so a rebuild had undone it.
- A country's dossier listed seven of its indicators' figures twice: in the table of every indicator and again under
  "Selected figures". That section now holds only what the table does not, the climate figures behind the climate
  comfort score, under the heading "Climate where people live", with temperatures below freezing written with a
  minus sign; the sentence on how many indicators cover the country moved under the table, so it shows for every
  country, Palau included, which has no climate figures. `test/build/pages.test.ts` checks that no indicator's
  figure is repeated there. The heading was the implementer's suggestion; the owner approved it on 4 December 2026.
- Family kit 2.6.0: the footer's shelf now has a third group, "Games", holding Understudy: Lumaya, which the shelf had
  drawn under "International". The family glossary names three shelves (United Kingdom; International; Games). CI's
  kit job is raised to 2.6.0.

### 27. Family kit 2.6.1 (the owner, 4 December 2026)

After a check of how soon each family site shows its first words on a slow phone connection, the owner asked for the
fixes. Kit 2.6.1 makes Source Serif 4 its 20pt cut, the font at one optical size, so the file every page preloads is
49 KB, not 122 KB, and headings no longer wait for it. CI's kit job and the footer test name 2.6.1.

### 28. The map's paths are made ahead of time (the owner, 4 December 2026)

Google's PageSpeed Insights found the home page held a slow phone for about a second while the app took over. Most
of it was the map: react-simple-maps turned the geometry into paths for 237 shapes in the browser, along with two
border outlines the site never draws, all in one step. The projection never changes, so `scripts/map_paths.mjs` now
makes the paths once, from `src/data/world-50m.json`, into `src/data/world-paths.json`, and the map draws them
straight from that file; `test/map.test.ts` fails if the geometry changes and the paths are not made again. Points are
kept to a tenth of a unit of the 960 by 520 frame, less than half a pixel on a computer screen at the closest zoom, so
the file is the same size to download as the geometry was (163 KB compressed). Each shape's size, which decides
whether it is too small to be a Tab stop, is taken from the rounded path, so the rule goes by what is drawn. The app
also now replaces the static HTML as a transition (`src/main.tsx`), so the browser can answer taps and scrolling while
it works. On a phone-speed test the longest pause fell from about 1.1 seconds to about half a second.

### 29. Family kit 2.7.0 (the owner, 4 December 2026)

After Google's PageSpeed Insights checks of the family's sites, the owner asked for the fixes. Kit 2.7.0 puts the
kit's stylesheets into one, `/family/kit.css`, which the kit's head links, so every page waits for one small file
where it had two (`fonts.css` and `family.css`); and it gives each font stand-ins sized to it, so a page keeps its
lines when the fonts arrive instead of rewrapping and moving. CI's kit job and the footer test name 2.7.0.

### 30. Complaints, security headers, security.txt, the secret scan and the measurement test (the privacy plan of December 2026)

The charity's privacy plan (Part C, items 4 to 9; 5 December 2026), as far as it applies to a static site.

- Complaints. The law asks for an electronic way to complain about how personal information is handled (Data
  Protection Act 2018, section 164A). The sister sites add a choice to their report forms; this site has no server
  to take a form, so Corrections says to write to the same address and say that it is a complaint, with the
  family's promise: acknowledged within 30 days, kept told of progress, told the outcome.
- Headers. `public/_headers` already sent the family's set. Its policy gains `object-src 'none'`, and keeps
  `base-uri 'none'`, stricter than the family's `'self'`. HSTS stays a year with no `preload`.
- security.txt. `public/.well-known/security.txt` (RFC 9116): Contact, Expires a year ahead, Preferred-Languages,
  Canonical and a link to `SECURITY.md`. `npm run test:build` fails once it has expired, and the charity's nightly
  check warns 60 days before.
- Secrets and fixtures. CI's "secrets" job runs gitleaks 8.21.2, pinned by its checksum, over the repository and its
  history, and `scripts/check_fixtures.py`, the family's check that the tests hold no email address that could be a
  real person's. It found none here.
- Restores. Nothing to do: the site keeps nothing, so there is no backup to restore.
- Measurement. `scripts/measure-check.mjs` is the family's browser test, copied from the charity's `family/tools/`.
  The switch is a line of `src/config.ts`, so `scripts/measure-ci.mjs` builds a copy of the source with the switch
  on and the draft notice finished, serves it with its own headers, and runs the test on two pages (CI's
  "measurement" job; `npm run check:measure`): no request to a Google host before "Accept", the two buttons the
  same, "Reject" stores only the choice, withdrawing deletes the `_gcl_` cookies. Nothing in the repository changes.
