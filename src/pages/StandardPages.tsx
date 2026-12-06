// The standard pages every Where They Stand site carries: About, Methodology, Privacy, The small print (the terms and
// the accessibility statement, kit 2.8.0), Corrections, Use it, and not found.
import React from 'react';
import { Page } from './Page';
import { Link } from '../lib/nav';
import { renderMarkdown } from '../lib/markdown';
import { MIN_INDICATORS, ordinal } from '../lib/scoring';
import { CORRECTIONS } from '../data/changes';
import sourcesMd from '../../SOURCES.md?raw';
import {
  FEEDBACK_EMAIL,
  feedbackMailto,
  INDEPENDENCE_LINE,
  DATA_UPDATED,
  ACCESSIBILITY_CHECKED,
  formatDate,
  measureTag,
  REPO_URL,
  SOURCES_URL,
  SITE_URL,
} from '../config';
const HUB_URL = 'https://wheretheystand.uk/';
// The hub's page that summarises the charity's impartiality policy and how corrections are handled
const HUB_CORRECTIONS_URL = 'https://wheretheystand.uk/corrections';
const ICO_COMPLAINT_URL = 'https://ico.org.uk/make-a-complaint/';
// Cloudflare's data processing addendum, which carries the safeguards for information it handles in the United States
const CLOUDFLARE_DPA_URL = 'https://www.cloudflare.com/cloudflare-customer-dpa/';
// Rob Mitchell's note on the hub's About page, which every site's maker's credit links to (the family glossary)
const ROB_URL = 'https://wheretheystand.uk/about#rob-mitchell';
const DONATE_URL = 'https://wheretheystand.uk/donate';
const CHARITY_URL = 'https://wheretheystand.uk/about#charity';
const MONEY_URL = 'https://wheretheystand.uk/about#money';
const SISTERS = [
  { name: 'Where MPs Stand', url: 'https://wherempsstand.com' },
  { name: 'Where Councils Stand', url: 'https://wherecouncilsstand.com' },
  { name: 'Where Landlords Stand', url: 'https://wherelandlordsstand.com' },
  { name: 'Where Countries Stand', url: 'https://wherecountriesstand.com' },
];
const LUMAYA_URL = 'https://wheretheystand.uk/understudy-lumaya/';

const Email = () => <a href={feedbackMailto()}>{FEEDBACK_EMAIL}</a>;
const today = () => formatDate(new Date().toISOString().slice(0, 10));

// Who runs the site until the charity is registered, in the family's words (the family glossary, “Who runs it, until registered”)
const RUNS_THE_SITES =
  'Where They Stand is applying to register as a charity in England and Wales. Until it is registered, the sites are run by its founder, Rob Mitchell, who is the data controller for the personal information described here. Once it is registered, the charity will be.';
const RUNS_THE_SITES_SHORT =
  'Where They Stand is applying to register as a charity in England and Wales; until then the site is run by its founder, Rob Mitchell.';
// The legal basis for what the site keeps to run itself (the family glossary, “The legal basis, on the privacy
// page”): the emails people send, reports of problems and corrections among them, and Cloudflare's handling of each
// request. Where They Stand keeps no record of visits itself.
const LEGAL_BASIS =
  'We rely on legitimate interests: running a free public website, replying to the people who write to us, including their reports of problems and corrections, and, through Cloudflare, delivering the site and keeping it secure.';
const TERMS_UPDATED = '2026-12-05';
// The day the automated accessibility check (scripts/a11y.mjs) was last run on every page it covers, by hand, for the
// small print's testing record
const A11Y_AUTOMATED = '2026-12-05';
const PRIVACY_UPDATED = '2026-12-02';

