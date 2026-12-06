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

/**
 * The second step, "Which question is closest?" (council, Dec 6 2026, after
 * the owner asked for a drill-down): two or three questions per need, each an
 * ordered reading list drawn from that need's own shelf. A guide is written
 * `g:` and its slug. An item may answer more than one question, and one that
 * answers none is only reported. The questions' words are in the catalog
 * under `lessonFinder.questions`. "I'm not sure" has none: its shelf is
 * already a short spread.
 */
export const QUESTIONS: Record<Need, readonly { id: string; items: readonly string[] }[]> = {
  own: [
    { id: 'own-what', items: ['what-is-net-worth', 'how-to-calculate-net-worth', 'g:how-do-i-work-out-my-net-worth', 'starting-with-rough-numbers'] },
    { id: 'own-counts', items: ['assets', 'liabilities', 'g:how-do-i-list-what-i-owe', 'owning-things-jointly', 'g:how-do-i-list-my-accounts-and-regular-payments'] },
    { id: 'own-reach', items: ['liquidity', 'appreciation-vs-depreciation', 'g:how-much-of-my-money-can-i-get-to-and-when', 'income-vs-wealth', 'managing-money-across-currencies'] },
  ],
  money: [
    { id: 'money-where', items: ['cash-flow-101', 'g:what-was-left-from-last-months-income', 'budgeting', 'g:how-do-i-list-my-accounts-and-regular-payments', 'g:what-is-the-monthly-equivalent-of-a-yearly-bill', 'purchasing-power', 'g:how-much-will-the-same-shopping-cost-after-inflation'] },
    { id: 'money-pay', items: ['gross-and-take-home-pay', 'g:how-do-i-read-my-payslip', 'employer-benefits', 'income-vs-wealth'] },
    { id: 'money-short', items: ['when-a-month-comes-up-short', 'g:will-my-money-last-until-payday', 'where-leftover-money-goes', 'g:how-do-i-work-out-a-month-of-essential-costs', 'cash-flow-forecasting', 'gig-and-informal-economy-work'] },
  ],
  debt: [
    { id: 'debt-cost', items: ['liabilities', 'g:how-do-i-list-what-i-owe', 'g:what-does-the-minimum-payment-on-my-credit-card-mean', 'credit-and-credit-scores', 'zero-percent-instalments', 'g:what-does-a-zero-percent-instalment-plan-really-cost'] },
    { id: 'debt-down', items: ['how-to-get-out-of-debt', 'liabilities', 'invest-or-pay-off-debt', 'refinancing-timing', 'g:what-would-covering-this-months-gap-cost'] },
    { id: 'debt-new', items: ['understanding-loan-terms', 'g:how-do-i-compare-two-loan-offers', 'how-much-can-you-borrow', 'credit-and-credit-scores', 'interest-free-and-sharia-compliant-finance'] },
  ],
  cushion: [
    { id: 'cushion-what', items: ['emergency-fund', 'g:how-do-i-work-out-a-month-of-essential-costs', 'solo-agers-and-single-income-households'] },
    { id: 'cushion-where', items: ['liquidity', 'cash-management', 'g:how-much-of-my-money-can-i-get-to-and-when'] },
    { id: 'cushion-use', items: ['when-a-month-comes-up-short', 'emergency-fund', 'g:what-would-covering-this-months-gap-cost', 'insurance-basics', 'insurance-optimization'] },
  ],
  invest: [
    { id: 'invest-why', items: ['saving-vs-investing', 'purchasing-power', 'invest-or-pay-off-debt'] },
    { id: 'invest-what', items: ['investing-101-asset-classes', 'understanding-risk', 'diversification', 'real-estate-as-investment', 'satellite-assets-commodities-and-cryptocurrency', 'interest-free-and-sharia-compliant-finance'] },
    { id: 'invest-how', items: ['getting-started-investing', 'tax-advantaged-accounts', 'fee-optimization'] },
  ],
  risk: [
    { id: 'risk-what', items: ['understanding-risk', 'diversification', 'rebalancing-your-portfolio', 'advanced-rebalancing'] },
    { id: 'risk-mind', items: ['loss-aversion-and-the-disposition-effect', 'herd-behavior-and-fomo', 'narrative-economics-and-bubbles', 'satellite-assets-commodities-and-cryptocurrency'] },
    { id: 'risk-fraud', items: ['recognizing-and-avoiding-financial-scams-and-fraud', 'g:how-can-i-check-a-suspicious-money-message', 'g:how-can-i-check-a-money-website-is-real', 'narrative-economics-and-bubbles'] },
  ],
  goal: [
    { id: 'goal-set', items: ['setting-financial-goals', 'saving-vs-investing', 'life-events'] },
    { id: 'goal-numbers', items: ['financial-projections', 'what-if-scenarios', 'saving-vs-investing', 'growing-your-income', 'g:how-do-i-compare-two-job-offers-beyond-the-salary'] },
    { id: 'goal-enough', items: ['introduction-to-financial-independence', 'income-replacement-ratio', 'passive-income-streams', 'caregiving-and-the-career-break-wealth-gap'] },
  ],
  habits: [
    { id: 'habits-why', items: ['why-smart-people-make-dumb-money-decisions', 'present-bias-and-your-future-self', 'mental-accounting', 'overconfidence-and-the-planning-fallacy'] },
    { id: 'habits-beliefs', items: ['money-scripts', 'framing-anchoring-and-price-psychology', 'why-smart-people-make-dumb-money-decisions'] },
    { id: 'habits-build', items: ['where-leftover-money-goes', 'building-an-anti-bias-financial-life', 'windfall-management', 'present-bias-and-your-future-self'] },
  ],
  plan: [
    { id: 'plan-track', items: ['financial-health-metrics', 'financial-dashboard', 'g:how-do-i-work-out-my-net-worth', 'real-returns-and-benchmarking'] },
    { id: 'plan-costs', items: ['fee-optimization', 'real-returns-and-benchmarking', 'account-consolidation-and-financial-data-hygiene', 'cash-management', 'g:how-do-i-list-my-accounts-and-regular-payments'] },
    { id: 'plan-change', items: ['what-if-scenarios', 'rebalancing-your-portfolio', 'windfall-management', 'advanced-rebalancing', 'insurance-optimization', 'building-your-own-default'] },
  ],
  fees: [
    { id: 'fees-invest', items: ['fee-optimization', 'real-returns-and-benchmarking', 'account-consolidation-and-financial-data-hygiene'] },
    { id: 'fees-tax', items: ['gross-and-take-home-pay', 'g:how-do-i-read-my-payslip', 'taxes-and-your-financial-plan', 'tax-advantaged-accounts', 'tax-loss-harvesting-and-asset-location'] },
    { id: 'fees-borrow', items: ['understanding-loan-terms', 'g:how-do-i-compare-two-loan-offers', 'zero-percent-instalments', 'g:what-does-a-zero-percent-instalment-plan-really-cost', 'g:how-do-i-compare-money-transfer-quotes', 'g:how-do-i-check-the-exchange-rate-my-card-used-abroad'] },
  ],
  sharing: [
    { id: 'sharing-bills', items: ['g:how-do-i-work-out-my-share-of-rent-and-bills', 'shared-households-money-for-three-or-more', 'owning-things-jointly'] },
    { id: 'sharing-own', items: ['owning-things-jointly', 'owning-a-home-with-more-than-two-people', 'unmarried-and-cohabiting-couples', 'multi-partner-households'] },
    { id: 'sharing-change', items: ['divorce-and-separation-finances', 'owning-things-jointly', 'blended-and-non-traditional-families', 'multi-generational-household-economics', 'unmarried-and-cohabiting-couples'] },
  ],
  borders: [
    { id: 'borders-currency', items: ['managing-money-across-currencies', 'g:how-do-i-check-the-exchange-rate-my-card-used-abroad', 'g:how-do-i-compare-money-transfer-quotes', 'purchasing-power'] },
    { id: 'borders-move', items: ['immigrants-expats-and-cross-border-households', 'why-your-euro-buys-more-in-some-countries', 'geographic-arbitrage', 'when-your-marriage-is-not-recognised-abroad'] },
  ],
  fit: [
    { id: 'fit-household', items: ['when-the-default-plan-does-not-fit-you', 'shared-households-money-for-three-or-more', 'solo-agers-and-single-income-households', 'unmarried-and-cohabiting-couples', 'owning-a-home-with-more-than-two-people', 'multi-partner-households', 'chosen-family-and-next-of-kin', 'blended-and-non-traditional-families', 'multi-generational-household-economics'] },
    { id: 'fit-work', items: ['gig-and-informal-economy-work', 'when-the-default-plan-does-not-fit-you', 'caregiving-and-the-career-break-wealth-gap', 'financial-planning-with-a-disability'] },
    { id: 'fit-rules', items: ['when-the-default-plan-does-not-fit-you', 'interest-free-and-sharia-compliant-finance', 'immigrants-expats-and-cross-border-households', 'divorce-and-separation-finances', 'when-your-marriage-is-not-recognised-abroad', 'widowhood-and-sudden-single-income', 'building-your-own-default'] },
  ],
  unsure: [],
};

