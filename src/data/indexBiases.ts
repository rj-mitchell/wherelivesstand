// Text for the Behind the rankings page. Indicator names, publishers, links and coverage
// come from indicators.json; this file holds only the commentary. Every rank quoted below was
// checked against countries.json with all dials at 50% unless stated.

export type BiasRisk = 'Low' | 'Medium' | 'High';

export interface IndicatorCritique {
  id: string;
  whatItMeasures: string;
  pros: string[];
  cons: string[];
  blindSpot: string;
  biasRisk: BiasRisk;
  /** The one line a country's page shows beside the figure, so that a screenshot carries it: one of the weaknesses or
   * the blind spot above, or the start of one (test/critique.test.ts checks). */
  caveat: string;
}

export interface MacroCritiqueTheme {
  id: string;
  title: string;
  points: string[];
}

export interface CountryAnomalyCaseStudy {
  id: string;
  countryName: string;
  iso3: string;
  headline: string;
  rankText: string;
  whyItLooksWrong: string;
  theRealExplanation: string;
  whereItBalancesOut: string;
  relatedIndicatorId?: string;
}

export const MACRO_THEMES: MacroCritiqueTheme[] = [
  {
    id: 'weights',
    title: 'The weights pick the winner',
    points: [
      'Any “best country” ranking rests on a choice of what matters, so it describes the priorities of whoever set the weights. Change the weights and the order changes.',
      'With every dial at 50%, Denmark comes first, just ahead of Switzerland and Finland. Turn weather and climate up to 100% and Australia does.'
    ]
  },
  {
    id: 'income',
    title: 'Almost everything tracks income',
    points: [
      'Money buys hospitals, courts, broadband and clean water, so most indicators move with GDP per capita: its correlation with the health dimension is 0.92, infrastructure 0.89 and governance 0.77.',
      'Weather is the exception (−0.08). Raise any other single dial to 100% and Switzerland or Denmark still comes first.'
    ]
  },
  {
    id: 'experts',
    title: 'Measured counts and expert judgement',
    points: [
      '17 of the 38 indicators are measured counts or rates, such as homicides, road deaths, life expectancy or broadband speed. Ten are expert assessments, including corruption, rule of law, organised crime, press freedom and democracy. Eight are composite indices, and three, the weather and climate indicators, are derived from climate and population maps.',
      'Expert scores share sources and reputations. Corruption Perceptions and WGI Rule of Law correlate at 0.95, so weighting both mostly counts the same opinion twice. The “kind of data” line on each index below shows how much rests on judgement.'
    ]
  },
  {
    id: 'gaps',
    title: 'Missing, modelled and dated data',
    points: [
      'Values come from different years (2015 to 2026), and some are model estimates: ILO unemployment, WHO road deaths, life expectancy and healthy life expectancy, child mortality, air pollution. Where the publisher gives a range of uncertainty, a country’s page shows it under the figure. Check the year and coverage beside each value before trusting a close comparison.',
      'Nothing is filled in. A country needs 23 of 38 indicators to be ranked, and a dimension needs half its indicators, otherwise it shows n/a. Taiwan, Kosovo, Macao and most micro-states have too little UN-system data to be ranked; their pages show the figures that do cover them.'
    ]
  },
  {
    id: 'whose-yardstick',
    title: 'A Western yardstick',
    points: [
      'Most of these indices are designed in Europe and North America. They define good governance, rights and democracy in liberal, rules-based terms.',
      'That is a defensible choice, and it marks down by design societies that put social harmony, family networks or religious law first. Low scores on rights and governance reflect both real problems and the yardstick used.'
    ]
  }
];

