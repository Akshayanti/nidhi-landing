/**
 * The net worth calculator's printed report, built from its spreadsheet's
 * sheets: the rows entered, each currency's position and share, the rates
 * used, and the shares as bars.
 *
 * It holds what the page shows and no more: a shared view that hides amounts
 * prints currencies and shares only, because its sheets carry nothing else.
 *
 * Pure: no DOM, no analytics.
 */
import { cellLabel, tableOf, type Report, type ReportTable } from '../shared/report.ts';
import { netWorthSheets, type NetWorthExport } from './export.ts';
import { concentrationShares, getCurrencyLabel, isSingleCurrency, rateGap, sharesUnknown } from './math.ts';

export function netWorthReport(e: Omit<NetWorthExport, 'date' | 'page'> & { answer: string[] }): Report {
  const { island, functionalCurrency, result, rows, answer } = e;
  const x = island.export;
  const sheets = netWorthSheets({ ...e, date: '', page: '' });
  const find = (name: string) => sheets.find((s) => s.name === name);
  const inputs = rows ? find(e.common.sheets.inputs) : undefined;
  const byCurrency = find(x.sheets.byCurrency)!;
  const ratesSheet = find(x.sheets.rates);
  // The rates sheet opens with a line of text, then its header.
  const rates: ReportTable | null = ratesSheet
    ? { caption: x.sheets.rates, head: ratesSheet.rows[1].map(cellLabel), rows: ratesSheet.rows.slice(2) }
    : null;
  // The bars are the page's chart: concentration, which adds to 100.
  const concentration = concentrationShares(result.positions);
  const bars = result.positions
    .filter((p) => !p.rateUnavailable)
    .map((p) => ({ label: getCurrencyLabel(p.code, island.currencies), share: concentration.get(p.code) ?? 0 }));

  const gap = rateGap(result, functionalCurrency, e.showAmounts);
  // It explains only what is shown: shares, and converted amounts.
  const converted = e.showAmounts && gap !== 'all' && !isSingleCurrency(result, functionalCurrency) && result.hasRates !== 'none';
  // With no rates at all there is no share to explain or draw: the table says so in words (#887).
  const unknown = sharesUnknown(result, functionalCurrency);
  // Shares are stated only where there are any: not for one currency alone, a
  // subtotal, unknown shares, or a net worth of zero or less.
  const shares = !isSingleCurrency(result, functionalCurrency) && !gap && !unknown && !result.noShares;
  const meaning = [x.meaning, ...(shares ? [x.meaningShares] : []), ...(converted ? [x.meaningRates] : [])].join(' ');

  // Nothing entered yet: the answer says so, and there is nothing to tabulate,
  // no share to explain and no amount that was converted.
  if (result.positions.length === 0) {
    return { tool: x.tool, currency: functionalCurrency, answer, meaning: x.meaning, entered: null, chart: null, tables: [], assumptions: [] };
  }

  return {
    tool: x.tool,
    currency: functionalCurrency,
    answer,
    meaning,
    entered: inputs ? tableOf(inputs) : null,
    // No bars of a subtotal: they would be read as shares of the whole (#795).
    chart: !isSingleCurrency(result, functionalCurrency) && !gap && !unknown && bars.length > 0 ? { kind: 'bars', title: island.chart.heading, bars } : null,
    tables: [tableOf(byCurrency, { caption: x.sheets.byCurrency, stack: true }), ...(rates ? [rates] : [])],
    // Where the rates come from, when their table prints; what the shares do
    // not account for, when shares are stated. One currency alone assumes neither.
    assumptions: [...(rates ? [x.ratesText] : []), ...(shares ? [island.results.disclaimer] : [])],
  };
}
