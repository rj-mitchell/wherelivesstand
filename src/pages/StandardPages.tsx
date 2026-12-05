// The standard pages every Where They Stand site carries: about, methodology, privacy, terms, accessibility,
// corrections, press, and not found.
import React from 'react';
import { Page } from './Page';
import { Link } from '../lib/nav';
import { renderMarkdown } from '../lib/markdown';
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
const SISTERS = [
  { name: 'Where MPs Stand', url: 'https://wherempsstand.com' },
  { name: 'Where Councils Stand', url: 'https://wherecouncilsstand.com' },
  { name: 'Where Landlords Stand', url: 'https://wherelandlordsstand.com' },
  { name: 'Where Countries Stand', url: 'https://wherecountriesstand.com' },
];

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
const TERMS_UPDATED = '2026-11-06';
const PRIVACY_UPDATED = '2026-12-02';

export const About: React.FC<{ rankedCount: number; indicatorCount: number }> = ({ rankedCount, indicatorCount }) => (
  <Page title="About">
    <p className="wts-lede">
      Where Lives Stand ranks {rankedCount} countries on quality of life, using {indicatorCount} indicators that
      others publish: the World Bank, the World Health Organization, the UN Development Programme, Transparency
      International, Reporters Without Borders, V-Dem, the Institute for Economics and Peace, Yale, Notre Dame, Ookla
      and others. You choose how much each of eight dimensions counts, and the map and the rankings follow.
    </p>
    <p>
      It collects no figures of its own. It rescales each publisher’s figures to a common 0 to 100 scale, averages
      them within each dimension, and weights the dimensions as you set them. The{' '}
      <Link href="/method">methodology</Link> gives the method and every source; <Link href="/behind-the-rankings">Behind
      the rankings</Link> sets out what the indices miss and where they lean.
    </p>
    <h2>Running the site</h2>
    <p>
      Where Lives Stand is a Where They Stand project. Where They Stand is applying to register as a charity in England
      and Wales (<a href={HUB_URL}>wheretheystand.uk</a>). Until it is registered, the site is run by its founder, Rob
      Mitchell; once it is registered, the charity will run it.
    </p>
    <p>Until 6 November 2026 the site was called the Index of Indices.</p>
    <p>{INDEPENDENCE_LINE}</p>
    <h2>In the family</h2>
    <p>
      Where Lives Stand is a Where They Stand project. Its sister sites are{' '}
      {SISTERS.map((p, i) => (
        <React.Fragment key={p.url}>
          <a href={p.url}>{p.name}</a>
          {i < SISTERS.length - 2 ? ', ' : i === SISTERS.length - 2 ? ' and ' : ''}
        </React.Fragment>
      ))}
      ; the charity’s own site is <a href={HUB_URL}>wheretheystand.uk</a>.
    </p>
    <h2>Linking to a country</h2>
    <p>
      Every country has its own address: <code>{SITE_URL}/country/</code> followed by its three-letter ISO 3166 code,
      such as <a href="/country/GBR">{SITE_URL}/country/GBR</a> for the United Kingdom. Weights, regions and
      comparisons can be shared too: the address bar always holds the current view.
    </p>
    <h2>Contact</h2>
    <p>
      For corrections, problems and questions, write to <Email />. See <Link href="/corrections">Corrections</Link>{' '}
      for what to include.
    </p>
    <p>
      Governments and publishers this site names, and people acting for them, can read{' '}
      <Link href="/corrections#named">If you’re named on this site</Link>.
    </p>
    <h2>Licence</h2>
    <p>
      The code is under AGPL-3.0, at <a href={REPO_URL}>GitHub</a>, and the site’s own text under CC BY 4.0. The
      figures are not covered by either licence: each belongs to its publisher and is used under the publisher’s terms. See the <Link href="/terms">terms of use</Link>.
    </p>
    <h2>More about the site</h2>
    <ul>
      <li>The <Link href="/terms">terms of use</Link> cover using the site and reusing its work.</li>
      <li><Link href="/press">Press</Link> has a contact for journalists, how to cite the figures, and the logo files.</li>
      <li>Every figure and the scripts that build them are in the <a href={REPO_URL}>repository on GitHub</a>, and the sources are listed in <a href={SOURCES_URL}>SOURCES.md</a>.</li>
    </ul>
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
    <h2 id="places">Places and territories</h2>
    <p>
      Places that the publishers report apart from the state that claims or governs them, such as Hong Kong, Macao,
      Taiwan, Kosovo and Palestine, are shown as places of their own and ranked like any country when at least 20 of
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

export const Terms: React.FC = () => (
  <Page title="Terms of use">
    <p className="wts-lede">
      You may use the site freely. If you reuse its work, credit it, and check each figure with its publisher first.
    </p>
    <p className="text-sm text-muted">Last updated {formatDate(TERMS_UPDATED)}.</p>
    <h2>About these terms</h2>
    <p>
      Where Lives Stand (wherelivesstand.com) is a Where They Stand project. Where They Stand is applying to register as
      a charity in England and Wales. Until it is registered, the site is run by its founder, Rob Mitchell; once it is
      registered, the charity will run it. By using the site you agree to these terms. Contact: <Email />.
    </p>
    <h2>The service</h2>
    <p>
      The site shows figures published by others, such as the World Bank, the World Health Organization and the UN
      Development Programme, rescales them to a common scale and combines them under the weights you choose. Every
      figure carries its year and links to its publisher. Always check the source before relying on a figure.
    </p>
    <p>
      The scores and ranks are this site’s own arithmetic on those figures; no publisher has made or endorsed them. They
      are general information, and are not advice on where to live, work, invest or travel.
    </p>
    <p>{INDEPENDENCE_LINE}</p>
    <p>The service is free and provided “as is”. It may change, be paused or stop.</p>
    <h2>Reusing our work</h2>
    <p>
      The text the site writes (its pages, the method and Behind the rankings) is licensed under the{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International licence</a>{' '}
      (CC BY 4.0). You may copy, share and adapt it for any purpose, including commercially, as long as you credit
      Where Lives Stand, link to the page, and say if you changed it. For example: “From Where Lives Stand
      (wherelivesstand.com), CC BY 4.0.”
    </p>
    <p>
      The code is open source under the <a href={`${REPO_URL}/blob/main/LICENSE`}>GNU Affero General Public License
      3.0</a>, at <a href={REPO_URL}>GitHub</a>. Anyone who runs a changed copy as a public website must offer its
      source code to that site’s visitors.
    </p>
    <p>Other material is under its own terms:</p>
    <ul>
      <li>
        Each indicator’s figures belong to its publisher and are used under that publisher’s terms. The{' '}
        <Link href="/method">methodology</Link> names the publisher of each indicator and links to its source (the
        same list is in <a href={SOURCES_URL}>SOURCES.md</a>). The scores and ranks are worked out from those figures,
        so check the publishers’ terms before reusing them too.
      </li>
      <li>The map is drawn from Natural Earth, which is in the public domain.</li>
      <li>
        The name Where Lives Stand and its mark are not covered by these licences. Please don’t use them in a way that
        suggests the site endorses you or your work.
      </li>
    </ul>
    <h2>Fair use of the service</h2>
    <p>
      Please don’t send automated requests in bulk: every figure is in the <a href={REPO_URL}>repository</a>. Please
      don’t try to break, overload or gain unauthorised access to the site, or present its figures as saying something
      they do not. Access may be limited or blocked to protect the service.
    </p>
    <h2>Responsibility</h2>
    <p>
      Every effort is made to keep the site accurate and fair, and our mistakes are corrected when found and listed on
      the <Link href="/corrections">corrections page</Link>. The site makes no promise that the figures are complete,
      correct or up to date. To the extent the law allows, Where They Stand is not liable for any loss arising from use
      of, or reliance on, the site. Nothing in these terms limits liability that cannot be limited by law.
    </p>
    <h2>Changes and law</h2>
    <p>
      These terms may be updated; the date above shows when. They are governed by the law of England and Wales, and
      the courts of England and Wales have jurisdiction, without affecting any rights you have where you live.
    </p>
  </Page>
);

export const Accessibility: React.FC = () => (
  <Page title="Accessibility">
    <p className="wts-lede">
      We want everyone to be able to use Where Lives Stand. We aim to meet the Web Content Accessibility Guidelines
      (WCAG) 2.2 at level AA.
    </p>
    <h2>Using the site</h2>
    <ul>
      <li>Use the whole site with a keyboard. On the map, each country is a stop with its name and score; Enter opens its dossier. Links before the map skip straight to your weights or to the table.</li>
      <li>Read every figure on the map in the table of rankings below it, which you can sort by any column. On a phone the table scrolls sideways, and the rank and country stay in view.</li>
      <li>Close a dossier or the comparison with Escape; focus returns to where you were. While one is open, the rest of the page is out of reach, so a screen reader stays inside it.</li>
      <li>Read the map whatever your colour vision: the scale runs from pale to dark in one hue.</li>
      <li>Zoom the page to 200% and more, and use dark mode, which the site follows from your system.</li>
      <li>Copy any figure, name or source from the page.</li>
    </ul>
    <h2>Standard and testing</h2>
    <p>
      On {formatDate(ACCESSIBILITY_CHECKED)} we checked the site with a keyboard alone, at phone and desktop widths, in
      light and dark mode, with reduced motion, and against the colour-contrast and colour-vision checks for the map
      scale. We have not yet tested it with screen-reader users or with an independent audit.
    </p>
    <h2>Known limitations</h2>
    <ul>
      <li>The map has about two hundred keyboard stops, one per country. Use the skip links or the table, whose “Filter by name” finds a country as you type, to go straight to a country. Countries too small to see at the current zoom, such as Vatican City, are not keyboard stops until you zoom in; they are in the table.</li>
      <li>The small territories and islands on the map are hard to hover or tap; they are all in the table, which can be filtered by name.</li>
      <li>Choosing your own weights, the map and the table’s filter need JavaScript. Without it, each page shows the figures under the balanced weights, every dimension at 50%.</li>
    </ul>
    <h2>Reporting a problem</h2>
    <p>
      If something does not work for you, email <Email /> and say what you were trying to do. We reply within 5 working
      days, and decide within 20 working days. If you are not happy with our reply, you can contact the{' '}
      <a href="https://www.equalityadvisoryservice.com/">Equality Advisory and Support Service</a> (EASS).
    </p>
  </Page>
);

export const Corrections: React.FC = () => (
  <Page title="Corrections">
    <p className="wts-lede">
      If a figure looks wrong, a source is out of date, or something on the site does not work, tell us at <Email />.
    </p>
    {/* The family's report form is this section: the site has no server to take a form, so it gives the address
        and what to put in the email (the family glossary, “The Corrections page”). The beta banner and the 404 page
        link here. */}
    <h2 id="report">Reporting a problem</h2>
    <p>
      Email <Email /> and include:
    </p>
    <ul>
      <li>the address of the page (it holds your weights and the country, so we see what you saw);</li>
      <li>what looks wrong, and what you expected;</li>
      <li>for a figure, where you found the right one, with a link if you can.</li>
    </ul>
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
    <h2>Corrections log</h2>
    <p>
      5 December 2026: Syria’s and the Netherlands’ governance figures were wrong. The World Bank’s data service filed
      Taiwan’s Worldwide Governance Indicators under Syria’s code, and those of the former Netherlands Antilles (from
      2017) under the Netherlands’, and we took them as given. So Syria’s rule of law, for example, showed as +1.20,
      21st of 186 countries, where the World Bank gives Syria −1.81, and its governance score was 53.2 where it is
      now 2.9. Both countries now show their own figures, and Taiwan’s page shows Taiwan’s. The build now stops when a
      country’s governance figures disagree this far with Transparency International’s.
    </p>
    <p>
      19 November 2026: Kosovo’s Corruption Perceptions Index score and average working hours were left out, because
      Transparency International and the ILO give Kosovo a different code from the one the site uses. Both are now
      included, so 18 of the 34 indicators cover Kosovo, still too few to rank it. The pages of places that are not
      ranked, such as Taiwan, Kosovo and Macao, also now show the figures that cover them.
    </p>
  </Page>
);

export const Press: React.FC<{ rankedCount: number; indicatorCount: number }> = ({ rankedCount, indicatorCount }) => (
  <Page title="Press">
    <p className="wts-lede">
      Where Lives Stand ranks {rankedCount} countries on quality of life from {indicatorCount} published indicators,
      under weights the reader chooses. This page is for journalists, researchers and anyone quoting the site.
    </p>
    <h2>Contact</h2>
    <p>
      Email <a href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Where Lives Stand: press')}`}>{FEEDBACK_EMAIL}</a>{' '}
      for press, research or anything else. To report a figure that looks wrong, please follow{' '}
      <Link href="/corrections">Corrections</Link>, so that the correction is checked and recorded.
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
    <blockquote className="cite-template">
      Where Lives Stand ({DATA_UPDATED.slice(0, 4)}). “Norway”. Quality-of-life score and rank under the balanced
      weights. {SITE_URL}/country/NOR (data updated {formatDate(DATA_UPDATED)}; accessed {today()}).
    </blockquote>
    <p>With other weights, name them and give the link that holds them:</p>
    <blockquote className="cite-template">
      Where Lives Stand ({DATA_UPDATED.slice(0, 4)}). “Norway”. Quality-of-life score and rank under the Young family
      weights. {SITE_URL}/country/NOR?preset=young-family (data updated {formatDate(DATA_UPDATED)}; accessed {today()}).
    </blockquote>
    <p>
      The site’s own text is licensed under CC BY 4.0; the figures stay under their publishers’ terms. See the{' '}
      <Link href="/terms">terms of use</Link>.
    </p>
    <h2>The site in brief</h2>
    <ul>
      <li>
        {rankedCount} countries ranked on {indicatorCount} indicators in eight dimensions: safety, governance, rights,
        economy, health, infrastructure, climate and environment.
      </li>
      <li>
        A country is ranked only if it has at least 20 of the {indicatorCount} indicators. Nothing is imputed: a
        country a source does not cover shows “n/a” for it.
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
    <h2>Logo and images</h2>
    <p>
      You may use these to refer to the site. Please do not change them or use them in a way that suggests the site
      endorses you or your work.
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

export const NotFound: React.FC<{ mapHref: string }> = ({ mapHref }) => (
  <Page title="Page not found">
    <p className="wts-lede">There is no page at this address. It may have been mistyped, or the page may have moved.</p>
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
