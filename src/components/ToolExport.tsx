import { useContext, useEffect, useId, useState, type ReactNode } from 'react';
import { format } from '../i18n/format.ts';
import type { Dict } from '../i18n/strings/types.ts';
import { isoDate } from '../utils/shared/exportFile.ts';
import type { Report, ReportChart, ReportPoint, ReportTable } from '../utils/shared/report.ts';
import type { Cell } from '../utils/shared/xlsx.ts';
import { amountScale, axisHeading, axisTick, type ChartWords } from '../utils/shared/chartAmounts.ts';
import { NumberLocaleContext } from './LocaleNumberInput.tsx';
import { useMoney } from './useMoney.ts';
import { trueMinus } from '../utils/shared/formatAmount.ts';
import { shownNumber } from '../utils/shared/money.ts';

/**
 * The free tools' "Save or share these results" block, placed right after a
 * tool's headline result, and the report that prints in place of the page.
 *
 * Each tool hands in its own share button, its two actions (building its
 * workbook, opening the print dialog) and records its own analytics event, so
 * this file knows no tool and no event. What the buttons carry for analytics
 * is only their fixed `data-attr` label: no title, no aria text and no value.
 */

type Strings = Dict['tools']['export'];

/**
 * A button label that changes for a moment ("Copy link" to "Copied") without
 * changing the button's size. Both labels sit in one grid cell and only one
 * is visible, so the button is always as wide and as tall as the larger of
 * the two: on a phone a label that wraps onto a second line no longer moves
 * the buttons under it when it changes (#491).
 *
 * `steady` is for a tool that announces the change itself: the button keeps
 * its name for a screen reader while the label on screen changes, so the copy
 * is said once, by the tool's announcement, and not again as a new name (#603).
 */
export function SwapLabel({ label, alternate, swapped, steady = false }: { label: string; alternate: string; swapped: boolean; steady?: boolean }) {
  const kept = steady && swapped;
  return (
    <span className={swapped ? 'tool-swapLabel is-swapped' : 'tool-swapLabel'}>
      <span aria-hidden={kept || undefined}>{swapped ? alternate : label}</span>
      <span className="tool-swapLabel__ghost" aria-hidden="true">{swapped ? label : alternate}</span>
      {kept && <span className="chart-srOnly">{label}</span>}
    </span>
  );
}

/** Instagram's and Facebook's in-app browsers, which may not save files or print. Read here only, never sent. */
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|FBIOS/;