export const INDICATOR_CRITIQUES: IndicatorCritique[] = [
  {
    id: 'unodc_homicide',
    whatItMeasures: 'Intentional killings per 100,000 people.',
    pros: ['The hardest crime statistic to hide or redefine, so the most comparable across countries.'],
    cons: ['Misses non-lethal violence, domestic abuse and fear of crime.', 'Weak death registration can undercount, and only 148 ranked countries have a figure from 2015 or later.'],
    blindSpot: 'Little cultural bias, but data quality follows state capacity.',
    caveat: 'Misses non-lethal violence, domestic abuse and fear of crime.',
    biasRisk: 'Low'
  },
  {
    id: 'who_traffic_safety',
    whatItMeasures: 'Road deaths per 100,000 people, as estimated by WHO.',
    pros: ['WHO models correct for police under-reporting, which is common in poorer countries.'],
    cons: ['Modelled where death registration is weak.', 'A per-person rate ignores how much people drive.'],
    blindSpot: 'Low: road deaths matter everywhere.',
    caveat: 'Modelled where death registration is weak.',
    biasRisk: 'Low'
  },
  {
    id: 'global_peace_index',
    whatItMeasures: '23 indicators of conflict, safety and security, and militarisation.',
    pros: ['War, political instability and crime in one annual score.'],
    cons: ['Military spending, arms exports and wars abroad count against a country even if it is safe at home (the US ranks 132nd of 160).', 'Several inputs are analyst ratings.'],
    blindSpot: 'Treats any military strength as a negative, whatever its purpose.',
    caveat: 'Military spending, arms exports and wars abroad count against a country even if it is safe at home.',
    biasRisk: 'Medium'
  },
  {
    id: 'organized_crime_index',
    whatItMeasures: 'Expert-rated scale of 15 criminal markets and 5 types of criminal actor. How well a country fights back is scored separately, as Crime Resilience under Governance.',
    pros: ['The only global measure of organised crime, covering 193 countries.'],
    cons: ['Expert judgement of activity that is hidden by nature.', 'Transit and financial hubs score badly because illicit flows pass through them: the UK ranks 126th of 186.'],
    blindSpot: 'Rates the scale of criminal markets, which ordinary residents may barely feel.',
    caveat: 'Expert judgement of activity that is hidden by nature.',
    biasRisk: 'Medium'
  },
  {
    id: 'world_risk_index',
    whatItMeasures: 'Exposure to earthquakes, floods, storms, drought and sea-level rise, multiplied by social vulnerability.',
    pros: ['Combines the hazard with a country’s ability to cope; open, peer-reviewed method.'],
    cons: ['Exposure dominates, so well-prepared but hazard-prone countries still score badly (Japan 168th of 186).'],
    blindSpot: 'Measures the risk of catastrophe; day-to-day safety is left to the other indicators.',
    caveat: 'Exposure dominates, so well-prepared but hazard-prone countries still score badly.',
    biasRisk: 'Low'
  },

  {
    id: 'ti_cpi',
    whatItMeasures: 'Perceived public-sector corruption, aggregated from 13 expert and business surveys.',
    pros: ['Long-running and transparent, with a published margin of error.'],
    cons: ['Measures how experts and investors perceive corruption, which can differ from what residents experience.', 'Misses money laundering through rich financial centres, which helps those countries score well.'],
    blindSpot: 'Survey sources reflect business priorities.',
    caveat: 'Measures how experts and investors perceive corruption, which can differ from what residents experience.',
    biasRisk: 'Medium'
  },
  {
    id: 'wgi_rule_of_law',
    whatItMeasures: 'Confidence in contracts, property rights, police and courts, combined from about 30 sources.',
    pros: ['Pools many sources and publishes uncertainty for every country.'],
    cons: ['Shares sources with the CPI and other WGI measures; correlates 0.95 with the CPI and 0.92 with government effectiveness.'],
    blindSpot: 'Weighted towards what investors need from courts.',
    caveat: 'Shares sources with the CPI and other WGI measures.',
    biasRisk: 'Medium'
  },
  {
    id: 'wgi_gov_effectiveness',
    whatItMeasures: 'Quality of public services and the civil service, and the credibility of policy.',
    pros: ['A broad read of state capacity from many sources.'],
    cons: ['Rewards competent delivery, whether or not the policies serve people well.', 'Largely perception-based and highly correlated with income.'],
    blindSpot: 'Favours technocratic, centralised administration.',
    caveat: 'Rewards competent delivery, whether or not the policies serve people well.',
    biasRisk: 'Medium'
  },
  {
    id: 'wgi_regulatory_quality',
    whatItMeasures: 'Ability of government to make sound rules that support private business.',
    pros: ['Reflects the red tape and regulatory burden that people and firms face.'],
    cons: ['Its idea of good regulation leans towards what investors want.'],
    blindSpot: 'Market-liberal: protective regulation can score as a negative.',
    caveat: 'Its idea of good regulation leans towards what investors want.',
    biasRisk: 'Medium'
  },
  {
    id: 'organized_crime_resilience',
    whatItMeasures: 'How well a country withstands organised crime: leadership, laws, courts, policing, anti-money-laundering, prevention and civil society.',
    pros: ['Credits what a country does about crime, which the criminality score ignores: the UK ranks 125th for criminality but 10th for resilience.'],
    cons: ['Expert judgement, and overlaps with the rule-of-law and government-effectiveness measures.'],
    blindSpot: 'Rewards formal institutions and international cooperation.',
    caveat: 'Expert judgement, and overlaps with the rule-of-law and government-effectiveness measures.',
    biasRisk: 'Medium'
  },

  {
    id: 'gdp_per_capita_ppp',
    whatItMeasures: 'Economic output per person, adjusted for local prices.',
    pros: ['The best single measure of average material living standards.'],
    cons: ['An average, which a few very high incomes pull above what a typical person earns.', 'Inflated where output doesn’t reach residents: Ireland’s multinational profits, Luxembourg’s cross-border commuters.'],
    blindSpot: 'Ignores unpaid work, leisure and environmental cost.',
    caveat: 'An average, which a few very high incomes pull above what a typical person earns.',
    biasRisk: 'Low'
  },
  {
    id: 'pip_median_income',
    whatItMeasures: 'The income or spending a day of the person in the middle, with half of people above and half below, adjusted for local prices (2021 purchasing-power parity dollars).',
    pros: ['Closer to how a typical person lives than GDP per head, which very high incomes and company profits pull up.', 'From the same household surveys as the Gini.'],
    cons: ['Some countries survey income, others consumption (what households spend), which runs lower, so the two don’t compare exactly; each figure says which.', 'Survey years vary (2015 to 2025), surveys under-sample the very rich, and only 149 ranked countries have a survey from 2015 or later.', 'Free public services, such as health care and schooling, are left out.'],
    blindSpot: 'Says nothing about wealth: savings, property and debts are left out.',
    caveat: 'Some countries survey income, others consumption (what households spend), which runs lower, so the two don’t compare exactly.',
    biasRisk: 'Low'
  },
  {
    id: 'gini_inequality',
    whatItMeasures: 'How unevenly household income or consumption is shared (0 is perfectly equal).',
    pros: ['Measured in household surveys of income and spending.'],
    cons: ['Survey years vary (2015 to 2025); some countries measure consumption, which looks more equal.', 'Surveys under-sample the very rich.'],
    blindSpot: 'Little conceptual bias; data quality varies.',
    caveat: 'Survey years vary (2015 to 2025); some countries measure consumption, which looks more equal.',
    biasRisk: 'Low'
  },
  {
    id: 'ilo_unemployment',
    whatItMeasures: 'Share of the labour force without work and looking for it (ILO definition).',
    pros: ['One consistent definition, with ILO modelling filling survey gaps.'],
    cons: ['Low unemployment can mean people can’t afford not to work and take any informal job.', 'Ignores underemployment and job quality.'],
    blindSpot: 'Fits formal wage economies best.',
    caveat: 'Low unemployment can mean people can’t afford not to work and take any informal job.',
    biasRisk: 'Medium'
  },
  {
    id: 'ilo_working_hours',
    whatItMeasures: 'Average weekly hours actually worked. Scored 100 at 35 hours or fewer, 0 at 50.',
    pros: ['A measured proxy for time left for family and rest.'],
    cons: ['Short averages can reflect part-time or underemployed workers.', 'Ignores commuting and unpaid care; the 35 to 50 hour band is a judgement call.'],
    blindSpot: 'In poorer countries, long hours often reflect what people need to earn.',
    caveat: 'Short averages can reflect part-time or underemployed workers.',
    biasRisk: 'Medium'
  },
  {
    id: 'atlas_economic_complexity',
    whatItMeasures: 'How diverse and sophisticated a country’s goods exports are.',
    pros: ['Built from trade data, and a good predictor of future growth.'],
    cons: ['Goods only: service economies (tourism, finance, software) are understated.', 'Covers just 144 countries.'],
    blindSpot: 'Measures productive know-how, which says little about how people live.',
    caveat: 'Goods only: service economies (tourism, finance, software) are understated.',
    biasRisk: 'Medium'
  },

  {
    id: 'life_expectancy',
    whatItMeasures: 'Years a newborn would live if the death rates of the year it was born stayed the same all its life.',
    pros: ['The most widely used summary of a population’s health, and available for every ranked country.'],
    cons: ['Where deaths are poorly registered, the UN models it from surveys and censuses.', 'Overlaps healthy life expectancy (the two correlate at 0.96), so weighting both counts length of life nearly twice.'],
    blindSpot: 'Says how long people live, not how well: years in poor health count the same.',
    caveat: 'Where deaths are poorly registered, the UN models it from surveys and censuses.',
    biasRisk: 'Low'
  },
  {
    id: 'who_hale',
    whatItMeasures: 'Years a newborn can expect to live in full health.',
    pros: ['Combines length of life with quality of health.'],
    cons: ['Relies on modelled disease and disability estimates, uncertain where health data are thin.', 'Overlaps life expectancy, the figure it starts from.'],
    blindSpot: 'Low.',
    caveat: 'Relies on modelled disease and disability estimates, uncertain where health data are thin.',
    biasRisk: 'Low'
  },
  {
    id: 'who_uhc_coverage',
    whatItMeasures: 'Whether essential health services reach people: maternal and child care, vaccination, and treatment for infectious and chronic disease (the UN’s Universal Health Coverage service index).',
    pros: ['Measures access to care rather than spending.'],
    cons: ['Leaves out insurance and affordability: the US scores 88, level with the UK, despite its gaps in insurance and high costs.', 'Uses basic services, so rich countries bunch near the top.'],
    blindSpot: 'Low.',
    caveat: 'Leaves out insurance and affordability.',
    biasRisk: 'Low'
  },
  {
    id: 'under5_mortality',
    whatItMeasures: 'Chance of a child dying before age five, per 1,000 births.',
    pros: ['A sensitive summary of nutrition, sanitation and basic care, and available for almost every country.'],
    cons: ['Modelled where births and deaths are poorly recorded, sometimes with a wide range of uncertainty: South Sudan’s 96.7 per 1,000 has a likely range of 24.9 to 283.2.', 'Rich countries are all very low, so it barely separates them.'],
    blindSpot: 'Low: child survival is valued everywhere.',
    caveat: 'Modelled where births and deaths are poorly recorded, sometimes with a wide range of uncertainty.',
    biasRisk: 'Low'
  },
  {
    id: 'undp_education',
    whatItMeasures: 'Average years of adult schooling and expected years for children (UNDP).',
    pros: ['Available for almost every country.'],
    cons: ['Counts years in school and says nothing of what is learned.', '“Expected years” is a projection.'],
    blindSpot: 'Equates formal schooling with education.',
    caveat: 'Counts years in school and says nothing of what is learned.',
    biasRisk: 'Low'
  },

  {
    id: 'rsf_press_freedom',
    whatItMeasures: 'Political, economic, legal, social and safety conditions for journalists.',
    pros: ['Annual, covers 180 countries, and counts violence against journalists.'],
    cons: ['Mostly a questionnaire answered by journalists and experts.', 'Method changed in 2022, so older scores aren’t comparable.'],
    blindSpot: 'Assumes an adversarial, Western-style press as the ideal.',
    caveat: 'Mostly a questionnaire answered by journalists and experts.',
    biasRisk: 'Medium'
  },
  {
    id: 'vdem_liberal_democracy',
    whatItMeasures: 'Free elections plus limits on the executive, independent courts and civil liberties.',
    pros: ['Thousands of country experts, with a statistical model that corrects for coder bias.'],
    cons: ['Still expert judgement.'],
    blindSpot: 'Defines democracy in liberal terms; other forms of participation get no credit.',
    caveat: 'Defines democracy in liberal terms; other forms of participation get no credit.',
    biasRisk: 'Medium'
  },
  {
    id: 'academic_freedom',
    whatItMeasures: 'Freedom to research and teach, university autonomy, and freedom of academic expression.',
    pros: ['Covers 173 countries with the same expert-coding method as V-Dem.'],
    cons: ['Expert judgement; matters directly to a minority of residents.'],
    blindSpot: 'Modelled on the Western research university.',
    caveat: 'Expert judgement; matters directly to a minority of residents.',
    biasRisk: 'Medium'
  },
  {
    id: 'vdem_religious_freedom',
    whatItMeasures: 'Freedom to choose, practise and change religion without state repression, averaged over 2023 to 2025.',
    pros: ['Annual expert coding, corrected for coder bias.'],
    cons: ['A single question rated by only a handful of experts per country (six for the UK), so one year can swing sharply; hence the three-year average.', 'Measures state behaviour more than hostility between communities.'],
    blindSpot: 'Individual-rights view: state churches and religious law can score lower.',
    caveat: 'Measures state behaviour more than hostility between communities.',
    biasRisk: 'Medium'
  },
  {
    id: 'georgetown_wps',
    whatItMeasures: "Women’s inclusion (education, jobs, politics), justice (legal equality) and security (violence, safety).",
    pros: ['Combines legal rights, outcomes and safety in one index.'],
    cons: ['Mixes data from different years and sources; some inputs are small-sample surveys.'],
    blindSpot: 'Uses a liberal model of gender equality.',
    caveat: 'Mixes data from different years and sources; some inputs are small-sample surveys.',
    biasRisk: 'Medium'
  },
  {
    id: 'lgbtq_equality',
    whatItMeasures: 'Laws on same-sex relationships, marriage, adoption, discrimination, gender recognition and conversion therapy.',
    pros: ['Current (2026) and covers 186 countries.'],
    cons: ['Covers laws on the books; social acceptance and enforcement are left out.', 'Equaldex is a collaborative database, so recent legal changes can lag.'],
    blindSpot: 'Benchmarks against the most liberal legal regimes.',
    caveat: 'Covers laws on the books; social acceptance and enforcement are left out.',
    biasRisk: 'High'
  },

  {
    id: 'ookla_broadband',
    whatItMeasures: 'Average fixed-broadband download speed across all Speedtest results, Q3 2026.',
    pros: ['About 100 million real speed tests in a single quarter, run by users themselves.'],
    cons: ['People choose when to test, and the average is pulled up by fast connections.', 'Says nothing about price or rural coverage.', 'Tests are placed in a country by its outline. Palestine’s leave out Israeli settlements and the edge of the West Bank, whose tests are on Israeli networks.'],
    blindSpot: 'Equates faster with better beyond the point where it matters.',
    caveat: 'People choose when to test, and the average is pulled up by fast connections.',
    biasRisk: 'Low'
  },
  {
    id: 'itu_internet_penetration',
    whatItMeasures: 'Share of people who used the internet in the last three months.',
    pros: ['Separates connected and unconnected countries clearly.'],
    cons: ['Any use counts, however occasional; many figures are ITU estimates.'],
    blindSpot: 'Low.',
    caveat: 'Any use counts, however occasional; many figures are ITU estimates.',
    biasRisk: 'Low'
  },
  {
    id: 'electricity_access',
    whatItMeasures: 'Share of people with access to electricity.',
    pros: ['A basic precondition for light, refrigeration and study.'],
    cons: ['Ignores reliability: a daily blackout counts as access.', 'Rich countries are all at 100%.'],
    blindSpot: 'Low.',
    caveat: 'Ignores reliability: a daily blackout counts as access.',
    biasRisk: 'Low'
  },
  {
    id: 'wb_lpi_infrastructure',
    whatItMeasures: 'Customs, transport infrastructure and shipping reliability, rated by logistics professionals (2023 edition).',
    pros: ['Shows how well goods move in and out of a country.'],
    cons: ['A survey of freight forwarders about trade, which says little about everyday transport.', 'Favours small trading hubs over large inland countries.'],
    blindSpot: 'Built around export trade.',
    caveat: 'A survey of freight forwarders about trade, which says little about everyday transport.',
    biasRisk: 'Medium'
  },

  {
    id: 'climate_heat',
    whatItMeasures: 'How often afternoons are hot and humid where people live, month by month, from 1991 to 2020 climate averages.',
    pros: ['Heat and humidity together, as the body feels them, using a published heat-stress formula.', 'Scored place by place and weighted by population, so a cool highland city and a hot coast are each scored as they are.'],
    cons: ['Where comfort ends is a judgement: no penalty up to a simplified wet-bulb globe temperature of 26°C, the full penalty at 36°C.', 'Monthly averages hide heatwaves, and the formula assumes sun and light wind.'],
    blindSpot: 'People acclimatise, and air conditioning changes what heat means day to day.',
    caveat: 'Monthly averages hide heatwaves, and the formula assumes sun and light wind.',
    biasRisk: 'High'
  },
  {
    id: 'climate_cold',
    whatItMeasures: 'How cold and dark the months are where people live: chilly days (with wind chill), cold nights and little sunlight.',
    pros: ['Counts wind and the dark of high-latitude winters, not just the temperature.', 'Every threshold is published.'],
    cons: ['Wind and sunlight are 1970 to 2000 averages; temperatures are 1991 to 2020.', 'A month loses all its points once the feels-like high is −7°C, so the depth of a Siberian winter counts no more than that.'],
    blindSpot: 'Some people like snow and four seasons.',
    caveat: 'Some people like snow and four seasons.',
    biasRisk: 'High'
  },
  {
    id: 'climate_rain',
    whatItMeasures: 'How often and how much it rains where people live, month by month.',
    pros: ['Counts both rain days and rainfall, so drizzly and monsoon climates both show.'],
    cons: ['Rain days come from a coarse 50 km grid and count any day with 0.1 mm, more than weather services’ 1 mm.', 'Dry is never marked down, so deserts score best.'],
    blindSpot: 'Rain is what makes places green; nothing here rewards it.',
    caveat: 'Dry is never marked down, so deserts score best.',
    biasRisk: 'High'
  },

  {
    id: 'who_pm25',
    whatItMeasures: 'Average fine-particle (PM2.5) air pollution where people live.',
    pros: ['The pollutant most linked to ill health; modelled from satellites where monitors are lacking.'],
    cons: ['Desert dust counts the same as smoke and exhaust, which penalises the Gulf and the Sahel.'],
    blindSpot: 'Low.',
    caveat: 'Desert dust counts the same as smoke and exhaust, which penalises the Gulf and the Sahel.',
    biasRisk: 'Low'
  },
  {
    id: 'safe_drinking_water',
    whatItMeasures: 'Share of people with clean water on premises, available when needed.',
    pros: ['The strictest international standard, including water-quality testing.'],
    cons: ['Only 133 ranked countries report it.', 'National averages hide gaps between town and country.'],
    blindSpot: 'Assumes piped, regulated utilities.',
    caveat: 'National averages hide gaps between town and country.',
    biasRisk: 'Low'
  },
  {
    id: 'yale_epi',
    whatItMeasures: 'Environmental health, ecosystem protection and climate policy, combined from dozens of indicators.',
    pros: ['Transparent, with all weights published.'],
    cons: ['Overlaps with the air and water indicators here.', 'Rich countries can score well while outsourcing polluting production.'],
    blindSpot: 'Rewards rich-country regulation; low consumption gets little credit.',
    caveat: 'Rich countries can score well while outsourcing polluting production.',
    biasRisk: 'Medium'
  },
  {
    id: 'nd_gain_resilience',
    whatItMeasures: 'Vulnerability to climate change combined with readiness to adapt.',
    pros: ['Covers 185 countries over many years.'],
    cons: ['Half of it is “readiness” (economy, governance), which overlaps other dials.'],
    blindSpot: 'Rich countries score well almost automatically.',
    caveat: 'Half of it is “readiness” (economy, governance), which overlaps other dials.',
    biasRisk: 'Medium'
  }
];

