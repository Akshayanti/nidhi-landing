/**
 * The English catalog, and the single source of truth for the site's strings.
 *
 * `src/i18n/strings/types.ts` derives `Dict` from this object, so every other
 * catalog must carry exactly these keys. Add a string here first, then
 * translate it.
 *
 * Deliberately not `as const`: with literal types every translated value would
 * have to equal the English literal.
 */
import { toolsEn } from './tools/index.ts';
import { learnEn } from './learn.ts';
import { howToEn } from './howTo.ts';

export const en = {
  skipToContent: 'Skip to content',
  /**
   * The full stop a template adds after a catalog phrase (a list, a count, a
   * link). Hindi ends a sentence with the danda, so no page writes a bare "."
   * after words in another script.
   */
  fullStop: '.',
  /** Names for landmarks a screen reader announces, shared by every page. */
  a11y: {
    breadcrumb: 'Breadcrumb',
  },

  /**
   * Site-wide defaults for the document head. `BaseHead` falls back to
   * `defaultImageAlt` whenever a page passes no `imageAlt` of its own, which is
   * every page but the home page, so it has to read in the page's language
   * rather than stay an English literal inside the component.
   */
  meta: {
    defaultImageAlt: 'nidhi: Money, understood. Personal finance tools and financial literacy.',
  },

  /**
   * The language picker. Only the two words around the choice are translated:
   * the languages themselves are named in their own script, the same string in
   * every catalog, so they live in LOCALE_META in src/i18n/config.ts and adding
   * a locale does not add a string here.
   *
   * `label` is not drawn. The trigger shows a globe and the language's own name,
   * because a reader who cannot read this page cannot read its word for
   * "language" either, and has to recognise the way out before reading it. The
   * word is kept for the name a screen reader announces, where the page's
   * language is the only one available to write it in.
   */
  languagePicker: {
    /** Precedes the language you are reading in the control's spoken name. */
    label: 'Language',
    /** Spoken after the language you are reading, which the check mark shows. */
    current: 'current language',
  },

  nav: {
    /** `aria-label` on the header's nav. */
    primaryLabel: 'Primary',
    /** `aria-label` on the phone sheet, and on the button that opens it. */
    menuLabel: 'Menu',
    /** The button's label while the sheet is open. */
    menuCloseLabel: 'Close menu',
    /**
     * The end of the logo link's `aria-label`, which says where the link
     * goes. The label starts with the words the link shows ("nidhi" and the
     * tagline), so a voice control tool finds it by those words (#403).
     */
    homeLabel: 'home page',
    /**
     * The brand tagline, shown under the wordmark in the header. It is the
     * same line as `home.schema.slogan` (a test holds the two together) and
     * the one recorded for each language in docs/color-palette.md. The logo
     * link's aria-label says it right after "nidhi", as the link shows it.
     */
    tagline: 'Money, understood',
    /** Read out after a link that opens a new tab. */
    newTabHint: ' (opens in a new tab)',
    /**
     * The sheet's group headings and the two desktop dropdown buttons. The
     * two that appear in both places are separate keys on purpose: they are
     * separate surfaces, the desktop button is uppercased by CSS, and a
     * translation is free to word them differently.
     */
    groups: { learn: 'Learn', tools: 'Free tools', about: 'About', language: 'Language' },
    buttons: { tools: 'Free tools', learn: 'Learn' },
    /** The wording every surface uses, unless `menu` overrides it. */
    items: {
      blog: 'Lessons',
      blogTopics: 'Browse topics',
      glossary: 'Glossary',
      learnEditorial: 'How lessons are written',
      multiCurrencyNetWorth: 'Net worth calculator',
      loanComparison: 'Loan comparison',
      monteCarloSimulator: 'Monte Carlo simulator',
      inflationCalculator: 'Inflation calculator',
      investOrPayOff: 'Invest or pay off',
      allTools: 'All free tools',
      about: 'About nidhi',
      beliefs: 'What I believe',
      editorialPolicy: 'Editorial policy',
      changes: "What's changed",
      contact: 'Contact',
      email: 'Email',
      instagram: 'Instagram',
      beta: "Planner beta",
    },
    /**
     * The desktop dropdown's own wording, for the entries whose label differs
     * from the sheet's. Title Case here against the sheet's sentence case is
     * what the site already shipped, so it is kept as it is.
     */
    menu: {
      multiCurrencyNetWorth: 'Net worth calculator',
      loanComparison: 'Loan comparison',
      monteCarloSimulator: 'Monte Carlo simulator',
      inflationCalculator: 'Inflation calculator',
      investOrPayOff: 'Invest or pay off',
      allTools: 'View all free tools',
    },
  },

  footer: {
    navLabel: 'Footer',
    columns: {
      learn: 'Learn',
      tools: 'Free tools',
      about: 'About',
      connect: 'Connect',
    },
    links: {
      blog: 'Lessons',
      blogTopics: 'Browse topics',
      glossary: 'Glossary',
      multiCurrencyNetWorth: 'Net worth calculator',
      loanComparison: 'Loan comparison',
      monteCarloSimulator: 'Monte Carlo simulator',
      inflationCalculator: 'Inflation calculator',
      investOrPayOff: 'Invest or pay off',
      allTools: 'All free tools',
      about: 'About nidhi',
      beliefs: 'What I believe',
      volunteers: 'Volunteer',
      beta: "Planner beta",
      editorialPolicy: 'How lessons are written',
      changes: "What's changed",
      accessibility: 'Accessibility',
      privacy: 'Privacy',
      cookieSettings: 'Cookie settings',
      thirdParty: 'Third-party licences',
    },
    disclaimerShort:
      'nidhi provides educational information and tools to help you understand your money. It is not a licensed financial adviser.',
    disclaimerLong:
      "The content and tools are educational and shouldn't be treated as professional financial, investment, or tax advice. Past performance of any investment is not indicative of future results.",
    copyright: '© {year} nidhi. All rights reserved.',
  },

  cookie: {
    /** The sheet's heading and name, and the link after "Skip to content" that leads to it. */
    title: 'Cookie choices',
    /**
     * The prompt, split around the emphasised word so that no catalog entry
     * has to carry markup. Keep the space at the end of `textBefore` and the
     * one at the start of `textAfter`.
     */
    textBefore: 'We count pageviews either way, to see what’s helping. Can we also record ',
    textEmphasis: 'clicks',
    textAfter: ' and keep a visitor ID in your browser that links your visits, so we can spot broken links and layouts that confuse people? No ads, no data sold.',
    /** One answer covers this site and the planner: the choice is shared between them. */
    planner: 'Your answer also applies in the planner at app.nidhi.today, unless your browser blocks cookies. There, a yes links usage events to your account, so we can see where people get stuck. We never record your screen.',
    privacyLink: 'See what we actually collect →',
    decline: 'No thanks',
    accept: 'Sure, that’s fine',
  },

  theme: {
    groupLabel: 'Theme',
    light: 'Light',
    lightTitle: 'Light theme',
    system: 'System',
    systemTitle: 'Follow system theme',
    dark: 'Dark',
    darkTitle: 'Dark theme',
  },

  /**
   * The RSS feed, named twice on purpose. `linkTitle` is the `<link>` the page
   * head offers the feed under, which a browser shows in its feed menu;
   * `feedTitle` and `feedDescription` are the feed's own `<channel>` title and
   * description, which a feed reader shows once it has the feed. They are
   * different strings in English today and were both hardcoded, the link title
   * in `BaseHead` and the channel in `src/pages/rss.xml.ts`.
   *
   * There is one feed and it is English, so every page, in every language, links
   * to it and names it in English (see `BaseHead`). The other catalogs carry this
   * namespace for the same reason they carry every other: `Dict` is `typeof en`,
   * and a catalog missing a key is a build failure.
   */
  rss: {
    linkTitle: 'nidhi | Lessons on personal finance',
    feedTitle: 'nidhi: lessons on personal finance',
    feedDescription:
      'Free personal finance education: net worth, budgeting, saving, investing, and debt management. Build your financial literacy step by step.',
    /** The how-to guides' own feed, at /how-to/rss.xml: the lesson feed is what the newsletter mails from, so guides are kept out of it. */
    guidesLinkTitle: 'nidhi | How-to guides',
    guidesFeedTitle: 'nidhi: How-to guides',
    guidesFeedDescription:
      'Short guides that each answer one everyday money question: the answer first, then what to check, and a link to the full lesson.',
  },

  // ---------------------------------------------------------------------
  // Page copy. One namespace per page, named after the page, carrying both
  // what the reader sees and what the page's JSON-LD says, so a page's
  // language and its structured data cannot drift apart.
  // ---------------------------------------------------------------------

  about: {
    meta: {
      title: 'About nidhi: Personal Finance Explained | nidhi',
      description:
        'nidhi teaches personal finance: earning, saving, borrowing, investing, tax and retirement. Who writes it, and how lessons are sourced and corrected.',
    },
    schema: {
      name: 'About nidhi',
      description:
        'nidhi teaches personal finance: earning, saving, borrowing, investing, tax and retirement. Who writes it, and how lessons are sourced and corrected.',
      organization:
        'nidhi.today is personal finance education for a whole working life: sourced lessons, short guides and free calculators covering everyday money, saving, borrowing, investing, risk, taxes and retirement.',
      /**
       * Read in this order into the JSON-LD `knowsAbout` array, so reordering
       * here reorders the structured data. Named keys rather than an array so
       * a translator sees what each entry is. The whole subject comes first:
       * the site is about personal finance, not one part of it.
       */
      knowsAbout: {
        personalFinance: 'Personal Finance',
        financialLiteracy: 'Financial Literacy',
        moneyManagement: 'Money Management',
        saving: 'Saving',
        debt: 'Debt',
        investing: 'Investing',
        retirementPlanning: 'Retirement Planning',
        financialIndependence: 'Financial Independence',
        netWorthTracking: 'Net Worth Tracking',
        multiCurrencyFinance: 'Multi-Currency Finance',
      },
      breadcrumbHome: 'Home',
      breadcrumbAbout: 'About',
    },
    title: 'About nidhi',
    intro:
      "nidhi teaches personal finance, from the first pay slip to retirement and after. It's one person's project. When you read the lessons, you're reading me.",
    /** In the order the page shows them: what it covers, the founder, the method, the proof, the limit. */
    sections: {
      whatItCovers: 'What nidhi knows about',
      whyIStarted: 'Why I started nidhi',
      howLessonIsMade: 'How a lesson is made',
      checkMyWork: 'Check my work',
      whereItStops: 'Where nidhi stops',
    },
    body: {
      /**
       * The whole field, named as its parts (owner, Dec 18 2026: nidhi is
       * about personal finance, not one aspect of it), then the human side.
       * No example questions: a list of questions reads as a narrow set.
       */
      whatItCovers:
        "Earning, spending, saving, borrowing and investing. Insurance, tax, pensions and planning ahead. And the parts that aren't arithmetic: how we think about money, how we share it with other people, and how we manage it across borders.",
      whatItCoversFormats:
        'Lessons teach it, short guides take you through one task, and free calculators run your own numbers. No country, currency or age is the default.',
      /**
       * Sentences with a link inside them are split into three parts, so a
       * translation can put the link where its own clause order wants it. The
       * two languages do not have to agree: Hindi writes "... पढ़नी हो तो
       * हमारे सिद्धांत पढ़ें।" where English writes "... read our beliefs.",
       * with the verb landed after the link rather than before it. A single
       * format string with a placeholder could not move a link across a verb,
       * nor put the closing punctuation on the side the target language wants
       * it. `before` ends with a space; `after` starts with whatever the link
       * needs, which for the editorial-policy sentence is a leading space.
       */
      whyIStarted: {
        before:
          "I couldn't find a finance tool for an ordinary life with money in more than one currency and a future across borders, so I started nidhi. The lessons grew from my own questions. Read ",
        link: 'what I believe',
        after: '.',
      },
      howLessonIsMade: {
        before:
          'Each lesson starts from a concrete question, works through it with real numbers, and is checked against its sources. AI tools help research, draft, edit and check the lessons, and help build the site and its tools. AI output is a draft, never a source: a person is involved at every stage, and reads and approves every lesson before it is published. The full process is on the ',
        link: 'editorial policy page',
        after: '.',
      },
      checkMyWork:
        'Judge the work, not the credentials. I build the tools the lessons describe, so the numbers are worked through. A lesson that rests on a study names it, and lists its sources under “Suggested reading”.',
      /** Counted at build (src/utils/sourceCounts.ts); says what it does not count. */
      sourcesCount:
        "Across {lessons} published lessons, the further-reading lists point to {sources} distinct books, papers and reference pages. Sources cited only inside a lesson's text are not counted here.",
      /**
       * After the sources sentence, once a correction is published: how many, each
       * shown in its lesson for three months and listed on the editorial policy
       * page. Absent at zero.
       */
      correctionsCount: {
        one: "I've also published 1 correction to a lesson, shown in the lesson itself for three months and listed in ",
        few: "I've also published {count} corrections to lessons, each shown in the lesson itself for three months and listed in ",
        other: "I've also published {count} corrections to lessons, each shown in the lesson itself for three months and listed in ",
        link: 'the editorial policy',
        after: '.',
      },
      whereItStops:
        'nidhi explains how money works; it will never tell you which fund to buy. This is not licensed financial advice. For a decision that turns on your tax residency, legal situation or risk tolerance, talk to a qualified professional.',
    },
    cta: {
      text: 'Questions, corrections, or just want to say hello?',
      email: 'Email hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
  },

  /**
   * The beliefs page. Prose-heavy like `about`, plus a list of beliefs whose
   * order and accent colours are hand-picked, so the list lives in the
   * component and this catalog holds only what a reader reads, keyed by the
   * name the component looks up.
   */
  beliefs: {
    meta: {
      title: 'What I Believe: Honest Personal Finance Tools | nidhi',
      description:
        'What I believe, building nidhi: honest personal finance tools, free financial literacy education, no ads, no data selling, and lessons that are free forever.',
    },
    schema: {
      name: 'What I Believe',
      description:
        'What I believe, building nidhi: honest personal finance tools, free financial literacy education, no ads, no data selling.',
      organization: 'Personal finance tools and financial literacy education.',
      foundingLocation: 'Prague',
      knowsAbout: {
        personalFinance: 'Personal Finance',
        financialLiteracy: 'Financial Literacy',
        moneyManagement: 'Money Management',
        multiCurrencyFinance: 'Multi-Currency Finance',
      },
      breadcrumbHome: 'Home',
      breadcrumbAbout: 'What I believe',
    },
    title: 'What I believe',
    items: {
      frustration: {
        heading: 'This whole thing started out of frustration',
        body: "I wanted something that could help a regular person plan their money, see where it's going, and make better decisions about it. Nothing like that existed. So here I am, building it myself.",
      },
      noPlanner: {
        heading: "Financial planning shouldn't require a financial planner",
        body: "Whether you just landed your first job or you're five years from retirement, you deserve tools and guidance that actually make sense. Not jargon. Not upsells. Just straight answers.",
      },
      accessibility: {
        heading: 'Built for everyone tech keeps forgetting',
        body: "A lot of apps conveniently forget that money tools should work whether you're colour blind, use a screen reader, or take in information differently, for example through ADHD or dyslexia. I'm queer, neurodivergent, and a person of colour, so I never had that luxury. Leaving anyone out of their own money just feels cheap.",
      },
      freeForever: {
        heading: 'The lessons are free, forever',
        body: 'No paywalls, no “subscribe for the good stuff” nonsense. If something I wrote helped you make a better decision, even if you never touch my product, that\'s the whole point. Tell me about it. That kind of thing keeps me going.',
      },
      rulesOfThumb: {
        heading: 'Not just the rules of thumb',
        body: 'A rule of thumb is a starting point, not an answer. Where a lesson gives one, it also explains why it exists, where it breaks, and what depends on you: your country, your income, your debts, how far ahead you are planning. I would rather you understand the reasoning than follow a rule that was never written for your life.',
      },
      noAds: {
        heading: 'No ads, no data selling, no asterisks',
        body: 'I don\'t run ads. I don\'t sell your data. I don\'t do that creepy thing where you search “term insurance” and then see ads for it everywhere for a week. Your finances are your business. Literally.',
      },
      madeInPrague: {
        heading: 'Made in Prague, powered by word of mouth',
        body: "No VC money. No growth team. No billboard on the highway. If you think nidhi is useful, tell someone. That's my main marketing strategy.",
      },
    },
    /**
     * "In practice" notes under the beliefs that make a promise a reader can
     * check: one fixed label, at most two short sentences, then one link to the
     * page that holds the record. They state what is done and its limits, never a
     * guarantee, and carry no date.
     */
    inPractice: {
      label: 'In practice:',
      noPlanner: {
        text: 'Every lesson is marked with a level, so you can start where you are, and the glossary explains the terms the lessons use.',
        link: 'Look up a term in the glossary',
      },
      accessibility: {
        text: 'I build for keyboard use, your browser’s text size, reduced motion and both themes. Barriers I know about remain.',
        link: 'See what works and what is still open',
      },
      freeForever: {
        text: 'Today every lesson opens without an account or a payment. Keeping it that way is the promise.',
        link: 'Open the learning path',
      },
      rulesOfThumb: {
        text: 'I ask each lesson to say why a rule exists, what evidence it rests on, where it breaks and what depends on you.',
        link: 'Read how lessons are written and corrected',
      },
      noAds: {
        text: 'Analytics that could link your visits wait for your yes, and what you type into a tool stays in your browser.',
        link: 'Read the privacy notice and its dated changes',
      },
    },
    cta: {
      text: 'Do you agree, or see it differently?',
      sub: "Either way, I'd love to hear from you",
      email: 'Email hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
  },

  /**
   * The accessibility page: what works, how it was reviewed, the barriers that
   * are still open, and how to report one. The barrier list is a record, so an
   * item is deleted from every catalog when it is fixed and added when one is
   * found. The address in the report sentence is the same in every language and
   * lives in the component, between `before` and `after`. So does the address of the
   * repository's bug report, around `githubLink`.
   */
  accessibility: {
    meta: {
      title: 'Accessibility: What Works and What Does Not Yet | nidhi',
      description:
        'What nidhi supports for keyboard, screen reader and low-vision readers, how the site was reviewed, the barriers still open, and how to report one.',
    },
    schema: {
      name: 'Accessibility',
      description:
        'What nidhi supports for keyboard, screen reader and low-vision readers, how the site was reviewed, the barriers still open, and how to report one.',
      breadcrumbHome: 'Home',
      breadcrumbThis: 'Accessibility',
    },
    title: 'Accessibility',
    intro:
      'I want nidhi to work for you however you read, see, hear or move through a page. It does not fully do that yet. This page says what works today, what I know is broken, and how to tell me about anything that gets in your way.',
    sections: {
      works: 'What works today',
      reviewed: 'How it was reviewed',
      barriers: 'Barriers I know about',
      report: 'Tell me about a barrier',
    },
    works: {
      textSize: 'Text grows with your browser’s text size and with zoom.',
      keyboard: 'Links, buttons and form fields are designed to be reached with a keyboard; the one you are on is outlined, and every page starts with a link that skips to the main content. Any exception I know of is listed under the barriers below.',
      motion: 'If your device asks for reduced motion, animations and smooth scrolling are switched off.',
      theme: 'There is a light and a dark theme, chosen with the switch at the top of the page or taken from your device.',
      charts: 'In the free tools, the lines of a chart differ by pattern as well as colour, and the charts can be read with a keyboard. The loan comparison’s balance chart also has a slider and buttons under it, for moving along the years without pointing at the chart.',
      screenReader: 'In the free tools, a screen reader hears a result in one short sentence once you stop typing, and the help under a box when you reach it.',
      lessons: 'Every lesson opens with a short summary, says how long it takes to read, and is marked with a level, so you can decide what to read before you start.',
      languages: 'The site’s own pages are in five languages. The lessons are in English only.',
    },
    reviewed: {
      scope: 'The last full review was on November 10, 2026. It covered 62 pages at five screen widths, in the light and the dark theme and in all five languages, with an automated checker and checks by hand, in a browser on a computer. A second pass looked at touch, slow connections, printing, high-contrast mode and the emails, by imitating each one in that browser.',
      limits: 'That is a review, not a guarantee. It did not include testing with disabled readers, with a screen reader, on a real phone or in Windows High Contrast, so it cannot show that the site works for everyone.',
    },
    barriers: {
      intro: 'This list is up to date as of 3 December 2026. An item leaves this list when it is fixed, and a new one joins when I learn of it.',
      none: 'There is none on the list today. That means none I know of, not that the site has none: if something gets in your way, please tell me below.',
    },
    report: {
      before: 'Write to ',
      between: ', message ',
      afterInstagram: ' on Instagram, or ',
      githubLink: 'open an issue on GitHub',
      after: ', with the page and what you were trying to do.',
      diagnosis: 'You do not need to share a diagnosis.',
      setting: 'If a setting on the page would help you, tell me which.',
    },
  },

  /**
   * The editorial policy. The longest prose page, and the one that says most
   * about how the site is made, so it carries more structure than the others:
   * section headings, a numbered list whose items each open with a bolded
   * term, and four sentences with a link inside them.
   *
   * Two shapes keep markup out of this catalog. A heading is its own key and
   * the component supplies the `<h2>` and its `id`. A list item is a `lead`
   * and a `rest`, the component wrapping the lead in `<strong>`, which is what
   * lets a translation move the comma. Sentences with a link are split the same
   * way the other pages split them, one key per side of the link; where the
   * link text is an address that reads the same in every language (the
   * corrections paragraph's `mailto:`), the component holds the anchor and the
   * catalog holds only the two halves of the sentence around it.
   */
  editorialPolicy: {
    meta: {
      title: 'Editorial Policy: How nidhi Writes Its Lessons | nidhi',
      description:
        'How each nidhi lesson is written and checked: where its figures come from, why it suits any country, how AI tools are used, and the line between education and advice.',
    },
    schema: {
      name: 'Editorial Policy',
      description:
        'How nidhi builds and checks each lesson, its sourcing standards, why lessons are written for any country, how AI tools are used, the boundary on advice, and how corrections are handled.',
      breadcrumbHome: 'Home',
      // Its own key rather than reuse of `name`, as on the other two prose
      // pages: a breadcrumb label wants to be short, and in some languages a
      // page title and a trail label genuinely differ.
      breadcrumbThis: 'Editorial policy',
    },
    title: 'Editorial policy',
    intro:
      'Money writing should be easy to check and honest about its limits. This page explains how every lesson on nidhi is built, sourced, checked and corrected, how AI tools are used along the way, and where the line sits between education and advice.',
    sections: {
      howALessonIsBuilt: 'How a lesson is built',
      anyCountry: 'Written for any country',
      sourcesAndFigures: 'Sources and figures',
      ai: 'How AI is used',
      advice: 'Education, not advice',
      corrections: 'Corrections',
      whoIsBehind: 'Who is behind this',
    },
    body: {
      builtIntro:
        'Each lesson starts from a question a real person would ask and works through it with actual numbers. Many readers are new to money, and a confident sentence can read like an instruction, so lessons explain rather than tell you what to do. Every idea, rule of thumb or common practice goes through the same five steps:',
      builtSteps: {
        idea: {
          lead: 'The idea',
          rest: ', in plain words, with jargon defined the first time it appears.',
        },
        why: {
          lead: 'Why people use it',
          rest: ': the problem it solves and why it caught on.',
        },
        evidence: {
          lead: 'The evidence',
          rest: ", cited, with its limits: which country's data, which years, and what it leaves out.",
        },
        breaks: {
          lead: 'Where it breaks',
          rest: ': the situations it was not built for.',
        },
        depends: {
          lead: 'What depends on you',
          rest: ': country, how steady your income is, how long you have, debts and tax.',
        },
      },
      builtOutro:
        'A rule of thumb is a starting point, not an answer, so lessons describe what many people do and avoid “always” and “never” unless the evidence can carry them. Before a lesson is published, it is read back for two things: whether its claims are supported, and whether a beginner would follow it without a glossary. If one slips through, see Corrections below.',
      anyCountry:
        'The lessons are written for readers anywhere, not for one country. The ideas they teach, such as net worth, diversification or how inflation shrinks savings, work the same way everywhere. The rules around those ideas do not: tax, retirement and tax-advantaged accounts, state pensions and benefits, credit scoring, deposit protection and consumer law differ from country to country, and sometimes within one. Lessons explain the general idea on purpose. Where one depends on rules like these, it says so, and a “Where to check locally” note after the lesson names the usual places to check them where you live, such as your tax authority, your financial regulator or a qualified local adviser. Examples are often in euros; that is a choice of currency, not a sign that a rule is European. Where evidence comes from one country\'s data, such as US stock market history, the lesson says that too, along with what it may not tell you about other markets.',
      sourcesAndFigures:
        'Claims rest on primary and reputable secondary sources: established books, recognized reference material and public data. Where a lesson draws on specific sources, they are listed on the lesson itself under “Suggested reading,” so you can follow the trail rather than take my word for it. Figures a reader could act on are given with their source and what they cover, and lessons are checked against each other so that the same quantity carries the same value. Rules of thumb with no single source are labelled as rules of thumb. If you find a figure that is neither sourced nor labelled, or two lessons that disagree, see Corrections below. Worked examples use realistic numbers, and where a number is illustrative rather than a forecast, the lesson says so. Exchange rates in the free tools are reference rates from central banks and other official sources, dated on screen.',
      aiUsed1:
        "nidhi uses AI tools, including Anthropic's Claude and other AI agents, in its work. They help research, draft and edit lessons; check lessons against this page; question the financial reasoning in a lesson or a tool from the point of view of an experienced adviser; and build the site and its free tools. Separate AI agents are set against each other's work on purpose, to catch what one of them misses.",
      aiUsed2: {
        // No space before the link, and not by oversight: the original markup
        // broke the line after "the", and Astro drops the newline, so the
        // English page has always rendered "described in theprivacy notice".
        // The two halves are split here exactly as the markup split them, so
        // that a change of shape does not quietly change a character of the
        // English page. The missing space is a bug, and fixing it is its own
        // small change rather than a side effect of this one. Hindi keeps the
        // space, because its sentence is being written now, not moved.
        before:
          'AI output is a draft, never a source. A person is involved at every stage, and reads and approves every lesson before it is published. An AI model asked to think like a financial adviser is a check on reasoning, not advice from a licensed professional. The site itself sends nothing you type or do to an AI service; what the site collects is described in the ',
        link: 'privacy notice',
        after: '.',
      },
      advice:
        'nidhi is not a licensed financial adviser, and nothing on the site is personal financial, investment or tax advice. Lessons do not recommend specific products, funds or securities. Past performance of any investment is not indicative of future results. For decisions that depend on your tax residency, legal situation or risk tolerance, a qualified professional can apply these ideas to your circumstances.',
      corrections: {
        before:
          'If something is wrong, I want to fix it. Spot an error, an out-of-date figure or a claim that no longer holds, and email ',
        after:
          '. Substantive corrections are made in the lesson and reflected in its “Updated” date, so the change is visible rather than quietly swapped in. Minor fixes such as typos are made without a date change.',
      },
      /** Above the list of corrections, which appears once there is one. */
      correctionsList:
        'When I correct something that could change your understanding or decision, I note it in the lesson for three months and list it here, where it stays. Typos get fixed quietly.',
      // Two links in one sentence, so five parts rather than three.
      whoIsBehind: {
        before: 'For who writes nidhi and the experience behind the writing, see the ',
        aboutLink: 'about page',
        middle: '. For the worldview that shapes what I choose to build and publish, read ',
        beliefsLink: 'my beliefs',
        after: '.',
      },
    },
  },

  /**
   * The "What's changed" page. Its entries live in changes.ts, one line per
   * visible change, in every language.
   */
  /**
   * The volunteers page (/volunteers/), the call for translators. Language names
   * are not here: they are names, in their own script, from LOCALE_META and the
   * page's list of upcoming editions.
   */
  volunteers: {
    meta: {
      title: 'Help translate nidhi: volunteers wanted | nidhi',
      description:
        'Native or near native speakers of Spanish, Czech, Marathi or the next languages: help make nidhi’s words clear and accurate, and help translate the lessons.',
    },
    title: 'Help translate nidhi',
    lead:
      'nidhi reads in five languages, with translations drafted using AI. I’m looking for native or near native speakers to make the words clear, natural and accurate, and to help translate the lessons, which are English only for now. A financial background is more than welcome.',
    nowHeading: 'Help needed now',
    nowNote: 'Hindi is already covered.',
    cta: 'Open the volunteer form',
    note: { before: 'The form is in English and opens in Google Forms. What it collects and how long it is kept: ', link: 'privacy notice', after: '.' },
    nextHeading: 'Coming next',
    nextNote:
      'Speak one of these? Leave your contact on the same form, and I’ll get in touch when work on your language begins.',
    doHeading: 'What you’d do',
    do: {
      review: 'Review the site’s pages and tools in your language.',
      words: 'Point out words that sound awkward, unclear or inaccurate.',
      lessons: 'Help translate lessons, so they can start appearing in your language.',
    },
    getHeading: 'What you get',
    get: {
      say: { lead: 'A say in the words:', rest: ' help decide how nidhi explains money in your language.' },
      credit: {
        lead: 'Credit, if you want it:',
        rest: ' choose the name shown on the site. Several people can be credited for one language, and you can ask to be removed at any time.',
      },
      beta: {
        lead: "A planner beta invite, if you want one:",
        rest: " a separate, optional choice on the form. Create your account while the beta is open and, like every beta tester, you get the paid features free for 12 months after launch. ",
        link: "How the beta works",
        after: ".",
      },
      brag: { lead: 'Bragging rights:', rest: ' someone can read about money in their language, thanks to you.' },
    },
  },
  /**
   * The planner beta page (/beta/): what beta testers get, who counts, and how
   * the invite works. Every sentence is a public commitment: the wording follows
   * NetWorthAndExpenses/docs/strategy/BETA_REWARD_BRIEF.md and must not name a
   * price, the launch date or the feature split (docs/plans/done/beta-reward.md).
   */
  beta: {
    meta: {
      title: "Free personal finance planner beta | nidhi",
      description: "The nidhi planner beta is free and invite-only, through the waitlist. Beta testers get the paid features free for 12 months after the planner launches.",
    },
    title: "The planner beta",
    lead: "I'm building a planner for real lives. It shows what you own, owe, earn and expect to spend in one place, projected forward with the assumptions shown.",
    opens: "The beta is free. It's planned to open in the first quarter of 2027. Access may open earlier, in stages. The planner's launch date isn't set yet.",
    /** The next two are the home page's; this page says the same, in `does`, one thing at a time. */
    inHeading: "What's in the planner",
    /** What the planner does in the beta. Each is a public promise: checked against the planner's beta scope, and its owner's call. */
    in: {
      netWorth: "Your net worth today, in the currencies you choose, and how much of it sits in each currency you hold. Then projected years ahead, with the assumptions on screen.",
      stop: "The year your savings could cover your spending, under the assumptions you enter.",
      whatIf: "What-ifs: saving more, a pay cut, higher inflation, lower returns. And the big plans: what a home in five years, tuition or a wedding does to everything else.",
      not: "What it isn't: a budgeting app or an adviser. You enter your own numbers; it doesn't connect to your bank, track your spending or pick investments.",
    },
    /** Under the list above, in every language (owner, Dec 2, 2026, #943). */
    language: "The beta opens in English first. Other languages are added one at a time.",
    getHeading: "What beta testers get",
    /** In order of time: the beta, the free year, and after it. */
    get: {
      during: { heading: "During the beta", text: "The paid features are free." },
      freeYear: { heading: "For 12 months after the planner launches", text: "The paid features stay free. This is your free year." },
      after: { heading: "After your free year", text: "You choose: keep the paid features at a founding price, or move to the free plan." },
      noCard: "No card is asked for during the beta or your free year. Nothing is charged unless you choose to subscribe.",
    },
    doesHeading: "What the planner does",
    currencies: "You can use one currency or several.",
    does: {
      today: { lead: "Your net worth today.", text: "This is what you own minus what you owe, in the currencies you choose. You also see how much of it sits in each currency you hold." },
      years: { lead: "The years ahead.", text: "Your net worth projected forward, with the assumptions on screen." },
      stop: { lead: "When your savings could cover your spending.", text: "The year this could happen, under the assumptions you enter." },
      whatIf: { lead: "What-ifs.", text: "Saving more, a pay cut, higher inflation, lower returns." },
      plans: { lead: "Big plans.", text: "What a home in five years, tuition or a wedding does to everything else." },
    },
    notHeading: "What it doesn't do",
    not: "It isn't a budgeting app or an adviser. You enter your own numbers. It doesn't connect to your bank, track your spending or pick investments.",
    endHeading: "When your free year ends",
    end: {
      remind: "Once you have an account, I'll remind you 30 days, 14 days and 1 day before your free year ends, in the planner and by email. Then you have two choices.",
      keepHeading: "Keep the paid features",
      keep: "As a beta tester, you can subscribe at the founding price. It's billed yearly. You can take it up to 30 days after your free year ends. It stays the same for as long as you stay subscribed.",
      cancel: "If you cancel later, the founding price ends. Coming back is at the normal price.",
      freeHeading: "Move to the free plan",
      free: "Your data stays, and you can export it any time.",
    },
    undecidedHeading: "Not decided yet",
    undecided: "The prices and the launch date aren't set. I'll announce them before the planner launches.",
    whyHeading: "Why join",
    why: {
      early: "You see the planner before it opens to everyone.",
      shape: "What you tell me shapes what it becomes.",
      whole: "The free tools answer one question at a time. The planner is being built to keep the whole picture together, so you can compare decisions before you make them.",
    },
    howHeading: "How to become a beta tester",
    invite: "The beta is by invite only. Invites go out in stages, so not everyone can create an account straight away.",
    how: {
      join: "Join the waitlist below.",
      email: "While you're on the waitlist, you get one email when your access opens. That email is your invite.",
      account: "Create your account while the beta is open. Anyone who does is a beta tester.",
      use: "Use the planner, and tell me what's missing.",
    },
  },
  changes: {
    meta: {
      title: "What's Changed: Small Updates to nidhi | nidhi",
      description:
        'What changed on nidhi and when: new pages, fixes and small improvements, newest first, written as they ship, in every language.',
    },
    title: "What's changed",
    intro:
      'The small changes I make to this site, as they ship, newest first. No roadmap and no countdown, just what actually changed. New lessons are on the learning path; this page is for everything around them.',
    feedTitle: "What's changed on nidhi",
    followRss: 'Follow these changes by RSS',
    // The count beside a folded month, picked by `plural()`.
    countOne: '{count} change',
    countFew: '{count} changes',
    countOther: '{count} changes',
  },

  /**
   * The free tools hub at `/free/`. A directory rather than a document: a card
   * per released tool, one explainer block, one line of footer.
   *
   * Each card's preview drawing, its `data-attr` label and its address stay in
   * the component: the first is structure, the second is an analytics label the
   * privacy notice's changelog names, and the third is what `localizedPath`
   * prefixes. The words are keyed by the same tool name the component uses, so a
   * new tool is one row there and one entry in every catalog.
   */
  freeHub: {
    /** The line at the foot of each tool card. */
    cta: 'Open the tool',
    meta: {
      title: 'Free Personal Finance Tools and Calculators | nidhi',
      description:
        'Free calculators for net worth in one or more currencies, loans, inflation, retirement, investing or paying off debt. No signup; what you type stays in your browser.',
    },
    schema: {
      breadcrumbHome: 'Home',
      breadcrumbThis: 'Free tools',
      itemListName: 'nidhi free personal finance tools',
      collectionName: 'Free Personal Finance Tools',
    },
    breadcrumb: {
      home: 'Home',
      this: 'Free tools',
    },
    title: 'Free personal finance tools that run in your browser',
    lead: 'No signup or account needed. Every calculator below runs entirely in your browser, so what you type stays on your device. Where a currency needs converting, the tools use the latest official exchange rates.',
    /** Under the tool cards: the planner, with a link to /beta/. */
    planner: { text: "Each tool answers one question. The planner is being built to keep the whole picture together. Beta testers get its paid features free for 12 months after launch.", link: "How the planner beta works" },
    tools: {
      multiCurrencyNetWorth: {
        kicker: 'One currency or several',
        title: 'Net worth calculator',
        desc: 'Add what you own and what you owe to see your net worth. Works in one currency or across 38, at the latest official exchange rates, and if you hold several it shows how much sits in currencies you do not spend in.',
      },
      loanComparison: {
        kicker: 'Borrowing decisions',
        title: 'Loan comparison',
        desc: 'Compare two to five loan offers side by side. APR, total cost of borrowing, refinancing scenarios, and per-offer amortization, without a spreadsheet.',
      },
      monteCarlo: {
        kicker: 'Projections and retirement',
        title: 'Monte Carlo simulator',
        desc: 'Play your savings forward thousands of times with returns from the long-run record of world markets. See a low, median and high outcome, and how often the money lasts once you live off it.',
      },
      inflation: {
        kicker: 'Prices over time',
        title: 'Inflation calculator',
        desc: 'Prices usually rise a little every year, and it adds up. See what your money could buy later at a rate you choose, what things may cost, what an old amount is worth today, and whether your raise keeps up. For past amounts it can use your country\'s actual yearly inflation, from the World Bank, for most countries.',
      },
      investOrPayOff: {
        kicker: 'Debt or investing',
        title: 'Invest or pay off',
        desc:
          'Compare paying a debt off early with investing the same money each month, on the same date and after your country\'s inflation. A range of outcomes from world stock history, not one assumed return.',
      },
    },
    how: {
      title: 'How these tools work',
      browser: {
        strong: 'All calculation runs in your browser.',
        rest: ' The numbers you type, the values you upload, and any results are kept on your device. They are not sent to nidhi or to any third party.',
      },
      // The link in this bullet is a product name, so it stays in the component
      // and is the same string in every language, as the privacy notice does with
      // the services it lists. The spaces live at the ends of the two fragments.
      rates: {
        strong: 'Official exchange rates where needed.',
        before: ' When a tool needs a currency conversion, your browser fetches reference rates from the ',
        after: ' API (a free, open service that combines the exchange rates published by central banks and other official sources). The request includes only your selected spending currency, not your asset data.',
      },
      noSignup: {
        strong: 'No signup, no account, no email needed.',
        rest: ' The tools are usable straight from the page. Nothing goes into the page address while you use a tool. An optional share link carries your inputs after the # sign, a part of the address browsers never send to a server, so you control whether to share, and with whom.',
      },
      education: {
        strong: 'Educational, not advice.',
        rest: ' Each tool shows you the maths behind the answer and the assumptions it makes, so you can apply the same logic to your own situation. For decisions that matter, talk to a qualified professional.',
      },
    },
    footer: {
      before: 'Want the longer reasoning behind these tools? Read the ',
      blogLink: 'nidhi learning path',
      middle: ', the curriculum that informs them, or learn what I ',
      beliefsLink: 'believe about money and planning',
      after: '.',
    },
  },

  /**
   * The home page. Longer than the prose namespaces because this page is a
   * story rather than a document: three steps, one worked example, and a list
   * of ways in. Split finely on purpose, so a translation can move a number or
   * a link to where its own grammar wants it without the component knowing
   * which language it is rendering. Anything with a `{name}` in it is filled by
   * `format()`; the names match the ones the component passes.
   */
  /**
   * The privacy notice. Unlike the other prose pages this one is a legal
   * document: the English is the version that governs in every edition, and
   * the component says so on any page that is not English (`englishIsAuthoritative`).
   *
   * The changelog is not in this catalog. It is a record of what the notice said
   * on a given day, written and dated in English, and having exactly one copy of
   * that record is the point of it, so its entries stay in the component and read
   * the same in every language. Only the framing around them is here, plus
   * `entriesInEnglish`, which explains that to a reader of a translation.
   *
   * Splits follow the editorial policy's rule. A `<strong>` lead and the prose
   * after it are separate keys, with the punctuation at the start of the second,
   * so a translation can move the colon. The component holds the `<code>`
   * elements and the anchors whose text is identical in every language: the
   * parameter names, the storage keys, the addresses, and the word a reader is
   * asked to put in an email subject. Product and service names stay in this
   * catalog and are deliberately the same string in every language; they are the
   * paths listed in IDENTICAL_OK in catalog.test.ts.
   */
  privacy: {
    meta: {
      title: 'Privacy Notice: How nidhi Handles Your Data | nidhi',
      description:
        'Plain-language privacy notice for nidhi.today: what we collect, why, where it lives, and how to get rid of it.',
    },
    schema: {
      name: 'Privacy Notice: How nidhi Handles Your Data',
      description:
        'Plain-language privacy notice for nidhi.today: what we collect, why, where it lives, and how to get rid of it.',
      breadcrumbHome: 'Home',
      breadcrumbThis: 'Privacy',
    },
    title: 'Privacy, honestly',
    intro:
      'The short version: we collect as little as we can, we don’t sell anything, and you can get rid of what we have whenever you want. The planner is not running yet. What this notice says about how the planner handles data applies once it is running.',
    /** The label before the date. The trailing space is the one before `<time>`. */
    updatedLabel: 'Last updated: ',
    updatedLink: 'see what changed',
    /**
     * Under the intro, on every page but the English one. Nothing renders it in
     * English, where a notice calling itself authoritative would be talking
     * about the page you are already reading; it is written out here because
     * this file is what a translator works from.
     */
    englishIsAuthoritative:
      'This notice is written in English, and the English version is the one that governs. The translation is here so you can read it in your own language.',
    sections: {
      collect: 'What we collect, and when',
      why: 'Why we collect it',
      whereItLives: 'Where it lives',
      whatWeDontDo: 'What we don’t do',
      retention: 'How long we keep it',
      rights: 'Your rights',
      children: 'Children',
      whoWeAre: 'Who we are',
    },

    /** The bold line that opens a list. The component supplies the `<strong>`. */
    lead: {
      always: 'Always, to keep the site working and improving:',
      withConsent: 'Only if you click “Sure, that’s fine” on the cookie banner:',
      newsletter: 'If you subscribe to the blog newsletter:',
      waitlist: 'If you join the planner waitlist:',
      volunteers: 'If you volunteer to help translate the site:',
      planner: 'In the planner at app.nidhi.today:',
      consentChoice: 'Your answer on the cookie banner:',
      browserOnly: 'Stored only in your browser, never sent to us:',
    },

    collect: {
      pageviews: {
        before: 'Pageview and page-leave events, via ',
        link: 'PostHog Cloud EU',
        after:
          '. That includes the URL you visited, the URL you came from, your approximate country (derived from your IP address, which PostHog then discards), and your browser, OS, and viewport size. No name, no email, no account. A random ID ties together the events of the page you’re on; unless you say yes on the cookie banner, it lasts only for that page and is never stored in your browser, so your visits aren’t linked to each other. The same goes for the tool events below. Two kinds of page send none: the short links that forward you to another page (the page they lead to sends the pageview), and an unlisted internal page for making QR codes, which loads no analytics and draws its codes on the device itself.',
      },
      // The bold clause sits mid-sentence, so `before` ends with the space that
      // precedes it and `after` begins with the colon that follows it.
      freeTools: {
        before:
          'Interaction events on the Free tools pages. On the loan comparison: which currency you pick; whether you switch an offer between solving for term and monthly payment, or between a fixed and a changing rate; that you add or remove an offer (with how many there are and which slot, A to E, never its name); which results tab you open, and which offer you pick there or open the details of; that you changed the time horizon or a refinance setting (which setting, never its value); that a field was left invalid (how many offers, which slot and which kind of problem); whether you open the share dialog, copy the shareable link or open a shared view (with how many offers it holds and its campaign source); and whether you reset the form. ',
        strong: 'The financial values you type are never sent',
        after:
          ': not the loan amount, not the interest rate, not the fees, not the lender’s name. The whole point of the calculator is that the maths runs in your browser.',
      },
      toolAddresses:
        'On every free tool, the page address never carries what you type, so the page URL that analytics records cannot either. The tools do not write your inputs into the address while you use them. A share link carries them after the # sign, a part of the address browsers never send to a server, and the page moves them out of the address bar before analytics start. As a backstop, the analytics script removes everything except campaign parameters (utm_source and the like) from any free-tool address before an event is sent.',
      toolExports:
        'Every free tool can download a spreadsheet of its results, or make a PDF report: a short summary of the results that your browser’s print dialog prints or saves as a PDF. Both are made in your browser and never uploaded. The file or printout holds the values you entered, and once saved it is outside our reach (your downloads folder, synced folders, backups, other apps), so we cannot see or delete it. Your browser may add the page address and the date to a printout’s header or footer; you can turn that off in the print dialog. Using either sends one event that says which of the two you used, and nothing else.',
      netWorth: {
        before:
          'Interaction events on the net worth calculator: which spending currency you pick; that you add or remove a row, or upload or download a CSV file (with the number of rows; for a file that could not be read in full, how many lines failed and which kind of problem the first one had); that exchange rates failed to load (with the spending currency and one of a few fixed reasons) and whether you retry; whether you open the share dialog, which kind of link you copy (with or without amounts) and whether you open a shared view (with its kind, how many currencies it holds and its campaign source); and whether you reset the form. ',
        strong: 'The names, amounts and totals you enter are never sent.',
      },
      monteCarlo: {
        before:
          'Interaction events on the Monte Carlo simulator: which currency you pick, which return setting and number of simulated paths you choose, whether you switch withdrawals on or off, whether you open the results table, whether you copy the shareable link, and whether you reset the form. ',
        strong: 'The amounts, years, fees and mix you enter are never sent.',
      },
      inflation: {
        before:
          "Interaction events on the inflation calculator: which question you pick (buying power later, cost later, past to today, keeping up), which currency and which country's history you pick, whether you use a country's average as the rate, whether you copy the shareable link, and whether you reset the form. Picking a country loads its history from nidhi.today itself, never from the World Bank. ",
        strong: 'The amounts, rates and years you enter are never sent.',
      },
      investOrPayOff: {
        before:
          'Interaction events on the invest or pay off calculator: that a comparison was shown, whether you copy the shareable link, whether you export a spreadsheet or PDF, whether you reset the form, and whether you open a shared view, with its campaign source. Unlike the other tools, none of them carries a choice you make: not the country, the currency, the return setting or the comparison date. If you accept the cookie banner, clicks inside the calculator\'s form are not recorded and heatmaps are paused on that page. Picking a country loads its inflation history from nidhi.today itself, never from the World Bank. ',
        strong: 'The debt, payments, rates, amounts, fees and taxes you enter are never sent.',
      },
      // Two `<code>` elements in one sentence, so the component supplies both
      // and takes `middle` as the comma between them.
      campaigns: {
        before: 'Campaign parameters (',
        middle: ', ',
        after: ', etc.) if you arrived from a link we or someone else tagged.',
      },
      lessonShare:
        'Sharing or saving a lesson: the system share sheet opens only when you tap Share, and the link and title go to the app you choose. The WhatsApp and email links contact those destinations only when you tap them. A link shared or copied with these buttons carries campaign parameters that say only that it was shared and how, nothing about you, and when someone opens it their pageview includes them. Save as PDF uses your browser’s print window on your device and uploads nothing. To explain what to do in an app’s browser that cannot print, the page reads your browser’s name on your device and does not send the result.',
      consentClicks:
        'Click heatmaps and autocaptured events: basically, which elements on a page get clicked, including clicks on things that don’t respond (“dead clicks”). We use this to spot broken links and layouts that confuse people. We don’t record page-speed measurements or browser errors at all. A click is described only by the label the site gives an element (its data-attr), the kind of element and its position on the page: never its text, its accessibility label or any other attribute, which could hold what you typed.',
      consentVisitorId:
        'A random visitor ID that PostHog keeps in your browser (localStorage), so your visits are linked to each other. It holds no name or email, but because it links your visits over time, it tells your browser apart from others. That makes it pseudonymous, not anonymous, which is why it waits for your yes. Saying no later removes it; after that, the ID lasts only for the page you’re on, so later events aren’t linked to earlier ones.',
      planner: {
        anonymous:
          'Unless you say yes on the cookie banner: pageviews and usage events, such as which screen you opened, or that you added an account, ran a projection or saved a what-if. Those events record amounts only as rough ranges. They carry no name, email or account ID, and every account or item ID in a page address is replaced before anything is sent. Nothing is stored in your browser for them.',
        consented:
          'Only if you say yes: the same events, linked to a code made from your account, so we can see where one person gets stuck across visits. The code doesn’t contain your name, email or account ID and can’t be turned back into them, but we can match it to your account when you ask us to find or delete your events. PostHog then keeps a random visitor ID in your browser to join your visits.',
      },
      consentChoice: {
        before: 'Since November 6, 2026, it is kept in a cookie (',
        after:
          ') for nidhi.today and its subdomains, which include the planner, for a year, so one answer covers both. It holds only “accepted” or “declined”, and your browser sends it with each request to both sites.',
        older:
          'A choice made before that date stays in your browser’s localStorage under the same name and applies on this site only; the planner asks for itself. Once this site sees a shared answer, that older copy is removed, so it can’t come back here. If your browser blocks cookies, your answer is kept in this site’s localStorage instead, applies on this site only, and lasts until you clear your browser data.',
      },
    },

    newsletter: {
      email: 'Your email address.',
      page: 'The page you subscribed from (so we know whether the list of lessons or a specific lesson or guide got you there).',
      timestamps: 'Timestamps for when you subscribed, confirmed, and (if you do) unsubscribed.',
      status: 'Your subscription status: pending, confirmed, or unsubscribed.',
      analytics:
        'Our newsletter’s own events (you subscribed, confirmed or left) are recorded in PostHog under a code made from your email address (a SHA-256 hash), so we can see how many people confirm. Only with a yes on the cookie banner does subscribing also link this browser’s pageviews to that code, so we can see which pages lead people to subscribe.',
      total:
        'If enough people subscribe and confirm, the site may show a rounded-down total of confirmed subscribers. It never shows any email address, or whether any particular person has subscribed.',
      // The address itself is a `<code>` in the component.
      from: {
        before: 'Newsletter emails come from ',
        after: '. Add it to your contacts so the emails about new lessons and guides reach your inbox.',
      },
    },
    waitlist: {
      email: 'Your email address.',
      page: 'The page you signed up from.',
      timestamp: 'Timestamp for when you signed up.',
      singleOptIn: 'No confirmation email is required. If we invite you, the planner records the invitation’s status as described below.',
      invites:
        'To choose whom to invite to the planner beta, a nidhi admin reads this list through the planner’s admin tools. Those tools reach the sheet through a protected link, with a secret key that stays on the planner’s server and is never shown to admins. This read sends the planner only your email address, the page you signed up from and when you signed up. Being on the list invites no one by itself: a person picks every invite. The waitlist still sends you one email: your invite.',
      total:
        'The site may show how many people are waiting for a beta invite: the people on this waitlist plus the volunteers who ticked the planner beta box, each counted once even if they are on both. Our Google account works out that number, and only the number leaves it. Below 20 no number is shown. From 20 it is rounded down, to a multiple of 5 up to 49 and to a multiple of 10 from 50. No email address is displayed. Someone who already knows about a particular signup or beta choice may be able to infer it from a change in the total.',
      from: {
        before: 'The invite email will come from ',
        after: '. Add it to your contacts so it doesn’t land in spam.',
      },
    },
    /**
     * The list of what stays in the browser. Each row is the sentence around
     * one `<code>` storage key, which the component supplies so that the key
     * reads the same in every edition.
     */
    volunteers: {
      form:
        'The volunteer page at nidhi.today/volunteers/ is part of this site. Like the other pages here, it sends a pageview and page-leave event. Its button opens a Google Form run by our Google Workspace account; if you accept the cookie banner, a click on that button is recorded by its label, volunteers-form. Your answers go to Google only when you submit the form. You do not need to sign in, and your Google account is not part of the answers we receive.',
      answers:
        'Your email address, and what you choose to tell us: the name to credit, which languages, whether you have a financial background (and a note about it, if you add one), how you would like to help, whether you want credit on the site, and your level in each language.',
      consent:
        'Your consent to be contacted by email about translating, whether you also asked to be invited to the planner’s beta (a separate, optional choice), and the time you sent the form.',
      credit:
        'If you ask for credit, the name you gave may appear on the site, listed with the others who helped with that language. You can change it or have it removed at any time.',
      agreement:
        'If you go on to contribute, we ask you by email for permission to publish your work. Your reply is the record of that permission: your legal name, your email address, the wording you accepted and the date. It stays in our Google Workspace email, we never publish it, and we use it only to show that permission was given.',
      review:
        'Once you have given us that permission, we send you a link to your own copy of a review sheet in Google Sheets, in our Google Workspace account. It holds the site’s words, or the terms for a glossary, and what you add: for each row, your verdict, any suggestion and its reason, and whether you used AI or a translation tool. Your copy is shared as “anyone with the link can edit”, so you don’t need to sign in, and we give its link to no one else. Anyone you pass the link to can open, copy, download and change it, so please keep it to yourself.',
      reviewIdentity:
        'If you open the sheet while signed in to a Google account, Google may show that account’s name to us and to anyone else who has the link, for example in the sheet’s version history or on a comment. Signed out, you may appear as an anonymous animal instead. We don’t ask you to sign in.',
      reviewSubmit:
        'When you tell us by email that a batch is done, we save a copy of it as it was, in a private sheet of its own, with our notes on what you suggested and judged, and the dates. Only nidhi can open it. A short code, not your name, connects your review copy to you; the link between the code and you is kept in the private sheet that holds your form answers.',
      reviewShared:
        'If more than one volunteer works on a language, we may send each of them a separate sheet showing the others’ suggestions and reasons, after removing names, email addresses and anything else that identifies the person, under a label that changes every round. In a small group, someone could still guess who wrote what.',
      followUp:
        'In the private sheet that holds your form answers, we also note a follow-up status, the date of our last contact with you and the code of any review copy we send you, to manage replies and apply the retention period below. A new response sends us a notification that contains none of your answers. A person reads every response, and no reply, decision, credit or beta signup happens automatically.',
      invites:
        'If you ticked the planner beta box, a nidhi admin can read your email address and when you submitted the form through the planner’s admin tools, which use the same kind of protected link, to choose whom to invite. This read sends the planner only those two things, and only for people who ticked the box; your other answers stay in the sheet. Ticking the box invites no one by itself: a person picks every invite, and the invite is the one email that comes from it.',
      total:
        'If you ticked the planner beta box, you are also counted in the total of people waiting for a beta invite that the site may show (described under the waitlist above), once even if you are on the waitlist too. Only the number is displayed, never your address. The same possibility of inference described above applies here.',
      google:
        'The form page itself is Google’s, so Google’s own terms and privacy policy apply while you fill it in.',
    },
    browserStorage: {
      theme: { before: 'Your light/dark/system theme preference (', after: ').' },
      internal: {
        before: 'For the nidhi team only: a flag (',
        after:
          ') set by opening a page from a special link, so our own visits aren’t counted. While it is set, no analytics run in that browser at all.',
      },
      reading: {
        before: 'Which lessons you’ve read (',
        after:
          '), so we can show a subtle “read” indicator next time and suggest your next lesson on the homepage and the learning path, including the next step on each route under “Which sounds like you?”.',
      },
      subscription: {
        before: 'Whether you’ve confirmed your newsletter subscription (',
        after:
          '), so we stop showing you the subscribe form on every page once you’ve completed the double-opt-in loop. Set only when you click the confirmation link in your email; never contains your email address.',
      },
      dismissed: {
        before: 'Whether you’ve dismissed the newsletter subscribe prompt (',
        after:
          '), so we honour your choice to not see it again for a while. Contains only a dismissal type and timestamp, no email address or personal data.',
      },
      waitlistSignedUp: {
        before: 'Whether you’ve signed up for the planner waitlist (',
        after:
          '), so we stop showing you the waitlist form on future visits. Contains only a status flag and timestamp, never your email address.',
      },
    },
    clearsEverything: 'Clearing your browser’s site data wipes everything in this list instantly. It doesn’t delete events already sent to PostHog: in the planner, ask us to find and delete yours; on this site we can single them out only if they are linked to your newsletter code.',

    why: {
      analytics: {
        lead: 'Analytics:',
        rest: ' to figure out which lessons and guides actually help people and which ones lose them halfway through. We can’t fix what we can’t see.',
      },
      newsletter: {
        lead: 'Newsletter:',
        rest:
          ' to email you when a new lesson or guide is published, plus one reminder if you start subscribing but do not confirm within 3 days (sent between 9 AM and 12 PM Prague time). No other emails. No promos, no “we miss you” sequences, no cross-promoting other products.',
      },
      waitlist: {
        lead: 'Waitlist:',
        rest: ' to send you exactly one email when access to the nidhi planner opens for you: your beta invite. Nothing else. Not a newsletter, not a drip sequence, not cross-promotion.',
      },
      volunteers: {
        lead: 'Volunteers:',
        rest: ' to understand your languages, your level and your financial background, to contact you about translating, to review and improve the site’s words with you, to credit you on the site if you asked for it, to invite you to the planner’s beta when it opens if you asked for it, and, if you go on to contribute, to keep the record of your permission. Nothing else.',
      },
      localPreferences: {
        lead: 'Local preferences:',
        rest: ' to make the site feel consistent for you without a server round-trip. All of that stays on your device.',
      },
    },

    where: {
      /**
       * The five processors. `posthog`, `google`, `planner` and `github` name a service, so
       * the name is the same string in every catalog; `browser` is prose and is
       * translated. Google's row is the only one with two `<code>` addresses in
       * it, which is why it is the only one with a `middle`.
       */
      processors: {
        posthog: {
          name: 'PostHog Cloud EU',
          rest: ' (Frankfurt, Germany): our analytics processor. Session recording is off. On this site we use their standard product, with no custom person properties that would identify you, unless you subscribe, in which case your subscription status becomes a property on the person record for funnel analysis. In the planner, with your yes, events are linked to the account code described above.',
        },
        google: {
          name: 'Google Workspace',
          before: ' (Google Cloud EU regions): our email addresses (',
          middle: ' for general contact and support, ',
          after:
            ' for automated product emails like beta invites and newsletter sends) and the Google Sheet that stores newsletter subscribers and waitlist signups (in separate tabs), and the Google Form for volunteer translators with the sheet its answers go to. These sheets are private: nidhi admins can read them directly, and the planner’s server can retrieve only the fields described under the waitlist and the volunteer form. The waitlist’s script also opens the volunteer sheet, inside our Google account, to work out the total of people waiting for a beta invite; only that number leaves it. Volunteers’ review copies are kept in the same account but are not private in that way: anyone with a copy’s link can open and edit it, as described under the volunteer form. The saved batches, our notes on them and the record of published wording are private.',
        },
        planner: {
          name: 'DigitalOcean',
          rest:
            ' (Frankfurt, Germany; region FRA1, in the EU): planned to host the planner’s database once the planner is running. Until then nothing is stored there. That database will hold only the email addresses an admin invites and the invitation records described under “How long we keep it”. Account data will be covered by the planner’s own privacy notice.',
        },
        github: {
          name: 'GitHub Pages',
          rest: ' (a GitHub / Microsoft service): hosts the static files of this website. GitHub keeps short-lived server access logs for abuse prevention. We don’t read them and don’t get copies.',
        },
        browser: {
          name: 'Your browser',
          rest: ': for the local preferences listed above.',
        },
      },
      thatIsAll:
        'These are the services that handle data for everything this notice describes. There’s no other processor in a footnote somewhere.',
      // The bold lead names the service; the component supplies the address in
      // parentheses after it, and `rest` carries the comma that follows them.
      frankfurter: {
        lead: 'One service your browser contacts directly: Frankfurter',
        rest: ', a free, open service that combines the exchange rates published by central banks and other official sources. Your browser asks it for the latest rates when you open the net worth calculator (and again if you change your spending currency there). The request names only currency codes, never your amounts or anything you typed, and the reply is a table of rates for many currencies, of which the calculator keeps the ones it offers. Like any request your browser makes, it shows Frankfurter your IP address and browser type. It goes straight from your browser to Frankfurter, so we never see it, and Frankfurter is independent of us: what it keeps is up to them.',
      },
    },

    dontDo: {
      ads: 'We don’t run ads. No ad tech on this site at all.',
      sell: 'We don’t sell, rent, license, or syndicate your data to anyone.',
      crossSite:
        'We don’t track you across other companies’ websites. No Facebook pixel, no Google Ads tag, no LinkedIn Insight, no TikTok pixel, no retargeting of any kind.',
      screen: 'We don’t use session recording or analytics to capture your screen, keystrokes, form values, or a continuous scroll stream, on this site or in the planner.',
      replies: 'Replies to newsletter emails reach a person at hello@nidhi.today, who reads them. We never feed them into any analytics or ads system.',
      imports: 'We don’t import the newsletter list into other tools or mailing systems. When an admin asks, the planner reads the limited waitlist and volunteer beta details described above to help choose whom to invite. Only addresses an admin invites are saved in its database, together with invitation records.',
    },

    retention: {
      analytics: {
        lead: 'Analytics events:',
        rest: ' 12 months (PostHog’s default retention; we haven’t extended it), then auto-deleted. This covers the planner’s events too.',
      },
      newsletter: {
        lead: 'Newsletter subscribers:',
        rest: ' while you’re subscribed, plus up to 30 days after you unsubscribe so we can make sure you don’t get one more email by accident. After that, the row is deleted.',
      },
      waitlist: {
        lead: 'Waitlist signups:',
        rest: ' until we send the invite email and you’ve had time to act on it, or until you ask us to remove you. Email us anytime.',
      },
      volunteers: {
        lead: 'Volunteer form answers:',
        rest: ' until you ask us to remove them, or two years after our last contact with you, whichever comes first. The same applies to your review copies, the saved batches and our notes on them, and the separate sheets that showed your suggestions to other volunteers: a batch you send counts as contact, we check every month for anything past two years, and when you ask, we delete those files within 30 days. We also delete a review copy once the changes from its round are on the site. Deleting a whole file removes its version history with it. After we empty the Drive trash, Google lets our admin restore a deleted file for up to 25 days; then it is gone for good. We cannot recall copies that someone with a link made themselves. A credit on the site stays until you ask us to remove it. The record of your permission stays while we use your work, and after that only as long as reasonably necessary to establish, exercise or defend legal claims. For wording of yours that we published, that record also says which wording it was, which batch it came from and when you sent it, linked to your reply giving permission; the rest of the batch is not kept.',
      },
      invites: {
        lead: 'Planner beta invitations:',
        rest:
          ' if an admin invites you from either list, the planner will store your email address, when the invitation was created, its expiry, whether it was withdrawn or used, and which account used it. An admin may also add a short note to an invitation, such as who it is for; only nidhi admins see it, and it is deleted with the record. Unused invitation records are deleted 30 days after they expire or are withdrawn. An invitation with no end date stays until it is withdrawn or used. Used invitation records are deleted with the account. To have yours removed earlier, email hello@nidhi.today: that covers both the sheet entry and the planner record.',
      },
      bounced: {
        lead: 'Bounced or invalid emails:',
        rest: ' removed as soon as we notice them, usually within a week.',
      },
      sendRetry: {
        lead: 'A lesson email that could not be sent:',
        rest: ' if the lesson email to you fails to send, the newsletter script keeps a short code made from your address (part of a SHA-256 hash, never the address itself), how many times it tried and the kind of error. Unknown errors are retried on later runs, up to three attempts in total; addresses refused by the mail service are not retried. These notes are deleted once that lesson has gone out to every subscriber it can reach.',
      },
      visitorId: {
        lead: 'Your PostHog visitor ID (only with your yes):',
        rest: ' until you clear your browser data, or until you say no on the cookie banner, which removes it.',
      },
      consentCookie: {
        lead: 'Your cookie-banner cookie:',
        rest: ' a year from your choice, or until you clear your browser data. A new choice starts the year again.',
      },
      localStorage: {
        lead: 'Your local preferences:',
        rest: ' until you clear your browser data. We never see them.',
      },
    },

    rights: {
      intro:
        'Under the GDPR (and similar regulations), you have the right to ask us what we hold about you, correct it, export it, restrict how we use it, object to it, or delete it.',
      unsubscribe:
        'For the newsletter, unsubscribing is a one-click link in every email we send, and that also schedules the deletion described above. For the waitlist, the volunteer form and the review sheets, email us and we’ll remove you, your review files and any credit on the site. If you contributed, we keep only the record of your permission, as described above. We’ll do it manually for any of these.',
      analytics: {
        before:
          'On this site, analytics events aren’t linked to your name or account, so we can’t look up “your” events. The exceptions are newsletter events and pageviews linked to your newsletter code: we can find and delete those when you ask. In the planner, events are linked to you only if you said yes on the cookie banner; then we can find and delete them too. Saying no doesn’t delete events already sent. Saying no, or using a content blocker, breaks nothing on either site. You can change your answer any time with ',
        strong: 'Cookie settings',
        after: ' at the bottom of every page; saying no there straight away stops click recording, stops the visitor ID being saved in your browser, and in the planner stops new events being linked to you.',
      },
      // The address is the component's, and so is the word the reader is asked
      // to type in the subject: the same inbox reads every edition, and the
      // word has to be the one that reaches it.
      contact: {
        before: 'For anything else, email ',
        middle: ' with the word ',
        after: ' in the subject. We reply within a few days.',
      },
    },

    children:
      'This site is written for adults trying to figure out their own money. We don’t knowingly collect anything from children under 16. If you think we have, email us and we’ll delete it.',

    whoWeAre: {
      intro:
        'nidhi is a small independent project. No investors, no growth team, no ad budget. Currently built and run by one person in Prague.',
      /** The two handles are the component's; only the tail of each row is here. */
      contact: {
        hello: ': for anything, privacy or otherwise',
        instagram: ': if you prefer DMs',
        beliefsLink: 'Our beliefs',
        beliefsRest: ': if you want the why',
      },
    },

    /**
     * The framing around the changelog, not its entries. See the namespace
     * comment above for why the entries are not translated.
     */
    changelog: {
      eyebrow: 'Changelog',
      title: 'Changes to this notice',
      intro: {
        before:
          'We update this page in place. Every change gets an entry in the log, newest first, no matter how small. The latest three are shown below; the complete changelog keeps every entry word for word, on a page for each year. Changes that affect how we handle personal data (a new processor, a new category of data, a retention change) are flagged ',
        after: '.',
      },
      second:
        'We don’t push “we updated our privacy notice” emails. If you want to keep an eye on it, bookmark this page or read the log below when you’re curious. If a change ever makes you uncomfortable, unsubscribing from the newsletter is a one-click link in every email, and clearing your browser’s site data wipes everything stored locally.',
      entryLink: 'Permanent link',
      entryLinkLabel: 'Permanent link to the entry of {date}',
      archiveLink: 'Browse the complete changelog',
      archiveRange: '{count}, from {from} to {to}',
      // Three forms, picked by `plural()`: Hindi's word for "change" does not
      // inflect for number, and Czech has a third form for 2 to 4. English's
      // `Few` is its plural, like every English `Few`.
      countOne: '{count} change',
      countOther: '{count} changes',
      countFew: '{count} changes',
      materialTag: 'material',
      materialLabel: 'Material change',
      /**
       * Under the changelog heading, on every page but the English one. The
       * entries below it are English in every edition, so a reader of a
       * translation is owed the reason.
       */
      entriesInEnglish:
        'The log below is kept in English, in the words it was written in, and is not translated: it is a record of what this notice said on a given day.',
    },
    /** The changelog's own pages: the index at /privacy/changelog/ and a page per year (#722). */
    archive: {
      index: {
        meta: {
          title: 'Privacy Notice Changelog | nidhi',
          description: 'Every change to the nidhi privacy notice since it was first published, newest first, kept word for word as it was written and grouped by year.',
        },
        title: 'Privacy notice changelog',
        intro: 'Every change to the privacy notice has an entry here, newest first, kept word for word as it was written, on a page for each year. It is a record of what changed and when, not a set of old copies of the notice.',
        yearsLabel: 'Years',
      },
      year: {
        metaTitle: 'Privacy Notice Changelog, {year} | nidhi',
        metaDescription: 'Every change to the nidhi privacy notice in {year}, newest first, word for word as written: what the site collects, stores and sends, and when that changed.',
        title: 'Privacy notice changelog: {year}',
        intro: 'Every change made to the privacy notice in {year}, newest first, each entry word for word as it was written. This is a record of changes, not old copies of the notice: what applies today is in the current notice.',
        monthsLabel: 'Months in {year}',
        otherYears: 'Other years',
      },
      backToNotice: 'Read the current privacy notice',
      allYears: 'All years of the changelog',
      breadcrumb: 'Changelog',
    },
  },

  /**
   * The 404. One file serves every missing path on the host, in both languages,
   * with the path prefix deciding which of the two blocks is shown, so these
   * strings are the only page copy on the site that is not reached through a
   * route's own locale.
   */
  /** A long page's list of its own sections, and the fold of its older corrections. */
  longPage: {
    sections: 'On this page',
    olderCorrections: 'Earlier corrections ({n})',
  },

  notFound: {
    meta: {
      title: 'Page not found (404) | nidhi',
      description:
        "That page doesn't exist on nidhi. It may have been moved, the URL might be mistyped, or the link may be out of date. Head back home to continue.",
    },
    heading: '404',
    body: "The page you're looking for doesn't exist.",
    cta: 'Go home',
    lessons: 'Lessons',
    tools: 'Free tools',
  },

  /**
   * The newsletter box: compact on the learning path, full under a lesson. It
   * posts to the same endpoint in every language and the emails it leads to
   * are English, like the lessons they announce, so a page in another language
   * says so (`inEnglish`, shown only outside English).
   */
  subscribe: {
    region: 'Newsletter subscription',
    title: 'Receive new lessons directly in your inbox',
    text: 'One email when something new goes up. No spam, unsubscribe anytime.',
    inEnglish: 'The lessons and the emails are in English.',
    /** Under the text once 20 people have confirmed, rounded down to a multiple of 20 (src/utils/newsletterCount.ts). */
    readers: '{n}+ readers get new lessons by email.',
    emailLabel: 'Email address',
    /** In the empty field, as its label is not shown: one short word, so it fits at a large text size (#641). */
    button: 'Subscribe',
    /** Split around the link, so a translation can move it inside the sentence. */
    privacyBefore: 'Double opt-in. ',
    privacyLink: 'Privacy notice',
    privacyAfter: '.',
    rssFollow: 'Follow by RSS',
    alreadySubscribed: 'I already subscribed',
    notNow: 'Not now',
    successTitle: 'Check your inbox',
    successBefore: 'A confirmation link is on its way to ',
    successAfter: '. Click the button in that email to finish subscribing. Takes a second.',
    /** Stands in for the address until the script fills in the one typed. */
    yourEmail: 'your email',
    /** Covers an address that was already subscribed, which gets no new email: the form never says which case it is. */
    hintBefore: 'No email after a minute? If this address was already subscribed, nothing changes and no new email comes. Otherwise check spam, or ',
    hintRetry: 'try a different address',
    hintAfter: '.',
    compactSentBefore: 'Confirmation link sent to ',
    compactSentAfter: '.',
    compactRetry: 'Use a different email',
    /** The check shown before anything is sent, with the typed address after it. */
    confirmPrompt: 'Is this the right address?',
    confirmYes: 'Yes, subscribe',
    confirmChange: 'Change it',
    noScript: 'Signing up needs JavaScript, which is off or blocked in this browser. You can also write to hello@nidhi.today.',
    undo: 'Undo',
    dismissedPermanent: 'Thanks for subscribing! This banner won’t show on this device again.',
    dismissedLater: 'This banner will be back later.',
    sending: 'Sending…',
    notConfigured: 'Subscriptions are not configured yet. Check back soon, or grab the RSS feed.',
    /** Shown when the outcome is not known (no answer, an error page): the request may have worked, and a repeat changes nothing. */
    error: 'It’s not clear whether that went through. Please try again; trying twice is safe.',
    /** Shown when the day's limit is reached: nothing was written. The same for every address, so it says nothing about who is on the list. */
    busy: 'Sign-ups are paused for today. Please try again tomorrow.',
    /** Shown when the script refused the address. */
    invalidEmail: 'That address doesn’t look right. Check it and try again.',
  },

  /**
   * The early-access waitlist box, on the home page and on the net worth tool.
   * It posts to the same Google Apps Script endpoint in every language, and the
   * email it triggers is English, so the copy promises one email and no more:
   * the box must not promise a language the email does not arrive in.
   */
  waitlist: {
    region: 'Early-access waitlist',
    heading: 'Get an invite to the planner beta',
    /** From 20 people, rounded down: {n} is the rounded number. */
    waitingAtLeast: '{n}+ people are waiting for a beta invite.',
    /** After the heading: the beta reward, with a link to /beta/ (left out on that page). */
    beta: { before: "Beta testers get the paid features free for 12 months after launch. ", link: "How the beta works" },
    /** Outside English only (#943): the beta and its invite start in English. Left out on /beta/, which says it itself. */
    inEnglish: 'The planner beta and its invite email are in English first. Other languages are added one at a time.',
    emailLabel: 'Email address',
    /** In the empty field, as its label is not shown: one short word, so it fits at a large text size (#641). */
    cta: 'Join the waitlist',
    /** Split around the link, so a translation can move it inside the sentence. */
    privacyBefore: 'One email, with your invite, when access opens. ',
    privacyLink: 'Privacy notice',
    privacyAfter: '.',
    successTitle: "You're on the list",
    /** Also true for an address already on the list: the page never says which case it is. */
    successBody: "Your invite comes by email when access opens. It’s the only email the waitlist sends.",
    /** On the home page, for a browser that has already joined: shown with `successTitle` instead of the form. */
    rememberedBody: 'You’ve already joined from this browser. Your invite comes by email when access opens, so there’s no need to sign up again on another device.',
    /** The check shown before anything is sent, with the typed address after it. */
    confirmPrompt: 'Is this the right address?',
    confirmYes: 'Yes, add me',
    confirmChange: 'Change it',
    noScript: 'Signing up needs JavaScript, which is off or blocked in this browser. You can also write to hello@nidhi.today.',
    /** Shown on the button while the request is in flight. */
    sending: 'Sending…',
    /** Shown when the build has no endpoint configured, so a signup cannot land. */
    notConfigured: 'Signups are not configured yet. Check back soon.',
    /** Shown when the outcome is not known (no answer, an error page): the request may have worked, and a repeat changes nothing. */
    error: 'It’s not clear whether that went through. Please try again; trying twice is safe.',
    /** Shown when the day's limit is reached: nothing was written. The same for every address, so it says nothing about who is on the list. */
    busy: 'Sign-ups are paused for today. Please try again tomorrow.',
    /** Shown when the script refused the address. */
    invalidEmail: 'That address doesn’t look right. Check it and try again.',
  },
  /** Shared by the free tool pages: the use-cases list under the lead, and the planner block above the waitlist box. */
  toolPage: {
    useCasesHeading: "What you can use it for",
    plannerHeading: "What the planner beta will add",
    plannerNote: "In the planner you'll enter your numbers once, or import a spreadsheet, and every view can draw on all of them. Nothing typed on this page is sent there.",
  },
  home: {
    meta: {
      title: 'nidhi | Understand your money and plan what comes next',
      description:
        'Free personal finance lessons and private tools to understand your money and plan your future, from the basics to finances that span currencies.',
      imageAlt:
        'nidhi: Money, understood. Free personal finance lessons and private tools to understand your money and plan your future.',
    },
    /** Structured data, not visible text. It still reads in the page's language. */
    schema: {
      slogan: 'Money, understood',
      organization:
        'nidhi helps ordinary people understand their money: free, structured personal finance lessons, private in-browser tools, and a planner for their financial future. It starts with the basics and keeps working as finances get more complex, including when money spans currencies and countries.',
      knowsAbout: [
        'Personal finance',
        'Financial literacy',
        'Net worth',
        'Emergency funds',
        'Investing',
        'Financial independence',
        'Retirement planning',
        'Behavioural finance',
        'Multi-currency finance',
      ],
      site: 'Money, understood. Learn personal finance, understand your own money, and plan your future, from the basics to finances that span currencies and countries.',
    },
    /**
     * The bar under the header that points to /volunteers/ while the call
     * runs. The whole bar is one link; `link` is drawn as a pill after `text`,
     * and the page adds the arrow.
     */
    volunteers: { text: 'Fluent in another language?', link: 'Help translate nidhi' },
    hero: {
      heading: 'Understand your money, one step at a time',
      lead: 'Read a short lesson. Try it on your own numbers with a free tool. Soon, see the whole picture in the planner.',
      /** Jumps to the planner section; the page adds the arrow. */
      plannerLink: 'See the planner',
    },
    /**
     * "Which sounds like you?", beside the hero: three readers' situations, each
     * followed through a lesson (Read), a free tool (Try) and the planner
     * (Plan). Keyed by `SITUATIONS` in src/utils/home/startingPoints.ts. Each
     * `who` is a reader speaking, so it carries its own quotation marks;
     * `lesson` is a short form of the lesson's title (the lesson itself is in
     * English), and the Plan row is the planner question in `planner.questions`.
     * The reader who is new to money (`basics`, first) gets no invented planner
     * question: its `plan` says what the planner brings together, in the
     * planner section's own words, without quotation marks.
     */
    situations: {
      heading: 'Which sounds like you?',
      read: 'Read',
      try: 'Try',
      plan: 'Plan',
      /** Under a planner question, on its own line with a clock mark: the planner is not open yet. */
      soon: 'in the planner, soon',
      /** Counts filled in at build: live ladder lessons and released tools. */
      more: 'Many more questions like these, across {lessons} lessons and {tools} tools.',
      /** Jumps to the lessons section; the page adds the arrow. */
      moreLink: 'Find yours',
      items: {
        basics: { who: '“I’m new to money and want a clear place to start.”', lesson: 'What is net worth?', plan: 'What you own, owe, earn and spend, together' },
        currencies: { who: '“I have money in more than one country.”', lesson: 'Managing money across currencies' },
        loans: { who: '“I’m comparing loan offers.”', lesson: 'How to compare loan terms' },
      },
    },
    /** The lessons section: the ways in, one line each. */
    lessons: {
      /** A link to the learning path; the page adds the arrow. */
      heading: 'Learn the idea, with free lessons',
      body: 'Short lessons, for any country. Route 1 assumes no prior knowledge.',
      finderLink: 'Not sure? Find lessons for what you need',
      /** Read before each route line, and hidden: the intro names "Route 1" and the badge is drawn, not read. */
      routeN: 'Route {n}: ',
      foot: 'See all lessons',
      /** A route whose lessons are still scheduled: shown, not linked. */
      comingSoon: '{level} · lessons coming soon',
      comingSoonNoLevel: 'More lessons',
      levelCount: '{level} · {count} lessons',
      severalLevels: 'Lessons from several levels',
      start: 'Start',
      /** Replaces `start` for a route the reader has already begun. */
      doorContinue: 'Continue with ',
      /** Replaces it once every lesson on the route is read. */
      doorRead: 'Route read. ',
      doorPath: 'Keep going on the learning path',
      inclusiveGo: 'Explore',
    },
    /** The tools section. */
    tools: {
      /** A link to /free/; the page adds the arrow. */
      heading: 'Try it on your own numbers, with free tools',
      body: 'No account. Tools run in your browser: what you type stays on your device.',
      /** Opens the privacy notice at its free-tools paragraph. */
      privacyLink: 'How the tools handle your numbers',
    },
    /** The planner section, beside the waitlist. */
    planner: {
      badge: 'Beta: first quarter of 2027',
      /** A link to /beta/; the page adds the arrow. */
      heading: 'See it all together, in the planner',
      body: "Each tool answers one question. The planner keeps the whole picture together: what you own, owe, earn and spend, with the assumptions shown.",
      questions: {
        loan: '“How would a new loan change what I can save?”',
        currencies: '“How do my accounts in different currencies add up?”',
      },
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: 'Why nidhi? A note from the founder',
      /** The founder's own words. The founder is never given a gender in any language. */
      quote: '“A lot of money advice ends with an investment to buy. At nidhi, nothing does. I believe financial literacy is everyone’s right. The lessons, free forever, explain in plain words how each idea works and where it breaks. So your decisions are informed choices, not guesses.”',
      signOff: 'With love, from Prague',
      trustLine: 'No ads. No data selling. Sources cited.',
    },
    /** The card beside the founder's note, while the call for translators runs. */
    helpCard: {
      heading: 'Help translate nidhi',
      /** Names the number of languages in words; the page fails the build if LOCALES no longer has five. */
      body: 'The interface is in five languages, translated with AI help. Check a translation, or help translate the English-only lessons.',
      link: 'Learn more',
    },
    faq: {
      heading: 'Common questions',
      /**
       * Questions and answers. The same text is printed on the page and
       * published as FAQPage structured data, so it is written once here.
       */
      items: [
        {
          q: 'What does nidhi cost?',
          a: 'The lessons and the free tools cost nothing and need no account. The lessons will stay free, with no paywall. The planner’s beta is free too. After launch the planner will have a free plan and paid features, and beta testers get the paid features free for 12 months.',
        },
        {
          q: 'Is this financial advice?',
          a: 'No. nidhi is educational: it explains how money works and lets you model your own situation. It is not a licensed financial adviser. For decisions that matter, talk to a qualified professional.',
        },
      ],
    },
    /** The level names, as a level is named on a card. */
    levels: {
      discovery: 'Discovery',
      building: 'Building',
      psychology: 'Psychology',
      optimizing: 'Optimizing',
      mastery: 'Mastery',
    },
    /**
     * The ways in, keyed by the `id` in `STARTING_POINTS`. Only `situation` is
     * on the page today: `audience` and `detail` are carried rather than shown,
     * because they are somebody's copy and dropping them belongs in its own
     * change, not in a translation.
     */
    startingPoints: {
      basics: {
        audience: 'New to this',
        situation: 'I’m starting from the beginning.',
        detail: 'You know you should understand your money better, but not where to begin. Start with the ideas everything else is built on.',
      },
      'no-plan': {
        audience: 'Some experience',
        situation: 'I have some savings, but no plan.',
        detail: 'Money is building up and you are not sure what it should be doing. Learn what saving, investing and goals each are for.',
      },
      habits: {
        audience: 'You know the theory',
        situation: 'I know what to do, but I don’t always do it.',
        detail: 'Most money mistakes are not about knowledge. See how attention, habit and emotion shape the decisions you make.',
      },
      complex: {
        audience: 'Experienced',
        situation: 'My finances have got complicated.',
        detail: 'Projections, what-if scenarios, cash flow, fees and taxes: the same ideas, with more moving parts.',
      },
    },
    /**
     * The tool cards, keyed by `TOOLS` in src/utils/home/startingPoints.ts:
     * the reader's question (in its own quotation marks), the tool's name and
     * one line.
     */
    toolCards: {
      netWorth: { question: '“Where do I stand, across currencies?”', name: 'Net worth calculator', desc: 'One currency or several.' },
      loanComparison: { question: '“Which loan costs me less?”', name: 'Loan comparison', desc: 'Borrowing offers, side by side.' },
      monteCarlo: { question: '“What range of results could my plan have?”', name: 'Monte Carlo simulator', desc: 'A range of outcomes, not one line.' },
      inflation: { question: '“Is my money keeping up with prices?”', name: 'Inflation calculator', desc: 'Past, future and your raise, after inflation.' },
      investOrPayOff: { question: '“Should I invest or pay off my debt first?”', name: 'Invest or pay off', desc: 'Two paths, the same date, after inflation.' },
    },
  },

  /**
   * The learning path's copy: the level vocabulary, the tag table, and the
   * pages of the path. Assembled from `./learn.ts` for the same reason as the
   * tools below.
   */
  ...learnEn,
  ...howToEn,

  /**
   * The free tools' copy. Assembled from one module per tool: see
   * `src/i18n/strings/tools/index.ts` for why they are not in this file.
   */
  tools: toolsEn,
};
