/**
 * The lesson finder's shelves (/blog/find/): for each need a reader can pick,
 * the lessons and How-to guides chosen for it, by hand, in order of how
 * directly they answer it (council, Dec 6 2026).
 *
 * A shelf draws on the whole library (owner, Dec 6 2026): ladder lessons from
 * any level, Inclusive Finances guides beside them, and How-to guides, which
 * the page lists after the lessons as "Short answers". The order is
 * editorial: relevance to the need, not the level. Nothing is padded, and a
 * lesson may sit on several shelves or on none.
 *
 * Build time only. This list names lessons that are not published yet, so it
 * must never be imported by a script the page ships: the page calls
 * `shelvesFor` with what is published and renders only the result (#464).
 * `finderShelves.test.ts` checks the page and its script do not import it.
 *
 * The need's words are in the catalog under `lessonFinder.needs`.
 */

export const NEEDS = [
  'own', 'money', 'debt', 'cushion', 'invest', 'risk', 'goal', 'habits', 'plan', 'fees', 'sharing', 'borders', 'fit', 'unsure',
] as const;
export type Need = (typeof NEEDS)[number];

export interface Shelf {
  /** Lesson slugs, ladder and Inclusive Finances alike, most relevant first. */
  lessons: readonly string[];
  /** How-to guide slugs, most relevant first. */
  guides: readonly string[];
}

export const SHELVES: Record<Need, Shelf> = {
  // Net worth, the site's first idea, has a need of its own (council, Dec 6
  // 2026): what is owned and owed is a stock, where "money" is a flow.
  own: {
    lessons: [
      'what-is-net-worth', 'how-to-calculate-net-worth', 'starting-with-rough-numbers', 'assets', 'liabilities',
      'liquidity', 'income-vs-wealth', 'appreciation-vs-depreciation', 'owning-things-jointly',
      'managing-money-across-currencies',
    ],
    guides: [
      'how-do-i-work-out-my-net-worth', 'how-do-i-list-what-i-owe', 'how-do-i-list-my-accounts-and-regular-payments',
      'how-much-of-my-money-can-i-get-to-and-when',
    ],
  },
  money: {
    lessons: [
      'cash-flow-101',
      'budgeting',
      'gross-and-take-home-pay',
      'where-leftover-money-goes',
      'when-a-month-comes-up-short',
      'income-vs-wealth',
      'purchasing-power',
      'employer-benefits',
      'cash-flow-forecasting',
      'gig-and-informal-economy-work',
    ],
    guides: [
      'what-was-left-from-last-months-income', 'will-my-money-last-until-payday',
      'how-do-i-work-out-a-month-of-essential-costs', 'how-do-i-read-my-payslip',
      'what-is-the-monthly-equivalent-of-a-yearly-bill', 'how-do-i-list-my-accounts-and-regular-payments',
      'how-much-will-the-same-shopping-cost-after-inflation',
    ],
  },
  debt: {
    lessons: [
      'liabilities', 'how-to-get-out-of-debt', 'credit-and-credit-scores', 'understanding-loan-terms',
      'invest-or-pay-off-debt', 'how-much-can-you-borrow', 'refinancing-timing', 'zero-percent-instalments',
      'interest-free-and-sharia-compliant-finance',
    ],
    guides: [
      'how-do-i-list-what-i-owe', 'what-does-the-minimum-payment-on-my-credit-card-mean',
      'how-do-i-compare-two-loan-offers', 'what-does-a-zero-percent-instalment-plan-really-cost',
      'what-would-covering-this-months-gap-cost',
    ],
  },
  cushion: {
    lessons: [
      'emergency-fund', 'liquidity', 'when-a-month-comes-up-short', 'insurance-basics', 'cash-management',
      'solo-agers-and-single-income-households', 'insurance-optimization',
    ],
    guides: [
      'how-do-i-work-out-a-month-of-essential-costs', 'how-much-of-my-money-can-i-get-to-and-when',
      'what-would-covering-this-months-gap-cost',
    ],
  },
  invest: {
    lessons: [
      'saving-vs-investing',
      'purchasing-power',
      'invest-or-pay-off-debt',
      'investing-101-asset-classes',
      'understanding-risk',
      'getting-started-investing',
      'diversification',
      'tax-advantaged-accounts',
      'fee-optimization',
      'real-estate-as-investment',
      'satellite-assets-commodities-and-cryptocurrency',
      'interest-free-and-sharia-compliant-finance',
    ],
    guides: [],
  },
  risk: {
    lessons: [
      'understanding-risk',
      'diversification',
      'rebalancing-your-portfolio',
      'recognizing-and-avoiding-financial-scams-and-fraud',
      'loss-aversion-and-the-disposition-effect',
      'herd-behavior-and-fomo',
      'narrative-economics-and-bubbles',
      'satellite-assets-commodities-and-cryptocurrency',
      'advanced-rebalancing',
    ],
    guides: ['how-can-i-check-a-money-website-is-real', 'how-can-i-check-a-suspicious-money-message'],
  },
  goal: {
    lessons: [
      'setting-financial-goals',
      'saving-vs-investing',
      'life-events',
      'financial-projections',
      'what-if-scenarios',
      'introduction-to-financial-independence',
      'income-replacement-ratio',
      'passive-income-streams',
      'growing-your-income',
      'caregiving-and-the-career-break-wealth-gap',
    ],
    guides: ['how-do-i-compare-two-job-offers-beyond-the-salary'],
  },
  habits: {
    lessons: [
      'why-smart-people-make-dumb-money-decisions', 'present-bias-and-your-future-self', 'mental-accounting',
      'money-scripts', 'where-leftover-money-goes', 'overconfidence-and-the-planning-fallacy',
      'framing-anchoring-and-price-psychology', 'windfall-management', 'building-an-anti-bias-financial-life',
    ],
    guides: [],
  },
  plan: {
    lessons: [
      'financial-health-metrics',
      'financial-dashboard',
      'fee-optimization',
      'real-returns-and-benchmarking',
      'rebalancing-your-portfolio',
      'what-if-scenarios',
      'account-consolidation-and-financial-data-hygiene',
      'cash-management',
      'windfall-management',
      'advanced-rebalancing',
      'insurance-optimization',
      'building-your-own-default',
    ],
    guides: ['how-do-i-work-out-my-net-worth', 'how-do-i-list-my-accounts-and-regular-payments'],
  },
  fees: {
    lessons: [
      'fee-optimization',
      'gross-and-take-home-pay',
      'taxes-and-your-financial-plan',
      'tax-advantaged-accounts',
      'real-returns-and-benchmarking',
      'understanding-loan-terms',
      'zero-percent-instalments',
      'account-consolidation-and-financial-data-hygiene',
      'tax-loss-harvesting-and-asset-location',
    ],
    guides: [
      'how-do-i-read-my-payslip',
      'how-do-i-compare-two-loan-offers',
      'what-does-a-zero-percent-instalment-plan-really-cost',
      'how-do-i-compare-money-transfer-quotes',
      'how-do-i-check-the-exchange-rate-my-card-used-abroad',
    ],
  },
  sharing: {
    lessons: [
      'owning-things-jointly', 'shared-households-money-for-three-or-more', 'unmarried-and-cohabiting-couples',
      'divorce-and-separation-finances', 'owning-a-home-with-more-than-two-people', 'multi-partner-households',
      'blended-and-non-traditional-families', 'multi-generational-household-economics',
    ],
    guides: ['how-do-i-work-out-my-share-of-rent-and-bills'],
  },
  borders: {
    lessons: [
      'managing-money-across-currencies',
      'why-your-euro-buys-more-in-some-countries',
      'immigrants-expats-and-cross-border-households',
      'geographic-arbitrage',
      'when-your-marriage-is-not-recognised-abroad',
      'purchasing-power',
    ],
    guides: ['how-do-i-check-the-exchange-rate-my-card-used-abroad', 'how-do-i-compare-money-transfer-quotes'],
  },
  fit: {
    lessons: [
      'when-the-default-plan-does-not-fit-you', 'shared-households-money-for-three-or-more',
      'gig-and-informal-economy-work', 'interest-free-and-sharia-compliant-finance',
      'divorce-and-separation-finances', 'immigrants-expats-and-cross-border-households',
      'solo-agers-and-single-income-households', 'unmarried-and-cohabiting-couples',
      'owning-a-home-with-more-than-two-people', 'multi-partner-households',
      'caregiving-and-the-career-break-wealth-gap', 'financial-planning-with-a-disability',
      'when-your-marriage-is-not-recognised-abroad', 'chosen-family-and-next-of-kin',
      'multi-generational-household-economics', 'blended-and-non-traditional-families',
      'widowhood-and-sudden-single-income', 'building-your-own-default',
    ],
    guides: [],
  },
  // "I'm not sure": contrasting starting points, one from each part of the library.
  unsure: {
    lessons: [
      'what-is-net-worth', 'cash-flow-101', 'emergency-fund', 'saving-vs-investing',
      'why-smart-people-make-dumb-money-decisions', 'when-the-default-plan-does-not-fit-you',
    ],
    guides: [],
  },
};