/** A question is asked once this many of its items are published. */
export const QUESTION_MIN_ITEMS = 2;

/**
 * How far into a subject an item goes, where its level would mislead (council,
 * Dec 6 2026): 1 for a first look, 2 for the basics in use, 3 for the finer
 * points. Everything else takes its depth from its level (`depthOf`). Used
 * sparingly: this is an override, not a second tag on every lesson.
 */
export const DEPTH_OVERRIDES: Readonly<Record<string, 1 | 2 | 3>> = {
  'why-smart-people-make-dumb-money-decisions': 1,
  'when-the-default-plan-does-not-fit-you': 1,
  'shared-households-money-for-three-or-more': 1,
  'introduction-to-financial-independence': 1,
  // Practical warning signs, and newcomers are the ones most targeted.
  'recognizing-and-avoiding-financial-scams-and-fraud': 1,
};

const LEVEL_DEPTH: Readonly<Record<string, 1 | 2 | 3>> = { discovery: 1, building: 2, optimizing: 3 };

/** An item's depth: its override, else its level's; themes sit in the middle and a How-to guide is a first look. */
export function depthOf(item: string, level: string | undefined): 1 | 2 | 3 {
  const slug = item.replace(/^g:/, '');
  if (DEPTH_OVERRIDES[slug]) return DEPTH_OVERRIDES[slug];
  if (item.startsWith('g:')) return 1;
  return LEVEL_DEPTH[level ?? ''] ?? 2;
}