export function ToolExport({
  strings,
  share,
  shareResult,
  xlsxAttr,
  pdfAttr,
  ready,
  settling = false,
  onSpreadsheet,
  onPrint,
}: {
  strings: Strings;
  /** The tool's own share button (and its status), shown first. */
  share?: ReactNode;
  /**
   * What a copy leaves behind (the bar showing the copied address), placed
   * after the buttons, in the markup as on the page: the buttons do not move
   * when it appears and goes, and Tab reaches it after them (#491).
   */
  shareResult?: ReactNode;
  /**
   * The two buttons' analytics labels, written out in full where the tool
   * uses this component, so the label registry (src/utils/analyticsLabels.ts)
   * can read them from the source.
   */
  xlsxAttr: string;
  pdfAttr: string;
  /** False while there are no results to keep; the buttons stay focusable and say why. */
  ready: boolean;
  /**
   * Not ready only for the moment a keystroke takes to settle: nothing is
   * said, as a note that came and went with each key moved the page (#793).
   */
  settling?: boolean;
  onSpreadsheet: () => void;
  onPrint: () => void;
}) {
  const headingId = useId();
  const reasonId = useId();
  const [inApp, setInApp] = useState(false);
  const [made, setMade] = useState(false);
  useEffect(() => {
    setInApp(IN_APP.test(navigator.userAgent));
  }, []);
  useEffect(() => {
    if (!made) return;
    const timer = window.setTimeout(() => setMade(false), 6000);
    return () => window.clearTimeout(timer);
  }, [made]);

  // aria-disabled, not disabled: a disabled button leaves the tab order, and
  // focus on it would drop to the page whenever a keystroke makes the results
  // pending for a moment.
  const saysNotReady = !ready && !settling;
  const guarded = (action: () => void) => () => {
    if (ready) action();
  };
  return (
    <section className="tool-export" aria-labelledby={headingId}>
      <h3 id={headingId} className="tool-exportHeading">{strings.heading}</h3>
      <div className="tool-exportButtons">
        {share}
        <button
          type="button"
          className="btn btn--outline tool-exportBtn"
          onClick={guarded(() => { onSpreadsheet(); setMade(true); })}
          aria-disabled={!ready || undefined}
          aria-describedby={saysNotReady ? reasonId : undefined}
          data-attr={xlsxAttr}
        >
          {strings.spreadsheet}
        </button>
        <button
          type="button"
          className="btn btn--outline tool-exportBtn"
          onClick={guarded(onPrint)}
          aria-disabled={!ready || undefined}
          aria-describedby={saysNotReady ? reasonId : undefined}
          data-attr={pdfAttr}
        >
          {strings.print}
        </button>
        {shareResult}
      </div>
      <p className="tool-exportNote">{strings.note}</p>
      {inApp && <p className="tool-exportNote tool-exportNote--app">{strings.inApp}</p>}
      {saysNotReady && <p id={reasonId} className="tool-exportNote">{strings.notReady}</p>}
      <p className="tool-exportStatus" role="status">{made ? strings.downloaded : ''}</p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// The report
// ---------------------------------------------------------------------------

/**
 * A number cell in the reader's locale, as the spreadsheet formats it, with
 * the true minus sign the report's answer above it uses (#883). What a sum
 * leaves behind in a float (−0.001 in a column of two decimals) is written as
 * the zero it rounds to, never "−0.00" (#888).
 */
export function cellText(c: Cell, locale: string): string {
  if (c === null || c === undefined) return '';
  if (typeof c === 'string') return c;
  if (typeof c === 'number') return trueMinus(new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(c + 0));
  if ('t' in c) return c.t;
  const fmt = c.fmt ?? 'general';
  if (fmt === 'general') return trueMinus(new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }).format(c.n + 0));
  const digits = fmt === 'amount2' || fmt === 'decimal2' ? 2 : fmt === 'amount3' ? 3 : 0;
  // A year or a month count is not grouped; a count of thousands is.
  const useGrouping = fmt !== 'integer' || Math.abs(c.n) >= 10_000;
  return trueMinus(new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping }).format(shownNumber(c.n, digits)));
}

const isNumber = (c: Cell) => typeof c === 'number' || (typeof c === 'object' && c !== null && 'n' in c);

/**
 * Which columns hold numbers only. Such a column is set flush right, header
 * included, so digits line up; a column that mixes words and numbers (an
 * offer's column in "What you entered") is set flush left throughout, so it
 * has one edge and its header sits over its cells (#615).
 */
export function numericColumns(table: ReportTable): boolean[] {
  return table.head.map((_, i) => {
    if (i === 0) return false;
    const cells = table.rows.map((row) => row[i]).filter((c) => c !== null && c !== undefined && c !== '');
    return cells.length > 0 && cells.every(isNumber);
  });
}