// About (the family glossary, "About pages", 5 December 2026): in the site's own words and order, with no shared
// headings. It says what the site is for, who makes and runs it, the independence line, the family, the open code,
// and how to report a mistake.
export const About: React.FC<{ rankedCount: number; indicatorCount: number }> = ({ rankedCount, indicatorCount }) => (
  <Page title="About">
    <p className="wts-lede">
      Where Lives Stand ranks {rankedCount} countries on quality of life, and lets you decide what quality of life
      means. Turn up what matters to you (safety, rights, health, the weather or any of its eight dimensions) and
      the map and the rankings follow.
    </p>
    <p>
      Every figure is somebody else’s: {indicatorCount} indicators published by the World Bank, the World Health
      Organization, the UN Development Programme, Transparency International, Reporters Without Borders, V-Dem, the
      Institute for Economics and Peace, Yale, Notre Dame, Ookla and others. We collect none of our own. We put each on
      a scale of 0 to 100, average them within each dimension and weight the dimensions as you set them, and every
      figure shows its year and links to its publisher, so you can check it at the source.
    </p>
    <p>
      The <Link href="/method">methodology</Link> has the arithmetic and every source. <Link href="/behind-the-rankings">Behind
      the rankings</Link> is the part to read before you quote a ranking: what each index misses, where it leans, and
      the traps in adding them up. Or press “Shuffle the weights”, by the presets, and watch how far the order moves.
    </p>
    <h2>Rob Mitchell and Where They Stand</h2>
    <p>
      Rob Mitchell makes Where Lives Stand and runs it for now, as a Where They Stand project. Where They Stand is
      applying to register as a charity in England and Wales; once it is registered, the charity will run the site.{' '}
      <a href={ROB_URL}>Rob’s note on the charity’s site</a> says why he builds these sites.
    </p>
    <p>
      Its sister sites look closer to home and across the world:{' '}
      {SISTERS.map((p, i) => (
        <React.Fragment key={p.url}>
          <a href={p.url}>{p.name}</a>
          {i < SISTERS.length - 2 ? ', ' : i === SISTERS.length - 2 ? ' and ' : ''}
        </React.Fragment>
      ))}
      , and there’s a game, <a href={LUMAYA_URL}>Understudy: Lumaya</a>. <a href={HUB_URL}>wheretheystand.uk</a> has
      the whole family, with <a href={CHARITY_URL}>the charity</a> and{' '}
      <a href={MONEY_URL}>how the sites are paid for</a>: by the founder and by donations, and the{' '}
      <a href={DONATE_URL}>Donate page</a> says how to give.
    </p>
    <p>{INDEPENDENCE_LINE}</p>
    <p>Until 6 November 2026 the site was called the Index of Indices.</p>
    <h2 id="licence">Open source</h2>
    <p>
      The code is open source, under AGPL-3.0, <a href={REPO_URL}>on GitHub</a>, with a copy of every publisher’s file
      and the scripts that turn them into the figures you see, so anyone can rebuild the data and check our
      arithmetic. The sources are listed in <a href={SOURCES_URL}>SOURCES.md</a>. The site’s own text is under CC BY
      4.0; each figure stays under its publisher’s terms. <Link href="/use-it">Use it</Link> says how to quote and cite
      the site, and <Link href="/small-print">the small print</Link> has the rest.
    </p>
    <h2>Linking to a country</h2>
    <p>
      Every country has its own address: <code>{SITE_URL}/country/</code> followed by its three-letter ISO 3166 code,
      such as <a href="/country/GBR">{SITE_URL}/country/GBR</a> for the United Kingdom. Weights, regions and
      comparisons can be shared too: the address bar always holds the current view.
    </p>
    <h2 id="contact">Mistakes and questions</h2>
    <p>
      If a figure looks wrong, please tell us: <Link href="/corrections">Corrections</Link> says how, and lists
      everything we’ve put right. For anything else, write to <Email />.
    </p>
    <p>
      Governments and publishers this site names, and people acting for them, can read{' '}
      <Link href="/corrections#named">If you’re named on this site</Link>.
    </p>
  </Page>
);

