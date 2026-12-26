/** The core ladder levels, in reading order. Inclusive Finances is not a step. */
export const LADDER_LEVELS = ['discovery', 'building', 'psychology', 'optimizing', 'mastery'] as const;

export type ToolKey = 'netWorth' | 'loanComparison' | 'monteCarlo' | 'inflation' | 'investOrPayOff';

/** Free tool addresses and catalog keys used by llms.txt. */
const TOOLS: Record<string, { key: ToolKey }> = {
  '/free/multi-currency-net-worth/': { key: 'netWorth' },
  '/free/loan-comparison/': { key: 'loanComparison' },
  '/free/invest-or-pay-off/': { key: 'investOrPayOff' },
  '/free/inflation-calculator/': { key: 'inflation' },
  '/free/monte-carlo-simulator/': { key: 'monteCarlo' },
};

export function toolList(): Array<{ href: string; key: ToolKey }> {
  return Object.entries(TOOLS).map(([href, meta]) => ({ href, key: meta.key }));
}
