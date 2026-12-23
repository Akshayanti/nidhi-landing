/**
 * The inflation calculator's copy, in every language.
 *
 * Two halves, as for the other tools. `page` is what
 * `src/components/pages/InflationCalculatorPage.astro` renders: the heading,
 * the notes on how to read a result, the source of the history, the FAQ and
 * the related reading. `island` is what `src/components/InflationCalculator.tsx`
 * renders: the four questions, the fields, the history panel, the answer, the
 * line under it and the charts. The island is handed one locale's `island`
 * slice as a prop and never imports a catalog, so the client chunk carries one
 * language's words and not every tool's in every language.
 *
 * Figures are never typed here. A sentence that quotes one carries a `{name}`
 * and the component fills it: the rate limits from the constants in
 * `src/utils/inflation/math.ts`, the World Bank's update date from the data
 * file, the amounts and rates from what the reader typed, written by
 * `formatAmount` in the chosen currency's own conventions, or the page's own
 * style where it has one (Spanish, see `TOOL_AMOUNT_LOCALE`).
 *
 * Every result sentence says "if inflation averages", never "will": the tool
 * shows a scenario at a rate the reader chose, and the line under each result
 * repeats it a point lower and higher so that it cannot read as a forecast.
 *
 * Country names are not here. The page writes them with `Intl.DisplayNames` in
 * the page's own language from each country's ISO code, so no list of 190
 * countries needs translating. The one name the browser cannot supply is the
 * euro area, which is not a country and has no ISO code; it is
 * `island.history.euroArea`.
 *
 * Not here either: the analytics labels, which the privacy notice's changelog
 * names; the addresses, which `localizedPath` prefixes; and the source's own
 * name, "World Bank", and the English lesson title, which read the same in
 * every language and so live in the component.
 */
import { currenciesCs, currenciesEn, currenciesEs, currenciesHi, currenciesMr } from './currencies.ts';

export const inflationEn = {
  meta: {
    title: 'Inflation Calculator: What Your Money Buys Later | nidhi',
    description:
      'Free inflation calculator: what money buys after years of inflation, what a price may cost later, and history by country. Runs in your browser.',
  },
  /**
   * Structured data. The names are the tool's own and are translated, as the
   * other tools' are; `FinanceApplication` and the free offer's currency are
   * schema.org values and stay in the component.
   */
  schema: {
    name: 'nidhi Inflation Calculator',
    alternateNames: ['nidhi Purchasing Power Calculator', 'nidhi Real Return Calculator'],
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript. Modern browser.',
    featureList: [
      "What an amount buys after years of inflation, in today's money",
      'What a price costs after years of inflation',
      "What a past amount is worth today, at a rate you choose or with a country's actual yearly inflation",
      'Whether a raise or a savings return keeps up with inflation, with the exact real rate',
      'Compare nearby rates when you choose the inflation rate',
      'Yearly inflation history for {countries} countries and the euro area, from the World Bank',
      'For {joinedAll} countries, answers up to the latest month, with a monthly consumer price index from the BIS or the World Bank',
      'Rates from {minRate} to {maxRate}% a year, so hyperinflation can be shown',
      'Results in 38 currencies',
      'Shareable link to any calculation',
    ],
  },
  page: {
    /** Above the planner waitlist box: why the planner matters for this tool. */
    useCases: [
      "Seeing what a salary from a few years ago would need to be today to buy the same, using a country's recorded inflation, before a conversation about a raise.",
      "Seeing what an amount from years ago is worth today, such as an old rent or a first salary.",
      "Pricing a goal years away at a rate you choose. Tuition, for example, can rise faster or slower than prices in general.",
    ],
    plannerPoints: [
      "It will show what higher inflation than you assumed does to your whole plan.",
      "Projections will show inflation among the assumptions on screen, in one currency or several.",
    ],
    breadcrumb: {
      home: 'Home',
      freeTools: 'Free tools',
      this: 'Inflation calculator',
    },
    title: 'Inflation calculator: what money buys over time',
    /**
     * Three parts: phones show the first and the last (`toolp-wideOnly` hides
     * the middle). The spaces at the ends of the outer two are the markup's.
     */
    lead: {
      before: 'See what inflation does to an amount over the years',
      wide: ", forwards or backwards, at a rate you choose or with a country’s actual history. For a rate you choose, you can compare the result with nearby rates up to one percentage point away. These scenarios can’t predict future prices",
      after: '. Everything runs in your browser; nothing you type is sent anywhere.',
    },
    /** Three short notes, each a `<strong>` lead and the explanation after it, in this order. */
    notes: {
      heading: 'How to read the answer',
      items: {
        steady: {
          lead: 'One rate, every year.',
          rest: ' The tool applies the rate you type once a year. Real prices rise unevenly: some years jump, a few fall, and an average over a decade hides both.',
        },
        personal: {
          lead: 'National inflation is an average.',
          rest: ' It is measured on a basket of goods and services that a statistics office chooses to represent a typical household. If your rent, school fees or medicines rise faster than that basket, your own inflation is higher; if most of your spending went on things that got cheaper, it is lower.',
        },
        history: {
          lead: 'History is not a forecast.',
          rest: " A country's last ten years say little about its next ten. Inflation has changed sharply within a few years many times, in both directions.",
        },
      },
      /** Split around the lesson's title, which is English and lives in the component. */
      lesson: {
        before: 'The idea behind this tool, with worked examples: ',
        after: '.',
      },
    },
    /**
     * Where the history comes from. Split around the link, whose text is the
     * source's own name ("World Bank") and lives in the component.
     */
    source: {
      heading: 'Where the history comes from',
      before: 'Yearly consumer price inflation by country, from the ',
      link: 'World Bank',
      after:
        ' (indicator FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”), licensed CC BY 4.0. The World Bank last updated these figures on {updated}. nidhi keeps a copy and checks for new figures every month, so your browser loads the history from nidhi.today and never contacts the World Bank. The euro area figure is for the euro area as a whole. Figures can be revised, and a few countries have years with no figure or a record that starts late.',
    },
    /** The second source, for the months after the last full year: split around its link like `source`. `{joined}` countries, fetched on `{fetched}`. */
    sourceMonthly: {
      before: 'For {joined} countries, an answer from the country’s history goes on to the latest month with a figure, using the monthly consumer price index published by the ',
      link: 'BIS',
      after:
        ' (Bank for International Settlements, “Consumer prices”), fetched on {fetched}. The months are joined only where that index’s own yearly changes match the World Bank’s or, for one year in India (2025), where the difference is traced to the yearly figure rather than the index; elsewhere the answer ends at the last full year, and says so. The BIS does not endorse this tool and gives no warranty for its statistics. Your browser loads these figures from nidhi.today as well and never contacts the BIS.',
    },
    /** The third: the World Bank's own monthly database, for countries the BIS has no matching index for. The link's text is the database's name, in the component. */
    sourceMonthlyWorldBank: {
      before: 'For {joinedWorldBank} more countries the months come from the World Bank’s own ',
      after:
        ' (“CPI Price, not seas. adj.”, indicator CPTOTNSXN), licensed CC BY 4.0 and last updated by the World Bank on {monthlyUpdated}. It is used where the BIS has no matching index, under the same rule, and served from nidhi.today like the rest. A country whose latest month is more than six months old keeps its yearly answer.',
    },
    /**
     * The FAQ, printed on the page and published as FAQPage structured data.
     * `{copyLink}` is the share button's own label and `{updated}` the data's
     * update date, so neither can disagree with the thing it names.
     */
    faq: {
      heading: 'Frequently asked questions',
      items: [
        {
          q: 'What does the answer mean?',
          a: 'It works out one scenario: prices rise at the rate you typed, every year, for the years you chose. “What will it buy later?” shows what an amount could buy in the future, in today\'s money. “What will it cost later?” carries a price forward. “What is an old amount worth today?” brings an old amount up to date. “Does it keep up?” compares a raise or a savings return with inflation. Answers are rounded and say “about”, because the rate is an assumption, not a measurement.',
        },
        {
          q: 'Why compare nearby inflation rates?',
          a: 'Nobody knows what inflation will average over the next ten years. When you choose a rate, the calculator also shows what happens at nearby rates, up to one percentage point away. It stops at 0% and at the highest rate you can enter. Over long periods a single point makes a large difference, so one figure can look more certain than it is.',
        },
        {
          q: 'Is national inflation the same as my inflation?',
          a: 'Not necessarily. National inflation measures the price of a basket of goods and services chosen to represent a typical household. Your own spending differs: whether you rent or own, where you live, your age, whether you pay school fees or care costs. Many statistics offices publish inflation by category (food, housing, transport, health), which can show whether your largest costs have been rising faster or slower than the headline figure. Some people try a rate a point or two above or below the national one to see how much that matters.',
        },
        {
          q: 'Where does the history come from, and how recent is it?',
          a: 'From the World Bank\'s World Development Indicators: “Inflation, consumer prices (annual %)” (indicator FP.CPI.TOTL.ZG), licensed CC BY 4.0, which gathers the figures national statistics offices and the IMF publish. The World Bank last updated them on {updated}; nidhi checks for new figures every month. For most countries the latest year is the last full calendar year, some lag behind, and a few have years with no figure. The tool shows each country\'s coverage and never fills a gap with a guess: “What is an old amount worth today?” starts no earlier than the year before an unbroken record that runs to the latest year, since each year’s figure is the change from the year before. For {joinedAll} countries, an answer from the country’s history goes one step further, to the latest month in a monthly consumer price index: the one published by the BIS (Bank for International Settlements) or, where that has no match, the World Bank’s own monthly index, both fetched on {fetched}. The answer names the month and says which figures are joined. That step is taken only where the index’s yearly changes match the World Bank’s yearly figures or, for one year in India (2025), where the difference is traced to the yearly figure rather than the index, and only while its latest month is no more than six months old.',
        },
        {
          q: 'Why can the rate go up to {maxRate}%?',
          a: 'Because it has happened. Hyperinflation, often defined as prices rising more than 50% a month, has struck several countries in living memory, and yearly rates in the thousands of percent appear in the World Bank\'s own data. A tool capped at 20% could not show what those years did to savings. At such rates the answers grow so large or so small that the tool says “more than” or “less than” rather than printing every digit.',
        },
        {
          q: 'Why is the real rate not just the raise minus inflation?',
          a: 'Because both compound. Buying power grows by (1 + raise) ÷ (1 + inflation), minus one. With a 5% raise and 3% inflation that is about 1.94% a year, not 2%. At low rates the shortcut of subtracting is close; at high inflation it is far off: a 110% raise with 100% inflation leaves 5% more buying power, not 10%.',
        },
        {
          q: 'Is my data sent anywhere?',
          a: 'No. The calculations run in your browser, and the amounts, rates and years you type are not sent to nidhi or anyone else. Picking a country loads its history from nidhi.today, this site, never from the World Bank or the BIS. Nothing goes into the page address while you use the tool. When you press “{copyLink}”, your values go into the link after the # sign, a part of the address browsers never send to a server, and the page removes them from the address bar before analytics start. Analytics records which question, currency and country you pick, never the numbers.',
        },
        {
          q: 'Is this financial advice?',
          a: 'No. It shows what a rate you choose does to an amount over time. It cannot tell you what inflation will be, or what to do with your money.',
        },
      ],
    },
    /**
     * Related reading, keyed by the lesson's slug. The slug, the address and
     * the `data-attr` label are in the component; the words are this page's
     * own short description of each lesson.
     */
    related: {
      heading: 'Read more',
      cards: {
        'purchasing-power': {
          kicker: 'The idea behind this tool',
          title: 'Purchasing power',
          desc: 'Why the same money buys less as prices rise, and how to work out a real return.',
        },
        'saving-vs-investing': {
          kicker: 'Next step',
          title: 'Saving vs. investing',
          desc: 'Where cash fits, where investing fits, and what inflation does to each.',
        },
        'why-your-euro-buys-more-in-some-countries': {
          kicker: 'Across borders',
          title: 'What money buys abroad',
          desc: 'Exchange rates against purchasing power: why the same amount buys more in some countries.',
        },
      },
    },
  },
  /**
   * What the tool itself says while you use it. A counted string is `one`,
   * `few` and `other`, picked by `plural()` in the component, because Hindi
   * does not pluralise a noun the way English adds an "s" and Czech has a
   * third form for 2 to 4.
   */
  island: {
    /** The 38 currency names, shared by every tool: see `./currencies.ts`. */
    currencies: currenciesEn,
    formLabel: 'Inflation calculator',
    example: 'Example figures. Replace them with your own.',
    /** The spreadsheet's own sheets and rows; the rest reuses the labels below. */
    export: {
      /** The printed report's "What this means": interprets the answer, never advises. */
      meaning: 'Inflation is the rise in prices over time. Unless a country’s actual inflation was used, the figures assume the same rate every year; real inflation changes from year to year, and the prices you pay may rise faster or slower than the average.',
      moneyLabel: 'Amounts',
      /** True of every amount cell: one the unit cannot show (JPY 1.3, EUR 0.074, #922) holds two figures, never the unit's rounding. */
      moneyText: "To the currency's smallest unit. The page rounds its results; these are the exact figures behind them. A small amount that the unit cannot show to two significant figures is given to two significant figures instead.",
      sheets: { answer: 'Answer', byYear: 'By year' },
      question: 'Question',
      country: 'Inflation history',
      result: 'Result',
      realRate: 'Buying power, % a year',
      inWords: 'In words',
      years: 'Years used',
      source: 'Source',
      sourceText: 'World Bank, indicator FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”, CC BY 4.0.',
      /** When the answer ends at a month: the row that names it (as 2026-09), the sentence under the by-year rows, and the second source. */
      monthEnd: 'Ends at month',
      monthRow: 'The last row is one month, from a monthly consumer price index, not a year’s average.',
      sourceTextMonthly: {
        bis: 'Months after the last full year: BIS, Consumer prices (monthly index).',
        worldBank: 'Months after the last full year: World Bank, Global Economic Monitor, “CPI Price, not seas. adj.” (CPTOTNSXN), CC BY 4.0.',
      },
    },
    tabsLabel: 'Choose a question',
    tabs: {
      buy: 'What will it buy later?',
      cost: 'What will it cost later?',
      past: 'What is an old amount worth today?',
      keep: 'Does it keep up?',
    },
    /** The question each tab answers, shown above the fields. */
    questions: {
      buy: "What could an amount buy after some years of inflation, in today's money?",
      cost: 'What could something that costs this today cost later, if prices keep rising?',
      past: 'What is an amount from the past worth today, at a rate you choose?',
      pastCountry: 'What is an amount from the past worth in {country} now, using its recorded inflation?',
      // The euro area is not a country, and takes its own sentence.
      pastEuroArea: 'What is an amount from the past worth in the euro area now, using its recorded inflation?',
      keep: 'Does a raise or a savings return keep up with inflation?',
    },
    fields: {
      currency: 'Currency',
      amount: {
        buy: 'Amount',
        cost: 'What it costs today',
        past: 'Amount back then',
        keep: 'Amount today',
      },
      amountError: 'Enter an amount from 0 to {max}, with up to two decimal places.',
      rate: 'Inflation, % a year',
      rateHint: '{min} to {max}, up to two decimal places',
      rateError: 'Enter a rate from {min} to {max}, with up to two decimal places.',
      years: {
        buy: 'Years from now',
        cost: 'Years from now',
        past: 'Years ago',
        keep: 'Years',
      },
      yearsHint: '{min} to {max}',
      yearsError: 'Enter a whole number of years from {min} to {max}.',
      growth: 'Raise or return, % a year',
      growthHint: 'Can be negative, for a pay cut or a loss',
      growthError: 'Enter a rate from {min} to {max}, with up to two decimal places.',
      from: 'Starting year',
      fromHint: 'Up to {last}, the latest year with a figure.',
    },
    history: {
      label: 'Inflation history, for context',
      hint: "Optional. Shows a country's past inflation; the answer uses it only in “What is an old amount worth today?”, or if you use its average.",
      none: 'No country',
      euroArea: 'Euro area',
      loading: 'Loading the history…',
      error: 'The history could not be loaded. The calculator still works with the rate you type.',
      chartLabel: 'Yearly inflation in {country}, {first} to {last}. Highest {high} in {highYear}, lowest {low} in {lowYear}.',
      chartLabelEuroArea: 'Yearly inflation in the euro area, {first} to {last}. Highest {high} in {highYear}, lowest {low} in {lowYear}.',
      average: '{country}, {first} to {last}: about {average} a year on average.',
      averageGaps: '{country}, the {count} most recent years with a figure ({first} to {last}): about {average} a year on average.',
      averageNote:
        'A geometric average: the steady rate that would have had the same total effect. This is history, not a prediction.',
      coverage: 'Figures cover {first} to {last}.',
      gaps: 'No figure for {years}.',
      gapStart: '“What is an old amount worth today?” starts no earlier than {start}. Each year’s figure is the change from the year before, so the starting year needs no figure, but every year after it does.',
      use: 'Use this average as the rate',
      useOutside: 'This average is outside the {min} to {max}% the rate box accepts, so it cannot be used as the rate.',
      currencyOther:
        "Amounts stay in {currency}: {country}'s own currency is not one of this tool's currencies. The history is a percentage, so the answer shows how much prices rose there, not an amount of {country}'s own money.",
      capped: 'Bars above {cap} are cut off at the top.',
      legendRecent: 'Years in the average',
      legendOlder: 'Earlier years',
      tableSummary: 'Show the yearly figures',
      tableCaption: 'Yearly inflation in {country}',
      tableCaptionEuroArea: 'Yearly inflation in the euro area',
      tableYear: 'Year',
      tableRate: 'Inflation',
      tableNone: 'No figure',
      /** Joins a list of year ranges in the gaps sentence. */
      rangeJoin: ', ',
      range: '{first} to {last}',
    },
    results: {
      heading: 'The answer',
      years: { one: '1 year', few: '{n} years', other: '{n} years' },
      /** `{result}` arrives with its own "about", "more than" or "less than". */
      buy: 'If inflation averages {rate} a year, {amount} in {years} buys what {result} buys today.',
      cost: 'If prices rise {rate} a year on average, something that costs {amount} today costs {result} in {years}.',
      past: 'If inflation averaged {rate} a year, {amount} from {years} ago buys what {result} buys today.',
      pastCountry: 'In {country}, {amount} at average prices in {from} bought what {result} bought at average prices in {to}.',
      pastEuroArea: 'In the euro area, {amount} at average prices in {from} bought what {result} bought at average prices in {to}.',
      /** The first sentence when a change of currency was allowed for: `{amount}` is a plain number, in the money of its year. */
      pastCountryOld: 'In {country}, {amount} in the money of {from}, at that year’s average prices, bought what {result} bought at average prices in {to}.',
      /** The same three sentences when the answer ends at a month (`monthly.ts`): `{inMonth}` is "in September 2026", worded like `changedIn`. */
      pastCountryMonth: 'In {country}, {amount} at average prices in {from} bought what {result} bought at prices {inMonth}.',
      pastEuroAreaMonth: 'In the euro area, {amount} at average prices in {from} bought what {result} bought at prices {inMonth}.',
      pastCountryOldMonth: 'In {country}, {amount} in the money of {from}, at that year’s average prices, bought what {result} bought at prices {inMonth}.',
      /** Under a month-ended answer: the whole change to the month, the yearly average over full years only, and the step from the last year's average. `{total}`, `{average}` and `{more}` arrive without a minus sign. */
      pastMonthRise: 'Prices were about {total} higher {inMonth} than on average in {from}.',
      pastMonthFall: 'Prices were about {total} lower {inMonth} than on average in {from}.',
      pastMonthAverageRise: 'From {from} to {to}, they rose {average} a year on average.',
      pastMonthAverageFall: 'From {from} to {to}, they fell {average} a year on average.',
      pastMonthFurtherRise: 'Prices were {more} higher {inMonth} than on average in {to}.',
      pastMonthFurtherFall: 'Prices were {more} lower {inMonth} than on average in {to}.',
      /** When a change is written as 0% at the digits shown, it is neither a rise nor a fall (#888): `{limit}` is half of the last digit shown, "0.5%" for the total and "0.05%" for a yearly average or the step to the month. `{year}` is the year the month is compared with. */
      pastMonthFlat: 'Prices {inMonth} differed from their average in {year} by less than {limit}.',
      pastMonthAverageFlat: 'From {from} to {to}, they changed by less than {limit} a year on average.',
      /** Under a month-ended answer whose index repeats a value within each recent quarter (`isQuarterly`): says what is seen, not how the country publishes. */
      quarterNote: 'For {country}, the index repeats one value within each recent quarter, so the month named here may carry a quarter’s figure.',
      /** Under a month-ended answer: which two sources are joined, and what one month is and is not. `{to}` is the last full year. */
      joinNote: 'Two sets of figures are joined here: the World Bank’s yearly inflation up to {to}, then {source}, for the step from the {to} average to the latest month with a figure here. One month includes seasonal ups and downs and may be revised later. A monthly index reading is not an official yearly inflation rate.',
      /** The monthly index a month-ended answer uses, as `{source}` in `joinNote`: one phrase a source (`MonthlySource`). */
      monthlySource: {
        bis: 'the monthly consumer price index published by the BIS',
        worldBank: 'the World Bank’s monthly consumer price index (Global Economic Monitor)',
      },
      /** Under an answer that ends at a year: nothing after that year is in it. */
      latestYearNote: '{to} is the latest year with a figure here. Price changes after it are not included.',
      /** For a country that has a monthly index which is not joined, and why (`WithheldReason`). */
      withheldMismatch: 'A monthly figure is not joined for {country}: the monthly index available here does not match this yearly history closely enough.',
      withheldIncomplete: 'A monthly figure is not joined for {country}: the monthly index available here lacks months the join needs (all of {to}, and the years it is compared over), or has no month after {to}.',
      withheldStale: 'A monthly figure is not joined for {country}: the latest month in the monthly index available here is more than six months old.',
      /** Under every answer from a country's history: the start is a year's average. Describes; never grades a raise. */
      startCaveat: 'The starting amount is treated as the average for {from}. If your pay or a price was set in a particular month, prices since then may have risen more or less than this.',
      pastCountryRise: 'Prices rose about {total} in total over those {years}, an average of {average} a year.',
      /** When prices fell over the years chosen: `{total}` and `{average}` arrive without their minus sign. */
      pastCountryFall: 'Prices fell about {total} in total over those {years}, an average of {average} a year.',
      /** When the years chosen are one year, whose change is its own average. */
      pastCountryRiseOneYear: 'Prices rose about {total} in that one year.',
      pastCountryFallOneYear: 'Prices fell about {total} in that one year.',
      /** When the total is written as 0%, in either direction: no rise or fall is claimed (#888). `{limit}` is "0.5%", half of the last digit the total is shown with. */
      pastCountryFlat: 'Prices changed by less than {limit} in total over those {years}.',
      pastCountryFlatOneYear: 'Prices changed by less than {limit} in that one year.',
      /** When the years chosen cross a change of currency unit (`currencyChanges.ts`): one or several after the first year. The answer is then in today's money. */
      currencyChanged: '{country} changed its currency in {year}: {ratio} units of the old money became 1 unit of the new. This answer takes the amount you typed as money of {from} and gives the result in today\'s money. If the amount you typed is already in today\'s money, the answer is {unconverted}.',
      currencyChangedUp: '{country} changed its currency in {year}: 1 unit of the old money became {ratio} units of the new. This answer takes the amount you typed as money of {from} and gives the result in today\'s money. If the amount you typed is already in today\'s money, the answer is {unconverted}.',
      currencyChangedMore: '{country} changed its currency more than once after {from} ({years}): in all, {ratio} units of the {from} money became 1 unit of today\'s. This answer takes the amount you typed as money of {from} and gives the result in today\'s money. If the amount you typed is already in today\'s money, the answer is {unconverted}.',
      // When a change took effect, as far as its source says ({changeDate} below).
      changedOn: 'on {day} {month} {year}',
      changedIn: 'in {month} {year}',
      changedDuring: 'during {year}',
      monthsWithDay: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      monthsAlone: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      /** The months as they stand on their own, for a label: "September 2026". Czech `monthsAlone` follow "v" and cannot. */
      monthsName: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      // The first year is the year the change took effect: both monies were in use.
      mixedYear: '{country} changed its currency {changeDate}: {ratio} old units became 1 new unit. This answer treats your amount as the money introduced by that {year} change. If your amount was in the money used before that change, the answer is {oldResult}. The price figure for {year} is an average for the whole year, so for an amount from one month the answer is approximate.',
      // The same, for a change that made more units, not fewer (one pound became two dollars).
      mixedYearUp: '{country} changed its currency {changeDate}: 1 old unit became {ratio} new units. This answer treats your amount as the money introduced by that {year} change. If your amount was in the money used before that change, the answer is {oldResult}. The price figure for {year} is an average for the whole year, so for an amount from one month the answer is approximate.',
      mixedYearBefore: 'The change came {changeDate}, and the price figure for {year} is an average for the whole year, so for an amount from one month the answer is approximate.',
      // The euro area as a whole, for a first year before euro notes and coins.
      euroBefore1999: 'The euro did not yet exist in {from}. For this comparison, the calculator treats the number you typed as a plain amount and uses the World Bank\'s inflation figures for the euro area. It does not convert an amount in a country\'s old money. For that conversion, choose the member country.',
      euro1999to2001: 'The euro existed for accounting and electronic payments in {from}; euro notes and coins entered circulation in 2002. For this comparison, the calculator treats the number you typed as a plain amount and uses the World Bank\'s inflation figures for the euro area. It does not convert an amount in a country\'s old money. For that conversion, choose the member country.',
      keepMore: 'With a raise or return of {growth} a year and inflation averaging {rate}, buying power grows about {real} a year.',
      keepLess: 'With a raise or return of {growth} a year and inflation averaging {rate}, buying power shrinks about {real} a year.',
      keepSame: 'With a raise or return of {growth} a year and inflation averaging {rate}, buying power stays about the same.',
      keepAfter: 'After {years}, {amount} growing at {growth} a year buys what {result} buys today.',
      keepExact:
        'Worked out exactly: (1 + {growth}) ÷ (1 + {rate}) − 1. Subtracting one rate from the other ({shortcut}) is a common shortcut, close at low rates and far off at high ones.',
      keepHeadline: '{real} a year',
      about: 'about {amount}',
      moreThan: 'more than {amount}',
      lessThan: 'less than {amount}',
      /** Nearby rates for a chosen rate, up to one percentage point away. */
      bandLabel: 'What if inflation changes by up to one percentage point?',
      bandItem: 'At {rate} a year, {result}.',
      bandKeep: 'At {rate} inflation, {real} a year.',
      method: 'Compounded once a year, at the same rate every year. A scenario, not a forecast.',
      methodHistory: "Compounded year by year with each year's actual figure. History, not a forecast.",
      fix: 'Fix the highlighted fields to see the answer.',
      /** Shown, and announced, over a stale answer while a field is invalid. */
      /** Announced to screen readers after each recalculation. */
      announce: 'Updated answer: {headline}. {sentence}',
    },
    chart: {
      title: {
        buy: "What {amount} buys each year, in today's money",
        cost: 'What {amount} becomes each year',
        past: 'What {amount} is worth each year since',
        keep: "What {amount} buys each year, in today's money",
      },
      axis: {
        buy: 'Years from now',
        cost: 'Years from now',
        past: 'Years since then',
        keep: 'Years from now',
        pastCountry: 'Year',
      },
      desc: 'Line chart. Starts at {start} ({from}) and ends at {end} ({to}).',
      /** The same when the answer ends at a month: `{inMonth}` is "in September 2026". */
      descMonth: 'Line chart. Starts at {start} ({from}) and ends {inMonth} at {end}.',
      yearsFrom: 'year {n}',
      tooLarge: 'At this rate the amounts grow too large to draw.',
      /** Under the line chart when the answer ends at a month: what its two marks are. */
      legendYear: 'A year’s average',
      legendMonth: 'One month, the latest with a figure: {month} {year}',
    },
    actions: {
      copy: 'Copy a link to this calculation',
      copied: 'Link copied',
      /** The fallback prompt when the clipboard is unavailable. */
      copyPrompt: 'Copy this link:',
      /** Over the copied address, kept under the buttons until the form changes (#711). */
      copiedBar: 'Link copied. It contains the numbers you entered. You can also copy it from here:',
      shareUrlAria: 'Link to this calculation',
      shareStatus: 'Link copied to the clipboard.',
      reset: 'Reset',
      /** After Reset, beside the button that undoes it: what the form holds now. */
      resetSaid: 'Reset to the example figures.',
    },
  },
};