/** The questions a need may ask, each with only its published items; a question with too few is left out. */
export function questionsFor(need: Need, liveLessons: ReadonlySet<string>, liveGuides: ReadonlySet<string>): { id: string; items: string[] }[] {
  const live = (item: string) => (item.startsWith('g:') ? liveGuides.has(item.slice(2)) : liveLessons.has(item));
  return QUESTIONS[need]
    .map((q) => ({ id: q.id, items: q.items.filter(live) }))
    .filter((q) => q.items.length >= QUESTION_MIN_ITEMS);
}

/** What is wrong with the questions, as sentences: an item that is not on the need's shelf, a repeat, or too many questions. */
export function questionProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const need of NEEDS) {
    const onShelf = new Set([...SHELVES[need].lessons, ...SHELVES[need].guides.map((g) => `g:${g}`)]);
    if (QUESTIONS[need].length > 3) problems.push(`need "${need}" asks more than three questions`);
    for (const q of QUESTIONS[need]) {
      if (ids.has(q.id)) problems.push(`question id ${q.id} is used twice`);
      ids.add(q.id);
      if (q.items.length < QUESTION_MIN_ITEMS) problems.push(`question ${q.id} has fewer than ${QUESTION_MIN_ITEMS} items`);
      const seen = new Set<string>();
      for (const item of q.items) {
        if (!onShelf.has(item)) problems.push(`question ${q.id} names ${item}, which is not on the "${need}" shelf`);
        if (seen.has(item)) problems.push(`question ${q.id} lists ${item} twice`);
        seen.add(item);
      }
    }
  }
  return problems;
}

/** Shelf items that answer none of their need's questions: a report for the editor, never a failure. */
export function unasked(): string[] {
  const out: string[] = [];
  for (const need of NEEDS) {
    if (QUESTIONS[need].length === 0) continue;
    const asked = new Set(QUESTIONS[need].flatMap((q) => q.items));
    for (const item of [...SHELVES[need].lessons, ...SHELVES[need].guides.map((g) => `g:${g}`)]) {
      if (!asked.has(item)) out.push(`${need}: ${item}`);
    }
  }
  return out;
}