export const Method: React.FC = () => (
  <Page title="Methodology">
    <p className="wts-lede">
      How the figures are chosen, scored and combined, and where each comes from. The rest of this page is generated
      with the dataset itself, from the same build that produces the figures (<a href={SOURCES_URL}>SOURCES.md</a>),
      and was last rebuilt on {formatDate(DATA_UPDATED)}.
    </p>
    <h2>The overall score</h2>
    <p>
      Each country’s overall score is the weighted average of its eight dimension scores, using the weights you set
      (all 50% to begin with). A dimension a country lacks is left out, and the others share its weight. If you weight
      the indicators separately, each dimension becomes the weighted average of its indicators.
    </p>
    <p>
      The strengths and weaknesses in a country’s dossier are the indicators with the most pull on its score: how far
      its world rank on each sits above or below the middle, times the share of the overall score that indicator
      carries under your weights. An indicator you weight at zero is never among them.
    </p>
    <h2>The colour scale</h2>
    <p>
      The map uses one hue, heather, from pale to dark (light to bright in dark mode), so the order can be read from
      lightness alone, whatever a reader’s colour vision. On the world scale, 20 or less is the palest and 90 or more
      the darkest. In a region you can stretch the scale over that region’s own range. The legend is drawn from the
      same scale as the map. The map uses the Mercator projection, so that smaller countries are large enough to see and
      select; it makes countries far from the equator look bigger than they are, and Antarctica, Greenland and the
      far-northern Arctic islands are left off it for that reason.
    </p>
    <h2 id="boundaries">Boundaries</h2>
    <p>
      The map is drawn from Natural Earth’s countries at 1:50 million, which follow the boundaries in force on the
      ground. Three places are drawn instead as in Natural Earth’s version for the United Kingdom: Crimea as part of
      Ukraine, Western Sahara as one area apart from Morocco, and the Golan Heights apart from Israel. Western Sahara
      and the Golan Heights are not ranked, since too few indices cover them. Northern Cyprus and Somaliland keep their
      own outlines, but selecting either opens Cyprus or Somalia: too few sources report them separately to rank
      them. Elsewhere the lines are Natural Earth’s: Aksai Chin, for example, is drawn as part of China, as it is in
      the version for the United Kingdom too. Boundaries are drawn for illustration and imply no view on the status of any territory or border.
    </p>
    <p>
      The figures count each place with the country that runs it. So although the map draws Crimea as part of Ukraine,
      Crimea’s people count with Russia in the climate scores, and its Speedtest results would count in Russia’s
      broadband speed (Ookla published none from Crimea for July to September 2026).
    </p>
    <h2 id="places">Places and territories</h2>
    <p>
      Places that the publishers report apart from the state that claims or governs them, such as Hong Kong, Macao,
      Taiwan, Kosovo and Palestine, are shown as places of their own and ranked like any country when at least {MIN_INDICATORS} of
      the indicators cover them. This follows how the publishers report them and implies no view on their status.
      Territories that most publishers report under the country they belong to, such as the Faroe Islands, Jersey and
      Puerto Rico, are not ranked separately, and selecting one opens that country. A place too few indices cover is
      not ranked, but its page shows every figure that does cover it.
    </p>
    <div className="method-sources">{renderMarkdown(sourcesMd, { skipTitle: true })}</div>
  </Page>
);

// While measurement is on (src/config.ts, ADS; docs/DECISIONS.md, 19), the privacy notice is the measurement
// version below, and only then
export const Privacy: React.FC = () => (measureTag() ? <PrivacyMeasurement /> : <PrivacyToday />);

const PrivacyToday: React.FC = () => (
  <Page title="Privacy">
    <p className="wts-lede">This site uses no cookies, advertising or tracking, and needs no account.</p>
    <p className="text-sm text-muted">Last updated {formatDate(PRIVACY_UPDATED)}.</p>
    <h2>Data controller</h2>
    <p>
      Where Lives Stand is a Where They Stand project. {RUNS_THE_SITES}
    </p>
    <h2>Visiting the site</h2>
    <p>
      Cloudflare, Inc. hosts the site on its network, as our processor, and handles every request. Like any web server,
      Cloudflare receives your IP address and the details your browser sends (such as the page asked for and the
      browser’s name), to deliver the page and to protect the site from attack. Its analytics and visitor tracking are
      turned off. If it has to check that a visitor isn’t an automated program, it may set a short-lived security
      cookie for that purpose only. Cloudflare’s privacy policy describes how it treats that information. We do not add
      analytics, and Where They Stand does not receive or keep a record of visits.
    </p>
    <p>
      The typefaces, the map and the figures all come from this site; nothing is loaded from Google or any other
      third party. Your weights and the country you are looking at are held in the page’s address and nowhere else.
    </p>
    <h2>Emails</h2>
    <p>
      Email sent to <Email /> passes through Cloudflare’s email routing to the charity’s email account at Google
      (Gmail). We keep your message and address only as long as we need them to deal with what you raised, and do not
      pass them on.
    </p>
    <h2>Outside the UK</h2>
    <p>
      Cloudflare is based in the United States, so information it handles for us may be processed there. Cloudflare is
      certified under the UK Extension to the EU–US Data Privacy Framework, and its{' '}
      <a href={CLOUDFLARE_DPA_URL}>data processing addendum</a> adds the EU standard contractual clauses with the UK
      Addendum. Email we receive is kept by Google under its own terms, possibly in the United States, where Google is
      also certified under the UK Extension. You can ask us for a copy of these safeguards.
    </p>
    <h2>Legal basis</h2>
    <p>{LEGAL_BASIS}</p>
    <h2>Your rights</h2>
    <p>
      Under UK data protection law you can ask for a copy of information held about you, ask for it to be corrected or
      deleted, or ask us to restrict how it is used. Email <Email />.
    </p>
    <p>
      You also have the right to object to our using information about you on the basis of legitimate interests (see
      “Legal basis”). Tell us, and we will stop unless our reasons for carrying on outweigh your interests, rights and
      freedoms.
    </p>
    <h2>Complaints</h2>
    <p>
      If you’re unhappy with how we have handled information about you, please tell us first at <Email />. We
      acknowledge every complaint within 30 days, keep you told of progress and tell you the outcome. You can also
      complain to the <a href={ICO_COMPLAINT_URL}>Information Commission (the ICO)</a>.
    </p>
  </Page>
);