/**
 * The Hindi edition. Same shape by construction, and the same figures.
 *
 * Words from `docs/i18n/hi-glossary.md`: महँगाई (never मुद्रास्फीति outside a
 * cited name), क्रय शक्ति, चक्रवृद्धि, लगभग for an approximate figure, शेयर लिंक.
 * Added for this tool: महँगाई कैलकुलेटर, वेतन वृद्धि (a raise), असली दर (the
 * real rate, after the glossary's असली रिटर्न), ज्यामितीय औसत, प्रतिशत अंक,
 * परिदृश्य (a scenario) and पूर्वानुमान (a forecast), and वस्तुओं और सेवाओं की
 * टोकरी for the basket, which is how Indian CPI reporting says it.
 */
export const inflationHi: typeof inflationEn = {
  meta: {
    title: 'महँगाई कैलकुलेटर (Inflation\u00A0Calculator) | nidhi',
    description:
      'मुफ़्त महँगाई कैलकुलेटर: सालों बाद पैसे से कितना ख़रीदा जा सकता है, कोई चीज़ आगे कितने की हो सकती है, और देशों की महँगाई का इतिहास। ब्राउज़र में चलता है।',
  },
  schema: {
    name: 'nidhi महँगाई कैलकुलेटर',
    alternateNames: ['nidhi क्रय शक्ति कैलकुलेटर', 'nidhi असली रिटर्न कैलकुलेटर'],
    operatingSystem: 'कोई भी (वेब ब्राउज़र)',
    browserRequirements: 'JavaScript ज़रूरी है। आधुनिक ब्राउज़र।',
    featureList: [
      'सालों की महँगाई के बाद किसी रकम से आज के पैसे में कितना ख़रीदा जा सकता है',
      'सालों की महँगाई के बाद किसी चीज़ की क़ीमत',
      'पुरानी रकम आज कितनी के बराबर है, आपकी चुनी दर पर या किसी देश की दर्ज हुई सालाना महँगाई के साथ',
      'वेतन वृद्धि या बचत पर रिटर्न महँगाई के बराबर चलता है या नहीं, सटीक असली दर के साथ',
      'महँगाई दर खुद चुनने पर आस-पास की दरों से तुलना करें',
      'World Bank से {countries} देशों और यूरो क्षेत्र की सालाना महँगाई का इतिहास',
      '{joinedAll} देशों के लिए सबसे नए महीने तक के जवाब, BIS या World Bank के मासिक उपभोक्ता मूल्य सूचकांक से',
      '{minRate} से {maxRate}% सालाना तक की दरें, ताकि हाइपरइन्फ़्लेशन भी दिखाया जा सके',
      '38 मुद्राओं में नतीजे',
      'किसी भी हिसाब का शेयर लिंक',
    ],
  },
  page: {
    useCases: [
      "कुछ साल पुरानी तनख़्वाह से आज उतना ही ख़रीदने के लिए आज वह कितनी होनी चाहिए, यह किसी देश की दर्ज महँगाई से देखना, वेतन बढ़ाने की बात से पहले।",
      "यह देखना कि सालों पुरानी कोई रकम आज कितनी है, जैसे पुराना किराया या पहली तनख़्वाह।",
      "सालों दूर के किसी लक्ष्य की क़ीमत अपनी चुनी दर पर आँकना। उदाहरण के लिए, पढ़ाई की फ़ीस आम क़ीमतों से तेज़ या धीमे बढ़ सकती है।",
    ],
    plannerPoints: [
      "यह दिखाएगा कि मानी हुई से ज़्यादा महँगाई आपकी पूरी योजना पर क्या असर डालती है।",
      "आगे का हिसाब एक मुद्रा में या कई में होगा, और महँगाई मान्यताओं में स्क्रीन पर दिखेगी।",
    ],
    breadcrumb: {
      home: 'होम',
      freeTools: 'मुफ़्त टूल',
      this: 'महँगाई कैलकुलेटर',
    },
    title: 'महँगाई कैलकुलेटर: समय के साथ पैसे से कितना ख़रीदा जा सकता है',
    lead: {
      before: 'देखें कि सालों में महँगाई किसी रकम पर क्या असर डालती है',
      wide: ', आगे की ओर या पीछे की ओर, आपकी चुनी दर पर या किसी देश के दर्ज इतिहास के साथ। दर खुद चुनने पर आप नतीजे की तुलना एक प्रतिशत अंक (percentage\u00A0point) तक दूर की दरों से कर सकते हैं। ये परिदृश्य (scenario) आगे की क़ीमतों का पूर्वानुमान नहीं दे सकते',
      after: '। सब कुछ आपके ब्राउज़र में चलता है; आपका टाइप किया कुछ भी कहीं नहीं भेजा जाता।',
    },
    notes: {
      heading: 'जवाब को कैसे पढ़ें',
      items: {
        steady: {
          lead: 'एक दर, हर साल।',
          rest: ' टूल आपकी टाइप की गई दर साल में एक बार लगाता है। असल में क़ीमतें एक जैसी नहीं बढ़तीं: कुछ साल उछाल आता है, कुछ में क़ीमतें घटती हैं, और दस साल का औसत दोनों को छिपा देता है।',
        },
        personal: {
          lead: 'देश की महँगाई एक औसत है।',
          rest: ' इसे वस्तुओं और सेवाओं की एक टोकरी पर मापा जाता है, जिसे सांख्यिकी विभाग एक आम परिवार के खर्च के हिसाब से चुनता है। अगर आपका किराया, स्कूल की फ़ीस या दवाइयाँ उस टोकरी से तेज़ी से महँगी हो रही हैं, तो आपकी अपनी महँगाई ज़्यादा है; अगर आपका ज़्यादातर खर्च उन चीज़ों पर है जो सस्ती हुईं, तो कम।',
        },
        history: {
          lead: 'इतिहास पूर्वानुमान नहीं है।',
          rest: ' किसी देश के पिछले दस साल उसके अगले दस साल के बारे में ज़्यादा नहीं बताते। महँगाई कई बार कुछ ही सालों में तेज़ी से बदली है, दोनों दिशाओं में।',
        },
      },
      lesson: {
        before: 'इस टूल के पीछे की सोच, उदाहरणों के साथ: ',
        after: ' (यह पाठ अंग्रेज़ी में है)।',
      },
    },
    source: {
      heading: 'इतिहास कहाँ से आता है',
      before: 'देशों की सालाना उपभोक्ता महँगाई, ',
      link: 'World Bank (विश्व बैंक)',
      after:
        ' से (संकेतक FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”), CC BY 4.0 लाइसेंस के तहत। World Bank ने ये आँकड़े आख़िरी बार {updated} को अपडेट किए। nidhi इनकी एक कॉपी रखता है और हर महीने नए आँकड़े देखता है, इसलिए आपका ब्राउज़र इतिहास nidhi.today से लेता है और World Bank से कभी संपर्क नहीं करता। यूरो क्षेत्र का आँकड़ा पूरे यूरो क्षेत्र का है। आँकड़े बाद में संशोधित हो सकते हैं, और कुछ देशों के कुछ सालों का आँकड़ा नहीं है या उनका रिकॉर्ड देर से शुरू होता है।',
    },
    sourceMonthly: {
      before: '{joined} देशों के लिए, देश के इतिहास से निकला जवाब आँकड़े वाले सबसे नए महीने तक जाता है। इसके लिए मासिक उपभोक्ता मूल्य सूचकांक का स्रोत है: ',
      link: 'BIS',
      after:
        ' (Bank for International Settlements, “Consumer prices”)। ये आँकड़े {fetched} को लिए गए। महीने वहीं जोड़े जाते हैं जहाँ इस सूचकांक के अपने सालाना बदलाव World Bank के आँकड़ों से मेल खाते हैं, या भारत के एक साल (2025) में, जहाँ अंतर सूचकांक की जगह सालाना आँकड़े में पाया गया है; बाकी देशों में जवाब आख़िरी पूरे साल पर रुकता है, और यह बताया जाता है। BIS इस टूल का समर्थन नहीं करता और अपने आँकड़ों की कोई गारंटी नहीं देता। यह BIS का आधिकारिक अनुवाद नहीं है। आपका ब्राउज़र ये आँकड़े भी nidhi.today से ही लेता है और BIS से कभी संपर्क नहीं करता।',
    },
    sourceMonthlyWorldBank: {
      before: '{joinedWorldBank} और देशों के लिए महीनों का स्रोत World Bank का अपना डेटाबेस है: ',
      after:
        ' (“CPI Price, not seas. adj.”, संकेतक CPTOTNSXN), CC BY 4.0 लाइसेंस के तहत; World Bank ने इसे आख़िरी बार {monthlyUpdated} को अपडेट किया। इसका इस्तेमाल वहाँ होता है जहाँ BIS के पास मेल खाता सूचकांक नहीं है, उसी नियम के साथ, और बाकी आँकड़ों की तरह यह भी nidhi.today से ही आता है। जिस देश का सबसे नया महीना छह महीने से ज़्यादा पुराना है, उसका जवाब सालाना ही रहता है।',
    },
    faq: {
      heading: 'अक्सर पूछे जाने वाले सवाल',
      items: [
        {
          q: 'जवाब का मतलब क्या है?',
          a: 'यह एक परिदृश्य का हिसाब लगाता है: क़ीमतें आपकी टाइप की गई दर से, हर साल, आपके चुने सालों तक बढ़ती हैं। “आगे इससे कितना ख़रीदा जा सकेगा?” दिखाता है कि कोई रकम भविष्य में कितना ख़रीद सकती है, आज के पैसे में। “आगे यह कितने का हो सकता है?” किसी क़ीमत को आगे ले जाता है। “पुरानी रकम आज कितनी है?” पुरानी रकम को आज तक लाता है। “क्या यह महँगाई के बराबर चलता है?” वेतन वृद्धि या बचत के रिटर्न की तुलना महँगाई से करता है। जवाब गोल किए जाते हैं और “लगभग” के साथ दिखते हैं, क्योंकि दर एक मान्यता है, माप नहीं।',
        },
        {
          q: 'आस-पास की महँगाई दरों से तुलना क्यों करें?',
          a: 'कोई नहीं जानता कि अगले दस साल में महँगाई का औसत क्या रहेगा। दर खुद चुनने पर कैलकुलेटर यह भी दिखाता है कि एक प्रतिशत अंक तक दूर की आस-पास की दरों पर क्या होता है। यह 0% और भरी जा सकने वाली सबसे ऊँची दर पर रुक जाता है। लंबे समय में एक अंक से भी बड़ा फ़र्क पड़ता है, इसलिए अकेला एक आँकड़ा असल से ज़्यादा पक्का लग सकता है।',
        },
        {
          q: 'क्या देश की महँगाई और मेरी महँगाई एक ही है?',
          a: 'ज़रूरी नहीं। देश की महँगाई वस्तुओं और सेवाओं की उस टोकरी की क़ीमत मापती है जो एक आम परिवार के खर्च को दर्शाने के लिए चुनी जाती है। आपका खर्च अलग होता है: आप किराए पर रहते हैं या अपने घर में, कहाँ रहते हैं, आपकी उम्र, आप स्कूल की फ़ीस या देखभाल का खर्च उठाते हैं या नहीं। कई सांख्यिकी विभाग श्रेणी के हिसाब से महँगाई भी छापते हैं (खाना, घर, यातायात, स्वास्थ्य), जिससे पता चल सकता है कि आपके सबसे बड़े खर्च मुख्य आँकड़े से तेज़ बढ़े या धीमे। कुछ लोग देश की दर से एक-दो अंक ऊपर या नीचे की दर आज़माकर देखते हैं कि इससे कितना फ़र्क पड़ता है।',
        },
        {
          q: 'इतिहास कहाँ से आता है, और कितना ताज़ा है?',
          a: 'World Bank के World Development Indicators से: “Inflation, consumer prices (annual %)” (संकेतक FP.CPI.TOTL.ZG), CC BY 4.0 लाइसेंस के तहत, जिसमें देशों के सांख्यिकी विभागों और IMF द्वारा प्रकाशित आँकड़े इकट्ठा होते हैं। World Bank ने इन्हें आख़िरी बार {updated} को अपडेट किया; nidhi हर महीने नए आँकड़े देखता है। ज़्यादातर देशों का सबसे नया साल पिछला पूरा कैलेंडर साल होता है, कुछ देश पीछे चलते हैं, और कुछ के कुछ सालों का आँकड़ा नहीं है। टूल हर देश के आँकड़ों की अवधि दिखाता है और किसी कमी को अंदाज़े से नहीं भरता: “पुरानी रकम आज कितनी है?” उस साल से पहले शुरू नहीं होता जिसके ठीक बाद से सबसे नए साल तक रिकॉर्ड बिना टूटे चलता है, क्योंकि हर साल का आँकड़ा पिछले साल की तुलना में बदलाव होता है। {joinedAll} देशों के लिए, देश के इतिहास से निकला जवाब एक कदम आगे जाता है: किसी मासिक उपभोक्ता मूल्य सूचकांक के सबसे नए महीने तक। यह सूचकांक BIS (Bank for International Settlements) का प्रकाशित सूचकांक है, या जहाँ वह मेल नहीं खाता, वहाँ World Bank का अपना मासिक सूचकांक; दोनों के आँकड़े {fetched} को लिए गए। जवाब में महीना लिखा होता है और यह भी कि कौन-से आँकड़े जोड़े गए हैं। यह कदम वहीं लिया जाता है जहाँ सूचकांक के सालाना बदलाव World Bank के सालाना आँकड़ों से मेल खाते हैं, या भारत के एक साल (2025) में, जहाँ अंतर सूचकांक की जगह सालाना आँकड़े में पाया गया है, और तभी तक जब तक उसका सबसे नया महीना छह महीने से ज़्यादा पुराना न हो।',
        },
        {
          q: 'दर {maxRate}% तक क्यों जा सकती है?',
          a: 'क्योंकि ऐसा हुआ है। हाइपरइन्फ़्लेशन, जिसे अक्सर क़ीमतों के हर महीने 50% से ज़्यादा बढ़ने के रूप में परिभाषित किया जाता है, हाल के दशकों में कई देशों में आया है, और हज़ारों प्रतिशत की सालाना दरें World Bank के अपने आँकड़ों में दिखती हैं। 20% पर रुकने वाला टूल यह नहीं दिखा सकता कि उन सालों ने बचत के साथ क्या किया। ऐसी दरों पर जवाब इतने बड़े या इतने छोटे हो जाते हैं कि टूल हर अंक लिखने के बजाय “से ज़्यादा” या “से कम” कहता है।',
        },
        {
          q: 'असली दर सिर्फ़ वेतन वृद्धि में से महँगाई घटाकर क्यों नहीं निकलती?',
          a: 'क्योंकि दोनों पर चक्रवृद्धि (compounding) होती है। क्रय शक्ति (purchasing\u00A0power) उतनी बढ़ती है जितना (1 + वेतन वृद्धि) ÷ (1 + महँगाई) में से एक घटाने पर आता है। 5% वेतन वृद्धि और 3% महँगाई पर यह लगभग 1.94% सालाना है, 2% नहीं। कम दरों पर घटाने का छोटा तरीक़ा क़रीब रहता है; ऊँची महँगाई पर वह बहुत दूर चला जाता है: 100% महँगाई के साथ 110% वेतन वृद्धि से क्रय शक्ति 5% बढ़ती है, 10% नहीं।',
        },
        {
          q: 'क्या मेरा डेटा कहीं भेजा जाता है?',
          a: 'नहीं। हिसाब आपके ब्राउज़र में होता है, और आपकी टाइप की गई रकम, दरें और साल nidhi को या किसी और को नहीं भेजे जाते। कोई देश चुनने पर उसका इतिहास nidhi.today से, यानी इसी साइट से, आता है, World Bank या BIS से कभी नहीं। टूल इस्तेमाल करते समय पेज के पते में कुछ नहीं जाता। जब आप “{copyLink}” दबाते हैं, तो आपके आँकड़े लिंक में # के बाद जाते हैं, और पते का वह हिस्सा ब्राउज़र कभी सर्वर को नहीं भेजता; पेज उन्हें एनालिटिक्स शुरू होने से पहले पते से हटा देता है। एनालिटिक्स यह दर्ज करता है कि आपने कौन-सा सवाल, कौन-सी मुद्रा और कौन-सा देश चुना, आँकड़े कभी नहीं।',
        },
        {
          q: 'क्या यह वित्तीय सलाह है?',
          a: 'नहीं। यह दिखाता है कि आपकी चुनी दर समय के साथ किसी रकम पर क्या असर डालती है। यह नहीं बता सकता कि महँगाई कितनी रहेगी, या आपको अपने पैसे के साथ क्या करना चाहिए।',
        },
      ],
    },
    related: {
      heading: 'और पढ़ें',
      cards: {
        'purchasing-power': {
          kicker: 'इस टूल के पीछे की सोच',
          title: 'क्रय शक्ति',
          desc: 'क़ीमतें बढ़ने पर उसी पैसे से कम क्यों ख़रीदा जा पाता है, और असली रिटर्न कैसे निकालें।',
        },
        'saving-vs-investing': {
          kicker: 'अगला कदम',
          title: 'बचत या निवेश',
          desc: 'नकदी कहाँ ठीक बैठती है, निवेश कहाँ, और महँगाई दोनों के साथ क्या करती है।',
        },
        'why-your-euro-buys-more-in-some-countries': {
          kicker: 'सीमाओं के पार',
          title: 'विदेश में पैसे से कितना मिलता है',
          desc: 'विनिमय दर और क्रय शक्ति: एक ही रकम से कुछ देशों में ज़्यादा क्यों ख़रीदा जा सकता है।',
        },
      },
    },
  },
  island: {
    currencies: currenciesHi,
    formLabel: 'महँगाई कैलकुलेटर',
    example: 'उदाहरण के आँकड़े। इनकी जगह अपने आँकड़े भरें।',
    export: {
      meaning: 'महँगाई का मतलब है समय के साथ क़ीमतों का बढ़ना। जब तक किसी देश की असल महँगाई इस्तेमाल न हुई हो, ये आँकड़े हर साल एक ही दर मानते हैं; असल महँगाई साल-दर-साल बदलती है, और आप जो क़ीमतें चुकाते हैं वे औसत से तेज़ या धीमी बढ़ सकती हैं।',
      moneyLabel: 'रकम',
      moneyText: 'मुद्रा की सबसे छोटी इकाई तक। पेज अपने नतीजे गोल करके दिखाता है; ये उनके पीछे के सटीक आँकड़े हैं। जो छोटी रकम उस इकाई में दो सार्थक अंकों तक न दिख सके, वह दो सार्थक अंकों तक दी गई है।',
      sheets: { answer: 'जवाब', byYear: 'हर साल' },
      question: 'सवाल',
      country: 'महँगाई का इतिहास',
      result: 'नतीजा',
      realRate: 'क्रय शक्ति, % सालाना',
      inWords: 'शब्दों में',
      years: 'इस्तेमाल हुए साल',
      source: 'स्रोत',
      sourceText: 'World Bank (विश्व बैंक), संकेतक FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”, CC BY 4.0।',
      monthEnd: 'आख़िरी महीना',
      monthRow: 'आख़िरी पंक्ति एक महीने की है, मासिक उपभोक्ता मूल्य सूचकांक से; वह साल का औसत नहीं है।',
      sourceTextMonthly: {
        bis: 'आख़िरी पूरे साल के बाद के महीने: BIS, Consumer prices (मासिक सूचकांक)। यह BIS का आधिकारिक अनुवाद नहीं है।',
        worldBank: 'आख़िरी पूरे साल के बाद के महीने: World Bank, Global Economic Monitor, “CPI Price, not seas. adj.” (CPTOTNSXN), CC BY 4.0।',
      },
    },
    tabsLabel: 'सवाल चुनें',
    tabs: {
      buy: 'आगे इससे कितना ख़रीदा जा सकेगा?',
      cost: 'आगे यह कितने का हो सकता है?',
      past: 'पुरानी रकम आज कितनी है?',
      keep: 'क्या यह महँगाई के बराबर चलता है?',
    },
    questions: {
      buy: 'कुछ सालों की महँगाई के बाद किसी रकम से, आज के पैसे में, कितना ख़रीदा जा सकता है?',
      cost: 'जो चीज़ आज इतने की है, वह आगे कितने की हो सकती है, अगर क़ीमतें बढ़ती रहें?',
      past: 'बीते समय की कोई रकम आज कितने के बराबर है, आपकी चुनी दर पर?',
      pastCountry: 'बीते समय की कोई रकम {country} में अब कितने के बराबर है, वहाँ की दर्ज हुई महँगाई के हिसाब से?',
      // The euro area is not a country, and takes its own sentence.
      pastEuroArea: 'बीते समय की कोई रकम यूरो क्षेत्र में अब कितने के बराबर है, वहाँ की दर्ज हुई महँगाई के हिसाब से?',
      keep: 'क्या वेतन वृद्धि या बचत पर रिटर्न महँगाई के बराबर चल रहा है?',
    },
    fields: {
      currency: 'मुद्रा',
      amount: {
        buy: 'रकम',
        cost: 'आज की क़ीमत',
        past: 'उस समय की रकम',
        keep: 'आज की रकम',
      },
      amountError: '0 से {max} तक की रकम लिखें, दशमलव के बाद अधिकतम 2 अंक के साथ।',
      rate: 'महँगाई, % सालाना',
      rateHint: '{min} से {max}, दशमलव के बाद अधिकतम 2 अंक',
      rateError: '{min} से {max} तक की दर लिखें, दशमलव के बाद अधिकतम 2 अंक के साथ।',
      years: {
        buy: 'अब से कितने साल',
        cost: 'अब से कितने साल',
        past: 'कितने साल पहले',
        keep: 'साल',
      },
      yearsHint: '{min} से {max}',
      yearsError: '{min} से {max} तक के पूरे साल लिखें।',
      growth: 'वेतन वृद्धि या रिटर्न, % सालाना',
      growthHint: 'वेतन कटौती या नुकसान के लिए शून्य से कम (माइनस) भी हो सकता है',
      growthError: '{min} से {max} तक की दर लिखें, दशमलव के बाद अधिकतम 2 अंक के साथ।',
      from: 'शुरुआती साल',
      fromHint: '{last} तक, जो आँकड़े वाला सबसे नया साल है।',
    },
    history: {
      label: 'महँगाई का इतिहास, संदर्भ के लिए',
      hint: 'वैकल्पिक। किसी देश की पिछली महँगाई दिखाता है; जवाब इसे सिर्फ़ “पुरानी रकम आज कितनी है?” में इस्तेमाल करता है, या तब जब आप इसका औसत अपनाएँ।',
      none: 'कोई देश नहीं',
      euroArea: 'यूरो क्षेत्र',
      loading: 'इतिहास लोड हो रहा है…',
      error: 'इतिहास लोड नहीं हो सका। कैलकुलेटर आपकी टाइप की गई दर के साथ अब भी काम करता है।',
      chartLabel: '{country} में सालाना महँगाई, {first} से {last}। सबसे ज़्यादा {high}, {highYear} में; सबसे कम {low}, {lowYear} में।',
      chartLabelEuroArea: 'यूरो क्षेत्र में सालाना महँगाई, {first} से {last}। सबसे ज़्यादा {high}, {highYear} में; सबसे कम {low}, {lowYear} में।',
      average: '{country}, {first} से {last}: औसतन लगभग {average} सालाना।',
      averageGaps: '{country}, आँकड़े वाले सबसे नए {count} साल ({first} से {last}): औसतन लगभग {average} सालाना।',
      averageNote:
        'यह ज्यामितीय औसत (geometric\u00A0average) है: वह एक जैसी दर जिसका कुल असर उतना ही होता। यह इतिहास है, पूर्वानुमान नहीं।',
      coverage: 'आँकड़े {first} से {last} तक के हैं।',
      gaps: '{years} का आँकड़ा नहीं है।',
      gapStart: '“पुरानी रकम आज कितनी है?” {start} से पहले शुरू नहीं होता। हर साल का आँकड़ा पिछले साल की तुलना में बदलाव होता है, इसलिए शुरुआती साल का आँकड़ा ज़रूरी नहीं, पर उसके बाद के हर साल का ज़रूरी है।',
      use: 'यह औसत दर के रूप में अपनाएँ',
      useOutside: 'यह औसत {min} से {max}% के दायरे से बाहर है जो दर का खाना स्वीकार करता है, इसलिए इसे दर के रूप में नहीं अपनाया जा सकता।',
      currencyOther:
        'रकम {currency} में ही रहेगी: {country} की अपनी मुद्रा इस टूल की मुद्राओं में नहीं है। इतिहास प्रतिशत में है, इसलिए जवाब यह दिखाता है कि वहाँ क़ीमतें कितनी बढ़ीं, {country} की अपनी मुद्रा की कोई रकम नहीं।',
      capped: '{cap} से ऊपर के बार ऊपर से कटे हुए हैं।',
      legendRecent: 'औसत में शामिल साल',
      legendOlder: 'पहले के साल',
      tableSummary: 'सालाना आँकड़े दिखाएँ',
      tableCaption: '{country} में सालाना महँगाई',
      tableCaptionEuroArea: 'यूरो क्षेत्र में सालाना महँगाई',
      tableYear: 'साल',
      tableRate: 'महँगाई',
      tableNone: 'आँकड़ा नहीं',
      rangeJoin: ', ',
      range: '{first} से {last}',
    },
    results: {
      heading: 'जवाब',
      years: { one: '1 साल', few: '{n} साल', other: '{n} साल' },
      buy: 'अगर महँगाई औसतन {rate} सालाना रहे, तो {years} बाद {amount} से उतना ही ख़रीदा जा सकता है जितना आज {result} से।',
      cost: 'अगर क़ीमतें औसतन {rate} सालाना बढ़ें, तो जो चीज़ आज {amount} की है, वह {years} बाद {result} की हो सकती है।',
      past: 'अगर महँगाई औसतन {rate} सालाना रही, तो {years} पहले के {amount} से उतना ख़रीदा जा सकता था जितना आज {result} से।',
      pastCountry: '{country} में {from} की औसत क़ीमतों पर {amount} से उतना ख़रीदा जा सकता था जितना {to} की औसत क़ीमतों पर {result} से।',
      pastEuroArea: 'यूरो क्षेत्र में {from} की औसत क़ीमतों पर {amount} से उतना ख़रीदा जा सकता था जितना {to} की औसत क़ीमतों पर {result} से।',
      pastCountryOld: '{country} में {from} की मुद्रा के {amount} से, उस साल की औसत क़ीमतों पर, उतना ख़रीदा जा सकता था जितना {to} की औसत क़ीमतों पर {result} से।',
      pastCountryMonth: '{country} में {from} की औसत क़ीमतों पर {amount} से उतना ख़रीदा जा सकता था जितना {inMonth} चल रही क़ीमतों पर {result} से।',
      pastEuroAreaMonth: 'यूरो क्षेत्र में {from} की औसत क़ीमतों पर {amount} से उतना ख़रीदा जा सकता था जितना {inMonth} चल रही क़ीमतों पर {result} से।',
      pastCountryOldMonth: '{country} में {from} की मुद्रा के {amount} से, उस साल की औसत क़ीमतों पर, उतना ख़रीदा जा सकता था जितना {inMonth} चल रही क़ीमतों पर {result} से।',
      pastMonthRise: '{inMonth} क़ीमतें {from} के औसत से लगभग {total} ज़्यादा थीं।',
      pastMonthFall: '{inMonth} क़ीमतें {from} के औसत से लगभग {total} कम थीं।',
      pastMonthAverageRise: '{from} से {to} तक वे औसतन {average} सालाना बढ़ीं।',
      pastMonthAverageFall: '{from} से {to} तक वे औसतन {average} सालाना घटीं।',
      pastMonthFurtherRise: '{inMonth} क़ीमतें {to} के औसत से {more} ज़्यादा थीं।',
      pastMonthFurtherFall: '{inMonth} क़ीमतें {to} के औसत से {more} कम थीं।',
      pastMonthFlat: '{inMonth} क़ीमतों और {year} के औसत के बीच {limit} से कम का अंतर था।',
      pastMonthAverageFlat: '{from} से {to} तक वे औसतन सालाना {limit} से कम बदलीं।',
      quarterNote: '{country} के सूचकांक में हाल की हर तिमाही के भीतर एक ही मान दोहराया गया है, इसलिए यहाँ बताए गए महीने का आँकड़ा पूरी तिमाही का हो सकता है।',
      joinNote: 'यहाँ आँकड़ों के दो समूह जोड़े गए हैं: {to} तक World Bank की सालाना महँगाई, और उसके बाद {source}, जो {to} के औसत से उस सबसे नए महीने तक का बदलाव बताता है जिसका आँकड़ा यहाँ है। एक महीने के आँकड़े में मौसमी उतार-चढ़ाव शामिल होते हैं और बाद में वह बदला भी जा सकता है। मासिक सूचकांक का आँकड़ा कोई आधिकारिक सालाना महँगाई दर नहीं है।',
      monthlySource: {
        bis: 'BIS का प्रकाशित मासिक उपभोक्ता मूल्य सूचकांक',
        worldBank: 'World Bank का मासिक उपभोक्ता मूल्य सूचकांक (Global Economic Monitor)',
      },
      latestYearNote: '{to} वह सबसे नया साल है जिसका आँकड़ा यहाँ है। उसके बाद क़ीमतों में आए बदलाव इसमें शामिल नहीं हैं।',
      withheldMismatch: '{country} के लिए मासिक आँकड़ा नहीं जोड़ा गया है: यहाँ उपलब्ध मासिक सूचकांक इस सालाना इतिहास से पर्याप्त मेल नहीं खाता।',
      withheldIncomplete: '{country} के लिए मासिक आँकड़ा नहीं जोड़ा गया है: यहाँ उपलब्ध मासिक सूचकांक में वे महीने पूरे नहीं हैं जो जोड़ने के लिए चाहिए ({to} का पूरा साल, और वे साल जिनसे तुलना की जाती है), या {to} के बाद का कोई महीना नहीं है।',
      withheldStale: '{country} के लिए मासिक आँकड़ा नहीं जोड़ा गया है: यहाँ उपलब्ध मासिक सूचकांक का सबसे नया महीना छह महीने से ज़्यादा पुराना है।',
      startCaveat: 'शुरुआती रकम को {from} का औसत माना गया है। अगर आपका वेतन या कोई क़ीमत किसी ख़ास महीने में तय हुई थी, तो तब से क़ीमतें इससे ज़्यादा या कम बढ़ी हो सकती हैं।',
      pastCountryRise: 'इन {years} में क़ीमतें कुल मिलाकर लगभग {total} बढ़ीं, यानी औसतन {average} सालाना।',
      pastCountryFall: 'इन {years} में क़ीमतें कुल मिलाकर लगभग {total} घटीं, यानी औसतन {average} सालाना।',
      pastCountryRiseOneYear: 'उस एक साल में क़ीमतें लगभग {total} बढ़ीं।',
      pastCountryFallOneYear: 'उस एक साल में क़ीमतें लगभग {total} घटीं।',
      pastCountryFlat: 'इन {years} में क़ीमतें कुल मिलाकर {limit} से कम बदलीं।',
      pastCountryFlatOneYear: 'उस एक साल में क़ीमतें {limit} से कम बदलीं।',
      currencyChanged: '{country} ने {year} में अपनी मुद्रा बदली: पुरानी मुद्रा की {ratio} इकाइयाँ नई मुद्रा की 1 इकाई बनीं। यह जवाब आपकी भरी हुई रकम को {from} की मुद्रा में मानता है और नतीजा आज की मुद्रा में देता है। अगर आपकी भरी हुई रकम पहले से आज की मुद्रा में है, तो जवाब {unconverted} है।',
      currencyChangedUp: '{country} ने {year} में अपनी मुद्रा बदली: पुरानी मुद्रा की 1 इकाई नई मुद्रा की {ratio} इकाइयाँ बनीं। यह जवाब आपकी भरी हुई रकम को {from} की मुद्रा में मानता है और नतीजा आज की मुद्रा में देता है। अगर आपकी भरी हुई रकम पहले से आज की मुद्रा में है, तो जवाब {unconverted} है।',
      currencyChangedMore: '{country} ने {from} के बाद एक से ज़्यादा बार अपनी मुद्रा बदली ({years}): कुल मिलाकर {from} की मुद्रा की {ratio} इकाइयाँ आज की मुद्रा की 1 इकाई बनीं। यह जवाब आपकी भरी हुई रकम को {from} की मुद्रा में मानता है और नतीजा आज की मुद्रा में देता है। अगर आपकी भरी हुई रकम पहले से आज की मुद्रा में है, तो जवाब {unconverted} है।',
      changedOn: '{day} {month} {year} को',
      changedIn: '{month} {year} में',
      changedDuring: '{year} के दौरान',
      monthsWithDay: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
      monthsAlone: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
      monthsName: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
      mixedYear: '{country} ने {changeDate} अपनी मुद्रा बदली: पुरानी मुद्रा की {ratio} इकाइयाँ नई मुद्रा की 1 इकाई बनीं। यह जवाब आपकी भरी हुई रकम को {year} के उस बदलाव से आई मुद्रा में मानता है। अगर आपकी रकम उस बदलाव से पहले चल रही मुद्रा में थी, तो जवाब {oldResult} है। {year} के लिए क़ीमतों का आँकड़ा पूरे साल का औसत है, इसलिए किसी एक महीने की रकम के लिए जवाब अनुमानित है।',
      // The same, for a change that made more units, not fewer (one pound became two dollars).
      mixedYearUp: '{country} ने {changeDate} अपनी मुद्रा बदली: पुरानी मुद्रा की 1 इकाई नई मुद्रा की {ratio} इकाइयाँ बनीं। यह जवाब आपकी भरी हुई रकम को {year} के उस बदलाव से आई मुद्रा में मानता है। अगर आपकी रकम उस बदलाव से पहले चल रही मुद्रा में थी, तो जवाब {oldResult} है। {year} के लिए क़ीमतों का आँकड़ा पूरे साल का औसत है, इसलिए किसी एक महीने की रकम के लिए जवाब अनुमानित है।',
      mixedYearBefore: 'यह बदलाव {changeDate} हुआ, और {year} के लिए क़ीमतों का आँकड़ा पूरे साल का औसत है, इसलिए किसी एक महीने की रकम के लिए जवाब अनुमानित है।',
      euroBefore1999: '{from} में यूरो अभी शुरू नहीं हुआ था। इस तुलना के लिए कैलकुलेटर आपकी भरी हुई संख्या को एक सादी रकम मानता है और यूरो क्षेत्र के लिए World Bank के महँगाई के आँकड़े इस्तेमाल करता है। यह किसी देश की पुरानी मुद्रा में दी गई रकम को यूरो में नहीं बदलता। उसके लिए सदस्य देश चुनें।',
      euro1999to2001: '{from} में यूरो हिसाब-किताब और इलेक्ट्रॉनिक भुगतानों के लिए मौजूद था; यूरो के नोट और सिक्के 2002 में चलन में आए। इस तुलना के लिए कैलकुलेटर आपकी भरी हुई संख्या को एक सादी रकम मानता है और यूरो क्षेत्र के लिए World Bank के महँगाई के आँकड़े इस्तेमाल करता है। यह किसी देश की पुरानी मुद्रा में दी गई रकम को यूरो में नहीं बदलता। उसके लिए सदस्य देश चुनें।',
      keepMore: '{growth} सालाना वेतन वृद्धि या रिटर्न और औसतन {rate} महँगाई पर, क्रय शक्ति हर साल लगभग {real} बढ़ती है।',
      keepLess: '{growth} सालाना वेतन वृद्धि या रिटर्न और औसतन {rate} महँगाई पर, क्रय शक्ति हर साल लगभग {real} घटती है।',
      keepSame: '{growth} सालाना वेतन वृद्धि या रिटर्न और औसतन {rate} महँगाई पर, क्रय शक्ति लगभग वैसी ही रहती है।',
      keepAfter: '{years} बाद, {growth} सालाना बढ़ते {amount} से उतना ख़रीदा जा सकता है जितना आज {result} से।',
      keepExact:
        'सटीक हिसाब: (1 + {growth}) ÷ (1 + {rate}) − 1। एक दर में से दूसरी घटाना ({shortcut}) एक आम छोटा तरीक़ा है, जो कम दरों पर क़रीब रहता है और ऊँची दरों पर बहुत दूर।',
      keepHeadline: '{real} सालाना',
      about: 'लगभग {amount}',
      moreThan: '{amount} से ज़्यादा रकम',
      lessThan: '{amount} से कम रकम',
      bandLabel: 'महँगाई एक प्रतिशत अंक तक बदले तो?',
      bandItem: '{rate} सालाना पर, {result}।',
      bandKeep: '{rate} महँगाई पर, {real} सालाना।',
      method: 'साल में एक बार चक्रवृद्धि, हर साल एक ही दर पर। यह एक परिदृश्य है, पूर्वानुमान नहीं।',
      methodHistory: 'हर साल के दर्ज आँकड़े के साथ साल-दर-साल चक्रवृद्धि। यह इतिहास है, पूर्वानुमान नहीं।',
      fix: 'जवाब देखने के लिए चिह्नित खाने ठीक करें।',
      announce: 'नया जवाब: {headline}। {sentence}',
    },
    chart: {
      title: {
        buy: '{amount} से हर साल कितना ख़रीदा जा सकता है, आज के पैसे में',
        cost: '{amount} हर साल कितना हो जाता है',
        past: '{amount} उसके बाद हर साल कितने के बराबर है',
        keep: '{amount} से हर साल कितना ख़रीदा जा सकता है, आज के पैसे में',
      },
      axis: {
        buy: 'अब से साल',
        cost: 'अब से साल',
        past: 'तब से साल',
        keep: 'अब से साल',
        pastCountry: 'साल',
      },
      desc: 'लाइन चार्ट। {start} ({from}) से शुरू होकर {end} ({to}) पर ख़त्म होता है।',
      descMonth: 'लाइन चार्ट। {start} ({from}) से शुरू होकर {inMonth} {end} पर ख़त्म होता है।',
      yearsFrom: 'साल {n}',
      tooLarge: 'इस दर पर रकम इतनी बड़ी हो जाती है कि चार्ट में नहीं बन सकती।',
      legendYear: 'साल का औसत',
      legendMonth: 'एक महीना, आँकड़े वाला सबसे नया: {month} {year}',
    },
    actions: {
      copy: 'इस हिसाब का लिंक कॉपी करें',
      copied: 'लिंक कॉपी हो गया',
      copyPrompt: 'यह लिंक कॉपी करें:',
      copiedBar: 'लिंक कॉपी हो गया। इसमें आपके लिखे आँकड़े हैं। आप इसे यहाँ से भी कॉपी कर सकते हैं:',
      shareUrlAria: 'इस हिसाब का लिंक',
      shareStatus: 'लिंक क्लिपबोर्ड पर कॉपी हो गया।',
      reset: 'रीसेट करें',
      resetSaid: 'अब उदाहरण के आँकड़े दिख रहे हैं।',
    },
  },
};

