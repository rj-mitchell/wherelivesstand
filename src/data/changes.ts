// What has changed in the figures, kept in one place for the two pages that show it: the corrections log on
// /corrections, and the live strip beside the rankings on the home page (App.tsx, LiveStrip). Newest first. A new
// entry goes at the top; a correction goes in CORRECTIONS too. test/changes.test.ts checks that what each entry says
// of the figures is still what the data says.

export interface Change {
  /** ISO date, as "2026-12-05". */
  date: string;
  /** One short line for the live strip, saying what changed for a reader. */
  line: string;
  /** Where the change shows: a page of this site. */
  href: string;
}

/** The latest changes a reader would notice in the figures, for the live strip (the newest two or three). */
export const CHANGES: Change[] = [
  {
    date: '2026-12-08',
    line: 'Life expectancy and median income added: 38 indicators, and 187 countries ranked',
    href: '/corrections#log',
  },
  {
    date: '2026-12-08',
    line: 'Modelled figures show their publisher’s likely range, and each indicator its main caveat',
    href: '/country/SSD',
  },
  {
    date: '2026-12-06',
    line: 'The weather remade: heat and humidity, cold and dark, and rain, where people live',
    href: '/method',
  },
  {
    date: '2026-12-06',
    line: 'Micronesia is ranked for the first time, now that it has weather figures',
    href: '/country/FSM',
  },
  {
    date: '2026-12-05',
    line: 'Palestine’s broadband speed leaves out Israeli settlements: 162 Mbps, not 261',
    href: '/country/PSE',
  },
  {
    date: '2026-12-05',
    line: 'Syria’s and the Netherlands’ governance figures corrected: Syria’s score is 2.9, not 53.2',
    href: '/corrections#log',
  },
  {
    date: '2026-12-05',
    line: 'Palestine’s figures from before the war are left out, so it isn’t ranked',
    href: '/country/PSE',
  },
  {
    date: '2026-11-19',
    line: 'Kosovo’s corruption score and working hours added',
    href: '/country/XKX',
  },
];

/** The corrections log: what we got wrong and put right, newest first, as on the Corrections page. */
export const CORRECTIONS: { date: string; text: string }[] = [
  {
    date: '2026-12-08',
    text:
      'A change of method. Two indicators were added: life expectancy at birth (the UN Population Division, through ' +
      'the World Bank) and the median income or consumption a day (the World Bank’s Poverty and Inequality ' +
      'Platform), so there are 38. A country now needs 23 of the 38 to be ranked, about the same share as before, so ' +
      'the Marshall Islands is ranked for the first time and 187 countries are. Every country’s score moved a little. ' +
      'Under the balanced weights Denmark is still first, Switzerland is now second and Finland third, and the United ' +
      'Kingdom is still 17th.',
  },
  {
    date: '2026-12-08',
    text:
      'Behind the rankings called under-five mortality “among the most reliably recorded statistics”. Where births and ' +
      'deaths are poorly recorded it is estimated by a model, sometimes with a wide range of uncertainty: UN IGME puts ' +
      'South Sudan’s at 96.7 per 1,000, likely between 24.9 and 283.2. The page now says so, and a country’s page ' +
      'shows the publisher’s likely range under each modelled figure that has one.',
  },
  {
    date: '2026-12-05',
    text:
      'Palestine’s broadband speed was too high. Speedtest results were counted as Palestine’s by a coarse ' +
      'outline, which took in tests from Israeli settlements in the West Bank and from Israeli towns along its edge, ' +
      'on Israeli networks. With those left out, using Peace Now’s map of the settlements and OCHA’s boundary of the ' +
      'West Bank and Gaza, its speed is 162 Mbps, not 261. There were no tests from Gaza in the quarter, so the ' +
      'figure is the West Bank’s. Palestine isn’t ranked, so no other country’s figures moved.',
  },
  {
    date: '2026-12-05',
    text:
      'Syria’s and the Netherlands’ governance figures were wrong. The World Bank’s data service filed Taiwan’s ' +
      'Worldwide Governance Indicators under Syria’s code, and those of the former Netherlands Antilles (from 2017) ' +
      'under the Netherlands’, and we took them as given. So Syria’s rule of law, for example, showed as +1.20, 21st ' +
      'of 186 countries, where the World Bank gives Syria −1.81, and its governance score was 53.2 where it is now ' +
      '2.9. Both countries now show their own figures, and Taiwan’s page shows Taiwan’s. The build now stops when a ' +
      'country’s governance figures disagree this far with Transparency International’s.',
  },
  {
    date: '2026-11-19',
    text:
      'Kosovo’s Corruption Perceptions Index score and average working hours were left out, because Transparency ' +
      'International and the ILO give Kosovo a different code from the one the site uses. Both are now included, so ' +
      '18 of the 34 indicators cover Kosovo, still too few to rank it. The pages of places that are not ranked, such ' +
      'as Taiwan, Kosovo and Macao, also now show the figures that cover them.',
  },
];