// The privacy notice for when measurement is on. A draft until the charity is registered: before turning measurement
// on, put the charity number in place of NNNNNNN and change the date (scripts/postbuild.mjs refuses to build it
// with either still a placeholder).
const PRIVACY_MEASUREMENT_UPDATED = 'Last updated 2 December 2026 (draft, for when measurement is turned on).';

const PrivacyMeasurement: React.FC = () => (
  <Page title="Privacy">
    <p className="wts-lede">
      This site sets no cookies and measures nothing unless you agree, never shows advertising, and needs no account.
    </p>
    <p className="text-sm text-muted">{PRIVACY_MEASUREMENT_UPDATED}</p>
    <h2>Data controller</h2>
    <p>
      Where Lives Stand is a Where They Stand project. Where They Stand, a charitable incorporated organisation
      registered in England and Wales (charity number NNNNNNN), is the data controller.
    </p>
    <h2>Visiting the site</h2>
    <p>
      Cloudflare, Inc. hosts the site on its network, as our processor, and handles every request. Like any web server,
      Cloudflare receives your IP address and the details your browser sends (such as the page asked for and the
      browser’s name), to deliver the page and to protect the site from attack. Its analytics and visitor tracking are
      turned off. If it has to check that a visitor isn’t an automated program, it may set a short-lived security
      cookie for that purpose only. Cloudflare’s privacy policy describes how it treats that information. We do not add
      analytics, and Where They Stand does not receive or keep a record of visits.
    </p>
    <p>
      The typefaces, the map and the figures all come from this site. Unless you agree to measurement (below), nothing
      is loaded from Google or any other third party. Your weights and the country you are looking at are held in the
      page’s address and nowhere else.
    </p>
    <h2 id="measurement">Measuring visits for Google’s advertising grant</h2>
    <p>
      Where They Stand advertises its sites on Google Search with Google Ad Grants, free advertising that Google gives
      charities. To keep the grant, it has to show Google that the ads lead people to use the sites. So, only if you
      agree, this site uses the Google tag to tell Google when you open a publisher’s source or follow the Donate link.
      That is all it tells Google about: no list of the pages you read, and nothing about your weights or the countries
      you look at.
    </p>
    <p>
      Nothing is loaded from Google until you choose. A box at the top of the page asks you, with “Accept” and
      “Reject”. If you reject, or don’t choose, nothing is loaded from Google and Google sets no cookie. If you accept,
      your browser loads the Google tag from Google, which sets cookies whose names start “_gcl_” on this site, and
      sends Google your IP address, details of your browser, the address of the page and the action. Google uses them
      to count how many visits from its ads led to that action.
    </p>
    <p>
      Google LLC receives this information as an independent controller, for its own purposes, under the{' '}
      <a href="https://business.safety.google/adscontrollerterms/">Google Ads Controller-Controller Data Protection Terms</a>.
      How it uses it is set out in <a href="https://policies.google.com/privacy">Google’s privacy policy</a> and on its{' '}
      <a href="https://business.safety.google/privacy/">Business Data Responsibility</a> page. Google says its “_gcl_”
      cookies last for 90 days (<a href="https://policies.google.com/technologies/cookies">how Google uses cookies</a>),
      and explains how long it keeps what it collects in{' '}
      <a href="https://policies.google.com/technologies/retention">how Google retains data</a>.
    </p>
    <p>
      The legal basis is your consent. We keep only your choice, and the day you made it, in your own browser (in its
      local storage, not in a cookie), and we never receive it. After a year you are asked again.
    </p>
    <p>
      To change your mind, use “Measurement choices” at the foot of any page. Choosing “Reject” after accepting deletes
      Google’s cookies on this site and reloads the page with nothing from Google. Clearing this site’s data in your
      browser also removes them, and your choice.
    </p>
    <p>
      No ads are ever shown on this site or on the charity’s other sites, and nothing on them is personalised. The
      Google tag is told not to use your visit to personalise ads.
    </p>
    <h2>Emails</h2>
    <p>
      Email sent to <Email /> passes through Cloudflare’s email routing to the charity’s email account at Google
      (Gmail). We keep your message and address only as long as we need them to deal with what you raised, and do not
      pass them on.
    </p>
    <h2>Outside the UK</h2>
    <p>
      Cloudflare is based in the United States, so information it handles for us may be processed there. Cloudflare is
      certified under the UK Extension to the EU–US Data Privacy Framework, and its{' '}
      <a href={CLOUDFLARE_DPA_URL}>data processing addendum</a> adds the EU standard contractual clauses with the UK
      Addendum. If you agree to measurement, what the Google tag sends goes to Google LLC, which is based in the United
      States. Email we receive is kept by Google under its own terms, possibly in the United States. Google is also
      certified under the UK Extension. You can ask us for a copy of these safeguards.
    </p>
    <h2>Legal basis</h2>
    <p>{LEGAL_BASIS}</p>
    <h2>Your rights</h2>
    <p>
      Under UK data protection law you can ask for a copy of information held about you, ask for it to be corrected or
      deleted, or ask us to restrict how it is used. You can withdraw your consent to measurement at any time, as
      above; this does not affect measurement made before you withdrew it. Email <Email />.
    </p>
    <p>
      You also have the right to object to our using information about you on the basis of legitimate interests (see
      “Legal basis”). Tell us, and we will stop unless our reasons for carrying on outweigh your interests, rights and
      freedoms.
    </p>
    <h2>Complaints</h2>
    <p>
      If you’re unhappy with how we have handled information about you, please tell us first at <Email />. We
      acknowledge every complaint within 30 days, keep you told of progress and tell you the outcome. You can also
      complain to the <a href={ICO_COMPLAINT_URL}>Information Commission (the ICO)</a>.
    </p>
  </Page>
);