/**
 * The Spanish edition. Neutral international Spanish, tú, angle quotes, per
 * `docs/i18n/es-glossary.md`: inflación, poder adquisitivo, rentabilidad real.
 * Added for this tool: calculadora de inflación, subida salarial, tasa real,
 * media geométrica, punto porcentual, escenario and previsión, and «conjunto de
 * bienes y servicios» for the basket, where *cesta* and *canasta* each lean to
 * one side of the Atlantic.
 */
export const inflationEs: typeof inflationEn = {
  meta: {
    title: 'Calculadora de inflación: qué compra tu dinero después | nidhi',
    description:
      'Calculadora de inflación gratuita: qué compra tu dinero tras años de inflación, cuánto podría costar algo después y la historia por país. En tu navegador.',
  },
  schema: {
    name: 'Calculadora de inflación de nidhi',
    alternateNames: ['Calculadora de poder adquisitivo de nidhi', 'Calculadora de rentabilidad real de nidhi'],
    operatingSystem: 'Cualquiera (navegador web)',
    browserRequirements: 'Requiere JavaScript. Navegador moderno.',
    featureList: [
      'Qué compra una cantidad tras años de inflación, en dinero de hoy',
      'Cuánto cuesta algo tras años de inflación',
      'Cuánto vale hoy una cantidad del pasado, a la tasa que elijas o con la inflación anual real de un país',
      'Si una subida salarial o la rentabilidad de tus ahorros siguen el ritmo de la inflación, con la tasa real exacta',
      'Comparación con tasas cercanas cuando eliges la tasa de inflación',
      'Historia de la inflación anual de {countries} países y la zona del euro, del Banco Mundial',
      'Para {joinedAll} países, respuestas hasta el último mes, con un índice mensual de precios de consumo del BIS o del Banco Mundial',
      'Tasas de {minRate} a {maxRate} % anual, para poder mostrar la hiperinflación',
      'Resultados en 38 monedas',
      'Enlace para compartir cualquier cálculo',
    ],
  },
  page: {
    useCases: [
      "Ver cuánto tendría que ser hoy un sueldo de hace unos años para comprar lo mismo, con la inflación registrada de un país, antes de hablar de un aumento.",
      "Ver cuánto vale hoy una cantidad de hace años, como un alquiler antiguo o un primer sueldo.",
      "Poner precio a un objetivo para el que faltan años, a la tasa que elijas. La matrícula, por ejemplo, puede subir más rápido o más despacio que los precios en general.",
    ],
    plannerPoints: [
      "Mostrará qué hace con todo tu plan una inflación más alta de la que suponías.",
      "Las proyecciones mostrarán la inflación entre los supuestos a la vista, en una moneda o en varias.",
    ],
    breadcrumb: {
      home: 'Inicio',
      freeTools: 'Herramientas gratuitas',
      this: 'Calculadora de inflación',
    },
    title: 'Calculadora de inflación: qué compra el dinero con el tiempo',
    lead: {
      before: 'Mira qué le hace la inflación a una cantidad con los años',
      wide: ', hacia el futuro o hacia el pasado, a la tasa que elijas o con la historia real de un país. Si eliges una tasa, puedes comparar el resultado con tasas cercanas, hasta un punto porcentual de distancia. Estos escenarios no pueden predecir los precios futuros',
      after: '. Todo se ejecuta en tu navegador; nada de lo que escribes se envía a ninguna parte.',
    },
    notes: {
      heading: 'Cómo leer la respuesta',
      items: {
        steady: {
          lead: 'Una tasa, cada año.',
          rest: ' La herramienta aplica la tasa que escribes una vez al año. Los precios reales suben de forma desigual: algunos años se disparan, unos pocos bajan, y la media de una década oculta ambas cosas.',
        },
        personal: {
          lead: 'La inflación nacional es una media.',
          rest: ' Se mide sobre un conjunto de bienes y servicios que una oficina de estadística elige para representar a un hogar típico. Si tu alquiler, la matrícula escolar o las medicinas suben más rápido que ese conjunto, tu propia inflación es mayor; si la mayor parte de tu gasto fue a cosas que se abarataron, es menor.',
        },
        history: {
          lead: 'La historia no es una previsión.',
          rest: ' Los últimos diez años de un país dicen poco de los diez siguientes. La inflación ha cambiado bruscamente en pocos años muchas veces, en ambos sentidos.',
        },
      },
      lesson: {
        before: 'La idea detrás de esta herramienta, con ejemplos: ',
        after: ' (la lección está en inglés).',
      },
    },
    source: {
      heading: 'De dónde sale la historia',
      before: 'Inflación anual de los precios al consumidor por país, del ',
      link: 'Banco Mundial',
      after:
        ' (indicador FP.CPI.TOTL.ZG, «Inflation, consumer prices (annual %)»), con licencia CC BY 4.0. El Banco Mundial actualizó estas cifras por última vez el {updated}. nidhi guarda una copia y busca cifras nuevas cada mes, así que tu navegador carga la historia desde nidhi.today y nunca contacta con el Banco Mundial. La cifra de la zona del euro corresponde a la zona del euro en su conjunto. Las cifras pueden revisarse, y algunos países tienen años sin cifra o un registro que empieza tarde.',
    },
    sourceMonthly: {
      before: 'Para {joined} países, la respuesta basada en el historial del país llega hasta el último mes con cifra, con el índice mensual de precios de consumo que publica el ',
      link: 'BIS',
      after:
        ' (Banco de Pagos Internacionales, «Consumer prices»), descargado el {fetched}. Los meses solo se unen cuando los cambios anuales de ese índice coinciden con los del Banco Mundial o, para un año en la India (2025), cuando la diferencia se ha localizado en la cifra anual y no en el índice; en los demás países la respuesta termina en el último año completo, y lo dice. El BIS no respalda esta herramienta ni ofrece garantía sobre sus estadísticas. Esta no es una traducción oficial del BIS. Tu navegador carga también estas cifras desde nidhi.today y nunca contacta con el BIS.',
    },
    sourceMonthlyWorldBank: {
      before: 'Para {joinedWorldBank} países más, los meses proceden de la base de datos del propio Banco Mundial, ',
      after:
        ' («CPI Price, not seas. adj.», indicador CPTOTNSXN), con licencia CC BY 4.0 y actualizada por última vez por el Banco Mundial el {monthlyUpdated}. Se usa donde el BIS no tiene un índice que coincida, con la misma regla, y se sirve desde nidhi.today como el resto. Un país cuyo último mes tiene más de seis meses conserva su respuesta anual.',
    },
    faq: {
      heading: 'Preguntas frecuentes',
      items: [
        {
          q: '¿Qué significa la respuesta?',
          a: 'Calcula un escenario: los precios suben a la tasa que escribiste, cada año, durante los años que elegiste. «¿Qué comprará más adelante?» muestra lo que una cantidad podría comprar en el futuro, en dinero de hoy. «¿Cuánto costará más adelante?» lleva un precio hacia el futuro. «¿Cuánto vale hoy una cantidad antigua?» trae una cantidad antigua al presente. «¿Sigue el ritmo?» compara una subida salarial o la rentabilidad del ahorro con la inflación. Las respuestas se redondean y dicen «unos», porque la tasa es un supuesto, no una medición.',
        },
        {
          q: '¿Por qué comparar tasas de inflación cercanas?',
          a: 'Nadie sabe cuál será la inflación media de los próximos diez años. Cuando eliges una tasa, la calculadora muestra también qué ocurre con tasas cercanas, hasta un punto porcentual de distancia. El límite inferior es el 0\u00A0% y el superior, la tasa más alta que se puede escribir. En periodos largos, un solo punto marca una gran diferencia, así que una sola cifra puede parecer más segura de lo que es.',
        },
        {
          q: '¿La inflación nacional es la misma que la mía?',
          a: 'No necesariamente. La inflación nacional mide el precio de un conjunto de bienes y servicios elegido para representar a un hogar típico. Tu gasto es distinto: si alquilas o tienes vivienda propia, dónde vives, tu edad, si pagas matrículas o cuidados. Muchas oficinas de estadística publican la inflación por categorías (alimentación, vivienda, transporte, salud), lo que puede mostrar si tus mayores gastos han subido más o menos que la cifra general. Hay quien prueba una tasa uno o dos puntos por encima o por debajo de la nacional para ver cuánto importa.',
        },
        {
          q: '¿De dónde sale la historia y cuán reciente es?',
          a: 'De los Indicadores del Desarrollo Mundial del Banco Mundial: «Inflation, consumer prices (annual %)» (indicador FP.CPI.TOTL.ZG), con licencia CC BY 4.0, que reúne las cifras que publican las oficinas nacionales de estadística y el FMI. El Banco Mundial las actualizó por última vez el {updated}; nidhi busca cifras nuevas cada mes. Para la mayoría de los países, el último año es el último año natural completo; algunos van con retraso y unos pocos tienen años sin cifra. La herramienta muestra la cobertura de cada país y nunca rellena un hueco con una suposición: «¿Cuánto vale hoy una cantidad antigua?» no empieza antes del año anterior a un registro sin interrupciones hasta el último año, porque la cifra de cada año es el cambio respecto al año anterior. Para {joinedAll} países, la respuesta basada en el historial del país da un paso más, hasta el último mes de un índice mensual de precios de consumo: el que publica el BIS (Banco de Pagos Internacionales) o, donde este no coincide, el índice mensual del propio Banco Mundial, ambos descargados el {fetched}. La respuesta nombra el mes y dice qué cifras se unen. Ese paso solo se da cuando los cambios anuales del índice coinciden con las cifras anuales del Banco Mundial o, para un año en la India (2025), cuando la diferencia se ha localizado en la cifra anual y no en el índice, y solo mientras su último mes no tenga más de seis meses.',
        },
        {
          q: '¿Por qué la tasa puede llegar al {maxRate} %?',
          a: 'Porque ha ocurrido. La hiperinflación, que suele definirse como precios que suben más de un 50 % al mes, ha golpeado a varios países en las últimas décadas, y tasas anuales de miles por ciento aparecen en los propios datos del Banco Mundial. Una herramienta limitada al 20 % no podría mostrar lo que esos años hicieron con los ahorros. A esas tasas, las respuestas se vuelven tan grandes o tan pequeñas que la herramienta dice «más de» o «menos de» en lugar de escribir cada cifra.',
        },
        {
          q: '¿Por qué la tasa real no es simplemente la subida menos la inflación?',
          a: 'Porque las dos se capitalizan. El poder adquisitivo crece (1 + subida) ÷ (1 + inflación), menos uno. Con una subida del 5 % y una inflación del 3 %, eso es alrededor del 1,94 % anual, no el 2 %. Con tasas bajas, el atajo de restar se acerca; con inflación alta se aleja mucho: una subida del 110 % con una inflación del 100 % deja un 5 % más de poder adquisitivo, no un 10 %.',
        },
        {
          q: '¿Se envían mis datos a algún sitio?',
          a: 'No. Los cálculos se hacen en tu navegador, y las cantidades, tasas y años que escribes no se envían ni a nidhi ni a nadie más. Elegir un país carga su historia desde nidhi.today, este mismo sitio, nunca desde el Banco Mundial ni el BIS. Mientras usas la herramienta, no se escribe nada en la dirección de la página. Cuando pulsas «{copyLink}», tus valores van en el enlace después del signo #, una parte de la dirección que los navegadores nunca envían a un servidor, y la página los quita de la barra de direcciones antes de que se inicie la analítica. La analítica registra qué pregunta, qué moneda y qué país eliges, nunca las cifras.',
        },
        {
          q: '¿Esto es asesoramiento financiero?',
          a: 'No. Muestra lo que una tasa que tú eliges le hace a una cantidad con el tiempo. No puede decirte cuál será la inflación ni qué hacer con tu dinero.',
        },
      ],
    },
    related: {
      heading: 'Para seguir leyendo',
      cards: {
        'purchasing-power': {
          kicker: 'La idea detrás de esta herramienta',
          title: 'Poder adquisitivo',
          desc: 'Por qué el mismo dinero compra menos cuando suben los precios, y cómo calcular una rentabilidad real.',
        },
        'saving-vs-investing': {
          kicker: 'Siguiente paso',
          title: 'Ahorrar o invertir',
          desc: 'Dónde encaja el efectivo, dónde la inversión, y qué les hace la inflación a cada uno.',
        },
        'why-your-euro-buys-more-in-some-countries': {
          kicker: 'Más allá de las fronteras',
          title: 'Qué compra tu dinero en otro país',
          desc: 'Tipos de cambio frente a poder adquisitivo: por qué la misma cantidad compra más en algunos países.',
        },
      },
    },
  },
  island: {
    currencies: currenciesEs,
    formLabel: 'Calculadora de inflación',
    example: 'Cifras de ejemplo. Cámbialas por las tuyas.',
    export: {
      meaning: 'La inflación es la subida de los precios con el tiempo. Salvo que se haya usado la inflación real de un país, las cifras suponen la misma tasa cada año; la inflación real cambia de un año a otro, y los precios que pagas pueden subir más rápido o más despacio que la media.',
      moneyLabel: 'Cantidades',
      moneyText: 'Hasta la unidad más pequeña de la moneda. La página redondea sus resultados; estas son las cifras exactas que hay detrás. Una cantidad pequeña que esa unidad no puede mostrar con dos cifras significativas se da con dos cifras significativas.',
      sheets: { answer: 'Respuesta', byYear: 'Por año' },
      question: 'Pregunta',
      country: 'Historia de la inflación',
      result: 'Resultado',
      realRate: 'Poder adquisitivo, % al año',
      inWords: 'En palabras',
      years: 'Años usados',
      source: 'Fuente',
      sourceText: 'Banco Mundial, indicador FP.CPI.TOTL.ZG, «Inflation, consumer prices (annual %)», CC BY 4.0.',
      monthEnd: 'Mes final',
      monthRow: 'La última fila es un solo mes, de un índice mensual de precios de consumo, no la media de un año.',
      sourceTextMonthly: {
        bis: 'Meses posteriores al último año completo: BIS, Consumer prices (índice mensual). Esta no es una traducción oficial del BIS.',
        worldBank: 'Meses posteriores al último año completo: Banco Mundial, Global Economic Monitor, «CPI Price, not seas. adj.» (CPTOTNSXN), CC BY 4.0.',
      },
    },
    tabsLabel: 'Elige una pregunta',
    tabs: {
      buy: '¿Qué comprará más adelante?',
      cost: '¿Cuánto costará más adelante?',
      past: '¿Cuánto vale hoy una cantidad antigua?',
      keep: '¿Sigue el ritmo?',
    },
    questions: {
      buy: '¿Qué podría comprar una cantidad tras unos años de inflación, en dinero de hoy?',
      cost: '¿Cuánto podría costar más adelante algo que hoy cuesta esto, si los precios siguen subiendo?',
      past: '¿Cuánto vale hoy una cantidad del pasado, a la tasa que elijas?',
      pastCountry: '¿Cuánto vale ahora en {country} una cantidad del pasado, con su inflación registrada?',
      // The euro area is not a country, and takes its own sentence.
      pastEuroArea: '¿Cuánto vale ahora en la zona del euro una cantidad del pasado, con su inflación registrada?',
      keep: '¿Sigue el ritmo de la inflación una subida salarial o la rentabilidad de tus ahorros?',
    },
    fields: {
      currency: 'Moneda',
      amount: {
        buy: 'Cantidad',
        cost: 'Lo que cuesta hoy',
        past: 'Cantidad de entonces',
        keep: 'Cantidad hoy',
      },
      amountError: 'Escribe una cantidad de 0 a {max}, con dos decimales como máximo.',
      rate: 'Inflación, % anual',
      rateHint: 'De {min} a {max}, con dos decimales como máximo',
      rateError: 'Escribe una tasa de {min} a {max}, con dos decimales como máximo.',
      years: {
        buy: 'Años a partir de hoy',
        cost: 'Años a partir de hoy',
        past: 'Hace cuántos años',
        keep: 'Años',
      },
      yearsHint: 'De {min} a {max}',
      yearsError: 'Escribe un número entero de años de {min} a {max}.',
      growth: 'Subida o rentabilidad, % anual',
      growthHint: 'Puede ser negativa, por una bajada de sueldo o una pérdida',
      growthError: 'Escribe una tasa de {min} a {max}, con dos decimales como máximo.',
      from: 'Año de partida',
      fromHint: 'Hasta {last}, el último año con cifra.',
    },
    history: {
      label: 'Historia de la inflación, como contexto',
      hint: 'Opcional. Muestra la inflación pasada de un país; la respuesta solo la usa en «¿Cuánto vale hoy una cantidad antigua?» o si usas su media.',
      none: 'Ningún país',
      euroArea: 'Zona del euro',
      loading: 'Cargando la historia…',
      error: 'No se pudo cargar la historia. La calculadora sigue funcionando con la tasa que escribas.',
      chartLabel: 'Inflación anual en {country}, de {first} a {last}. La más alta, {high} en {highYear}; la más baja, {low} en {lowYear}.',
      chartLabelEuroArea: 'Inflación anual en la zona del euro, de {first} a {last}. La más alta, {high} en {highYear}; la más baja, {low} en {lowYear}.',
      average: '{country}, de {first} a {last}: unos {average} anuales de media.',
      averageGaps: '{country}, los {count} años más recientes con cifra (de {first} a {last}): unos {average} anuales de media.',
      averageNote:
        'Una media geométrica: la tasa constante que habría tenido el mismo efecto total. Es historia, no una previsión.',
      coverage: 'Las cifras van de {first} a {last}.',
      gaps: 'Sin cifra para {years}.',
      gapStart: '«¿Cuánto vale hoy una cantidad antigua?» no empieza antes de {start}. La cifra de cada año es el cambio respecto al año anterior, así que el año de partida no necesita cifra, pero cada año posterior sí.',
      use: 'Usar esta media como tasa',
      useOutside: 'Esta media queda fuera del rango de {min} a {max} % que acepta la casilla de la tasa, así que no puede usarse como tasa.',
      currencyOther:
        'Las cantidades siguen en {currency}: la moneda de {country} no está entre las de esta herramienta. La historia es un porcentaje, así que la respuesta muestra cuánto subieron allí los precios, no una cantidad en la moneda de {country}.',
      capped: 'Las barras por encima de {cap} aparecen cortadas arriba.',
      legendRecent: 'Años de la media',
      legendOlder: 'Años anteriores',
      tableSummary: 'Mostrar las cifras anuales',
      tableCaption: 'Inflación anual en {country}',
      tableCaptionEuroArea: 'Inflación anual en la zona del euro',
      tableYear: 'Año',
      tableRate: 'Inflación',
      tableNone: 'Sin cifra',
      rangeJoin: ', ',
      range: 'de {first} a {last}',
    },
    results: {
      heading: 'La respuesta',
      years: { one: '1 año', few: '{n} años', other: '{n} años' },
      buy: 'Si la inflación media fuera del {rate} anual, {amount} dentro de {years} comprarían lo que hoy compran {result}.',
      cost: 'Si los precios subieran de media un {rate} anual, algo que hoy cuesta {amount} costaría {result} dentro de {years}.',
      past: 'Si la inflación media fue del {rate} anual, {amount} de hace {years} compran lo que hoy compran {result}.',
      pastCountry: 'En {country}, {amount} a los precios medios de {from} compraban lo que {result} a los precios medios de {to}.',
      pastEuroArea: 'En la zona del euro, {amount} a los precios medios de {from} compraban lo que {result} a los precios medios de {to}.',
      pastCountryOld: 'En {country}, {amount} en la moneda de {from}, a los precios medios de ese año, compraban lo que {result} a los precios medios de {to}.',
      pastCountryMonth: 'En {country}, {amount} a los precios medios de {from} compraban lo que {result} con los precios que había {inMonth}.',
      pastEuroAreaMonth: 'En la zona del euro, {amount} a los precios medios de {from} compraban lo que {result} con los precios que había {inMonth}.',
      pastCountryOldMonth: 'En {country}, {amount} en la moneda de {from}, a los precios medios de ese año, compraban lo que {result} con los precios que había {inMonth}.',
      pastMonthRise: 'Respecto a la media de {from}, los precios eran {inMonth} alrededor de un {total} más altos.',
      pastMonthFall: 'Respecto a la media de {from}, los precios eran {inMonth} alrededor de un {total} más bajos.',
      pastMonthAverageRise: 'De {from} a {to} subieron un {average} al año de media.',
      pastMonthAverageFall: 'De {from} a {to} bajaron un {average} al año de media.',
      pastMonthFurtherRise: 'Respecto a la media de {to}, los precios eran {inMonth} un {more} más altos.',
      pastMonthFurtherFall: 'Respecto a la media de {to}, los precios eran {inMonth} un {more} más bajos.',
      pastMonthFlat: 'Los precios {inMonth} diferían de la media de {year} en menos de un {limit}.',
      pastMonthAverageFlat: 'De {from} a {to} variaron menos de un {limit} al año de media.',
      quarterNote: 'En {country}, el índice repite un mismo valor dentro de cada trimestre reciente, así que el mes indicado aquí puede llevar la cifra de un trimestre.',
      joinNote: 'Aquí se unen dos series de cifras: la inflación anual del Banco Mundial hasta {to} y, después, {source}, para el paso desde la media de {to} hasta el último mes con cifra aquí. Un solo mes incluye altibajos estacionales y puede revisarse más adelante. Una lectura mensual del índice no es una tasa oficial de inflación anual.',
      monthlySource: {
        bis: 'el índice mensual de precios de consumo que publica el BIS',
        worldBank: 'el índice mensual de precios de consumo del Banco Mundial (Global Economic Monitor)',
      },
      latestYearNote: '{to} es el último año con cifra aquí. Los cambios de precios posteriores no están incluidos.',
      withheldMismatch: 'Para {country} no se une una cifra mensual: el índice mensual disponible aquí no coincide lo suficiente con este historial anual.',
      withheldIncomplete: 'Para {country} no se une una cifra mensual: al índice mensual disponible aquí le faltan meses que la unión necesita (todo {to} y los años con los que se compara), o no tiene ningún mes posterior a {to}.',
      withheldStale: 'Para {country} no se une una cifra mensual: el último mes del índice mensual disponible aquí tiene más de seis meses.',
      startCaveat: 'La cantidad inicial se toma como la media de {from}. Si tu sueldo o un precio se fijó en un mes concreto, desde entonces los precios pueden haber subido más o menos que esto.',
      pastCountryRise: 'Los precios subieron alrededor de un {total} en total durante esos {years}, una media del {average} anual.',
      pastCountryFall: 'Los precios bajaron alrededor de un {total} en total durante esos {years}, una media del {average} anual.',
      pastCountryRiseOneYear: 'Los precios subieron alrededor de un {total} en ese año.',
      pastCountryFallOneYear: 'Los precios bajaron alrededor de un {total} en ese año.',
      pastCountryFlat: 'Los precios variaron menos de un {limit} en total durante esos {years}.',
      pastCountryFlatOneYear: 'Los precios variaron menos de un {limit} en ese año.',
      currencyChanged: '{country} cambió de moneda en {year}: {ratio} unidades de la moneda anterior pasaron a ser 1 unidad de la nueva. Esta respuesta toma la cantidad que escribiste como moneda de {from} y da el resultado en la moneda de hoy. Si la cantidad que escribiste ya está en la moneda de hoy, la respuesta es {unconverted}.',
      currencyChangedUp: '{country} cambió de moneda en {year}: 1 unidad de la moneda anterior pasó a ser {ratio} unidades de la nueva. Esta respuesta toma la cantidad que escribiste como moneda de {from} y da el resultado en la moneda de hoy. Si la cantidad que escribiste ya está en la moneda de hoy, la respuesta es {unconverted}.',
      currencyChangedMore: '{country} cambió de moneda más de una vez después de {from} ({years}): en total, {ratio} unidades de la moneda de {from} pasaron a ser 1 unidad de la de hoy. Esta respuesta toma la cantidad que escribiste como moneda de {from} y da el resultado en la moneda de hoy. Si la cantidad que escribiste ya está en la moneda de hoy, la respuesta es {unconverted}.',
      changedOn: 'el {day} de {month} de {year}',
      changedIn: 'en {month} de {year}',
      changedDuring: 'durante {year}',
      monthsWithDay: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      monthsAlone: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      monthsName: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      mixedYear: '{country} cambió de moneda {changeDate}: {ratio} unidades de la moneda anterior pasaron a ser 1 unidad de la nueva. Esta respuesta toma la cantidad que escribiste en la moneda que introdujo ese cambio de {year}. Si la cantidad estaba en la moneda que se usaba antes de ese cambio, la respuesta es {oldResult}. La cifra de precios de {year} es una media de todo el año, así que para una cantidad de un mes concreto la respuesta es aproximada.',
      // The same, for a change that made more units, not fewer (one pound became two dollars).
      mixedYearUp: '{country} cambió de moneda {changeDate}: 1 unidad de la moneda anterior pasó a ser {ratio} unidades de la nueva. Esta respuesta toma la cantidad que escribiste en la moneda que introdujo ese cambio de {year}. Si la cantidad estaba en la moneda que se usaba antes de ese cambio, la respuesta es {oldResult}. La cifra de precios de {year} es una media de todo el año, así que para una cantidad de un mes concreto la respuesta es aproximada.',
      mixedYearBefore: 'El cambio fue {changeDate}, y la cifra de precios de {year} es una media de todo el año, así que para una cantidad de un mes concreto la respuesta es aproximada.',
      euroBefore1999: 'En {from} el euro aún no existía. Para esta comparación, la calculadora toma el número que escribiste como una cifra sin moneda y usa las cifras de inflación del Banco Mundial para la zona del euro. No convierte una cantidad en la moneda anterior de un país. Para esa conversión, elige el país miembro.',
      euro1999to2001: 'En {from} el euro existía para la contabilidad y los pagos electrónicos; los billetes y las monedas de euro empezaron a circular en 2002. Para esta comparación, la calculadora toma el número que escribiste como una cifra sin moneda y usa las cifras de inflación del Banco Mundial para la zona del euro. No convierte una cantidad en la moneda anterior de un país. Para esa conversión, elige el país miembro.',
      keepMore: 'Con una subida o rentabilidad del {growth} anual y una inflación media del {rate}, el poder adquisitivo crece alrededor de un {real} al año.',
      keepLess: 'Con una subida o rentabilidad del {growth} anual y una inflación media del {rate}, el poder adquisitivo se reduce alrededor de un {real} al año.',
      keepSame: 'Con una subida o rentabilidad del {growth} anual y una inflación media del {rate}, el poder adquisitivo se mantiene más o menos igual.',
      keepAfter: 'Dentro de {years}, {amount} que crecen un {growth} anual comprarían lo que hoy compran {result}.',
      keepExact:
        'Cálculo exacto: (1 + {growth}) ÷ (1 + {rate}) − 1. Restar una tasa de la otra ({shortcut}) es un atajo habitual, que se acerca con tasas bajas y se aleja mucho con tasas altas.',
      keepHeadline: '{real} al año',
      about: 'unos {amount}',
      moreThan: 'más de {amount}',
      lessThan: 'menos de {amount}',
      bandLabel: '¿Y si la inflación cambia hasta un punto porcentual?',
      bandItem: 'Al {rate} anual, {result}.',
      bandKeep: 'Con inflación del {rate}, {real} al año.',
      method: 'Capitalización una vez al año, a la misma tasa cada año. Un escenario, no una previsión.',
      methodHistory: 'Capitalización año a año con la cifra real de cada año. Historia, no una previsión.',
      fix: 'Corrige los campos marcados para ver la respuesta.',
      announce: 'Respuesta actualizada: {headline}. {sentence}',
    },
    chart: {
      title: {
        buy: 'Lo que compran {amount} cada año, en dinero de hoy',
        cost: 'En qué se convierten {amount} cada año',
        past: 'Lo que valen {amount} cada año desde entonces',
        keep: 'Lo que compran {amount} cada año, en dinero de hoy',
      },
      axis: {
        buy: 'Años a partir de hoy',
        cost: 'Años a partir de hoy',
        past: 'Años desde entonces',
        keep: 'Años a partir de hoy',
        pastCountry: 'Año',
      },
      desc: 'Gráfico de líneas. Empieza en {start} ({from}) y termina en {end} ({to}).',
      descMonth: 'Gráfico de líneas. Empieza en {start} ({from}) y termina {inMonth} en {end}.',
      yearsFrom: 'año {n}',
      tooLarge: 'A esta tasa, las cantidades crecen demasiado para dibujarlas.',
      legendYear: 'Media de un año',
      legendMonth: 'Un mes, el último con cifra: {month} de {year}',
    },
    actions: {
      copy: 'Copiar un enlace a este cálculo',
      copied: 'Enlace copiado',
      copyPrompt: 'Copia este enlace:',
      copiedBar: 'Enlace copiado. Contiene las cifras que escribiste. También puedes copiarlo desde aquí:',
      shareUrlAria: 'Enlace a este cálculo',
      shareStatus: 'Enlace copiado al portapapeles.',
      reset: 'Restablecer',
      resetSaid: 'Has vuelto a las cifras de ejemplo.',
    },
  },
};