export interface LiveShelf {
  need: Need;
  lessons: string[];
  guides: string[];
}

/**
 * The shelves as a reader may see them: only published lessons and guides,
 * in the registry's order. A need with nothing published is left out, so the
 * page never offers an empty answer.
 */
export function shelvesFor(liveLessons: ReadonlySet<string>, liveGuides: ReadonlySet<string>): LiveShelf[] {
  return NEEDS.map((need) => ({
    need,
    lessons: SHELVES[need].lessons.filter((slug) => liveLessons.has(slug)),
    guides: SHELVES[need].guides.filter((slug) => liveGuides.has(slug)),
  })).filter((s) => s.lessons.length + s.guides.length > 0);
}

/**
 * What is wrong with the registry, as sentences; none when it is right. A slug
 * that is no lesson or guide at all (published or not) and a slug twice on one
 * shelf fail the build.
 */
export function shelfProblems(allLessons: ReadonlySet<string>, allGuides: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  for (const need of NEEDS) {
    const { lessons, guides } = SHELVES[need];
    for (const [kind, slugs, known] of [['lesson', lessons, allLessons], ['guide', guides, allGuides]] as const) {
      const seen = new Set<string>();
      for (const slug of slugs) {
        if (!known.has(slug)) problems.push(`shelf "${need}" names ${slug}, which is no ${kind}`);
        if (seen.has(slug)) problems.push(`shelf "${need}" lists ${slug} twice`);
        seen.add(slug);
      }
    }
  }
  return problems;
}

/** Lessons and guides that sit on no shelf: a report for the editor, never a failure. */
export function unshelved(lessons: readonly string[], guides: readonly string[]): { lessons: string[]; guides: string[] } {
  const onShelf = { lessons: new Set<string>(), guides: new Set<string>() };
  for (const need of NEEDS) {
    SHELVES[need].lessons.forEach((s) => onShelf.lessons.add(s));
    SHELVES[need].guides.forEach((s) => onShelf.guides.add(s));
  }
  return {
    lessons: lessons.filter((s) => !onShelf.lessons.has(s)),
    guides: guides.filter((s) => !onShelf.guides.has(s)),
  };
}
