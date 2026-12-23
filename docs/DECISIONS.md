# Decisions

The product decisions behind Where Lives Stand: what was decided, why, and when. How each one is carried out is in
[DESIGN.md](DESIGN.md), [DATA.md](DATA.md) and [URLS.md](URLS.md). Add new decisions at the end with the next number,
and keep the numbers, since other documents refer to them.

Each says who decided: the owner, with the date, or the implementer, where the owner left the how to them.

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
Since the weather and climate dimension became three indicators, a country needs 22 of the 36
([decision 33](#33-the-weather-and-climate-dimension-remade-the-owner-5-december-2026)). Since life expectancy and median income
were added, it needs 23 of the 38 ([decision 44](#44-life-expectancy-and-median-income-scored-the-charitys-research-plan-of-8-december-2026)).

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

The map draws Crimea that way, but the figures count it with Russia, which runs it, de facto: the broadband speeds
and the climate scores both put Crimea's people and Speedtest results in Russia's figures (the owner, 6 December
2026; [decision 34](#34-east-jerusalem-micronesia-the-weather-scores-crimea-and-the-sources-terms-the-owner-6-december-2026)).

### 17. Places reported separately

Places that the publishers report separately from the state that claims or governs them (Hong Kong, Macao, Taiwan,
Kosovo and Palestine) are shown as places of their own, with their own page, and are ranked like any country when
they have at least the number of indicators decision 12 sets (23 of the 38 since decision 44). A publisher's figure for one of them is used as the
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

### 30. Palestine’s figures from before the war count as missing (the owner, 5 December 2026)

For Palestine, figures from before the war that began on 7 October 2023 count as missing (the owner, 5 December
2026). Palestine’s safety and infrastructure scores had rested on figures that no longer describe life there: a
homicide rate for 2022, road deaths for 2023 and internet use for 2023. How it is carried out is the implementer’s
choice, not the owner’s:

- The figures are annual, so every figure for 2023 or earlier counts as missing, and those for 2024 on are kept.
  Some of the later ones may still rest on surveys from before the war, such as access to electricity, 100% for
  2024; they are kept because their year is after the war began.
- Climate comfort, from 1970 to 2000 climate averages, has no year and is kept, since the war does not change the
  climate.
- Otherwise the usual rules apply. Nine figures are left out (homicide, road deaths, income inequality,
  unemployment, healthy life expectancy, essential health services, education, internet use and air pollution), which
  leaves 16 of the 34 indicators, fewer than the 20 a place needs to be ranked (decision 12). So Palestine is no
  longer ranked, and 185 countries are: its page shows its 16 figures with no world rank or dimension scores, as for
  Taiwan or Kosovo. Before, it was 106th, with a score of 52.9.
- Palestine’s page says why, in a sentence of its own: “Figures for Palestine from before the war that began on
  7 October 2023 are left out, because they don’t describe life there now. Most figures are published by year, so this
  leaves out every figure for 2023 or earlier.” Its “not ranked” line says that too few figures are left once those are
  left out, and the methodology says the same.

`MISSING_BEFORE` in `scripts/build_dataset.py` holds the rule, and `test/places.test.ts` checks it.

### 31. Family kit 2.8.1 and the owner's new direction (the owner, 5 December 2026)

The owner wants the family to feel like a talented developer doing interesting things, not like a government service,
a think tank or a charity built from a template, and approved the playful touches below; accuracy about the figures
and their sources comes first, and nothing makes fun of real people. What the owner decided on 5 December 2026:

- Family kit 2.8.0 (now 2.8.1, which changes only the hub's link card): a lighter, larger look with no grey boxes.
  The "Beta" tag sits beside the site's name and links to the report section of Corrections, in place of the strip
  under the header; the report section's introduction starts "This site is still being improved." The footer's
  links are About, Methodology, Use it, Corrections, Privacy, The small print and Source code, its licence paragraph
  starts "Quote it, share it, use it: just say where it came from.", and it ends "Made by Rob Mitchell". CI's kit
  job names 2.8.1.
- Press is "Use it", at `/use-it`, opening with the family's paragraph ("Use it. Quote it, cite it, screenshot it
  and share it …"). Terms and Accessibility are one short page, "The small print", at `/small-print`, with sections
  `#terms` (and `#reuse`) and `#accessibility`. The old addresses, with or without a trailing slash or `.html`, are
  sent there by a 301, keeping the query, which Cloudflare's own redirect handling was checked to do.
- About is rewritten in the site's own words, without the headings every site shared, and credits Rob Mitchell with
  a link to his note on the hub's About page.
- The voice: warmer and plainer on the home page, About, Use it, The small print, Corrections, the 404 page and the
  table's empty filter.
- Something live on the home page, from figures the site already has: beside the rankings' heading and filter, the
  newest changes to the figures with their dates, and a link to the corrections log.
- The 404 page's own line, "This page ranks 186th of 185.", made from the count of ranked countries so it stays
  true. Since 6 December 2026 it takes the place of the family's sentence rather than following it (the owner).
- The table's filter: "UK", "Britain" and "Great Britain" find the United Kingdom (it had found Ukraine), "Holland"
  the Netherlands, and England, Scotland, Wales and Northern Ireland the United Kingdom with the note "England isn’t
  ranked on its own: the figures are for the United Kingdom." (for each nation). Its box says "For example, Norway",
  and typing "Lumaya" says "Lumaya is fictional, so it isn’t ranked. You can run it, though: Understudy: Lumaya",
  linking to the game.
- "Shuffle the weights", by the presets: random weights, with the note "Random weights, not a recommendation. See how
  far the order moves."
- Presets: "Physical" is renamed and "Institutional" becomes "Rule of law", keeping their ids (`physical`,
  `institutional`), so `?preset=` links still work; Institutional and Rights and liberties had nearly the same
  weights and summaries, and are to be made genuinely different.
- A hello for developers in every page's source, and `/humans.txt`, naming Rob Mitchell.
- Where Countries Stand's country pages are linked without `.html` (its decision 46).

The implementer's choices in carrying these out, which the owner may change:

- "Physical" is "Fresh air and good weather" rather than "Fresh air and sunshine": the climate dimension measures
  more than sunshine (mild days and nights, low mugginess, moderate rain, and sunshine), and the owner is
  reconsidering the climate measure, so the name shouldn't promise one part of it.
- Rule of law and Rights and liberties are now different starting points. Rule of law puts governance first, with
  safety close behind ("Clean government, courts that work and safe streets first."; governance 100, safety 80,
  economy 60, rights 45). Rights and liberties puts civil liberties first ("A free press, free elections and equal
  rights first."; rights 100, governance 60, health 55, safety 45, economy 40). Before, both put rights (100) and
  governance (95) first and the economy third, and their summaries differed by one word.
- The live strip shows the newest two entries of `src/data/changes.ts` (Syria's and the Netherlands' corrected
  governance figures, and Palestine's figures from before the war), which the Corrections log also reads; a "biggest
  mover" needs an earlier copy of the figures that the site doesn't keep. `test/changes.test.ts` checks what each
  entry says of the figures against the data. The strip sits beside the rankings, under the map and the weights,
  because the map comes first (decision 6).
- The filter also finds "US" and "USA" as the United States (which "us" in Russia and Australia had hidden), and its
  empty state says what happened and what to try: "We can’t find a ranked country called “…”. Try part of the name,
  or its three-letter code, such as NZL.", or that the place is under "Not ranked".
- The shuffle sets each dial from 0 to 100 in steps of 5, never all at zero and never exactly a preset; the note
  stays until the dials change. Nothing animates.
- The Corrections page has no form (the site has no server), so the owner's thank-you line, "Every report is read by
  a person, and spotting mistakes is how the record stays right.", follows the instructions for the email.
- The family kit's description of the site says "186 countries" (its `projects.json`, in `head.html`'s link-card alt
  text and in `site.webmanifest`). The kit's copy is kept unedited, so `scripts/postbuild.mjs` writes the count this
  build ranks into the served pages and manifest. The link card's picture, `card.png`, said 186 until family kit
  2.11.1 (8 December 2026), which redrew it, and the kit's description, for 187 countries on 38 published indicators
  (decision 44). The card is a picture, so it says those numbers until the kit redraws it again.
- The small print adds today's automated check to the accessibility testing record, and the terms' date moves to
  5 December 2026, since their wording changed (nothing in them was dropped).

### 32. Palestine's broadband speed leaves out Israeli settlements (the owner, 5 December 2026)

Palestine's fixed-broadband speed (Ookla's tests for July to September 2026) was 261 Mbps, faster than Jordan's or
Turkey's, because tests from Israeli settlements in the West Bank and from Israeli towns on the edge of Natural
Earth's coarse outline counted as Palestine's. The owner decided that tests from settlements are left out. Palestine
stays unranked (decision 30), so only its own page changes. Its page says so in one sentence after the note on figures
from before the war: "Tests from Israeli settlements are left out of Palestine’s broadband speed."

The implementer's choices in carrying it out, which the owner may change:

- The settlements are Peace Now's published map (its GIS layers, settlements, outposts, settler farms and settlement
  industrial areas as of 14 November 2024, and its settlements in East Jerusalem): built-up outlines, not points, so
  a large settlement such as Ariel or Ma'ale Adumim is covered whole. The one planned settlement on the map (E1),
  with nobody living there yet, is not counted. Peace Now's 2018 map on OCHA's data portal was the alternative; it
  has 201 built-up areas to the newer map's 426, missing most outposts and farms.
- A tile (a square about 520 m across there) is left out if any part of it comes within 250 m of a built-up area.
  The margin covers building since November 2024 and the error in a phone's location. The result hardly depends on
  it: 162.4 Mbps with no margin, 161.7 at 250 m, 163.4 at 500 m and 161.5 at 1 km; a wider margin starts to take in
  Palestinian towns next to settlements.
- The boundary: a tile counts for Palestine only if its centre is inside both Natural Earth's outline, which the map
  draws, and OCHA's boundary of the West Bank and Gaza (COD-AB, from the Palestinian Ministry of Planning), and it
  doesn't straddle OCHA's line, since its tests could come from either side. This leaves out 175 tiles along the
  Green Line (5,533 tests, averaging 394 Mbps) without a blanket rule for every border; a rule dropping tiles within
  1 km of any land border was considered and set aside, because it would move only Palestine and Myanmar. Leaving
  out tiles within 1 km of OCHA's line instead would give 164.7 Mbps.
- East Jerusalem stays where the map puts it. Natural Earth's de facto outline, which the site's map follows
  (decision 16), counts East Jerusalem with Israel, so its tests, Palestinian neighbourhoods and Israeli settlements
  alike, count in Israel's figure, as before; OCHA's boundary would add them to Palestine's. Whether East Jerusalem's
  Palestinian neighbourhoods should count for Palestine is a question for the owner (answered in decision 34: they
  stay with Israel, as the map draws them).
- No other country changes: the tiles taken out of Palestine's figure are not added to Israel's.
- Before: 261.2 Mbps from 32,533 tests in 1,091 tiles. After: 161.7 Mbps from 16,376 tests in 353 tiles. Tests near
  settlements averaged 345 Mbps (10,624 tests). Ookla has no tests from Gaza for the quarter, so the figure is the
  West Bank's.

`scripts/derive_broadband.py` holds the rule, and copies of both maps are in `data/sources/`.

### 33. The weather and climate dimension, remade (the owner, 5 December 2026)

The owner decided that the climate measure is remade: climate averages for 1991 to 2020, at the finest resolution that
is practical and openly downloadable; each place scored before the scores are averaged, weighted by population; heat
stress (heat and humidity together), cold, rain and daylight counted, and wind if it helps; and the dimension split
into two or three indicators. The old measure, "Climate comfort", took WorldClim's 1970 to 2000 averages at a
resolution of 10 minutes (about 18 km) at every city of 15,000 people or more, averaged each country's climate over
its cities and then scored that average climate, which nobody need live in.

The implementer's choices in carrying it out, which the owner may change:

- Three indicators: "Heat and humidity", "Cold and dark" and "Rain", each "(where people live)", each a comfort score
  from 0 to 100, averaged over the 12 months. The formulas and thresholds are on the methodology page (SOURCES.md,
  written from `scripts/climate_score.py`). Heat stress is the Australian Bureau of Meteorology's simplified wet-bulb
  globe temperature of the average daily high and the vapour pressure (from 26, no penalty, to 36, the full penalty).
  Cold counts the daytime high (with wind chill at 10°C or less, which is how wind counts), the night's low and the
  sunlight, so the dark of a northern winter counts. Rain counts the days with rain and the rainfall. Wind on its own
  is left out: a breeze is welcome in the heat, and monthly averages can't tell a sea breeze from a few gales.
- The data. TerraClimate's 1991 to 2020 averages (on a 2.5-minute grid) were the first choice, but both its hosts,
  `climate.northwestknowledge.net` and `thredds.northwestknowledge.net:8080`, refused or dropped the connection. So
  the climate is WorldClim 2.1's 1970 to 2000 averages on a 2.5-minute grid (about 4.6 km), brought to 1991 to 2020 by
  the change between the two periods in CRU TS 4.09 (University of East Anglia, 0.5°), month by month: the change in
  the average high, low and vapour pressure is added, and rainfall is multiplied by the ratio of the two periods'
  (with 10 mm added to both, and the ratio kept between 0.5 and 2, against small dry-season totals). This is the
  "change factor" method WorldClim uses for its own monthly series. Days with rain are CRU TS's own 1991 to 2020
  averages, interpolated to the finer grid. Sunlight and wind stay WorldClim's 1970 to 2000 averages, which CRU TS
  doesn't give in the same form; Behind the rankings says so.
- Where people live: the GHS-POP grid of population in 2020 (European Commission JRC, release 2023A, 30 seconds of
  arc, about 1 km). Each 1 km square goes to the country whose Natural Earth 1:10m outline holds its centre, with
  Crimea, Western Sahara and the Golan Heights drawn as on the site's map (decision 16; since decision 34, Crimea
  counts with Russia, de facto, and only Western Sahara and the Golan Heights are drawn as on the map); squares on a coast that no
  outline holds go to the outline they touch, then to one within 0.02° (about 2 km), so that atolls and small islands
  are covered. A 2.5-minute climate square on a border is split between countries by its 1 km squares, so nobody is
  counted twice; Northern Cyprus and Somaliland count with Cyprus and Somalia. Of the 7.84 billion people on the grid,
  0.06% are in no country's outline even then.
- Guard rails. A country's people on the grid are checked against GeoNames' population for it: under half or over one
  and a half times, it has no climate scores, and over one and a half times in a country of a million or more the
  build stops, since something would be counted twice. A place also has no scores if more than 5% of its people have
  no climate values, or fewer than 1,000 people are on the grid. Eight places have no scores: Western Sahara (555,600
  people on the grid against GeoNames' 273,000, which is out of date), Gibraltar, Montserrat, Saint-Martin, Saint
  Helena, the Pitcairn Islands, and Natural Earth's outlines of the Siachen Glacier and the Southern Patagonian Ice
  Field. No ranked country is among them. `test/climate_score_test.py` tests the formulas and the guard rails, and
  `test/climate.test.ts` the published scores.
- The scores are rescaled between goalposts at the 2.5th and 97.5th percentiles, like every other indicator. The old
  climate score was used as it stood (0 to 100), which left the dimension narrower than the others; rescaled, the
  climate counts as much as any dimension at the same weight.
- Decision 12's rule moves from 20 of 34 indicators to 22 of 36, so that the split doesn't change who is ranked by
  itself. Micronesia, which the old measure didn't cover (no city of 15,000), now has 22 of 36 and is ranked (119th at
  the balanced weights, and last but one on the weather); 186 countries are ranked. Palestine has 18 of 36 and stays
  unranked (decision 30): its climate has no year, as before, and is kept.
- Checked against weather stations' averages (Wikipedia's weather boxes, which cite the national weather services,
  most for 1991 to 2020; the WMO's own normals could not be reached): hottest-month highs are mostly within 1°C. The
  exceptions are WorldClim's: Massawa, on Eritrea's Red Sea coast, is about 30°C on the grid against the station's
  41°C; highland night lows are too warm (Sanaa 8°C against 3°C, Asmara 9°C against 4°C, for 1961 to 1990); and Mexico
  City's lows are cooler than Tacubaya's, which is in the city's heat island. CRU TS counts a day with 0.1 mm of rain
  as a day with rain, where most weather services count 1 mm, so its counts are higher (London 150 against 112); the
  rain thresholds are set on CRU's counts.
- What moved. On the weather, the dry, sunny subtropics now lead (Morocco, Namibia, Cabo Verde, South Africa, Jordan),
  where Eritrea, South Africa and Zimbabwe did; humid Central America falls (Costa Rica from 54th to 144th, Guatemala
  from 21st to 95th), and Kazakhstan and Mongolia rise. At the balanced weights, Finland moves from 6th to 2nd and
  Iceland from 12th to 8th, since the cold is now one of three indicators, and the Nordic countries' mild summers
  count in full; Andorra and Canada join the top 20, and Portugal (23rd) and Singapore (21st) leave it. Only Palau
  (41st to 52nd), Uzbekistan (91st to 80th) and Colombia (86th to 100th) move more than ten places.

`scripts/derive_climate.py` derives the scores into `data/sources/climate.json`, and `scripts/fetch_sources.sh`
downloads its sources again.

### 34. East Jerusalem, Micronesia, the weather scores, Crimea and the sources' terms (the owner, 6 December 2026)

The owner answered the questions left open by decisions 32 and 33:

- East Jerusalem: its broadband tests count for Israel, as the map draws it. The owner doesn't mind either way, so it
  stays as decision 32 left it (the owner, 6 December 2026).
- Micronesia, which now has 22 of the 36 indicators, stays ranked (the owner, 6 December 2026).
- The weather scores are rescaled between goalposts at the 2.5th and 97.5th percentiles, like every other indicator,
  which is why Finland and Iceland rose (decision 33). The owner approves (the owner, 6 December 2026).
- Crimea: "Crimea is and will be de facto Russia" (the owner, 6 December 2026). So every figure counts Crimea with
  Russia, which runs it. The broadband speeds already did, since they follow Natural Earth's de facto outlines (though Ookla
  publishes no Speedtest results from Crimea for July to September 2026); the climate scores had put Crimea's people in Ukraine, as the map draws it, and now count them with Russia.
  `scripts/derive_climate.py` takes only Western Sahara (and the Golan Heights) from Natural Earth's point of view for
  the UK, and `test/climate_score_test.py` checks it. The map itself doesn't change: it still draws Crimea as part of
  Ukraine (decision 16), and the methodology's account of the boundaries says that the figures count it with Russia.
  Western Sahara and the Golan Heights stay as they were. Crimea's 2.3 million people on the population grid move
  from Ukraine (43.9 million to 41.6 million) to Russia (145.8 million to 148.1 million), and only those two countries' climate scores change, by 0.4 points or less on
  the comfort scale: Russia's "Cold and dark" from 49.3 to 49.5 and "Rain" from 84.8 to 84.9; Ukraine's "Heat and
  humidity" from 99.7 to 99.8, "Cold and dark" from 57.3 to 56.9 and "Rain" from 91.5 to 91.4. On the weather
  dimension Russia goes from 58.6 to 58.8 (140th to 138th, passing Lithuania and the Dominican Republic) and Ukraine
  from 67.6 to 67.4 (99th, as before). At the balanced weights nobody moves: Ukraine stays 87th (57.6) and Russia
  108th (52.4).
- The sources' terms: the owner asked for the terms of every source added in decisions 32 and 33 to be checked, and
  the site made to comply (the owner, 6 December 2026). What the implementer found on 6 December 2026, and did:

| Source | Licence | Attribution asked for | Copy in the repository |
|---|---|---|---|
| Peace Now's GIS layers (ArcGIS item e3848dc0a04c44cc9ad9f7db228cd3a3) | None published: the item's licence field is empty, its credit is "Peace Now (www.peacenow.org.il)", and the site says "© 2026 Peace Now" | None prescribed; credited as "Peace Now (www.peacenow.org.il)" | Not granted, so the copy was taken out of `data/sources/`; `fetch_sources.sh` downloads it into `data/raw/` |
| OCHA's COD-AB for the State of Palestine (HDX) | CC BY-IGO 3.0 | The licence's: the licensor's notices, the title, the licence's address, and no suggestion of endorsement | Allowed with the licence's address; the outline is kept unchanged, with its credit and licence in SOURCES.md |
| WorldClim 2.1 | "The data are freely available for academic use and other non-commercial use. Redistribution or commercial use is not allowed without prior permission." | The citation: Fick and Hijmans (2017) | Not allowed; none is kept (only the site's own country averages, in `climate.json`) |
| CRU TS 4.09 (University of East Anglia, CEDA) | Open Government Licence 3.0 | "Please use the attribution Climatic Research Unit (University of East Anglia) and Met Office", and CEDA's citation | Allowed; none is kept, because of its size |
| GHS-POP R2023A (European Commission JRC) | "Reuse is authorised, provided the source is acknowledged" (Commission Decision 2011/833/EU, from the GHSL Data Package 2023; the AWS open data registry gives CC BY 4.0, but the JRC's catalogue page refused the request) | The dataset citation, Schiavina et al. (2023), with its DOI | Allowed; none is kept, because of its size |
| GeoNames `countryInfo.txt` | CC BY 4.0 | Credit to GeoNames | Allowed; none is kept |
| Natural Earth | Public domain | None needed; "Made with Natural Earth" suggested | Allowed |
| Ookla's open Speedtest data | CC BY-NC-SA 4.0 | Ookla's suggested wording, now in SOURCES.md | Allowed, non-commercially and on the same terms; `ookla_fixed.json` is the site's analysis, so it is under CC BY-NC-SA 4.0 too |

SOURCES.md, which the methodology page shows, now has a section of credits and licences for the derived figures
with each source's wording; the CRU credit names the Met Office as CRU asks; and the small print says that the
broadband speeds are under CC BY-NC-SA 4.0, since ShareAlike carries Ookla's licence to the site's analysis. The
footer's sentence that each figure is under its publisher's terms stays. Two things are for the owner: WorldClim
and Ookla both allow only non-commercial use. A charity's free site with no advertising looks non-commercial under
both, but neither defines it for a charity; WorldClim (info@worldclim.org) could be asked to confirm that, and that
the site's country averages, in `climate.json` and on its pages, are not a redistribution of its data. And the copy
of Peace Now's map is still in the repository's history, which only rewriting the history would remove.

### 35. Complaints, security headers, security.txt, the secret scan and the measurement test (the privacy plan of December 2026)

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

### 36. The privacy notice's shared blocks come from the family kit (the owner, 6 December 2026)

The charity's privacy plan of December 2026 (Part C, item 10): the six sites' privacy notices share six blocks of
wording, and each site held its own copy. They are now worded once, in the family kit (kit 2.9.0), and each site
takes them from the kit, so a change is made once. The owner chose, on 6 December 2026, one contact address in every
notice and one paragraph about Cloudflare for all six sites.

The blocks are "Data controller", the paragraph about Cloudflare (under this site's "Visiting the site"), "Outside
the UK", "Your rights", "Complaints" and, in the draft for when measurement is on (decision 19), "Measuring visits
for Google's advertising grant". The sections between them stay the site's own: "Visiting the site", "Emails" and
"Legal basis". Both notices are dated 6 December 2026.

- Where they are. The kit's `sync.mjs --privacy src/family-privacy` writes the blocks for this site into
  `src/family-privacy/`: `privacy.json`, which the build reads, and the same blocks as HTML ([DESIGN.md](DESIGN.md),
  "The family kit"). The folder is in `src/`, not `public/`, because the measurement version is a draft until the
  charity is registered and says "charity number NNNNNNN": it must not be at a public address. Only `dist/` is
  served, and the build copies nothing from `src/` into it.
- How the notices take them. `vite.config.ts` reads `privacy.json` at build time and hands the app, as
  `virtual:privacy`, only the set its notice shows: the plain set as the site ships, the measurement set while the
  switch is on. `KitBlock` in `src/pages/StandardPages.tsx` draws a block as the page's own `<h2>` and paragraphs.
  Nothing is fetched in the reader's browser. Until now the whole draft, its "NNNNNNN" included, was in the script
  every page loads, though no page showed it; with measurement off, no file of the build now holds the kit's
  measurement blocks or "NNNNNNN". The draft's few sentences of the site's own are still in that script.
- What changed for readers, in the notice as it is today. "Data controller" ends "Contact:
  admin@wherelivesstand.com." The paragraph about Cloudflare is the kit's: Cloudflare hosts the site and delivers its
  pages, as our processor; it sees each request as it passes, including the IP address, possibly outside the UK,
  under Cloudflare's privacy policy, which is now a link; then the two sentences on analytics and the security
  cookie, as before. That replaces "Cloudflare, Inc. ... handles every request", the sentence on what any web server
  receives, and "Cloudflare's privacy policy describes how it treats that information". The site's own sentence,
  "We do not add analytics, and Where They Stand does not receive or keep a record of visits.", stays, as a
  paragraph of its own after it. "Outside the UK", "Your rights" and "Complaints" read as they did; the email address
  in the last two is now a plain link to write to, without the subject line "a problem or a correction".
- What changed in the draft. The same, and: "Google LLC, in the United States, receives this information" ("and Google
  sets no cookie" stays: decision 25 chose it because Cloudflare's security cookie is possible either way, and the kit
  took this site's wording for all six sites); a last sentence on changing your mind, "Withdrawing your consent does
  not affect measurement made before you withdrew it."; and in "Outside the UK" the kit's sentence, "If you accept
  measurement, what the Google tag sends goes to Google LLC in the United States, under the same certification.",
  after the sentence on email, which again ends "where Google is also certified under the UK Extension".
- Turning measurement on (decision 19) now needs a kit with the charity's number, synced, and the draft's date
  changed in `src/pages/StandardPages.tsx`; the build still refuses the notice while it says "NNNNNNN" or "(draft".
- Tests. `npm run check:family` checks `src/family-privacy/` as it does `public/family/`: the same kit version,
  this site, and files that hash to the `sha256` in its `VERSION`. `scripts/notice.mjs` checks a built notice
  against the kit: each block once, in the kit's own markup, in its place, and no second copy.
  `npm run test:build` runs it on the notice as built and checks that no file of the build comes from the folder or
  says what only the kit's measurement blocks say; `npm run check:measure` runs it on the measurement version in its
  test build.
  `test/privacy.test.ts` checks how the app reads a paragraph's links and that both notices take every block.
  CI's kit job names 2.9.0.

### 37. No links to Markdown files on the pages (the owner, 6 December 2026)

- The pages link to no `.md` file and name none: they say it in plain English. About, the methodology, the small
  print, Behind the rankings and the no-JavaScript notice pointed to `SOURCES.md` on GitHub; they now point to the
  list of sources on the methodology page (`/method#sources`), which is the same file rendered, so nothing is lost.
- The list of sources (written by `scripts/build_dataset.py`) no longer names the script, `data/sources/` or
  `scripts/fetch_sources.sh`: it says the copies are "kept with the site's source code" and that the rebuild downloads
  the rest. `npm run test:build` checks that no page links to or names a Markdown file.
- The 404 page's own line now takes the place of the family's sentence (the owner, 6 December 2026; see the
  decisions on the 404 page above).

### 38. The live audit of December 2026: the weights, the dialogs, phones, Status and Data and API

On 6 December 2026 the owner had an outside tool audit the six live sites, and the charity's plan
(`plans/2026-12-06-audit-plan.md`) kept the findings that held up. Here:

- The weights no longer cover the rankings (WLI-01). At 1440 by 900, scrolling to "The rankings" put "Your weights"
  over the Region select and the filter box, because the panel stuck in view down the whole grid, the rankings'
  row included. The map and the weights now have a grid of their own, so the panel stops sticking where the map ends,
  as decision 23 already said ("they stay beside the map"). Nothing else moves, at any width. Checked in a browser at
  1024, 1280 and 1440 pixels wide: with each control scrolled into view, the point at its left edge is the control.
- The dialogs' close button has a strip of its own at the top that doesn't scroll, so it never covers a figure
  (WLI-02); the title starts under it rather than beside it.
- On a phone, each dimension's bar on a country's page sits the whole width under its name (334 pixels at 390, was
  38) (WLI-06). The ten indicators where lower is better say "lower is better" under the figure, from the
  `inverted` flag the data already had. The methodology's tables scroll sideways with the family kit's `wts-scroll`
  (kit 2.10.0), which shows a shadow at whichever edge has more to see.
- The buttons that open a dimension's indicators are 44 pixels square on a touch screen and 24 with a mouse, so
  nothing changes on a computer (WLI-05; question 4, the owner, 6 December 2026: bigger targets on touch screens, not
  at narrow widths).
- The sister sites' addresses work here too (WLI-07): `/methodology` goes to `/method` and `/named` to
  `/corrections#named`, by a 301 in every form (with or without a trailing slash or `.html`).
- Status and Data and API (XF-04 and WLI-07; question 8, the owner, 6 December 2026: "yes", a `/data` page linking
  the figures as JSON and CSV made by the build, and `/developers` sent to `/data`). `/status` says when the figures
  were last rebuilt, when this copy of the site was built and from which commit (`vite.config.ts` hands the app
  `__BUILT__`; Cloudflare's build names the commit), and links to the four sister sites' status pages; The small print
  links to it, as the glossary asks. `/data`, "Data and API", links four files the build writes into `dist/data/`
  (`scripts/postbuild.mjs`): `countries.json` (everything), `rankings.csv`, `figures.csv` (each figure as its
  publisher gives it, with its year, score and world rank) and `indicators.csv`, under the balanced weights. It
  gives their licences (each figure under its publisher's terms, the broadband speeds under CC BY-NC-SA 4.0, the
  site's own text under CC BY 4.0) and points to the methodology's list of sources. `/developers` goes there by a 301.
  About and Use it link to it, the footer doesn't (the glossary's "Footer links"), and both pages are in the
  sitemap. The files may be fetched from any site (`Access-Control-Allow-Origin: *` for `/data/*`). The fair-use
  terms now point to the files as well as the repository, so the terms are dated 6 December 2026.
- The implementer's choices, which the owner may change: the page's words and the files' names and columns; leaving
  out of the files the climate averages a country's page shows under "Climate where people live", which are worked
  out from WorldClim's grids, whose terms forbid redistribution (decision 34); and the Status page's list of sister
  sites, which leaves out the hub until it has a status page of its own. The kit's footer links Status on the other
  sites; it can here too once the family kit's `projects.json` gives this site a `status` page.

`test/build/pages.test.ts` checks the new pages, the files against the figures, the "lower is better" notes and the
redirects; `test/url.test.ts` the new addresses; `scripts/a11y.mjs` now covers the methodology, Status and Data and
API.
- The family's list of projects (`family/projects.json`, kit 2.10.0) now names this site's Status page, so the kit's
  footer links "Status" after "The small print", as on the sister sites; and Status links the hub's own status page,
  which lists all six in one place.

### 39. Ranks among the countries ranked here, the publishers' own ranks, and each country's coverage

The overnight audit of 6 December 2026 (the charity's `plans/2026-12-07-overnight-audit-plan.md`, Batch 1, items 6 to
8) found that the site called a country's rank on an indicator its "world rank", although it is worked out again over
the countries ranked here (`scripts/build_dataset.py`), so 162 of RSF's 174 ranks and 154 of the CPI's 179 differ
from the publishers' own.

- Every "world rank" now says what it is: the rank among the countries ranked here that the publisher covers, with the
  count worked out by the build, never written by hand (the methodology's list of sources, the dossier's table,
  caption and note, "Where it stands out", the methodology's strengths and weaknesses, Behind the rankings and Data
  and API; the owner, 7 Dec 2026, answer 8). The dossier's column is "Rank here".
- Where the publisher's own file gives its rank, the build stores it with the figure as `publisher_rank` and
  `publisher_of` (how many countries and territories it ranks): RSF's World Press Freedom Index (`rsf2026.csv`,
  `Rank`, 180 ranked) and Transparency International's Corruption Perceptions Index (`cpi2025.xlsx`, sheet CPI2025,
  `Rank`, 182 ranked). A country's page shows it under the rank here, as "RSF's own rank: 18 of 180" (the owner,
  7 Dec 2026, answer 8). Unranked places show it too: the publisher ranks them, whether or not this site does.
- RSF's scores show its two decimals, as RSF publishes them (79.45, not 79.5).
- The figures as files name the columns so: `figures.csv` has `rank_here`, `of_ranked_here`, `publisher_rank` and
  `publisher_of` in place of `rank` and `of`, and `countries.json` has `rankHere`, `ofRankedHere`, `publisherRank`
  and `publisherOf`. Nothing outside this site reads those columns (the sister sites link to the country pages only).
  The `rank` in `rankings.csv` is the overall rank on this site, which was never called a world rank, and stays.
- The description an unranked place's page gives search engines and link previews said "a country needs 20"; it now
  takes `MIN_INDICATORS` (22) from `src/lib/scoring.ts` through `src/prerender.tsx`. Palestine's says, as its page
  does, that its figures from before the war are left out (A-13).
- Each ranked country's coverage ("22 of 36") is a column of the rankings table, Indicators, which sorts like the
  others, and a figure beside the score and rank on its page, so that Hong Kong (30th, with three of eight
  dimensions n/a), Andorra, Palau and Brunei are visible as ranked on few indicators. Decision 12 is unchanged (the
  owner, 7 Dec 2026, answer 9).

`test/build/pages.test.ts` checks that no page says "world rank", the two ranks on the United Kingdom's page (17 of
174 and RSF's own 18 of 180; 20 of 179 and the CPI's own 20 of 182), the files' columns, every ranked country's
coverage in the table and on its page, and every unranked place's description.

### 40. Everyday names in the filter, captions on the comparison, and the broadband speeds' licence in the files

From the same plan's Batch 4:

- The rankings table's "Filter by name" finds the names people and publishers use that the map's own names don't
  contain (`src/lib/filter.ts`): Türkiye, Czech Republic, Ivory Coast, Burma, Bosnia and Herzegovina, Central
  African Republic, Democratic Republic of the Congo (and DRC), Republic of the Congo, Dominican Republic, Cape
  Verde, Swaziland, East Timor, Republic of Korea, DPRK, Russian Federation, Viet Nam, Lao PDR, Syrian Arab
  Republic, Brunei Darussalam, Kyrgyz Republic, Slovak Republic, The Gambia, The Bahamas, the Federated States of
  Micronesia, the Saints' full names, United States of America, UAE, State of Palestine, Holy See, Macau and others.
  As before, each is found only as a whole name. Which names to add was the implementer's choice.
- The comparison's two tables have captions (`CompareDialog.tsx`), visually hidden like the dossier's, as the
  section's heading already shows.
- The CSVs carry a `licence` column: on the broadband speeds' rows of `figures.csv` and `indicators.csv` it says
  CC BY-NC-SA 4.0 (our analysis of Ookla Open Data; non-commercial use only, credit Ookla), and it is empty where a
  figure is under its publisher's own terms, which the Data and API page explains. `countries.json` has the same
  `licence` on each indicator and figure. Decisions 34 and 38 already said so on the pages and in the JSON's licence.

`test/filter.test.ts` checks the new names and that every alias names a place with a page; `test/build/pages.test.ts`
the licence column.

### 41. Family kit 2.11.0, and printing

The charity's plan of 7 December 2026, Batch 3: the family kit is now 2.11.0 (`public/family` and
`src/family-privacy`, synced unedited; CI's kit job names it). Its footer links reach 44 pixels on touch screens, and
it brings the family's print rules: no search forms or kit buttons on paper, an outside link's address printed after
its words, cards and rows kept whole, and closed `<details>` printed open.

- The site already loads a script, so every page also loads the kit's `print.js` (`index.html`, deferred), which
  opens closed `<details>` before printing in browsers whose CSS can't, as the family's README says.
- Links whose words are already their address print without it again (`wts-print-bare`): About's link to the hub,
  and in the methodology's sources any link the Markdown gives its own address as words (`src/lib/markdown.tsx`,
  `wordsAreAddress`), such as naturalearthdata.com and the GHS-POP DOI.
- Printing a country's page printed the dossier, which is fixed to the window, over the rankings behind it on every
  sheet (nine sheets for the United Kingdom). With a dialog open (the dossier or the comparison), the paper now shows
  the dialog alone, flowing over as many sheets as it takes (five for the United Kingdom), without its close strip
  (`src/index.css`, `.print-dialog`). The implementer's choice; checked by printing `/country/GBR` to PDF in
  Chromium.

### 42. IEP's own rank for the Global Peace Index (the charity's research plan of 8 December 2026)

As decision 39 shows RSF's and Transparency International's, a country's page now shows IEP's own rank under the rank
here, "IEP’s own rank: 163 of 163" for Russia, so that a "ranked last" screenshot can be checked against the
publisher's count (the plan's V2a). It comes from the results table of IEP's report already in the snapshot
(`data/sources/gpi2026.json`, from `scripts/parse_gpi.py`), 163 countries and territories ranked; a tie ("=70") is
shown as its number. The figures files' `publisher_rank` and `publisher_of` carry it, and the scores and ranks here
are unchanged. `test/build/pages.test.ts` checks it for the United Kingdom (39 of 163) and Russia (163 of 163).

### 43. Titles in everyday words, and the United Kingdom's featured comparisons (the charity's research plan of 8 December 2026)

The charity's research plan of 8 December 2026 (`plans/2026-12-08-research-plan.md` there, Batch 1, V1 and V2) found
from what people search for that the site's pages were titled in its own words, not theirs.

- **The United Kingdom's featured comparisons (V1).** A few interesting UK comparisons, not every pair (the owner, 8 Dec
  2026, answer 6): the United Kingdom against the United States, Canada, Australia, New Zealand, Ireland, Germany,
  France and Spain, the countries people ask about when they compare the UK (moving abroad, "UK vs Canada", "UK vs
  Europe"). Each is the comparison page for its pair, prerendered at `/compare/GBR-<code>` (the scheme in
  [URLS.md](URLS.md), "The United Kingdom's featured comparisons"), in the sitemap and titled "United Kingdom vs
  {country}: quality of life compared | Where Lives Stand", with a description giving both ranks under the balanced
  weights. The address follows decision 10: codes in capitals, one canonical address for each view, so the query form
  for those pairs and a bare `/compare` (which opens the United Kingdom and France) are rewritten to it, and
  `/compare`'s own page names `/compare/GBR-FRA` as its canonical address and is no longer in the sitemap. Any other
  pair keeps `/compare?a=…&b=…`. Every comparison ends with "The United Kingdom compared", the eight as links (the
  current one as text), 44 pixels tall on touch, left off paper. The scheme, the description and the list's place were
  the implementer's choices.
- **Country titles (V2).** "{name}: quality of life compared with {n} countries | Where Lives Stand", where {n} is the
  number of other countries ranked, worked out from the data (185 when 186 are ranked), never typed in; the same in the
  tab once the app has loaded (`countryTitle` in `src/lib/url.ts`, used by `scripts/postbuild.mjs` and `App.tsx`). A
  place that isn't ranked is compared with none, so its title is "{name}: quality of life figures" (the implementer's
  choice). Until 8 December 2026 a country's title was its name alone.

`test/url.test.ts` checks the addresses and the titles' words; `test/build/pages.test.ts` the eight pages, their
titles, descriptions, text, links, sitemap entries and redirects, and every country's title. The accessibility check
(`scripts/a11y.mjs`) covers `/compare/GBR-USA`.

### 44. Life expectancy and median income, scored (the charity's research plan of 8 December 2026)

The charity's research plan of 8 December 2026 (`plans/2026-12-08-research-plan.md` there, Batch 2, V3) adds two
indicators, both from the World Bank under CC BY 4.0, so there are 38:

- **Life expectancy at birth** (`life_expectancy`, health), WDI's `SP.DYN.LE00.IN`: the UN Population Division's World
  Population Prospects, or national statistics offices. It was already in the World Bank snapshot. 187 ranked
  countries. It overlaps healthy life expectancy (the two correlate at 0.96), which Behind the rankings says.
- **Median income or consumption** (`pip_median_income`, economy), US dollars a person a day at 2021 purchasing-power
  parities, from the Poverty and Inequality Platform's API (`scripts/fetch_pip.py`, release 20260922_2021_01_02_PROD,
  kept as `data/sources/pip.json`). WDI carries no median, only the survey mean, so it comes from PIP itself; the World
  Bank's data catalogue gives the Poverty and Equity database's licence as CC BY 4.0, and WDI's PIP series say the same.
  Each country's newest national survey from 2015 on (149 ranked countries, as many as the Gini); Argentina's, the
  only one PIP has for it, covers towns and cities, as WDI's Gini for Argentina does, and says so. Where a survey gives
  both income and consumption for the year (the Philippines), the welfare type is the one WDI's Gini uses, so the two
  indicators rest on the same survey. The figure says which it measures ("$54.55 a day, income (2021)"), since
  consumption runs lower. Scored on a log scale, like GDP per head.