export const COUNTRY_ANOMALIES: CountryAnomalyCaseStudy[] = [
  {
    id: 'sgp-liberties',
    countryName: 'Singapore',
    iso3: 'SGP',
    headline: '1st for government effectiveness, 118th for press freedom',
    rankText: 'Government effectiveness: 1st of 187. Press freedom: 118th of 174.',
    whyItLooksWrong: 'Singapore is clean, efficient and has the lowest homicide rate in the data (0.1 per 100,000).',
    theRealExplanation: 'Governance indices reward effective administration; rights indices reward a free press and political competition. Singapore leads on the first and trades away some of the second.',
    whereItBalancesOut: 'It ranks 21st overall at 50%. Its hot, humid climate also costs it: 180th of 187 for weather.',
    relatedIndicatorId: 'rsf_press_freedom'
  },
  {
    id: 'usa-income',
    countryName: 'United States',
    iso3: 'USA',
    headline: '9th for income, 141st for road safety',
    rankText: 'GDP per capita: 9th of 182. Road deaths: 141st of 183.',
    whyItLooksWrong: 'The world’s largest economy, with broadband among the fastest anywhere (6th).',
    theRealExplanation: 'Income doesn’t buy everything: 18.4 road deaths and 5.8 homicides per 100,000, and healthy life expectancy of 64.6 years (81st). The Peace Index adds political instability (132nd of 161).',
    whereItBalancesOut: '35th overall at 50%. Weighting economy and infrastructure lifts it; safety and health pull it down.',
    relatedIndicatorId: 'gdp_per_capita_ppp'
  },
  {
    id: 'nor-nordic',
    countryName: 'Norway',
    iso3: 'NOR',
    headline: 'top five overall, 174th for weather',
    rankText: 'Press freedom: 1st. Rule of law: 3rd. Cold and dark: 185th of 187.',
    whyItLooksWrong: 'Long dark winters and cool summers aren’t everyone’s idea of the best place to live.',
    theRealExplanation: 'Most league tables leave the weather out. Norway is near the top of almost every institutional index, so it ranks 5th at 50%.',
    whereItBalancesOut: 'Turn weather and climate up to 100% and Australia, New Zealand, Sweden and the Netherlands move ahead of it.',
    relatedIndicatorId: 'climate_cold'
  },
  {
    id: 'mex-climate',
    countryName: 'Mexico',
    iso3: 'MEX',
    headline: '35th for weather, 184th for organised crime',
    rankText: 'Weather and climate: 35th of 187. Organised crime: 184th of 186.',
    whyItLooksWrong: 'One country appears to be both among the more pleasant and among the most dangerous.',
    theRealExplanation: 'Most Mexicans live on the central plateau, where Mexico City and Guadalajara are mild all year. Cartel violence is concentrated in particular states. National averages hide both.',
    whereItBalancesOut: 'It ranks 35th of 187 on the weather and climate dimension and 179th of 185 on safety and peace, so the dials you raise decide where it lands.',
    relatedIndicatorId: 'organized_crime_index'
  },
  {
    id: 'jpn-disasters',
    countryName: 'Japan',
    iso3: 'JPN',
    headline: '2nd for healthy lifespan, 168th for disaster risk',
    rankText: 'Healthy life expectancy: 2nd, at 72.2 years. WorldRiskIndex: 168th of 186.',
    whyItLooksWrong: 'Japan has some of the best building codes and emergency services in the world.',
    theRealExplanation: 'The WorldRiskIndex multiplies exposure by vulnerability. Japan’s vulnerability is low, but its exposure to earthquakes, tsunamis and typhoons is among the highest on Earth.',
    whereItBalancesOut: 'It is one of five safety indicators, so Japan still ranks 15th overall.',
    relatedIndicatorId: 'world_risk_index'
  }
];