function Table({ table, locale, names }: { table: ReportTable; locale: string; names?: boolean }) {
  const numeric = numericColumns(table);
  const cls = (i: number, c?: Cell) => (numeric[i] ? 'tool-reportNum' : c !== undefined && isNumber(c) ? 'tool-reportWhole' : undefined);
  return (
    <div className="tool-reportBlock">
      <table className={`tool-reportTable${table.stack ? ' tool-reportTable--stack' : ''}${names ? ' tool-reportTable--names' : ''}`}>
        {table.caption && <caption>{table.caption}</caption>}
        <thead>
          <tr>{table.head.map((h, i) => <th key={i} scope="col" className={cls(i)}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row">{cellText(c, locale)}</th>
                ) : (
                  <td key={i} className={[cls(i, c), cellText(c, locale) === '' ? 'tool-reportEmpty' : ''].filter(Boolean).join(' ') || undefined}>
                    {/* The column's heading again, shown only when the table
                        stacks on narrow paper. Text, not an attribute: a
                        heading can be a name the reader typed. */}
                    {table.stack && <span className="tool-reportLabel">{table.head[i]}</span>}
                    {cellText(c, locale)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {[table.note ?? []].flat().map((n, i) => <p key={i} className="tool-reportNote">{n}</p>)}
    </div>
  );
}

/** Round gridline steps (1, 2, 2.5 or 5 times a power of ten), at most five steps: up to six gridlines, counting zero. */
function niceTop(v: number): { top: number; step: number } {
  if (v <= 0) return { top: 1, step: 0.25 };
  const raw = v / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  return { top: Math.ceil(v / step) * step, step };
}

const W = 680;
const H = 300;
const PAD = { top: 12, right: 16, bottom: 44, left: 76 };

/**
 * The report's one chart, drawn for paper: black lines told apart by dashes,
 * grey bands, a key under it. No interaction, nothing focusable.
 */
function Chart({ chart, locale, currency, words }: { chart: ReportChart; locale: string; currency: string; words: ChartWords }) {
  // The amounts on the axis are written as the page's charts write them
  // (`chartAmounts.ts`): the unit is named once, above the chart, in the
  // page's words, and the gridlines carry bare numbers. A page that counts in
  // lakhs and crores does so here too (#698).
  const { amountLocale } = useMoney();
  const numberLocale = useContext(NumberLocaleContext);
  if (chart.kind === 'bars') {
    const rowH = 26;
    const labelW = 200;
    const h = chart.bars.length * rowH + 8;
    const max = Math.max(100, ...chart.bars.map((b) => b.share));
    const pct = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    return (
      <figure className="tool-reportBlock tool-reportFigure">
        <figcaption>{chart.title}</figcaption>
        <svg viewBox={`0 0 ${W} ${h}`} width="100%" aria-hidden="true" focusable="false">
          {chart.bars.map((b, i) => {
            const y = i * rowH + 4;
            const w = Math.max(0, (Math.abs(b.share) / max) * (W - labelW - 70));
            return (
              <g key={i}>
                <text x={labelW - 8} y={y + 15} textAnchor="end" className="tool-reportAxis">{b.label}</text>
                <rect x={labelW} y={y + 3} width={w} height={rowH - 10} fill={b.share < 0 ? '#fff' : '#555'} stroke="#222" strokeWidth="1" />
                <text x={labelW + w + 6} y={y + 15} className="tool-reportAxis">{pct.format(shownNumber(b.share, 1))}%</text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  const all = [...chart.series.flatMap((s) => s.points), ...(chart.bands ?? []).flatMap((b) => [...b.lower, ...b.upper])];
  if (all.length === 0) return null;
  const xMin = Math.min(...all.map((p) => p.x));
  const xMax = Math.max(...all.map((p) => p.x));
  const yMin = Math.min(0, ...all.map((p) => p.y));
  const { top, step } = niceTop(Math.max(...all.map((p) => p.y)) - yMin);
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + (xMax === xMin ? 0 : ((x - xMin) / (xMax - xMin)) * plotW);
  const sy = (y: number) => PAD.top + plotH - ((y - yMin) / top) * plotH;
  const path = (pts: ReportPoint[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join('');
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(yMin + v);
  // Whole, evenly spaced ticks (years, or calendar years), never a fraction:
  // a step of 2.5 would be rounded to marks 3 and 2 apart, so it becomes 2 (#862).
  const xStep = Math.max(1, Math.floor(niceTop(xMax - xMin).step));
  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax + 1e-9; x += xStep) xTicks.push(Math.round(x));
  const scale = amountScale(Math.max(Math.abs(yMin), Math.abs(yMin + top)), currency, amountLocale, numberLocale);

  return (
    <figure className="tool-reportBlock tool-reportFigure">
      <figcaption>{chart.title}</figcaption>
      <p className="tool-reportUnit">{axisHeading(words, scale, currency, amountLocale)}</p>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" aria-hidden="true" focusable="false">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={sy(v)} y2={sy(v)} stroke="#ccc" strokeWidth="0.75" />
            <text x={PAD.left - 6} y={sy(v) + 4} textAnchor="end" className="tool-reportAxis">{axisTick(v, scale, currency, amountLocale)}</text>
          </g>
        ))}
        {xTicks.map((x) => (
          <text key={x} x={sx(x)} y={H - PAD.bottom + 16} textAnchor="middle" className="tool-reportAxis">{x}</text>
        ))}
        <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" className="tool-reportAxis">{chart.xLabel}</text>
        {(chart.bands ?? []).map((b, i) => (
          <path
            key={i}
            d={`${path(b.upper)}${[...b.lower].reverse().map((p) => `L${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join('')}Z`}
            fill={`rgba(0,0,0,${b.shade})`}
            stroke="none"
          />
        ))}
        {chart.series.map((s, i) => (
          <path key={i} d={path(s.points)} fill="none" stroke="#111" strokeWidth={s.strong ? 2.5 : 1.5} strokeDasharray={s.dash || undefined} />
        ))}
      </svg>
      {chart.series.length + (chart.bands?.length ?? 0) > 1 && <ul className="tool-reportKey">
        {(chart.bands ?? []).map((b, i) => (
          <li key={`b${i}`}>
            <svg width="28" height="12" aria-hidden="true" focusable="false"><rect width="28" height="12" fill={`rgba(0,0,0,${b.shade})`} /></svg>
            {b.label}
          </li>
        ))}
        {chart.series.map((s, i) => (
          <li key={`s${i}`}>
            <svg width="28" height="12" aria-hidden="true" focusable="false"><line x1="0" x2="28" y1="6" y2="6" stroke="#111" strokeWidth={s.strong ? 2.5 : 1.5} strokeDasharray={s.dash || undefined} /></svg>
            {s.label}
          </li>
        ))}
      </ul>}
    </figure>
  );
}

/**
 * The printable report. It is always on the page, hidden on screen and the
 * only thing shown on paper, so the button, the browser's menu, a shortcut and
 * iOS's Share > Print all print the same thing without waiting on an event.
 * It holds no control, no link and no analytics label, and is hidden from
 * assistive technology: on screen the tool itself is the content.
 */
export function ToolReport({ report, strings, locale }: { report: Report; strings: Strings; locale: string }) {
  const r = strings.report;
  // The day it is printed, in the reader's time zone: a page left open
  // overnight prints tomorrow's date.
  const [date, setDate] = useState('');
  // The tool's address with no state: never the # part a share link carries.
  const [address, setAddress] = useState('');
  // Not in the page as it is built (#457): the built page would carry a
  // second top heading and a report with nothing in it yet. It joins the page
  // when the tool starts, which is before anything can be printed from it.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    setAddress(`${window.location.origin}${window.location.pathname}`);
    const today = () => setDate(isoDate());
    today();
    window.addEventListener('beforeprint', today);
    return () => window.removeEventListener('beforeprint', today);
  }, []);

  if (!mounted) return null;
  // Not aria-hidden: off paper the report is display: none, which already
  // keeps it from assistive technology, and on paper the attribute stripped
  // every heading and table tag from a saved PDF (#650).
  return (
    <article className="tool-report">
      <header className="tool-reportHeader">
        <p className="tool-reportKicker">{r.heading}</p>
        <h1 className="tool-reportTitle">{report.tool}</h1>
        <p className="tool-reportMeta">
          {date ? format(r.made, { date }) : ''} · {strings.about.currency}: {report.currency}
        </p>
      </header>

      <section className="tool-reportBlock">
        <h2>{r.answer}</h2>
        {report.answer.map((p, i) => <p key={i} className={i === 0 ? 'tool-reportLead' : undefined}>{p}</p>)}
      </section>

      <section className="tool-reportBlock">
        <h2>{r.meaning}</h2>
        <p>{report.meaning}</p>
      </section>

      {report.entered && (
        <section className="tool-reportBlock">
          <h2>{r.entered}</h2>
          <Table table={report.entered} locale={locale} names />
        </section>
      )}

      {report.chart && <Chart chart={report.chart} locale={locale} currency={report.currency} words={strings.chart} />}

      {report.tables.map((t, i) => <Table key={i} table={t} locale={locale} />)}

      {/* No heading over nothing: a report with nothing assumed has no such block. */}
      {(report.assumptionTable || report.assumptions.length > 0) && (
        <section className="tool-reportBlock">
          <h2>{r.assumptions}</h2>
          {report.assumptionTable && <Table table={report.assumptionTable} locale={locale} />}
          {report.assumptions.length > 0 && (
            <ul>
              {report.assumptions.map((a, i) => <li key={i}>{a}</li>)}
            </ul>
          )}
        </section>
      )}

      <footer className="tool-reportFooter">
        <p>{date ? format(r.footer, { date }) : ''}</p>
        <p>{r.beta}</p>
        <p>{address}</p>
      </footer>
    </article>
  );
}