Decision 12's minimum rises from 22 of 36 to 23 of 38, about the same share (60%). The implementer's choice: 22 would
have ranked Kosovo, Dominica, Saint Kitts and Nevis and the Marshall Islands on the strength of the new figures alone,
and 24 would have dropped Hong Kong, Andorra and Micronesia. With 23, the Marshall Islands, which both new indicators
cover, is ranked for the first time (86th), and 187 countries are.

Under the balanced weights Denmark stays first, Switzerland moves to second and Finland to third, and the United
Kingdom stays 17th. The top ten are Denmark, Switzerland, Finland, Luxembourg, Norway, Sweden, Australia, the
Netherlands, Iceland and Ireland (the Netherlands and Iceland swap); the bottom ten, from 178th, Eritrea, Haiti, the
Democratic Republic of the Congo, Afghanistan, Chad, Somalia, Sudan, Yemen, the Central African Republic and South
Sudan, last as before. The Corrections log lists it as a change of method, dated 8 December 2026, and the live strip
links to it. `test/critique.test.ts` checks every figure Behind the rankings quotes, `test/changes.test.ts` what the log
says, and `test/build/pages.test.ts` the figures on the United Kingdom's and India's pages.

### 45. Likely ranges and each indicator's caveat beside its figure (the charity's research plan of 8 December 2026)