// The small print (the family glossary, "The small print", 5 December 2026): the terms (#terms, with #reuse) and the
// accessibility statement (#accessibility) on one page, which /terms and /accessibility now 301 to
// (scripts/postbuild.mjs). Its two promises are the family's exact words: the liability sentence and the response times.
export const SmallPrint: React.FC = () => (
  <Page title="The small print">
    <p className="wts-lede">
      The short version: use the site as you like, check a figure with its publisher before you rely on it, and if
      something doesn’t work for you, tell us and we’ll fix it.
    </p>
    <ul aria-label="On this page" className="small-print-contents">
      <li><a href="#terms">Terms</a></li>
      <li><a href="#accessibility">Accessibility</a></li>
    </ul>
    <p>
      How we handle information about you is in the <Link href="/privacy">privacy notice</Link>, and what we’ve put
      right is on <Link href="/corrections">Corrections</Link>.
    </p>

    <h2 id="terms">Terms</h2>
    <p>
      Where Lives Stand (wherelivesstand.com) is a Where They Stand project. Where They Stand is applying to register as
      a charity in England and Wales. Until it is registered, the site is run by its founder, Rob Mitchell; once it is
      registered, the charity will run it. By using the site you agree to these terms. Write to us at <Email />.
    </p>
    <p>
      The site shows figures published by others, such as the World Bank, the World Health Organization and the UN
      Development Programme, puts them on a common scale and combines them under the weights you choose. Every figure
      carries its year and links to its publisher. The scores and ranks are our own arithmetic on those figures; no
      publisher has made or endorsed them. They’re general information, not advice on where to live, work, invest or
      travel. The site is free and provided “as is”, and it may change, be paused or stop.
    </p>
    <h3 id="reuse">Reusing our work</h3>
    <p>
      Use it freely. The text the site writes (its pages, the methodology and Behind the rankings) is under the{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International licence</a>{' '}
      (CC BY 4.0): copy, share and adapt it for any purpose, including commercially, as long as you credit Where Lives
      Stand, link to the page, and say if you changed it. For example: “From Where Lives Stand (wherelivesstand.com),
      CC BY 4.0.” <Link href="/use-it">Use it</Link> has more on citing the site.
    </p>
    <p>
      The code is open source under the <a href={`${REPO_URL}/blob/main/LICENSE`}>GNU Affero General Public License
      3.0</a>, at <a href={REPO_URL}>GitHub</a>. Anyone who runs a changed copy as a public website must offer its
      source code to that site’s visitors.
    </p>
    <p>
      Each indicator’s figures belong to its publisher and are used under that publisher’s terms; the{' '}
      <Link href="/method">methodology</Link> names the publisher of each and links to its source (as does{' '}
      <a href={SOURCES_URL}>SOURCES.md</a>). The scores and ranks are worked out from those figures, so check the
      publishers’ terms before reusing them too. The broadband speeds are our analysis of Ookla’s Speedtest data, which
      Ookla publishes under the{' '}
      <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0 licence</a>, so they are under that
      licence too: reuse them only for non-commercial purposes, credit Ookla as the methodology does, and share them on
      the same terms. The map is drawn from Natural Earth, which is in the public domain. The
      name Where Lives Stand and its mark aren’t covered by these licences: please don’t use them in a way that
      suggests the site endorses you or your work.
    </p>
    <h3>Fair use</h3>
    <p>
      Please don’t send automated requests in bulk: every figure is in the <a href={REPO_URL}>repository</a>. Please
      don’t try to break, overload or gain unauthorised access to the site, or present its figures as saying something
      they don’t. Access may be limited or blocked to protect the site.
    </p>
    <h3>Responsibility</h3>
    <p>
      We work to keep the site accurate and fair, and we correct our mistakes when we find them and list them on{' '}
      <Link href="/corrections">Corrections</Link>. We can’t promise that the figures are complete, correct or up to
      date. To the extent the law allows, Where They Stand is not liable for any loss arising from use of, or reliance
      on, the site. Nothing in these terms limits liability that cannot be limited by law.
    </p>
    <p>
      These terms may be updated; the date below shows when. They are governed by the law of England and Wales, and the
      courts of England and Wales have jurisdiction, without affecting any rights you have where you live.
    </p>
    <p className="text-sm text-muted">Terms last updated {formatDate(TERMS_UPDATED)}.</p>

    <h2 id="accessibility">Accessibility</h2>
    <p>
      The site should work for everyone, including people who use a screen reader, a keyboard, voice control or
      magnification. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.
    </p>
    <h3>What works</h3>
    <ul>
      <li>You can use the whole site with a keyboard. On the map, each country is a stop with its name and score; Enter opens its dossier. Links before the map skip straight to your weights or to the table.</li>
      <li>Every figure on the map is also in the table of rankings below it, which you can sort by any column. On a phone the table scrolls sideways, and the rank and country stay in view.</li>
      <li>Escape closes a dossier or the comparison, and focus goes back to where you were. While one is open, the rest of the page is out of reach, so a screen reader stays inside it.</li>
      <li>You can read the map whatever your colour vision: the scale runs from pale to dark in one hue.</li>
      <li>You can zoom the page to 200% and more, and use dark mode, which the site follows from your system.</li>
      <li>You can copy any figure, name or source from the page.</li>
    </ul>
    <h3>Testing</h3>
    <ul>
      <li>
        {formatDate(ACCESSIBILITY_CHECKED)}: the site with a keyboard alone, at phone and desktop widths, in light and
        dark mode, with reduced motion, and against the colour-contrast and colour-vision checks for the map scale.
      </li>
      <li>
        {formatDate(A11Y_AUTOMATED)}, after the new look: the home page, a country, the comparison, Behind the rankings,
        About, Use it, Corrections and this page with the axe-core automated checker at 1,280 and 390 pixels wide, in
        light and dark mode, both as the app and as the page that shows before it loads.
      </li>
    </ul>
    <p>
      Automated checks find only some problems. We haven’t yet tested the site with screen-reader users or had an
      independent audit: that’s still to do.
    </p>
    <h3>Known limitations</h3>
    <ul>
      <li>The map has about two hundred keyboard stops, one per country. Use the skip links or the table, whose “Filter by name” finds a country as you type, to go straight to a country. Countries too small to see at the current zoom, such as Vatican City, aren’t keyboard stops until you zoom in; they are in the table.</li>
      <li>The small territories and islands on the map are hard to hover or tap; they are all in the table, which can be filtered by name.</li>
      <li>Choosing your own weights, the map and the table’s filter need JavaScript. Without it, each page shows the figures under the balanced weights, every dimension at 50%.</li>
    </ul>
    <h3>Reporting a problem</h3>
    <p>
      If something doesn’t work for you, email <Email /> and say what you were trying to do. We reply within 5 working
      days, and decide within 20 working days. If you’re not happy with our reply, you can contact the{' '}
      <a href="https://www.equalityadvisoryservice.com/">Equality Advisory and Support Service</a> (EASS).
    </p>
  </Page>
);

export const Corrections: React.FC = () => (
  <Page title="Corrections">
    <p className="wts-lede">
      If a figure looks wrong, a source is out of date or something doesn’t work, tell us at <Email /> and we’ll look
      into it.
    </p>
    {/* The family's report form is this section: the site has no server to take a form, so it gives the address
        and what to put in the email (the family glossary, “The Corrections page”), a complaint about how we
        handle someone’s information among them. The phase tag in the header and the 404 page link here. */}
    <h2 id="report">Reporting a problem</h2>
    <p>
      This site is still being improved. If something’s wrong or doesn’t work, email <Email /> and include:
    </p>
    <ul>
      <li>the address of the page (it holds your weights and the country, so we see what you saw);</li>
      <li>what looks wrong, and what you expected;</li>
      <li>for a figure, where you found the right one, with a link if you can.</li>
    </ul>
    <p>Every report is read by a person, and spotting mistakes is how the record stays right.</p>
    <p>
      For a complaint about how we handle your information, write to the same address and say that it is a complaint.
      We acknowledge every complaint within 30 days, keep you told of progress and tell you the outcome.
    </p>
    <h2>Checking and correcting</h2>
    <p>
      We check every report against the publisher’s own release. Where we got something wrong, we correct it and
      record the correction here. Where the publisher’s figure is what is wrong, we tell the publisher and leave the
      figure as they published it until they correct it, so the site stays a faithful record of their releases.
    </p>
    <p>
      We reply within 5 working days, and decide within 20 working days. Anything that may be unlawful or harmful is
      dealt with sooner, and requests to remove a private person’s details come first.
    </p>
    <p>
      Every figure is rebuilt from the publishers’ files when the data is refreshed. The data was last refreshed on{' '}
      {formatDate(DATA_UPDATED)}. The full history of changes is in the <a href={`${REPO_URL}/commits/main`}>project’s history on GitHub</a>.
    </p>
    {/* The family glossary's "If you're named" page, which this site has as a section here: it names no people, only
        countries and the publishers whose figures it uses (docs/DECISIONS.md, 18) */}
    <h2 id="named">If you’re named</h2>
    <p>
      Where Lives Stand names no people. It names countries and the publishers whose figures it uses, so it has no
      separate page for those it names: this section is that page. If you act for a country’s government or for a
      publisher, write to <Email /> about either of these.
    </p>
    <h3>Errors</h3>
    <p>
      A figure, a name, a year or a source is shown wrongly. We put it right as described above, and record it in the
      Corrections log.
    </p>
    <h3>Unfair descriptions</h3>
    <p>
      The figures are right, but the site’s own words aren’t fair. We check them against the charity’s impartiality
      policy, which <a href={HUB_CORRECTIONS_URL}>Where They Stand’s corrections page</a> summarises, and, if they break
      it, put them right in the same way.
    </p>
    <p>
      We never change a publisher’s figure. If you think one is wrong, please tell the publisher too.
    </p>
    {/* The log, newest first (src/data/changes.ts, which the home page's live strip reads too) */}
    <h2 id="log">Corrections log</h2>
    {CORRECTIONS.length ? (
      CORRECTIONS.map(c => (
        <p key={c.date + c.text.slice(0, 20)}>
          {formatDate(c.date)}: {c.text}
        </p>
      ))
    ) : (
      <p>Nothing yet. When we put something right, it’s listed here with the date.</p>
    )}
  </Page>
);

// Use it (the family glossary, "Use it" and "Use and quote", 5 December 2026): the page for anyone quoting, citing or
// reusing the site, which /press now 301s to (scripts/postbuild.mjs). It opens with the owner's paragraph.
export const UseIt: React.FC<{ rankedCount: number; indicatorCount: number }> = ({ rankedCount, indicatorCount }) => (
  <Page title="Use it">
    <p className="wts-lede">
      Use it. Quote it, cite it, screenshot it and share it, in print, on air or online, commercial or not. That’s
      what it’s for. Just say where it came from: credit Where Lives Stand and link to the page.
    </p>
    <p>
      The site’s own text is under CC BY 4.0. The figures stay under their publishers’ terms, so when you reuse a
      figure, credit its publisher too (<Link href="/small-print#reuse">the small print</Link> has the details).
    </p>
    <h2>Citing the site</h2>
    <p>
      Every figure on the site comes from a publisher, such as the World Bank or the World Health Organization. Where
      you can, quote and cite the publisher’s own figure: each country’s dossier gives every indicator’s publisher and
      year, and the <Link href="/method">methodology</Link> links to each source.
    </p>
    <p>
      The scores and ranks are the site’s own arithmetic, and <strong>they change with the weights</strong>: the same
      country can rank very differently under another preset. So say which weights you used, or cite the link, which
      holds them. A country’s address with no weights in it, such as <a href="/country/NOR">{SITE_URL}/country/NOR</a>,
      uses the balanced weights (every dimension at 50%). “Copy a link to this view”, under the map, copies the address
      with your weights, region and the country you have open.
    </p>
    <p>To cite a country’s figures:</p>
    <blockquote className="cite-template wts-panel">
      Where Lives Stand ({DATA_UPDATED.slice(0, 4)}). “Norway”. Quality-of-life score and rank under the balanced
      weights. {SITE_URL}/country/NOR (data updated {formatDate(DATA_UPDATED)}; accessed {today()}).
    </blockquote>
    <p>With other weights, name them and give the link that holds them:</p>
    <blockquote className="cite-template wts-panel">
      Where Lives Stand ({DATA_UPDATED.slice(0, 4)}). “Norway”. Quality-of-life score and rank under the Young family
      weights. {SITE_URL}/country/NOR?preset=young-family (data updated {formatDate(DATA_UPDATED)}; accessed {today()}).
    </blockquote>
    <h2>The site in brief</h2>
    <ul>
      <li>
        {rankedCount} countries ranked on {indicatorCount} indicators in eight dimensions: safety, governance, rights,
        economy, health, infrastructure, climate and environment.
      </li>
      <li>
        A country is ranked only if it has at least {MIN_INDICATORS} of the {indicatorCount} indicators. Nothing is imputed: a
        country a source doesn’t cover shows “n/a” for it.
      </li>
      <li>
        Data last updated {formatDate(DATA_UPDATED)}. Every source, with its publisher, year and coverage, is listed in
        the <Link href="/method">methodology</Link> and in <a href={SOURCES_URL}>SOURCES.md</a>.
      </li>
      <li>
        Its limits, and the traps in combining indices, are set out in{' '}
        <Link href="/behind-the-rankings">Behind the rankings</Link>.
      </li>
      <li>
        A Where They Stand project. {RUNS_THE_SITES_SHORT} No advertising, no analytics and no cookies. See{' '}
        <Link href="/about">About</Link>.
      </li>
      <li>{INDEPENDENCE_LINE}</li>
    </ul>
    <h2>Contact</h2>
    <p>
      Email <a href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Where Lives Stand: press')}`}>{FEEDBACK_EMAIL}</a>{' '}
      for press, research or anything else. To report a figure that looks wrong, please follow{' '}
      <Link href="/corrections">Corrections</Link>, so that the correction is checked and recorded.
    </p>
    <h2>Logo and images</h2>
    <p>
      You’re welcome to use these to refer to the site. Please don’t change them or use them in a way that suggests the
      site endorses you or your work.
    </p>
    <ul>
      <li>
        <a href="/mark.svg">The site’s mark (SVG)</a>: a desk globe on its stand, on heather, as beside the name at
        the top of every page; <a href="/mark-dark.svg">for dark backgrounds (SVG)</a>, and{' '}
        <a href="/mark-512.png">as a picture, 512 by 512 pixels (PNG)</a>
      </li>
      <li>
        <a href="/mark-small.svg">The mark for small sizes (SVG)</a>, 16 to 32 pixels: the same globe, simpler
      </li>
      <li>
        <a href="/family/icon.svg">Icon (SVG)</a>: the browser-tab icon from the Where They Stand family kit, the mark
        for small sizes
      </li>
      <li>
        <a href="/family/icon-512.png">Icon (PNG, 512 pixels)</a>
      </li>
      <li>
        <a href="/family/card.png">Sharing image (PNG, 1200 by 630 pixels)</a>: the card shown when the site is linked
        to
      </li>
    </ul>
    <p className="flex flex-wrap items-end gap-6">
      <img src="/mark.svg" width={64} height={64} alt="The Where Lives Stand mark: a desk globe on its stand, in gilt, on a heather tile" />
      <img src="/family/icon.svg" width={64} height={64} alt="The Where Lives Stand icon: the desk globe, simpler, on heather" />
      <img
        src="/family/card.png"
        width={240}
        height={126}
        alt="The Where Lives Stand sharing image: the mark, the name and A Where They Stand project"
        className="border border-rule"
      />
    </p>
  </Page>
);

// "Page not found" (the family glossary, "404 page"), with one line of its own: the address ranks one place below
// the last of the ranked countries, worked out from the rankings so that it stays true
export const NotFound: React.FC<{ mapHref: string; rankedCount: number }> = ({ mapHref, rankedCount }) => (
  <Page title="Page not found">
    <p className="wts-lede">We can’t find a page at this address. It may have been mistyped, or the page may have moved.</p>
    <p>
      This page ranks {ordinal(rankedCount + 1)} of {rankedCount}.
    </p>
    <p>
      Try the <Link href={mapHref}>map and rankings</Link>, <Link href="/compare">compare two countries</Link>, or read{' '}
      <Link href="/behind-the-rankings">Behind the rankings</Link>. To find a country, filter the table under the map by
      name; a country’s page is at <code>/country/</code> followed by its three-letter code, such as{' '}
      <a href="/country/NOR">/country/NOR</a>.
    </p>
    <p>
      <Link href="/corrections#report">If a link on this site brought you here, please tell us.</Link>
    </p>
  </Page>
);