/**
 * The Czech edition. Vykání, „...“ quotes, per `docs/i18n/cs-glossary.md`:
 * inflace, kupní síla, reálný výnos, zhruba for an approximate figure. Added
 * for this tool: inflační kalkulačka, zvýšení platu, reálná sazba, geometrický
 * průměr, procentní bod, scénář and prognóza, and spotřební koš for the basket,
 * the Czech Statistical Office's own term.
 *
 * `results.years` is in the accusative (1 rok, 3 roky, 5 let), and every
 * sentence that takes it is built around a preposition that wants that case
 * (*za*, *o ... dříve*), so the three forms fit each one.
 */
export const inflationCs: typeof inflationEn = {
  meta: {
    title: 'Inflační kalkulačka: co si za peníze koupíte později | nidhi',
    description:
      'Inflační kalkulačka zdarma: co si za peníze koupíte po letech inflace, kolik může něco stát později a historie podle zemí. Běží ve vašem prohlížeči.',
  },
  schema: {
    name: 'Inflační kalkulačka nidhi',
    alternateNames: ['Kalkulačka kupní síly nidhi', 'Kalkulačka reálného výnosu nidhi'],
    operatingSystem: 'Libovolný operační systém (webový prohlížeč)',
    browserRequirements: 'Vyžaduje JavaScript. Moderní prohlížeč.',
    featureList: [
      'Co si za částku koupíte po letech inflace, v dnešních penězích',
      'Kolik může něco stát po letech inflace',
      'Jakou hodnotu má dnes částka z minulosti při vámi zvolené sazbě nebo při skutečné roční inflaci dané země',
      'Zda zvýšení platu nebo výnos z úspor drží krok s inflací, s přesnou reálnou sazbou',
      'Porovnání s\u00A0blízkými sazbami, když míru inflace volíte sami',
      'Roční historie inflace pro každou zahrnutou zemi a eurozónu, od Světové banky; počet zemí: {countries}',
      'U {joinedAll} zemí odpovědi až do posledního měsíce, podle měsíčního indexu spotřebitelských cen BIS nebo Světové banky',
      'Sazby od {minRate} do {maxRate} % ročně, aby šla ukázat i hyperinflace',
      'Výsledky v 38 měnách',
      'Odkaz ke sdílení libovolného výpočtu',
    ],
  },
  page: {
    useCases: [
      "Zjistit, kolik by dnes musel činit plat z doby před několika lety, aby se za něj koupilo totéž, podle zaznamenané inflace dané země, ještě před rozhovorem o přidání.",
      "Zjistit, kolik je dnes částka z doby před lety, třeba dřívější nájem nebo první plat.",
      "Ocenění cíle vzdáleného mnoho let při sazbě, kterou zvolíte. Například školné může růst rychleji i\u00A0pomaleji než ceny obecně.",
    ],
    plannerPoints: [
      "Ukáže, co s celým vaším plánem udělá vyšší inflace, než se předpokládalo.",
      "Výhled v jedné měně nebo ve více bude mít inflaci mezi předpoklady na očích.",
    ],
    breadcrumb: {
      home: 'Domů',
      freeTools: 'Nástroje zdarma',
      this: 'Inflační kalkulačka',
    },
    title: 'Inflační kalkulačka: co si za peníze koupíte v průběhu času',
    lead: {
      before: 'Podívejte se, co inflace s částkou udělá v průběhu let',
      wide: ', do budoucna i\u00A0zpětně. Můžete zadat vlastní míru inflace nebo použít historické údaje pro vybranou zemi. Vlastní sazbu můžete porovnat se sazbami, které se od ní liší až o\u00A0jeden procentní bod. Z\u00A0těchto scénářů nelze určit, jaké budou ceny v\u00A0budoucnu',
      after: '. Vše běží ve vašem prohlížeči; nic, co zadáte, se nikam neposílá.',
    },
    notes: {
      heading: 'Jak číst odpověď',
      items: {
        steady: {
          lead: 'Jedna sazba, každý rok.',
          rest: ' Nástroj uplatní zadanou sazbu jednou ročně. Skutečné ceny rostou nerovnoměrně: některé roky vyskočí, v\u00A0několika klesnou a\u00A0průměr za desetiletí obojí skryje.',
        },
        personal: {
          lead: 'Celostátní inflace je průměr.',
          rest: ' Měří se na spotřebním koši zboží a služeb, který statistický úřad sestavuje tak, aby představoval typickou domácnost. Pokud vaše nájemné, školné nebo léky zdražují rychleji než tento koš, je vaše vlastní inflace vyšší; pokud většina vašich výdajů šla na věci, které zlevnily, je nižší.',
        },
        history: {
          lead: 'Historie není prognóza.',
          rest: ' Posledních deset let dané země o příštích deseti letech mnoho neříká. Inflace se už mnohokrát během pár let prudce změnila, oběma směry.',
        },
      },
      lesson: {
        before: 'Princip tohoto nástroje s propočítanými příklady: ',
        after: '.',
      },
    },
    source: {
      heading: 'Odkud historie pochází',
      before: 'Roční inflace spotřebitelských cen podle zemí, od ',
      link: 'Světové banky',
      after:
        ' (ukazatel FP.CPI.TOTL.ZG, „Inflation, consumer prices (annual %)“), s licencí CC BY 4.0. Světová banka tato čísla naposledy aktualizovala {updated}. nidhi uchovává jejich kopii a každý měsíc kontroluje nová čísla, takže váš prohlížeč načítá historii z nidhi.today a nikdy nekontaktuje Světovou banku. Číslo za eurozónu platí pro eurozónu jako celek. Čísla mohou být revidována a u několika zemí chybějí některé roky nebo záznam začíná pozdě.',
    },
    sourceMonthly: {
      before: 'U {joined} zemí pokračuje odpověď z historie země až k poslednímu měsíci s údajem, a to podle měsíčního indexu spotřebitelských cen, který zveřejňuje ',
      link: 'BIS',
      after:
        ' (Banka pro mezinárodní platby, „Consumer prices“); údaje byly staženy {fetched}. Měsíce se připojují jen tam, kde se roční změny tohoto indexu shodují s údaji Světové banky, nebo u jednoho roku v Indii (2025), kde byl rozdíl dohledán v ročním údaji, a ne v indexu; jinde odpověď končí posledním celým rokem a je to u ní uvedeno. BIS tento nástroj nepodporuje a za své statistiky neposkytuje žádnou záruku. Nejde o oficiální překlad BIS. Váš prohlížeč načítá i tyto údaje z nidhi.today a BIS nikdy nekontaktuje.',
    },
    sourceMonthlyWorldBank: {
      before: 'U dalších {joinedWorldBank} zemí pocházejí měsíce z vlastní databáze Světové banky, ',
      after:
        ' („CPI Price, not seas. adj.“, ukazatel CPTOTNSXN), s licencí CC BY 4.0; Světová banka ji naposledy aktualizovala {monthlyUpdated}. Používá se tam, kde BIS nemá odpovídající index, podle stejného pravidla, a načítá se z nidhi.today jako ostatní údaje. Země, jejíž poslední měsíc je starší než šest měsíců, si ponechává roční odpověď.',
    },
    faq: {
      heading: 'Časté dotazy',
      items: [
        {
          q: 'Co odpověď znamená?',
          a: 'Počítá jeden scénář: ceny rostou zadanou sazbou každý rok po zvolený počet let. „Co se za to koupí později?“ ukazuje, co by se za danou částku dalo koupit v\u00A0budoucnu, v\u00A0dnešních penězích. „Kolik to bude stát později?“ posouvá cenu dopředu. „Kolik je dnes stará částka?“ převádí starou částku na dnešní hodnotu. „Drží krok?“ porovnává zvýšení platu nebo výnos z\u00A0úspor s\u00A0inflací. Odpovědi jsou zaokrouhlené a\u00A0uvádějí „zhruba“, protože sazba je předpoklad, ne měření.',
        },
        {
          q: 'Proč porovnávat blízké míry inflace?',
          a: 'Nikdo neví, jaká bude průměrná inflace v\u00A0příštích deseti letech. Když zvolíte sazbu, kalkulačka ukáže také, co se stane při blízkých sazbách vzdálených nejvýše o\u00A0jeden procentní bod. Zastaví se na 0\u00A0% a\u00A0na nejvyšší sazbě, kterou lze zadat. Za dlouhá období dělá jediný bod velký rozdíl, takže jedno číslo může působit jistěji, než je.',
        },
        {
          q: 'Je celostátní inflace totéž co moje inflace?',
          a: 'Ne nutně. Celostátní inflace měří cenu spotřebního koše zboží a služeb, který má představovat typickou domácnost. Vaše vlastní výdaje se liší: zda bydlíte v nájmu, nebo ve vlastním, kde žijete, váš věk, zda platíte školné nebo náklady na péči. Mnoho statistických úřadů zveřejňuje inflaci podle kategorií (potraviny, bydlení, doprava, zdraví), z čehož lze vyčíst, zda vaše největší výdaje rostly rychleji, nebo pomaleji než celkový údaj. Někteří lidé zkoušejí sazbu o jeden nebo dva body nad celostátní sazbou nebo pod ní, aby viděli, kolik to dělá.',
        },
        {
          q: 'Odkud historie pochází a jak je aktuální?',
          a: 'Z ukazatelů světového rozvoje Světové banky (World Development Indicators): „Inflation, consumer prices (annual %)“ (ukazatel FP.CPI.TOTL.ZG), s licencí CC BY 4.0, které shromažďují čísla zveřejněná národními statistickými úřady a MMF. Světová banka je naposledy aktualizovala {updated}; nidhi každý měsíc kontroluje nová čísla. U většiny zemí je posledním rokem poslední celý kalendářní rok, některé se zpožďují a u několika chybějí některé roky. Nástroj u každé země ukazuje pokrytí a mezeru nikdy nevyplní odhadem: „Kolik je dnes stará částka?“ nezačíná dřív než v roce před nepřerušeným záznamem až do posledního roku, protože číslo každého roku je změna oproti roku předchozímu. U {joinedAll} zemí jde odpověď z historie země o krok dál, k poslednímu měsíci měsíčního indexu spotřebitelských cen: toho, který zveřejňuje BIS (Banka pro mezinárodní platby), nebo tam, kde se neshoduje, vlastního měsíčního indexu Světové banky; oba byly staženy {fetched}. Odpověď uvádí měsíc i to, které údaje se spojují. Tento krok se dělá jen tam, kde se roční změny indexu shodují s ročními údaji Světové banky, nebo u jednoho roku v Indii (2025), kde byl rozdíl dohledán v ročním údaji, a ne v indexu, a jen dokud jeho poslední měsíc není starší než šest měsíců.',
        },
        {
          q: 'Proč může sazba jít až do {maxRate} %?',
          a: 'Protože se to stalo. Hyperinflace, často definovaná jako růst cen o více než 50 % měsíčně, za života dnešních lidí zasáhla několik zemí a roční sazby v tisících procent se objevují i v datech samotné Světové banky. Nástroj omezený na 20 % by nedokázal ukázat, co takové roky udělaly s úsporami. Při takových sazbách jsou odpovědi tak velké nebo tak malé, že nástroj místo vypsání všech číslic řekne „více než“ nebo „méně než“.',
        },
        {
          q: 'Proč reálná sazba není jen míra zvýšení minus míra inflace?',
          a: 'Protože obě sazby působí složeně. Kupní síla roste v poměru (1 + zvýšení) ÷ (1 + inflace), minus jedna. Při zvýšení o 5 % a inflaci 3 % je to zhruba 1,94 % ročně, ne 2 %. Při nízkých sazbách dává prosté odečtení podobný výsledek, při vysoké inflaci se však výrazně rozchází: zvýšení o 110 % při inflaci 100 % přinese o 5 % víc kupní síly, ne o 10 %.',
        },
        {
          q: 'Posílají se moje data někam?',
          a: 'Ne. Výpočty běží ve vašem prohlížeči a částky, sazby a roky, které zadáte, se neposílají nidhi ani nikomu jinému. Výběr země načte její historii z nidhi.today, tohoto webu, nikdy ze Světové banky ani z BIS. Při používání nástroje se do adresy stránky nic nezapisuje. Když stisknete „{copyLink}“, vaše hodnoty se vloží do odkazu za znak #, do části adresy, kterou prohlížeče nikdy neposílají na server, a stránka je odstraní z adresního řádku dřív, než se spustí analytika. Analytika zaznamenává, kterou otázku, měnu a zemi vyberete, nikdy čísla.',
        },
        {
          q: 'Je to finanční poradenství?',
          a: 'Ne. Ukazuje, co zvolená sazba udělá s částkou v průběhu času. Nedokáže říct, jaká inflace bude, ani co s penězi dělat.',
        },
      ],
    },
    related: {
      heading: 'Čtěte dál',
      cards: {
        'purchasing-power': {
          kicker: 'Princip tohoto nástroje',
          title: 'Kupní síla',
          desc: 'Proč si za stejné peníze koupíte méně, když ceny rostou, a jak spočítat reálný výnos.',
        },
        'saving-vs-investing': {
          kicker: 'Další krok',
          title: 'Spoření versus investování',
          desc: 'Kam patří hotovost, kam investování a co s obojím dělá inflace.',
        },
        'why-your-euro-buys-more-in-some-countries': {
          kicker: 'Přes hranice',
          title: 'Co si za peníze koupíte v zahraničí',
          desc: 'Směnné kurzy a kupní síla: proč si za stejnou částku v některých zemích koupíte víc.',
        },
      },
    },
  },
  island: {
    currencies: currenciesCs,
    formLabel: 'Inflační kalkulačka',
    example: 'Ukázková čísla. Nahraďte je svými.',
    export: {
      meaning: 'Inflace je růst cen v průběhu času. Pokud nebyla použita skutečná inflace dané země, výpočet vychází ze stejné sazby v každém roce; skutečná inflace se rok od roku mění a ceny, které platíte, mohou růst rychleji i pomaleji než průměr.',
      moneyLabel: 'Částky',
      moneyText: 'Na nejmenší jednotku měny. Stránka výsledky zaokrouhluje; tady jsou přesná čísla, ze kterých vycházejí. Malá částka, kterou tato jednotka nedokáže ukázat na dvě platné číslice, je uvedena na dvě platné číslice.',
      sheets: { answer: 'Odpověď', byYear: 'Po letech' },
      question: 'Otázka',
      country: 'Historie inflace',
      result: 'Výsledek',
      realRate: 'Kupní síla, % ročně',
      inWords: 'Slovy',
      years: 'Použité roky',
      source: 'Zdroj',
      sourceText: 'Světová banka, ukazatel FP.CPI.TOTL.ZG, „Inflation, consumer prices (annual %)“, CC BY 4.0.',
      monthEnd: 'Koncový měsíc',
      monthRow: 'Poslední řádek je jeden měsíc podle měsíčního indexu spotřebitelských cen, ne průměr roku.',
      sourceTextMonthly: {
        bis: 'Měsíce po posledním celém roce: BIS, Consumer prices (měsíční index). Nejde o oficiální překlad BIS.',
        worldBank: 'Měsíce po posledním celém roce: Světová banka, Global Economic Monitor, „CPI Price, not seas. adj.“ (CPTOTNSXN), CC BY 4.0.',
      },
    },
    tabsLabel: 'Vyberte otázku',
    tabs: {
      buy: 'Co se za to koupí později?',
      cost: 'Kolik to bude stát později?',
      past: 'Kolik je dnes stará částka?',
      keep: 'Drží krok?',
    },
    questions: {
      buy: 'Co by si za částku šlo koupit po několika letech inflace, v dnešních penězích?',
      cost: 'Kolik by mohlo později stát něco, co dnes stojí tolik, pokud ceny porostou dál?',
      past: 'Jakou hodnotu má dnes částka z minulosti při vámi zvolené sazbě?',
      pastCountry: 'Jakou hodnotu má teď částka z minulosti v zemi {country} podle její zaznamenané inflace?',
      // The euro area is not a country, and takes its own sentence.
      pastEuroArea: 'Jakou hodnotu má teď částka z minulosti v eurozóně podle její zaznamenané inflace?',
      keep: 'Drží zvýšení platu nebo výnos z úspor krok s inflací?',
    },
    fields: {
      currency: 'Měna',
      amount: {
        buy: 'Částka',
        cost: 'Kolik to stojí dnes',
        past: 'Částka tehdy',
        keep: 'Částka dnes',
      },
      amountError: 'Zadejte částku od 0 do {max}, nejvýše se dvěma desetinnými místy.',
      rate: 'Inflace, % ročně',
      rateHint: '{min} až {max}, nejvýše dvě desetinná místa',
      rateError: 'Zadejte sazbu od {min} do {max}, nejvýše se dvěma desetinnými místy.',
      years: {
        buy: 'Počet let od dneška',
        cost: 'Počet let od dneška',
        past: 'Před kolika lety',
        keep: 'Počet let',
      },
      yearsHint: '{min} až {max}',
      yearsError: 'Zadejte celý počet let od {min} do {max}.',
      growth: 'Zvýšení nebo výnos, % ročně',
      growthHint: 'Může být záporné, při snížení platu nebo ztrátě',
      growthError: 'Zadejte sazbu od {min} do {max}, nejvýše se dvěma desetinnými místy.',
      from: 'Počáteční rok',
      fromHint: 'Nejvýše {last}, poslední rok s číslem.',
    },
    history: {
      label: 'Historie inflace, pro souvislosti',
      hint: 'Volitelné. Ukazuje minulou inflaci dané země; odpověď ji používá jen v záložce „Kolik je dnes stará částka?“, nebo pokud použijete její průměr.',
      none: 'Žádná země',
      euroArea: 'Eurozóna',
      loading: 'Načítání historie…',
      error: 'Historii se nepodařilo načíst. Kalkulačka dál funguje se zadanou sazbou.',
      chartLabel: 'Roční inflace, {country}, {first} až {last}. Nejvyšší {high} v roce {highYear}, nejnižší {low} v roce {lowYear}.',
      chartLabelEuroArea: 'Roční inflace, eurozóna, {first} až {last}. Nejvyšší {high} v roce {highYear}, nejnižší {low} v roce {lowYear}.',
      average: '{country}, {first} až {last}: v průměru zhruba {average} ročně.',
      averageGaps: '{country}, nejnovější roky s dostupným číslem (počet: {count}, období: {first} až {last}): v průměru zhruba {average} ročně.',
      averageNote:
        'Geometrický průměr: stálá sazba, která by měla stejný celkový účinek. Je to historie, ne prognóza.',
      coverage: 'Čísla pokrývají roky {first} až {last}.',
      gaps: 'Bez čísla: {years}.',
      gapStart: '„Kolik je dnes stará částka?“ nezačíná dřív než v roce {start}. Číslo každého roku je změna oproti roku předchozímu, takže počáteční rok číslo nepotřebuje, každý další rok ale ano.',
      use: 'Použít tento průměr jako sazbu',
      useOutside: 'Tento průměr je mimo rozsah {min} až {max} %, který pole sazby přijímá, takže ho nelze použít jako sazbu.',
      currencyOther:
        'Částky zůstávají v měně {currency}: vlastní měna země {country} mezi měnami tohoto nástroje není. Historie je vyjádřena v procentech, takže odpověď ukazuje, o kolik tam vzrostly ceny, ne částku ve vlastní měně země {country}.',
      capped: 'Sloupce nad {cap} jsou nahoře oříznuté.',
      legendRecent: 'Roky v průměru',
      legendOlder: 'Dřívější roky',
      tableSummary: 'Zobrazit roční čísla',
      tableCaption: 'Roční inflace, {country}',
      tableCaptionEuroArea: 'Roční inflace, eurozóna',
      tableYear: 'Rok',
      tableRate: 'Inflace',
      tableNone: 'Bez čísla',
      rangeJoin: ', ',
      range: '{first} až {last}',
    },
    results: {
      heading: 'Odpověď',
      years: { one: '1 rok', few: '{n} roky', other: '{n} let' },
      buy: 'Pokud bude inflace v průměru {rate} ročně, bude mít {amount} za {years} stejnou kupní sílu jako dnes {result}.',
      cost: 'Pokud budou ceny růst v průměru o {rate} ročně, bude něco, co dnes stojí {amount}, za {years} stát {result}.',
      past: 'Pokud byla inflace v průměru {rate} ročně, odpovídá {amount} z doby o {years} dříve dnešní částce {result}.',
      pastCountry: 'V zemi {country} měla částka {amount} při průměrných cenách roku {from} stejnou kupní sílu jako {result} při průměrných cenách roku {to}.',
      pastEuroArea: 'V eurozóně měla částka {amount} při průměrných cenách roku {from} stejnou kupní sílu jako {result} při průměrných cenách roku {to}.',
      pastCountryOld: 'V zemi {country} měla částka {amount} v měně roku {from}, při průměrných cenách toho roku, stejnou kupní sílu jako {result} při průměrných cenách roku {to}.',
      pastCountryMonth: 'V zemi {country} měla částka {amount} při průměrných cenách roku {from} stejnou kupní sílu jako {result} při cenách {inMonth}.',
      pastEuroAreaMonth: 'V eurozóně měla částka {amount} při průměrných cenách roku {from} stejnou kupní sílu jako {result} při cenách {inMonth}.',
      pastCountryOldMonth: 'V zemi {country} měla částka {amount} v měně roku {from}, při průměrných cenách toho roku, stejnou kupní sílu jako {result} při cenách {inMonth}.',
      pastMonthRise: 'Ceny byly {inMonth} asi o {total} vyšší než v průměru roku {from}.',
      pastMonthFall: 'Ceny byly {inMonth} asi o {total} nižší než v průměru roku {from}.',
      pastMonthAverageRise: 'Od roku {from} do roku {to} rostly průměrně o {average} ročně.',
      pastMonthAverageFall: 'Od roku {from} do roku {to} klesaly průměrně o {average} ročně.',
      pastMonthFurtherRise: 'Ceny byly {inMonth} o {more} vyšší než v průměru roku {to}.',
      pastMonthFurtherFall: 'Ceny byly {inMonth} o {more} nižší než v průměru roku {to}.',
      pastMonthFlat: 'Ceny se {inMonth} lišily od průměru roku {year} o méně než {limit}.',
      pastMonthAverageFlat: 'Od roku {from} do roku {to} se měnily průměrně o méně než {limit} ročně.',
      quarterNote: 'U země {country} se v indexu během každého z posledních čtvrtletí opakuje stejná hodnota, takže uvedený měsíc může nést údaj za celé čtvrtletí.',
      joinNote: 'Tady se spojují dvě řady údajů: roční inflace podle Světové banky do roku {to} a poté {source}, pro krok od průměru roku {to} k poslednímu měsíci, pro který tu je údaj. Jediný měsíc zahrnuje sezonní výkyvy a může být později upraven. Měsíční hodnota indexu není oficiální roční mírou inflace.',
      monthlySource: {
        bis: 'měsíční index spotřebitelských cen, který zveřejňuje BIS',
        worldBank: 'měsíční index spotřebitelských cen Světové banky (Global Economic Monitor)',
      },
      latestYearNote: 'Rok {to} je poslední, pro který tu je údaj. Pozdější změny cen nejsou zahrnuty.',
      withheldMismatch: 'Pro zemi {country} se měsíční údaj nepřipojuje: měsíční index, který je tu k dispozici, se s touto roční řadou dostatečně neshoduje.',
      withheldIncomplete: 'Pro zemi {country} se měsíční údaj nepřipojuje: měsíčnímu indexu, který je tu k dispozici, chybějí měsíce potřebné pro spojení (celý rok {to} a roky, se kterými se porovnává), nebo nemá žádný měsíc po roce {to}.',
      withheldStale: 'Pro zemi {country} se měsíční údaj nepřipojuje: poslední měsíc měsíčního indexu, který je tu k dispozici, je starší než šest měsíců.',
      startCaveat: 'Výchozí částka se bere jako průměr roku {from}. Pokud byla vaše mzda nebo cena stanovena v konkrétním měsíci, mohly ceny od té doby vzrůst více nebo méně.',
      pastCountryRise: 'Za {years} vzrostly ceny celkem zhruba o {total}, v průměru o {average} ročně.',
      pastCountryFall: 'Za {years} klesly ceny celkem zhruba o {total}, v průměru o {average} ročně.',
      pastCountryRiseOneYear: 'Za ten jeden rok vzrostly ceny zhruba o {total}.',
      pastCountryFallOneYear: 'Za ten jeden rok klesly ceny zhruba o {total}.',
      pastCountryFlat: 'Za {years} se ceny celkem změnily o méně než {limit}.',
      pastCountryFlatOneYear: 'Za ten jeden rok se ceny změnily o méně než {limit}.',
      currencyChanged: 'V zemi {country} se v roce {year} změnila měna v poměru {ratio} : 1 (stará měna k nové). Tato odpověď bere zadanou částku jako částku v měně roku {from} a výsledek uvádí v dnešní měně. Pokud je zadaná částka už v dnešní měně, odpověď je {unconverted}.',
      currencyChangedUp: 'V zemi {country} se v roce {year} změnila měna v poměru 1 : {ratio} (stará měna k nové). Tato odpověď bere zadanou částku jako částku v měně roku {from} a výsledek uvádí v dnešní měně. Pokud je zadaná částka už v dnešní měně, odpověď je {unconverted}.',
      currencyChangedMore: 'V zemi {country} se po roce {from} měna změnila víckrát ({years}), celkem v poměru {ratio} : 1 (měna roku {from} k dnešní měně). Tato odpověď bere zadanou částku jako částku v měně roku {from} a výsledek uvádí v dnešní měně. Pokud je zadaná částka už v dnešní měně, odpověď je {unconverted}.',
      changedOn: '{day}. {month} {year}',
      changedIn: 'v {month} {year}',
      changedDuring: 'v průběhu roku {year}',
      monthsWithDay: ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'],
      monthsAlone: ['lednu', 'únoru', 'březnu', 'dubnu', 'květnu', 'červnu', 'červenci', 'srpnu', 'září', 'říjnu', 'listopadu', 'prosinci'],
      monthsName: ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'],
      mixedYear: 'V zemi {country} se {changeDate} změnila měna v poměru {ratio} : 1 (stará měna k nové). Tato odpověď bere zadanou částku jako částku v měně, kterou zavedla tato změna v roce {year}. Pokud byla zadaná částka v měně platné před touto změnou, odpověď je {oldResult}. Cenový údaj za rok {year} je průměr za celý rok, takže pro částku z jednoho měsíce je odpověď jen přibližná.',
      // The same, for a change that made more units, not fewer (one pound became two dollars).
      mixedYearUp: 'V zemi {country} se {changeDate} změnila měna v poměru 1 : {ratio} (stará měna k nové). Tato odpověď bere zadanou částku jako částku v měně, kterou zavedla tato změna v roce {year}. Pokud byla zadaná částka v měně platné před touto změnou, odpověď je {oldResult}. Cenový údaj za rok {year} je průměr za celý rok, takže pro částku z jednoho měsíce je odpověď jen přibližná.',
      mixedYearBefore: 'Ke změně došlo {changeDate} a cenový údaj za rok {year} je průměr za celý rok, takže pro částku z jednoho měsíce je odpověď jen přibližná.',
      euroBefore1999: 'V roce {from} euro ještě neexistovalo. Pro toto srovnání bere kalkulačka zadané číslo jako částku bez měny a používá údaje Světové banky o inflaci v eurozóně. Nepřevádí částku ve staré měně některé země. Pro takový převod zvolte členskou zemi.',
      euro1999to2001: 'V roce {from} euro existovalo pro účetnictví a elektronické platby; eurobankovky a euromince se dostaly do oběhu v roce 2002. Pro toto srovnání bere kalkulačka zadané číslo jako částku bez měny a používá údaje Světové banky o inflaci v eurozóně. Nepřevádí částku ve staré měně některé země. Pro takový převod zvolte členskou zemi.',
      keepMore: 'Při roční míře zvýšení platu nebo výnosu z úspor {growth} a průměrné inflaci {rate} roste kupní síla zhruba o {real} ročně.',
      keepLess: 'Při roční míře zvýšení platu nebo výnosu z úspor {growth} a průměrné inflaci {rate} klesá kupní síla zhruba o {real} ročně.',
      keepSame: 'Při roční míře zvýšení platu nebo výnosu z úspor {growth} a průměrné inflaci {rate} zůstává kupní síla zhruba stejná.',
      keepAfter: 'Za {years} bude mít částka {amount}, která roste o {growth} ročně, stejnou kupní sílu jako dnes {result}.',
      keepExact:
        'Přesný výpočet: (1 + {growth}) ÷ (1 + {rate}) − 1. Odečíst jednu sazbu od druhé ({shortcut}) je běžná zkratka, která je při nízkých sazbách blízko přesnému výsledku, ale při vysokých sazbách se výrazně rozchází.',
      keepHeadline: '{real} ročně',
      about: 'zhruba {amount}',
      moreThan: 'více než {amount}',
      lessThan: 'méně než {amount}',
      bandLabel: 'Co když se inflace změní až o\u00A0jeden procentní bod?',
      bandItem: 'Při {rate} ročně {result}.',
      bandKeep: 'Při inflaci {rate} vychází {real} ročně.',
      method: 'Počítáno složeně jednou ročně, každý rok stejnou sazbou. Scénář, ne prognóza.',
      methodHistory: 'Počítáno rok po roku se skutečnou hodnotou za každý rok. Historie, ne prognóza.',
      fix: 'Opravte zvýrazněná pole a uvidíte odpověď.',
      announce: 'Aktualizovaná odpověď: {headline}. {sentence}',
    },
    chart: {
      title: {
        buy: 'Co si za {amount} koupíte v každém roce, v dnešních penězích',
        cost: 'Kolik bude z {amount} v každém roce',
        past: 'Jakou hodnotu má {amount} v každém dalším roce',
        keep: 'Co si za {amount} koupíte v každém roce, v dnešních penězích',
      },
      axis: {
        buy: 'Roky od dneška',
        cost: 'Roky od dneška',
        past: 'Roky od té doby',
        keep: 'Roky od dneška',
        pastCountry: 'Rok',
      },
      desc: 'Spojnicový graf. Začíná na {start} ({from}) a končí na {end} ({to}).',
      descMonth: 'Spojnicový graf. Začíná na {start} ({from}) a končí {inMonth} na {end}.',
      yearsFrom: 'rok {n}',
      tooLarge: 'Při této sazbě jsou částky příliš velké na vykreslení.',
      legendYear: 'Průměr roku',
      legendMonth: 'Jeden měsíc, poslední s údajem: {month} {year}',
    },
    actions: {
      copy: 'Kopírovat odkaz na tento výpočet',
      copied: 'Odkaz zkopírován',
      copyPrompt: 'Zkopírujte tento odkaz:',
      copiedBar: 'Odkaz zkopírován. Obsahuje zadaná čísla. Můžete ho zkopírovat i\u00a0odsud:',
      shareUrlAria: 'Odkaz na tento výpočet',
      shareStatus: 'Odkaz zkopírován do schránky.',
      reset: 'Obnovit výchozí',
      resetSaid: 'Obnovena ukázková čísla.',
    },
  },
};