From the same plan's V5 and V6, after the overnight audit of 7 and 8 December 2026 showed how a screenshot of a figure
travels without its context:

- **Likely ranges (V5).** Where the publisher of a modelled figure gives its uncertainty interval, a country's page
  shows it under the figure, "likely range 24.9 to 283.2", with a line under the table saying what it means. WHO gives
  one for road deaths, healthy life expectancy and air pollution (`scripts/fetch_who.py` now keeps WHO's `Low` and
  `High`; the figures themselves were unchanged). Under-five mortality is UN IGME's estimate through WDI, which carries
  no interval, so the interval comes from WHO's copy of the same estimate (`MDG_0000000007`), used only where it is the
  same figure for the same year (it is, for every country that has the figure). South Sudan's is 96.7 per 1,000, likely between 24.9 and 283.2, as the plan
  said, checked against UN IGME's own figures in UNICEF's data warehouse. The intervals are in `countries.json` and in
  `figures.csv` (`likely_low`, `likely_high`, added at the end) and play no part in the scores. "Likely range" is the
  implementer's wording, in place of "uncertainty interval".
- **Behind the rankings corrected (V5).** It called under-five mortality "among the most reliably recorded
  statistics". In many countries it is modelled from surveys, so the line now says so, with South Sudan's range; the
  Corrections log records it.