/** Why GDP per head, actual individual consumption per head and the HDI put the United Kingdom in different places
 * (the charity's research plan of 8 December 2026, V4; docs/DECISIONS.md, 46). The figures come from
 * src/data/measures.json, which scripts/build_dataset.py writes; test/critique.test.ts checks each one quoted here. */
export const THREE_MEASURES: { intro: string; measures: { name: string; text: string }[]; which: string } = {
  intro:
    'Three common yardsticks of how well off a country is put the United Kingdom in different places. Among the 45 countries in the OECD’s table for 2023, it is 17th for GDP per head, 10th for actual individual consumption per head and 12th for the Human Development Index.',
  measures: [
    {
      name: 'GDP per head',
      text: 'The value of everything produced in a country in a year, per person, adjusted for local prices. It counts investment, exports and profits that leave the country, as well as what residents use. Luxembourg is 1st of the 45 and Ireland 2nd, because the work of cross-border commuters and the profits of multinational companies count as theirs. The United Kingdom is 17th. This site scores the World Bank’s figure, on which the United Kingdom is 26th of 182.'
    },
    {
      name: 'Actual individual consumption (AIC) per head',
      text: 'The goods and services that residents use, whether households buy them or the government and charities provide them to people, such as NHS care and schooling. Investment, exports and what the state provides for everyone at once, such as defence, are left out. In the United Kingdom AIC is 76% of GDP, the 5th largest share of the 45, so it rises to 10th; Ireland’s is 31%, the smallest, and it falls to 19th. The OECD publishes it only for these 45 countries, so it is shown here as context and not scored.'
    },
    {
      name: 'The Human Development Index (HDI)',
      text: 'UNDP’s index of life expectancy, schooling and income (gross national income per head, on a log scale, so each extra dollar counts for less in rich countries). The United Kingdom is 13th of 193 in UNDP’s own ranking and 12th of the 45. Its schooling lifts it (9th of the 45 for adults’ average years at school) and its life expectancy holds it back (27th). This site scores the HDI’s education part alone, since life expectancy and income are scored separately.'
    }
  ],
  which:
    'None of the three is the right one. GDP says what an economy produces; AIC is closer to how people live; the HDI adds health and schooling. The median income or consumption, one of this site’s indicators, is closer still to a typical person, but comes from household surveys that differ from country to country.'
};