/** Marathi. Vocabulary from docs/i18n/mr-glossary.md. */
export const inflationMr: typeof inflationEn = {
  meta: {
    title: 'महागाई कॅल्क्युलेटर (Inflation Calculator) | nidhi',
    description: 'मोफत महागाई कॅल्क्युलेटर: अनेक वर्षांच्या महागाईनंतर पैशात काय मिळते, एखादी किंमत पुढे किती होऊ शकते, आणि देशनिहाय इतिहास. तुमच्या ब्राउझरमध्ये चालतो.',
  },
  schema: {
    name: 'nidhi महागाई कॅल्क्युलेटर',
    alternateNames: [
      'nidhi क्रयशक्ती कॅल्क्युलेटर',
      'nidhi वास्तविक परतावा कॅल्क्युलेटर',
    ],
    operatingSystem: 'कोणतेही (वेब ब्राउझर)',
    browserRequirements: 'JavaScript आवश्यक. आधुनिक ब्राउझर.',
    featureList: [
      'अनेक वर्षांच्या महागाईनंतर एखाद्या रकमेत आजच्या पैशांच्या हिशेबात काय मिळते',
      'अनेक वर्षांच्या महागाईनंतर एखादी किंमत किती होते',
      'भूतकाळातील रकमेचे आजचे मूल्य, तुम्ही निवडलेल्या दराने किंवा देशाच्या प्रत्यक्ष वार्षिक महागाईनुसार',
      'पगारवाढ किंवा बचतीवरील परतावा महागाईच्या बरोबरीने जातो का, नेमक्या वास्तविक दरासह',
      'महागाईचा दर तुम्ही निवडता तेव्हा जवळच्या दरांशी तुलना करा',
      '{countries} देश आणि युरो क्षेत्र यांचा वार्षिक महागाईचा इतिहास, World Bank कडून',
      '{joinedAll} देशांसाठी सर्वात अलीकडच्या महिन्यापर्यंतची उत्तरे, BIS किंवा World Bank च्या मासिक ग्राहक किंमत निर्देशांकावरून',
      'दरवर्षी {minRate} ते {maxRate}% पर्यंतचे दर, म्हणजे अतिमहागाईही दाखवता येते',
      '38 चलनांमध्ये निकाल',
      'कोणत्याही हिशेबाची शेअर करता येणारी लिंक',
    ],
  },
  page: {
    useCases: [
      "काही वर्षांपूर्वीच्या पगारातून आज तेवढेच विकत घेण्यासाठी तो आज किती असायला हवा, हे एखाद्या देशाच्या नोंदलेल्या महागाईवरून पाहणे, पगारवाढीबद्दल बोलण्याआधी.",
      "वर्षांपूर्वीची एखादी रक्कम आज किती आहे हे पाहणे, जसे जुने भाडे किंवा पहिला पगार.",
      "अनेक वर्षांनंतरच्या उद्दिष्टाची किंमत तुम्ही निवडलेल्या दराने काढणे. उदाहरणार्थ, शिक्षणाचे शुल्क सर्वसाधारण किमतींपेक्षा जलद किंवा हळू वाढू शकते.",
    ],
    plannerPoints: [
      "गृहीत धरलेल्यापेक्षा जास्त महागाईचा तुमच्या संपूर्ण योजनेवर काय परिणाम होतो, ते तो दाखवेल.",
      "एका चलनात किंवा अनेक चलनांत पुढचा हिशेब असेल, आणि महागाई गृहीतकांमध्ये स्क्रीनवर दिसेल.",
    ],
    breadcrumb: {
      home: 'मुख्यपृष्ठ',
      freeTools: 'मोफत साधने',
      this: 'महागाई कॅल्क्युलेटर',
    },
    title: 'महागाई कॅल्क्युलेटर (Inflation Calculator): काळानुसार पैशात काय मिळते',
    lead: {
      before: 'वर्षानुवर्षे महागाई एखाद्या रकमेचे काय करते ते पाहा',
      wide: ', पुढच्या किंवा मागच्या काळासाठी, तुम्ही निवडलेल्या दराने किंवा देशाच्या प्रत्यक्ष इतिहासानुसार. तुम्ही निवडलेल्या दरासाठी, निकालाची तुलना जास्तीत जास्त एक टक्के बिंदू (percentage\u00A0point) अंतरावरील जवळच्या दरांशी करता येते. ही परिदृश्ये (scenarios) भविष्यातील किमतींचे भाकीत करू शकत नाहीत',
      after: '. सगळे तुमच्या ब्राउझरमध्ये चालते; तुम्ही लिहिलेले काहीही कुठेही पाठवले जात नाही.',
    },
    notes: {
      heading: 'उत्तर कसे वाचायचे',
      items: {
        steady: {
          lead: 'एकच दर, प्रत्येक वर्षी.',
          rest: ' तुम्ही लिहिलेला दर साधन वर्षातून एकदा लावते. प्रत्यक्ष किमती असमानपणे वाढतात: काही वर्षी उसळी घेतात, काही वर्षी घसरतात, आणि दशकाची सरासरी हे दोन्ही लपवते.',
        },
        personal: {
          lead: 'राष्ट्रीय महागाई ही सरासरी असते.',
          rest: ' ती वस्तू व सेवांच्या अशा टोपलीवर मोजली जाते जी सांख्यिकी कार्यालय एका सर्वसाधारण घराचे प्रतिनिधित्व करण्यासाठी निवडते. तुमचे भाडे, शाळेची फी किंवा औषधे त्या टोपलीपेक्षा वेगाने महाग होत असतील, तर तुमची स्वतःची महागाई जास्त आहे; तुमचा बहुतेक खर्च स्वस्त झालेल्या गोष्टींवर होत असेल, तर ती कमी आहे.',
        },
        history: {
          lead: 'इतिहास म्हणजे भाकीत नाही.',
          rest: ' एखाद्या देशाची मागची दहा वर्षे त्याच्या पुढच्या दहा वर्षांबद्दल फारसे काही सांगत नाहीत. काही वर्षांतच महागाई दोन्ही दिशांनी झपाट्याने बदलल्याचे अनेकदा झाले आहे.',
        },
      },
      lesson: {
        before: 'या साधनामागची कल्पना, सोडवलेल्या उदाहरणांसह: ',
        after: '.',
      },
    },
    source: {
      heading: 'इतिहास कुठून येतो',
      before: 'देशनिहाय वार्षिक ग्राहक किंमत महागाई, ',
      link: 'World Bank',
      after: ' कडून (निर्देशक FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”), CC BY 4.0 परवान्याखाली. World Bank ने हे आकडे शेवटचे {updated} रोजी अपडेट केले. nidhi त्यांची प्रत ठेवते आणि दर महिन्याला नवीन आकडे तपासते, त्यामुळे तुमचा ब्राउझर इतिहास nidhi.today वरून घेतो आणि World Bank शी कधीच संपर्क साधत नाही. युरो क्षेत्राचा आकडा संपूर्ण युरो क्षेत्रासाठी आहे. आकडे सुधारले जाऊ शकतात, आणि काही देशांच्या काही वर्षांचा आकडा नसतो किंवा नोंद उशिरा सुरू होते.',
    },
    sourceMonthly: {
      before: '{joined} देशांसाठी, देशाच्या इतिहासावरून काढलेले उत्तर आकडा असलेल्या सर्वात अलीकडच्या महिन्यापर्यंत जाते. त्यासाठी मासिक ग्राहक किंमत निर्देशांकाचा स्रोत: ',
      link: 'BIS',
      after:
        ' (Bank for International Settlements, “Consumer prices”). हे आकडे {fetched} रोजी घेतले. या निर्देशांकाचे स्वतःचे वार्षिक बदल World Bank च्या आकड्यांशी जुळतात तिथेच, किंवा भारताच्या एका वर्षासाठी (2025), जिथे फरक निर्देशांकात नसून वार्षिक आकड्यात असल्याचे आढळले आहे, महिने जोडले जातात; इतर देशांत उत्तर शेवटच्या पूर्ण वर्षावर थांबते, आणि तसे सांगितले जाते. BIS या साधनाला पाठिंबा देत नाही आणि आपल्या आकडेवारीची कोणतीही हमी देत नाही. हे BIS चे अधिकृत भाषांतर नाही. तुमचा ब्राउझर हे आकडेही nidhi.today वरूनच घेतो आणि BIS शी कधीही संपर्क करत नाही.',
    },
    sourceMonthlyWorldBank: {
      before: 'आणखी {joinedWorldBank} देशांसाठी महिन्यांचे आकडे World Bank च्या स्वतःच्या डेटाबेसमधून येतात: ',
      after:
        ' (“CPI Price, not seas. adj.”, निर्देशक CPTOTNSXN), CC BY 4.0 परवान्याखाली; World Bank ने तो शेवटचा {monthlyUpdated} रोजी अद्ययावत केला. जिथे BIS कडे जुळणारा निर्देशांक नाही तिथे, त्याच नियमाने, तो वापरला जातो, आणि इतर आकड्यांप्रमाणे तोही nidhi.today वरूनच येतो. ज्या देशाचा सर्वात अलीकडचा महिना सहा महिन्यांपेक्षा जुना आहे, त्याचे उत्तर वार्षिकच राहते.',
    },
    faq: {
      heading: 'वारंवार विचारले जाणारे प्रश्न',
      items: [
        {
          q: 'उत्तराचा अर्थ काय?',
          a: 'ते एक परिदृश्य मांडते: तुम्ही निवडलेल्या वर्षांत, दरवर्षी तुम्ही लिहिलेल्या दराने किमती वाढतात. “पुढे यात काय मिळेल?” एखाद्या रकमेत भविष्यात काय मिळू शकेल ते आजच्या पैशांच्या हिशेबात दाखवते. “पुढे याची किंमत किती होईल?” एखादी किंमत पुढे नेते. “जुनी रक्कम आज किती?” जुनी रक्कम आजच्या पातळीवर आणते. “महागाईच्या बरोबरीने जाते का?” पगारवाढ किंवा बचतीवरील परताव्याची महागाईशी तुलना करते. उत्तरे पूर्णांकित असतात आणि “सुमारे” म्हणतात, कारण दर हे गृहीतक आहे, मोजमाप नाही.',
        },
        {
          q: 'जवळच्या महागाई दरांशी तुलना का करावी?',
          a: 'पुढच्या दहा वर्षांत महागाईची सरासरी किती असेल हे कोणालाच माहीत नसते. तुम्ही दर निवडता तेव्हा कॅल्क्युलेटर जास्तीत जास्त एक टक्के बिंदू अंतरावरील जवळच्या दरांवर काय होते तेही दाखवतो. हे दर 0%\u00A0च्या खाली किंवा भरता येणाऱ्या सर्वोच्च दराच्या वर जात नाहीत. दीर्घ काळात एक बिंदूही मोठा फरक करतो, त्यामुळे एकच आकडा प्रत्यक्षापेक्षा जास्त निश्चित वाटू शकतो.',
        },
        {
          q: 'राष्ट्रीय महागाई आणि माझी महागाई एकच असते का?',
          a: 'तसे असेलच असे नाही. राष्ट्रीय महागाई एका सर्वसाधारण घराचे प्रतिनिधित्व करण्यासाठी निवडलेल्या वस्तू व सेवांच्या टोपलीची किंमत मोजते. तुमचा स्वतःचा खर्च वेगळा असतो: तुम्ही भाड्याने राहता की स्वतःच्या घरात, कुठे राहता, तुमचे वय, तुम्ही शाळेची फी किंवा काळजीचा खर्च भरता का. अनेक सांख्यिकी कार्यालये प्रकारानुसार महागाई प्रसिद्ध करतात (अन्न, घर, वाहतूक, आरोग्य), त्यावरून तुमचे सर्वात मोठे खर्च मुख्य आकड्यापेक्षा वेगाने वाढले की हळू, हे दिसू शकते. काही लोक हे किती महत्त्वाचे आहे हे पाहण्यासाठी राष्ट्रीय दरापेक्षा एक-दोन बिंदू जास्त किंवा कमी दर वापरून पाहतात.',
        },
        {
          q: 'इतिहास कुठून येतो, आणि तो किती अलीकडचा आहे?',
          a: 'World Bank च्या World Development Indicators मधून: “Inflation, consumer prices (annual %)” (निर्देशक FP.CPI.TOTL.ZG), CC BY 4.0 परवान्याखाली, ज्यात राष्ट्रीय सांख्यिकी कार्यालये आणि IMF प्रसिद्ध करत असलेले आकडे एकत्र केलेले असतात. World Bank ने ते शेवटचे {updated} रोजी अपडेट केले; nidhi दर महिन्याला नवीन आकडे तपासते. बहुतेक देशांसाठी सर्वात अलीकडचे वर्ष म्हणजे शेवटचे पूर्ण कॅलेंडर वर्ष असते, काही देश मागे असतात, आणि काहींच्या काही वर्षांचा आकडा नसतो. साधन प्रत्येक देशाची व्याप्ती दाखवते आणि रिकामी जागा कधीच अंदाजाने भरत नाही: “जुनी रक्कम आज किती?” अशा वर्षाच्या आधी सुरू होत नाही ज्याच्या लगेच नंतरपासून सर्वात अलीकडच्या वर्षापर्यंत नोंद अखंड आहे, कारण प्रत्येक वर्षाचा आकडा हा आधीच्या वर्षाच्या तुलनेतला बदल असतो. {joinedAll} देशांसाठी, देशाच्या इतिहासावरून काढलेले उत्तर एक पाऊल पुढे जाते: एखाद्या मासिक ग्राहक किंमत निर्देशांकातील सर्वात अलीकडच्या महिन्यापर्यंत. हा निर्देशांक BIS (Bank for International Settlements) ने प्रकाशित केलेला असतो, किंवा तो जुळत नाही तिथे World Bank चा स्वतःचा मासिक निर्देशांक; दोन्हींचे आकडे {fetched} रोजी घेतले. उत्तरात महिना दिलेला असतो आणि कोणते आकडे जोडले आहेत हेही सांगितलेले असते. निर्देशांकाचे वार्षिक बदल World Bank च्या वार्षिक आकड्यांशी जुळतात तिथेच, किंवा भारताच्या एका वर्षासाठी (2025), जिथे फरक निर्देशांकात नसून वार्षिक आकड्यात असल्याचे आढळले आहे, आणि त्याचा सर्वात अलीकडचा महिना सहा महिन्यांपेक्षा जुना नसेल तोपर्यंतच, हे पाऊल घेतले जाते.',
        },
        {
          q: 'दर {maxRate}% पर्यंत का जाऊ शकतो?',
          a: 'कारण असे घडले आहे. अतिमहागाई, ज्याची व्याख्या अनेकदा दरमहा 50% पेक्षा जास्त किंमतवाढ अशी केली जाते, आज हयात असलेल्या लोकांच्या आठवणीत अनेक देशांत आली आहे, आणि World Bank च्या स्वतःच्या डेटामध्ये हजारो टक्क्यांचे वार्षिक दर दिसतात. 20% वर मर्यादा असलेले साधन त्या वर्षांनी बचतीचे काय केले हे दाखवू शकले नसते. अशा दरांवर उत्तरे इतकी मोठी किंवा इतकी लहान होतात की साधन प्रत्येक अंक छापण्याऐवजी “पेक्षा जास्त” किंवा “पेक्षा कमी” असे सांगते.',
        },
        {
          q: 'वास्तविक दर म्हणजे फक्त पगारवाढ वजा महागाई का नाही?',
          a: 'कारण दोन्ही चक्रवाढीने (compounding) वाढतात. क्रयशक्ती (purchasing power) दरवर्षी (1 + पगारवाढ) ÷ (1 + महागाई), वजा एक, इतकी वाढते. 5% पगारवाढ आणि 3% महागाई असेल तर ते दरवर्षी सुमारे 1.94% होते, 2% नाही. कमी दरांवर वजाबाकीचा सोपा मार्ग जवळपास बरोबर येतो; जास्त महागाईत तो खूप चुकतो: 100% महागाईसोबत 110% पगारवाढ झाली तर क्रयशक्ती 10% नाही, तर 5% वाढते.',
        },
        {
          q: 'माझा डेटा कुठे पाठवला जातो का?',
          a: 'नाही. हिशेब तुमच्या ब्राउझरमध्ये होतात, आणि तुम्ही लिहिलेल्या रकमा, दर आणि वर्षे nidhi ला किंवा इतर कोणालाही पाठवली जात नाहीत. देश निवडल्यावर त्याचा इतिहास nidhi.today या साइटवरूनच येतो, World Bank किंवा BIS कडून कधीच नाही. साधन वापरताना पानाच्या पत्त्यात काहीही जात नाही. तुम्ही “{copyLink}” दाबता तेव्हा तुमची मूल्ये लिंकमध्ये # चिन्हानंतर जातात, पत्त्याचा हा भाग ब्राउझर कधीच सर्व्हरकडे पाठवत नाहीत, आणि वापराचे विश्लेषण सुरू होण्यापूर्वी पान ती पत्त्याच्या पट्टीतून काढून टाकते. वापराचे विश्लेषण तुम्ही कोणता प्रश्न, चलन आणि देश निवडता याची नोंद करते, आकड्यांची कधीच नाही.',
        },
        {
          q: 'हा आर्थिक सल्ला आहे का?',
          a: 'नाही. तुम्ही निवडलेला दर काळाच्या ओघात एखाद्या रकमेचे काय करतो ते हे दाखवते. महागाई किती असेल, किंवा तुम्ही तुमच्या पैशांचे काय करावे, हे ते सांगू शकत नाही.',
        },
      ],
    },
    related: {
      heading: 'आणखी वाचा',
      cards: {
        'purchasing-power': {
          kicker: 'या साधनामागची कल्पना',
          title: 'क्रयशक्ती',
          desc: 'किमती वाढल्यावर त्याच पैशात कमी का मिळते, आणि वास्तविक परतावा कसा काढायचा.',
        },
        'saving-vs-investing': {
          kicker: 'पुढची पायरी',
          title: 'बचत विरुद्ध गुंतवणूक',
          desc: 'रोख रक्कम कुठे बसते, गुंतवणूक कुठे बसते, आणि महागाई प्रत्येकाचे काय करते.',
        },
        'why-your-euro-buys-more-in-some-countries': {
          kicker: 'सीमेपलीकडे',
          title: 'परदेशात पैशात काय मिळते',
          desc: 'विनिमय दर विरुद्ध क्रयशक्ती: त्याच रकमेत काही देशांत जास्त का मिळते.',
        },
      },
    },
  },
  island: {
    currencies: currenciesMr,
    formLabel: 'महागाई कॅल्क्युलेटर',
    example: 'उदाहरणाचे आकडे. त्यांच्या जागी तुमचे आकडे भरा.',
    export: {
      meaning: 'महागाई म्हणजे काळानुसार किमती वाढणे. एखाद्या देशाची प्रत्यक्ष महागाई वापरली नसेल, तर हे आकडे दरवर्षी एकच दर धरतात; प्रत्यक्ष महागाई वर्षागणिक बदलते, आणि तुम्ही भरता त्या किमती सरासरीपेक्षा जलद किंवा हळू वाढू शकतात.',
      moneyLabel: 'रक्कम',
      moneyText: 'चलनाच्या सर्वात लहान एककापर्यंत. पान आपले निकाल जवळच्या आकड्यापर्यंत आणून दाखवते; हे त्यामागचे नेमके आकडे आहेत. जी लहान रक्कम त्या एककात दोन सार्थक अंकांपर्यंत दाखवता येत नाही, ती दोन सार्थक अंकांपर्यंत दिली आहे.',
      sheets: { answer: 'उत्तर', byYear: 'दरवर्षी' },
      question: 'प्रश्न',
      country: 'महागाईचा इतिहास',
      result: 'निकाल',
      realRate: 'क्रयशक्ती, % दरवर्षी',
      inWords: 'शब्दांत',
      years: 'वापरलेली वर्षे',
      source: 'स्रोत',
      sourceText: 'World Bank, निर्देशक FP.CPI.TOTL.ZG, “Inflation, consumer prices (annual %)”, CC BY 4.0.',
      monthEnd: 'शेवटचा महिना',
      monthRow: 'शेवटची ओळ एका महिन्याची आहे, मासिक ग्राहक किंमत निर्देशांकातून; ती वर्षाची सरासरी नाही.',
      sourceTextMonthly: {
        bis: 'शेवटच्या पूर्ण वर्षानंतरचे महिने: BIS, Consumer prices (मासिक निर्देशांक). हे BIS चे अधिकृत भाषांतर नाही.',
        worldBank: 'शेवटच्या पूर्ण वर्षानंतरचे महिने: World Bank, Global Economic Monitor, “CPI Price, not seas. adj.” (CPTOTNSXN), CC BY 4.0.',
      },
    },
    tabsLabel: 'प्रश्न निवडा',
    tabs: {
      buy: 'पुढे यात काय मिळेल?',
      cost: 'पुढे याची किंमत किती होईल?',
      past: 'जुनी रक्कम आज किती?',
      keep: 'महागाईच्या बरोबरीने जाते का?',
    },
    questions: {
      buy: 'काही वर्षांच्या महागाईनंतर एखाद्या रकमेत, आजच्या पैशांच्या हिशेबात, काय मिळू शकेल?',
      cost: 'किमती वाढत राहिल्या, तर आज इतकी किंमत असलेली वस्तू पुढे किती महाग होऊ शकेल?',
      past: 'तुम्ही निवडलेल्या दराने, भूतकाळातील एखाद्या रकमेचे आज मूल्य किती?',
      pastCountry: '{country} च्या नोंदवलेल्या महागाईनुसार, भूतकाळातील एखाद्या रकमेचे तिथे आता मूल्य किती?',
      // The euro area is not a country, and takes its own sentence.
      pastEuroArea: 'युरो क्षेत्राच्या नोंदवलेल्या महागाईनुसार, भूतकाळातील एखाद्या रकमेचे तिथे आता मूल्य किती?',
      keep: 'पगारवाढ किंवा बचतीवरील परतावा महागाईच्या बरोबरीने जातो का?',
    },
    fields: {
      currency: 'चलन',
      amount: {
        buy: 'रक्कम',
        cost: 'आजची किंमत',
        past: 'तेव्हाची रक्कम',
        keep: 'आजची रक्कम',
      },
      amountError: '0 ते {max} दरम्यानची रक्कम भरा, जास्तीत जास्त दोन दशांश स्थानांपर्यंत.',
      rate: 'महागाई, दरवर्षी %',
      rateHint: '{min} ते {max}, जास्तीत जास्त दोन दशांश स्थानांपर्यंत',
      rateError: '{min} ते {max} दरम्यानचा दर भरा, जास्तीत जास्त दोन दशांश स्थानांपर्यंत.',
      years: {
        buy: 'आजपासून किती वर्षे',
        cost: 'आजपासून किती वर्षे',
        past: 'किती वर्षांपूर्वी',
        keep: 'वर्षे',
      },
      yearsHint: '{min} ते {max}',
      yearsError: '{min} ते {max} दरम्यान वर्षांची पूर्ण संख्या भरा.',
      growth: 'पगारवाढ किंवा परतावा, दरवर्षी %',
      growthHint: 'पगारकपात किंवा तोटा असेल तर उणे असू शकतो',
      growthError: '{min} ते {max} दरम्यानचा दर भरा, जास्तीत जास्त दोन दशांश स्थानांपर्यंत.',
      from: 'सुरुवातीचे वर्ष',
      fromHint: '{last} पर्यंत, आकडा असलेले सर्वात अलीकडचे वर्ष.',
    },
    history: {
      label: 'संदर्भासाठी महागाईचा इतिहास',
      hint: 'ऐच्छिक. एखाद्या देशाची मागची महागाई दाखवते; उत्तर ती फक्त “जुनी रक्कम आज किती?” मध्ये, किंवा तुम्ही तिची सरासरी वापरली तरच वापरते.',
      none: 'कोणताही देश नाही',
      euroArea: 'युरो क्षेत्र',
      loading: 'इतिहास लोड होत आहे…',
      error: 'इतिहास लोड होऊ शकला नाही. तुम्ही लिहिलेल्या दराने कॅल्क्युलेटर तरीही चालतो.',
      chartLabel: '{country} मधील वार्षिक महागाई, {first} ते {last}. सर्वाधिक {high}, {highYear} मध्ये; सर्वात कमी {low}, {lowYear} मध्ये.',
      chartLabelEuroArea: 'युरो क्षेत्रातील वार्षिक महागाई, {first} ते {last}. सर्वाधिक {high}, {highYear} मध्ये; सर्वात कमी {low}, {lowYear} मध्ये.',
      average: '{country}, {first} ते {last}: सरासरी दरवर्षी सुमारे {average}.',
      averageGaps: '{country}, आकडा असलेली सर्वात अलीकडची {count} वर्षे ({first} ते {last}): सरासरी दरवर्षी सुमारे {average}.',
      averageNote: 'भूमितीय सरासरी (geometric average): एकूण परिणाम तेवढाच देणारा स्थिर दर. हा इतिहास आहे, भाकीत नाही.',
      coverage: 'आकडे {first} ते {last} पर्यंतचे आहेत.',
      gaps: '{years} साठी आकडा नाही.',
      gapStart: '“जुनी रक्कम आज किती?” {start} च्या आधीपासून सुरू होत नाही. प्रत्येक वर्षाचा आकडा हा आधीच्या वर्षाच्या तुलनेतला बदल असतो, त्यामुळे सुरुवातीच्या वर्षाला आकडा लागत नाही, पण त्यानंतरच्या प्रत्येक वर्षाला लागतो.',
      use: 'ही सरासरी दर म्हणून वापरा',
      useOutside: 'ही सरासरी दराच्या रकान्यात चालणाऱ्या {min} ते {max}% च्या बाहेर आहे, त्यामुळे ती दर म्हणून वापरता येत नाही.',
      currencyOther: 'रकमा {currency} मध्येच राहतात: {country} चे स्वतःचे चलन या साधनाच्या चलनांमध्ये नाही. इतिहास टक्केवारीत असल्यामुळे उत्तर तिथे किमती किती वाढल्या ते दाखवते, {country} च्या स्वतःच्या चलनातील रक्कम नाही.',
      capped: '{cap} पेक्षा उंच स्तंभ वरच्या बाजूला कापलेले आहेत.',
      legendRecent: 'सरासरीतील वर्षे',
      legendOlder: 'आधीची वर्षे',
      tableSummary: 'वार्षिक आकडे दाखवा',
      tableCaption: '{country} मधील वार्षिक महागाई',
      tableCaptionEuroArea: 'युरो क्षेत्रातील वार्षिक महागाई',
      tableYear: 'वर्ष',
      tableRate: 'महागाई',
      tableNone: 'आकडा नाही',
      rangeJoin: ', ',
      range: '{first} ते {last}',
    },
    results: {
      heading: 'उत्तर',
      years: {
        one: '1 वर्ष',
        few: '{n} वर्षे',
        other: '{n} वर्षे',
      },
      buy: 'महागाईची सरासरी दरवर्षी {rate} राहिली, तर {years} उलटल्यावर {amount} मध्ये तेवढे मिळेल जेवढे आज {result} मध्ये मिळते.',
      cost: 'किमती सरासरी दरवर्षी {rate} वाढल्या, तर आज {amount} किंमत असलेली वस्तू {years} उलटल्यावर {result} ला मिळेल.',
      past: 'महागाईची सरासरी दरवर्षी {rate} राहिली असेल, तर {years} आधीच्या {amount} मध्ये तेवढे मिळत असे जेवढे आज {result} मध्ये मिळते.',
      pastCountry: '{country} मध्ये, {from} सालच्या सरासरी किमतींनुसार {amount} मध्ये तेवढे मिळत असे जेवढे {to} सालच्या सरासरी किमतींनुसार {result} मध्ये मिळत होते.',
      pastEuroArea: 'युरो क्षेत्रात, {from} सालच्या सरासरी किमतींनुसार {amount} मध्ये तेवढे मिळत असे जेवढे {to} सालच्या सरासरी किमतींनुसार {result} मध्ये मिळत होते.',
      pastCountryOld: '{country} मध्ये, {from} सालच्या चलनातील {amount} मध्ये, त्या वर्षाच्या सरासरी किमतींनुसार, तेवढे मिळत असे जेवढे {to} सालच्या सरासरी किमतींनुसार {result} मध्ये मिळत होते.',
      pastCountryMonth: '{country} मध्ये, {from} सालच्या सरासरी किमतींनुसार {amount} मध्ये तेवढे मिळत असे जेवढे {inMonth} असलेल्या किमतींनुसार {result} मध्ये मिळत होते.',
      pastEuroAreaMonth: 'युरो क्षेत्रात, {from} सालच्या सरासरी किमतींनुसार {amount} मध्ये तेवढे मिळत असे जेवढे {inMonth} असलेल्या किमतींनुसार {result} मध्ये मिळत होते.',
      pastCountryOldMonth: '{country} मध्ये, {from} सालच्या चलनातील {amount} मध्ये, त्या वर्षाच्या सरासरी किमतींनुसार, तेवढे मिळत असे जेवढे {inMonth} असलेल्या किमतींनुसार {result} मध्ये मिळत होते.',
      pastMonthRise: '{inMonth} किमती {from} सालच्या सरासरीपेक्षा सुमारे {total} जास्त होत्या.',
      pastMonthFall: '{inMonth} किमती {from} सालच्या सरासरीपेक्षा सुमारे {total} कमी होत्या.',
      pastMonthAverageRise: '{from} ते {to} या काळात त्या दरवर्षी सरासरी {average} वाढल्या.',
      pastMonthAverageFall: '{from} ते {to} या काळात त्या दरवर्षी सरासरी {average} घटल्या.',
      pastMonthFurtherRise: '{inMonth} किमती {to} सालच्या सरासरीपेक्षा {more} जास्त होत्या.',
      pastMonthFurtherFall: '{inMonth} किमती {to} सालच्या सरासरीपेक्षा {more} कमी होत्या.',
      pastMonthFlat: '{inMonth} किमती आणि {year} सालची सरासरी यांच्यात {limit} पेक्षा कमी फरक होता.',
      pastMonthAverageFlat: '{from} ते {to} या काळात त्या दरवर्षी सरासरी {limit} पेक्षा कमी बदलल्या.',
      quarterNote: '{country} च्या निर्देशांकात अलीकडच्या प्रत्येक तिमाहीत एकच मूल्य पुन्हा आले आहे, त्यामुळे इथे दिलेल्या महिन्याचा आकडा पूर्ण तिमाहीचा असू शकतो.',
      joinNote: 'इथे आकड्यांचे दोन संच जोडले आहेत: {to} पर्यंत World Bank ची वार्षिक महागाई, आणि त्यानंतर {source}, जो {to} सालच्या सरासरीपासून इथे आकडा असलेल्या सर्वात अलीकडच्या महिन्यापर्यंतचा बदल दाखवतो. एका महिन्याच्या आकड्यात हंगामी चढउतार असतात आणि तो नंतर सुधारला जाऊ शकतो. निर्देशांकाचा मासिक आकडा हा अधिकृत वार्षिक महागाई दर नाही.',
      monthlySource: {
        bis: 'BIS ने प्रकाशित केलेला मासिक ग्राहक किंमत निर्देशांक',
        worldBank: 'World Bank चा मासिक ग्राहक किंमत निर्देशांक (Global Economic Monitor)',
      },
      latestYearNote: '{to} हे इथे आकडा असलेले सर्वात अलीकडचे वर्ष आहे. त्यानंतरचे किमतींमधील बदल यात धरलेले नाहीत.',
      withheldMismatch: '{country} साठी मासिक आकडा जोडलेला नाही: इथे उपलब्ध असलेला मासिक निर्देशांक या वार्षिक इतिहासाशी पुरेसा जुळत नाही.',
      withheldIncomplete: '{country} साठी मासिक आकडा जोडलेला नाही: इथे उपलब्ध असलेल्या मासिक निर्देशांकात जोडणीसाठी लागणारे महिने पूर्ण नाहीत ({to} हे पूर्ण वर्ष, आणि ज्यांच्याशी तुलना केली जाते ती वर्षे), किंवा {to} नंतरचा एकही महिना नाही.',
      withheldStale: '{country} साठी मासिक आकडा जोडलेला नाही: इथे उपलब्ध असलेल्या मासिक निर्देशांकातील सर्वात अलीकडचा महिना सहा महिन्यांपेक्षा जुना आहे.',
      startCaveat: 'सुरुवातीची रक्कम {from} सालची सरासरी मानली आहे. तुमचा पगार किंवा एखादी किंमत ठरावीक महिन्यात ठरली असेल, तर तेव्हापासून किमती यापेक्षा जास्त किंवा कमी वाढल्या असू शकतात.',
      pastCountryRise: 'या कालावधीत ({years}) किमती एकूण सुमारे {total} वाढल्या, म्हणजे सरासरी दरवर्षी {average}.',
      pastCountryFall: 'या कालावधीत ({years}) किमती एकूण सुमारे {total} घटल्या, म्हणजे सरासरी दरवर्षी {average}.',
      pastCountryRiseOneYear: 'त्या एका वर्षात किमती सुमारे {total} वाढल्या.',
      pastCountryFallOneYear: 'त्या एका वर्षात किमती सुमारे {total} घटल्या.',
      pastCountryFlat: 'या कालावधीत ({years}) किमती एकूण {limit} पेक्षा कमी बदलल्या.',
      pastCountryFlatOneYear: 'त्या एका वर्षात किमती {limit} पेक्षा कमी बदलल्या.',
      currencyChanged: '{country} ने {year} साली आपले चलन बदलले: जुन्या चलनाची {ratio} एकके नव्या चलनाच्या 1 एककाएवढी झाली. हे उत्तर तुम्ही भरलेली रक्कम {from} सालच्या चलनात आहे असे धरते आणि निकाल आजच्या चलनात देते. तुम्ही भरलेली रक्कम आधीच आजच्या चलनात असेल, तर उत्तर {unconverted} आहे.',
      currencyChangedUp: '{country}\u00a0ने {year} साली आपले चलन बदलले: जुन्या चलनाचे 1 एकक नव्या चलनाच्या {ratio} एककांएवढे झाले. हे उत्तर तुम्ही भरलेली रक्कम {from} सालच्या चलनात आहे असे धरते आणि निकाल आजच्या चलनात देते. तुम्ही भरलेली रक्कम आधीच आजच्या चलनात असेल, तर उत्तर {unconverted} आहे.',
      currencyChangedMore: '{country} ने {from} नंतर एकापेक्षा जास्त वेळा चलन बदलले ({years}): एकूण, {from} सालच्या चलनाची {ratio} एकके आजच्या चलनाच्या 1 एककाएवढी झाली. हे उत्तर तुम्ही भरलेली रक्कम {from} सालच्या चलनात आहे असे धरते आणि निकाल आजच्या चलनात देते. तुम्ही भरलेली रक्कम आधीच आजच्या चलनात असेल, तर उत्तर {unconverted} आहे.',
      changedOn: '{day} {month} {year} रोजी',
      changedIn: '{month} {year}\u00a0मध्ये',
      changedDuring: '{year} या वर्षादरम्यान',
      monthsWithDay: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
      monthsAlone: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
      monthsName: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
      mixedYear: '{country} ने {changeDate} आपले चलन बदलले: जुन्या चलनाची {ratio} एकके नव्या चलनाच्या 1 एककाएवढी झाली. हे उत्तर तुम्ही भरलेली रक्कम {year} सालच्या त्या बदलाने आलेल्या चलनात आहे असे धरते. तुमची रक्कम त्या बदलापूर्वी वापरात असलेल्या चलनात असेल, तर उत्तर {oldResult} आहे. {year} सालचा किमतींचा आकडा संपूर्ण वर्षाची सरासरी आहे, त्यामुळे एखाद्या महिन्यातील रकमेसाठी उत्तर अंदाजे आहे.',
      // The same, for a change that made more units, not fewer (one pound became two dollars).
      mixedYearUp: '{country} ने {changeDate} आपले चलन बदलले: जुन्या चलनाचे 1 एकक नव्या चलनाच्या {ratio} एककांएवढे झाले. हे उत्तर तुम्ही भरलेली रक्कम {year} सालच्या त्या बदलाने आलेल्या चलनात आहे असे धरते. तुमची रक्कम त्या बदलापूर्वी वापरात असलेल्या चलनात असेल, तर उत्तर {oldResult} आहे. {year} सालचा किमतींचा आकडा संपूर्ण वर्षाची सरासरी आहे, त्यामुळे एखाद्या महिन्यातील रकमेसाठी उत्तर अंदाजे आहे.',
      mixedYearBefore: 'हा बदल {changeDate} झाला, आणि {year} सालचा किमतींचा आकडा संपूर्ण वर्षाची सरासरी आहे, त्यामुळे एखाद्या महिन्यातील रकमेसाठी उत्तर अंदाजे आहे.',
      euroBefore1999: '{from} साली युरो अजून अस्तित्वात नव्हता. या तुलनेसाठी कॅल्क्युलेटर तुम्ही भरलेली संख्या साधी रक्कम म्हणून धरतो आणि युरो क्षेत्रासाठी World Bank चे महागाईचे आकडे वापरतो. तो एखाद्या देशाच्या जुन्या चलनातील रक्कम युरोमध्ये बदलत नाही. त्यासाठी सदस्य देश निवडा.',
      euro1999to2001: '{from} साली युरो हिशेबासाठी आणि इलेक्ट्रॉनिक व्यवहारांसाठी अस्तित्वात होता; युरोच्या नोटा आणि नाणी 2002\u00a0मध्ये चलनात आली. या तुलनेसाठी कॅल्क्युलेटर तुम्ही भरलेली संख्या साधी रक्कम म्हणून धरतो आणि युरो क्षेत्रासाठी World Bank चे महागाईचे आकडे वापरतो. तो एखाद्या देशाच्या जुन्या चलनातील रक्कम युरोमध्ये बदलत नाही. त्यासाठी सदस्य देश निवडा.',
      keepMore: 'दरवर्षी {growth} पगारवाढ किंवा परतावा आणि सरासरी {rate} महागाई असेल, तर क्रयशक्ती दरवर्षी सुमारे {real} वाढते.',
      keepLess: 'दरवर्षी {growth} पगारवाढ किंवा परतावा आणि सरासरी {rate} महागाई असेल, तर क्रयशक्ती दरवर्षी सुमारे {real} कमी होते.',
      keepSame: 'दरवर्षी {growth} पगारवाढ किंवा परतावा आणि सरासरी {rate} महागाई असेल, तर क्रयशक्ती जवळपास तेवढीच राहते.',
      keepAfter: '{years} उलटल्यावर, दरवर्षी {growth} ने वाढणाऱ्या {amount} मध्ये तेवढे मिळेल जेवढे आज {result} मध्ये मिळते.',
      keepExact: 'नेमका हिशेब: (1 + {growth}) ÷ (1 + {rate}) − 1. एका दरातून दुसरा वजा करणे ({shortcut}) हा सामान्य सोपा मार्ग आहे, कमी दरांवर जवळपास बरोबर आणि जास्त दरांवर खूप चुकीचा.',
      keepHeadline: 'दरवर्षी {real}',
      about: 'सुमारे {amount}',
      moreThan: '{amount} पेक्षा जास्त',
      lessThan: '{amount} पेक्षा कमी',
      bandLabel: 'महागाई एक टक्के बिंदूपर्यंत बदलली तर?',
      bandItem: 'दरवर्षी {rate} ने, {result}.',
      bandKeep: '{rate} महागाईवर, दरवर्षी {real}.',
      method: 'वर्षातून एकदा, प्रत्येक वर्षी त्याच दराने चक्रवाढ. एक परिदृश्य, भाकीत नाही.',
      methodHistory: 'प्रत्येक वर्षाच्या प्रत्यक्ष आकड्याने वर्षानुवर्षे चक्रवाढ. इतिहास, भाकीत नाही.',
      fix: 'उत्तर पाहण्यासाठी ठळक केलेले रकाने दुरुस्त करा.',
      announce: 'अपडेट झालेले उत्तर: {headline}. {sentence}',
    },
    chart: {
      title: {
        buy: 'प्रत्येक वर्षी {amount} मध्ये आजच्या पैशांच्या हिशेबात काय मिळते',
        cost: 'प्रत्येक वर्षी {amount} किती होतात',
        past: 'तेव्हापासून प्रत्येक वर्षी {amount} चे मूल्य',
        keep: 'प्रत्येक वर्षी {amount} मध्ये आजच्या पैशांच्या हिशेबात काय मिळते',
      },
      axis: {
        buy: 'आजपासूनची वर्षे',
        cost: 'आजपासूनची वर्षे',
        past: 'तेव्हापासूनची वर्षे',
        keep: 'आजपासूनची वर्षे',
        pastCountry: 'वर्ष',
      },
      desc: 'रेषा आलेख. {start} ({from}) पासून सुरू होतो आणि {end} ({to}) ला संपतो.',
      descMonth: 'रेषा आलेख. {start} ({from}) पासून सुरू होतो आणि {inMonth} {end} ला संपतो.',
      yearsFrom: 'वर्ष {n}',
      tooLarge: 'या दराने रकमा इतक्या मोठ्या होतात की आलेख काढता येत नाही.',
      legendYear: 'वर्षाची सरासरी',
      legendMonth: 'एक महिना, आकडा असलेला सर्वात अलीकडचा: {month} {year}',
    },
    actions: {
      copy: 'या हिशेबाची लिंक कॉपी करा',
      copied: 'लिंक कॉपी झाली',
      copyPrompt: 'ही लिंक कॉपी करा:',
      copiedBar: 'लिंक कॉपी झाली. तिच्यात तुम्ही लिहिलेले आकडे आहेत. तुम्ही ती इथूनही कॉपी करू शकता:',
      shareUrlAria: 'या हिशेबाची लिंक',
      shareStatus: 'लिंक क्लिपबोर्डवर कॉपी झाली.',
      reset: 'रीसेट करा',
      resetSaid: 'आता उदाहरणाचे आकडे दिसत आहेत.',
    },
  },
};