- **Each indicator's caveat (V6).** Every index on Behind the rankings has a `caveat`: one of its weaknesses or its
  blind spot, or the start of one ("Leaves out insurance and affordability."; "Desert dust counts the same as smoke and
  exhaust, which penalises the Gulf and the Sahel."). A country's page shows it under the indicator's name and
  publisher, so that a screenshot of the row carries it. Which line to pick for each was the implementer's choice;
  `test/critique.test.ts` checks that each is one of the index's own notes.

### 46. Why GDP, consumption and the HDI disagree (the charity's research plan of 8 December 2026)

The same plan's V4: a section of Behind the rankings, "GDP, consumption and the HDI", says what GDP per head, actual
individual consumption (AIC) per head and UNDP's Human Development Index measure, and why the United Kingdom's place
differs on each: among the 45 countries in the OECD's table for 2023 it is 17th for GDP per head, 10th for AIC per
head (AIC is 76% of its GDP, the 5th largest share) and 12th for the HDI (13th of 193 in UNDP's own ranking). Ireland,
2nd for GDP per head, is 19th for AIC.

AIC is context, not scored, since a scored indicator needs wide coverage (decision 12). It comes from the publisher: the
OECD's "Annual GDP and consumption per capita, US $, current prices, current PPPs" (`DSD_NAMAIN10@DF_TABLE1_EXPENDITURE_HCPC`),
2023, the newest year with all 45 countries, New Zealand among them; kept as `data/sources/oecd_gdp_aic_2023.csv`. The
OECD's terms allow any use of its data with credit to the OECD (the oecd.org pages refused automated reads, so the
terms were read from a copy of them and from the OECD's statement of July 2024 that its data is openly licensed; worth
the owner's confirming). The build writes the section's figures, with the HDI from UNDP's file, into
`src/data/measures.json`, and the page shows the 45 countries in a closed table under the section. The section's name,
the year and the table were the implementer's choices; `test/critique.test.ts` checks every figure the section quotes.

### 47. Each country page has its own opening (the owner, 18 December 2026)

Google Search Console, checked on 18 December 2026, listed country pages as "Crawled - currently not indexed"
(`/country/BGD`, `/country/MAC`) or "Discovered - currently not indexed" (`/country/GBR`, `/country/PRK`). Each page's
static HTML has about 2,000 words, but read in order its first 340 or so were the same on every page: the header, the
map's heading, region tabs and legend, the data date, the footer and its notices, and only then the country's own
heading. Nor did any page say anything in words of its own; it gave figures. The owner's decision: give each country
page its own opening.

- **The country first.** An open dossier or comparison comes straight after the header in the page, before the map,
  the notes under it and the footer (`App.tsx`), in the static HTML and in the app alike. Both are fixed to the window,
  so nothing moves on screen, and the page behind stays inert while one is open. The map's frame stays in the static
  HTML behind the dossier, as before. While measuring, the main content's slot for the family kit's banner is left out
  while a dialog is open, since the kit puts the banner in the last slot in the page and the dialog's own slot now comes
  first (decision 19).
- **A few sentences of its own.** Under its heading, each page says in two to four sentences, written from its own
  figures (`src/lib/summary.ts`): its score and rank; its place among the countries ranked in its region, with the
  countries just above and below it there (as links) and the median score there; its highest- and lowest-ranked
  dimensions, "shared by" where tied; and how many of the indicators cover it, with any dimension left out of its score
  (named if one, counted if several). A place that isn't ranked says why (with Palestine's figures from before the war
  left out, as its note says), its highest and lowest scores among the figures it has, and how many countries its
  region ranks, with their median score. Every figure is one the page or the map's region tab shows, under the weights
  the page is showing ("Under the balanced weights", or "Under your weights"), so the sentences follow the weights and
  the data and need no editing when either changes.

The implementer's choices: the region is the map's (`src/data/regions.ts`), so that the figures match its tabs: the one
the page names where that is a tab, otherwise the first tab that takes the country in, so Saudi Arabia, whose page says
Asia, is placed in the Middle East, and the Caribbean countries the data calls "Americas" in North America. The
dimensions are compared by rank, not score, since their scores aren't on the same footing. Names that read with "the"
("the United Kingdom") are listed in the code. The comparison moved with the dossier, since it is the same kind of
page. The title and description are unchanged. `test/summary.test.ts` works every figure out again from the data and
checks the edge cases (no figures, a region of one, ties, dimensions left out, other weights); `test/build/pages.test.ts`
checks that on every country page the heading and the sentences come before the map, its notes and the footer, and that
the sentences are those the app writes.

On 23 December 2026 the owner approved naming one region on each page. The line under the heading gave the data's
region and the sentences the map's, so Saudi Arabia's page said both Asia and the Middle East. The line now gives the
map's, from the same function as the sentences (`shownRegion`, `src/data/regions.ts`): the countries the data puts in
Asia that the map's Middle East tab takes in say "Middle East", the Caribbean's "Americas" say "North America", and
Turkey, on both the Europe and Middle East tabs, says "Europe". A place no tab took in would keep the data's name;
today every place has a tab. The downloads keep the data's region (`data.json`, `rankings.csv`), and nothing worked
out from regions changes. `test/summary.test.ts` also looks for names that read as though they take "the" and aren't
listed, with Seychelles left without it.
