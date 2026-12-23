import { useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CURRENCIES, shownNumber } from '../utils/shared/money.ts';
import { formatAmount, trueMinus } from '../utils/shared/formatAmount.ts';
import { longestAmount } from '../utils/shared/amountUnits.ts';
import { Amount, Amounts } from './Amounts.tsx';
import { AmountLocaleContext } from './useMoney.ts';
import { formatForInput } from '../utils/shared/parseLocaleNumber.ts';
import { arrivedByLanguageSwitch, publishToolState } from '../utils/shared/toolState.ts';
import type { Series } from '../utils/inflation/math.ts';
import { fromCompact, type CompactHistory, type CompactSeries } from '../utils/inflation/history.ts';
import {
  HORIZONS,
  MAX_AMOUNT,
  MAX_DEBT_RATE,
  MAX_FEE_PCT,
  MAX_INFLATION,
  MAX_MONTHS,
  REAL_RETURN_BOTTOM,
  REAL_RETURN_TOP,
  RETURN_CHOICES,
  compare,
  wordedResult,
  compareRange,
  inflationDefault,
  inputProblem,
  resultProblem,
  rates,
  realReturnNote,
  returnNote,
  toReal,
  type Inputs,
  type Problem,
  type Result,
  type TodayBasis,
} from '../utils/invest-or-pay-off/math.ts';
import { QUOTED_RATES } from '../utils/monte-carlo/math.ts';
import { SHARED_STATE_GLOBAL, decodeState, defaultState, isPristineState, type ToolState } from '../utils/invest-or-pay-off/url.ts';
import { fieldErrors, formFromLink, parseField, publishableForm, toForm, toState, type FormState, type TextKey } from '../utils/invest-or-pay-off/form.ts';
import { format } from '../i18n/format.ts';
import { plural } from '../i18n/plural.ts';
import type { Dict } from '../i18n/strings/types.ts';
import { SwapLabel, ToolExport, ToolReport } from './ToolExport.tsx';
import { downloadWorkbook, isoDate, printResults } from '../utils/shared/exportFile.ts';
import { investOrPayOffSheets, type ShownComparison } from '../utils/invest-or-pay-off/export.ts';
import { investOrPayOffReport } from '../utils/invest-or-pay-off/report.ts';
import type { CountryOption } from './InflationCalculator.tsx';
import { checkedScenario, damagedScenario } from '../utils/shared/checkedLink.ts';
import { DamagedScenario, useScenarioRestart, useInputPause, ErrorLeadContext, ErrorText, heldUntilReady, markerSelect, ResultAnnouncement, ShareUrlBar, UnreadableContext, useShareLink, useResetUndo, useToolReady, useResultGate, useSteadyAbove, Withheld, WITHHELD_SAID_AFTER } from './toolShared.tsx';

// ===========================================================================
// Copy
//
// Every word this island draws comes in through `strings`, one locale's slice
// of the catalog that `InvestOrPayOffPage.astro` hands it, never `dict(locale)`.
//
// The form reuses the inflation calculator's field styles (.ifc-*), so the
// tools read as one family; what is this tool's own is .iop-*.
// ===========================================================================

type Strings = Dict['tools']['investOrPayOff']['island'];
type ExportStrings = Dict['tools']['export'];

const t = format;

/**
 * PostHog telemetry. Generic events only (council, Oct 30, 2026): never a
 * country, currency, return choice, relief, warning or any value typed.
 */
function track(event: string, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  try {
    window.posthog?.capture?.(event, properties);
  } catch {
    /* never let analytics throw block UI updates */
  }
}

let historyRequest: Promise<CompactHistory> | null = null;

function loadHistory(url: string): Promise<CompactHistory> {
  historyRequest ??= fetch(url, { credentials: 'omit' }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<CompactHistory>;
  });
  historyRequest.catch(() => {
    historyRequest = null;
  });
  return historyRequest;
}

/**
 * A rate in the page's marks, below zero with the true minus sign the amounts
 * use (#884). A rate that rounds to nothing is "0%", never "−0%": a 3% loan
 * with 3.03% inflation has a real rate of −0.03% (#888).
 */
function pct(v: number, locale: string, digits = 1): string {
  return trueMinus(new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(shownNumber(v, digits) / 100));
}

/** "in 2 years and 4 months", from a month count. */
function whenText(months: number, strings: Strings, locale: string): string {
  const w = strings.results.when;
  const y = Math.floor(months / 12);
  const m = months % 12;
  const pick = <T,>(n: number, forms: { one: T; few: T; other: T }) => plural(locale, n, forms.one, forms.few, forms.other);
  if (y === 0) return t(pick(m, w.months), { n: m });
  if (m === 0) return t(pick(y, w.years), { n: y });
  return t(w.yearsMonths, { years: t(pick(y, w.yearsPart), { n: y }), months: t(pick(m, w.monthsPart), { n: m }) });
}

function toInputs(s: ToolState, inflation: number): Inputs {
  const { currency: _c, country: _n, inflation: _i, ...rest } = s;
  return { ...rest, inflation };
}

// ===========================================================================
// Main component
// ===========================================================================

export default function InvestOrPayOff({
  strings,
  exportStrings,
  defaultCurrency,
  defaultCountry,
  countries,
  initialHistory,
  historyUrl,
  latestYear,
  numberLocale,
  amountLocale,
}: {
  strings: Strings;
  exportStrings: ExportStrings;
  defaultCurrency: string;
  defaultCountry: string;
  countries: CountryOption[];
  initialHistory: { code: string; series: CompactSeries } | null;
  historyUrl: string;
  /** The newest year in the whole inflation data set, so a stale country gets no default. */
  latestYear: number;
  numberLocale: string;
  amountLocale: string | null;
}) {
  const start = defaultState(defaultCurrency, defaultCountry);
  const [form, setForm] = useState<FormState>(() => toForm(start, numberLocale));
  const [settled, setSettled] = useState<ToolState>(() => start);
  // The form `settled` was worked out from.
  const [settledForm, setSettledForm] = useState(form);
  const [copied, setCopied] = useState(false);
  const share = useShareLink(form, { status: strings.actions.shareStatus, prompt: strings.actions.copyPrompt });
  const [compact, setCompact] = useState<Record<string, CompactSeries>>(() =>
    initialHistory ? { [initialHistory.code]: initialHistory.series } : {},
  );
  const [historyFailed, setHistoryFailed] = useState(false);
  // Whether "Taxes and fees" is unfolded. View state only: it is never
  // shared, stored or tracked.
  const [moreOpen, setMoreOpen] = useState(false);
  const loadedAll = useRef(false);
  const calculatedSent = useRef(false);
  // Whether the comparison on screen is one somebody asked for: a readable
  // shared link, or the reader's own inputs once they have settled. The
  // example the page opens with is not (#882).
  const [asked, setAsked] = useState(false);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const countryByCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);

  // Click data, recorded only with cookie consent, must not say which return
  // setting or comparison date was picked, or that a figure was typed
  // (council, Oct 30, 2026). So the form is marked ph-no-capture, its choices
  // carry no click labels, and heatmaps, which record where a click lands and
  // ignore ph-no-capture, are paused on this page, as the lesson finder
  // does. The page sets the same flag in its head, so analytics
  // never starts heatmaps here; this covers a page that was already running.
  useEffect(() => {
    window.nidhiHeatmapsPaused = true;
    // PostHog is called where it stands, never kept in a variable
    // (src/utils/privacySurface.test.ts).
    if (window.posthog?.__loaded && typeof window.posthog.set_config === 'function') {
      window.posthog.set_config?.({ enable_heatmaps: false });
    }
  }, []);

  // Shared links carry the state after the #. ToolStateGuard, in the page
  // head, moved it out of the address bar into a window property before
  // analytics started; it is read from there, never from window.location.
  const [broken, setBroken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  // The form a shared link opened, while it is still untouched: its result
  // can arrive after the page opens, when the link's history loads.
  const [linkForm, setLinkForm] = useState<typeof form | null>(null);
  useEffect(() => {
    const raw = (window as unknown as Record<string, unknown>)[SHARED_STATE_GLOBAL];
    if (typeof raw === 'string' && damagedScenario(raw)) {
      setBroken(raw);
      setHydrated(true);
      return;
    }
    const decoded = typeof raw === 'string' ? decodeState(raw) : null;
    setHydrated(true);
    if (!decoded) return;
    const shared = { ...decoded, country: countryByCode.has(decoded.country) ? decoded.country : '' };
    // The boxes as the link has them, bad ones included; the state behind them stays finite.
    const opened = formFromLink(raw as string, numberLocale) ?? toForm(shared, numberLocale);
    const arrived = { ...opened, country: shared.country };
    setForm(arrived);
    setSettled(shared);
    setSettledForm(arrived);
    setLinkForm(arrived);
    setAsked(true);
    // A shared link that sets a tax or a fee shows it without a click.
    if (shared.relief > 0 || shared.feePct > 0 || shared.gainsTax > 0) setMoreOpen(true);
    if (arrivedByLanguageSwitch()) return;
    track('free_invest_or_pay_off_shared_view_opened', {
      utm_source: new URLSearchParams(window.location.search).get('utm_source'),
    });
  }, [countryByCode, numberLocale]);

  // The form as it stands, not the settled state: a bad box must arrive bad,
  // and a choice made while one is bad must not be lost (#789).
  // Keeps what is on screen where the header's language switch can find it
  // (after the #, at click time). Never the address.
  useEffect(() => {
    if (!hydrated) return;
    publishToolState(SHARED_STATE_GLOBAL, broken ?? publishableForm(form, numberLocale, defaultCurrency, defaultCountry));
  }, [hydrated, broken, form, numberLocale, defaultCurrency, defaultCountry]);

  // A country's history, from the site's own origin, the first time one is
  // picked that the page did not arrive with.
  const wanted = form.country || settled.country;
  useEffect(() => {
    if (!wanted || compact[wanted]) return;
    if (loadedAll.current) {
      setHistoryFailed(true);
      return;
    }
    let live = true;
    setHistoryFailed(false);
    loadHistory(historyUrl).then(
      (data) => {
        // An answer thrown away leaves the history unloaded, so the country
        // asks again when it is chosen again (#867, #879).
        if (!live) return;
        loadedAll.current = true;
        setCompact((c) => ({ ...data.countries, ...c }));
      },
      () => {
        if (live) setHistoryFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [wanted, compact, historyUrl]);

  const seriesFor = (code: string): Series | null => (code && compact[code] ? fromCompact(compact[code]) : null);
  const historyState = (code: string): 'none' | 'loading' | 'ready' | 'error' =>
    !code ? 'none' : compact[code] ? 'ready' : historyFailed ? 'error' : 'loading';

  const errors = fieldErrors(form, numberLocale);
  const hasErrors = Object.keys(errors).length > 0;

  // A field that cannot be read is never left folded away.
  const moreError = Boolean(errors.relief || errors.feePct || errors.gainsTax);
  useEffect(() => {
    if (moreError) setMoreOpen(true);
  }, [moreError]);

  // Recalculate a moment after typing stops, and only on valid input.
  // The form the page opened with is the example, not the reader's own.
  const openedForm = useRef(form);
  useEffect(() => {
    if (hasErrors) return;
    const timer = window.setTimeout(() => {
      setSettled((prev) => toState(form, prev, numberLocale));
      setSettledForm(form);
      if (form !== openedForm.current) setAsked(true);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [form, hasErrors, numberLocale]);
  const { withheld, waiting } = useResultGate(hasErrors, form === settledForm);
  // The form as the own-return note reads it: the same pause as the result,
  // whatever the other boxes hold. A form set all at once (a link, a reset)
  // is taken at once, as the result takes it.
  const [noteForm, setNoteForm] = useState(form);
  useEffect(() => {
    if (form === settledForm) {
      setNoteForm(form);
      return undefined;
    }
    const timer = window.setTimeout(() => setNoteForm(form), 250);
    return () => window.clearTimeout(timer);
  }, [form, settledForm]);

  // The inflation the comparison uses: what the reader typed, else the
  // country's ten-year figure. Null means there is none yet.
  const settledSeries = seriesFor(settled.country);
  const settledDefault = settledSeries ? inflationDefault(settledSeries, latestYear) : null;
  const inflation = settled.inflation ?? settledDefault?.average ?? null;
  const inputs = inflation === null ? null : toInputs(settled, inflation);
  const inputTrouble = inputs ? inputProblem(inputs) : null;

  const ran = useMemo(() => {
    if (!inputs || inputTrouble) return null;
    const result = compare(inputs);
    const note = returnNote(inputs);
    const range = note === 'above-range' ? compareRange(inputs) : null;
    const tooLarge = resultProblem(result, ...(range ? [range.cautious, range.optimistic] : []));
    return { result, note, range, rates: rates(inputs), tooLarge };
    // `inputs` is rebuilt every render; its JSON is the dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(inputs), inputTrouble]);
  // Amounts past what can be worked out are a problem to name, never a result to show.
  const problem: Problem | null = inputTrouble ?? ran?.tooLarge ?? null;
  const computed = ran && !ran.tooLarge ? ran : null;

  useEffect(() => {
    // Only a comparison that has settled: a link with a box that cannot be
    // read is \`asked\` already, and a fix to that box must still wait for
    // the pause like any other edit.
    if (!asked || hasErrors || !computed || form !== settledForm || calculatedSent.current) return;
    calculatedSent.current = true;
    track('free_invest_or_pay_off_calculated');
  }, [asked, hasErrors, computed, form, settledForm]);

  const update = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  function chooseCountry(code: string) {
    const option = countryByCode.get(code);
    setForm((f) => ({ ...f, country: code, inflation: '', currency: option?.currency ?? f.currency }));
  }

  function copyShareLink() {
    if (waiting) return;
    const state = checkedScenario(publishableForm(form, numberLocale, defaultCurrency, defaultCountry));
    const utm = 'utm_source=share&utm_medium=referral&utm_campaign=free_tools&utm_content=invest_or_pay_off';
    const url = `${window.location.origin}${window.location.pathname}?${utm}${state ? `#${state}` : ''}`;
    const answer = share.start();
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
      answer.copied(url);
    };
    // Refused, or no clipboard at all (an in-app browser): the address is
    // offered to copy by hand, and stays in the bar under the buttons (#711).
    const refuse = () => {
      if (answer.refused(url)) window.prompt(strings.actions.copyPrompt, url);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, refuse);
    else refuse();
    track('free_invest_or_pay_off_share_copied');
  }


  // A true minus sign. On the page each amount is drawn as one unit that never
  // breaks (Amounts.tsx): the sign alone does not hold "−" to "€1,520".
  const money = (v: number) => formatAmount(v, settled.currency, false, amountLocale).replace('-', '\u2212');
  const settledCountry = settled.country ? countryByCode.get(settled.country) ?? null : null;

  function shown(): ShownComparison | null {
    if (!computed || !inputs || inflation === null) return null;
    return {
      inputs,
      result: computed.result,
      range: computed.range,
      inflationSource: settled.inflation === null && settledDefault && settledCountry
        ? t(strings.country.average, { country: settledCountry.name, first: settledDefault.first, last: settledDefault.last, avg: pct(settledDefault.average, numberLocale, 2) })
        : null,
      lines: resultLines(computed.result, strings, numberLocale, money, settled.todayAt),
    };
  }
  const shownNow = shown();
  const decimals = Math.round(Math.log10(CURRENCIES.find((c) => c.code === settled.currency)?.factor ?? 100));

  function downloadSpreadsheet() {
    if (!shownNow) return;
    const sheets = investOrPayOffSheets({
      island: strings,
      common: exportStrings,
      currency: settled.currency,
      shown: shownNow,
      decimals,
      date: isoDate(),
      page: `${window.location.origin}${window.location.pathname}`,
    });
    downloadWorkbook(sheets, 'invest-or-pay-off');
    track('free_invest_or_pay_off_exported', { format: 'xlsx' });
  }

  function printPage() {
    track('free_invest_or_pay_off_exported', { format: 'pdf' });
    printResults();
  }

  const report = shownNow
    ? investOrPayOffReport({
        island: strings,
        common: exportStrings,
        currency: settled.currency,
        // The printed report says what the page says: rounded. The spreadsheet has every digit.
        shown: { ...shownNow, result: wordedResult(shownNow.result), range: shownNow.range && { cautious: wordedResult(shownNow.range.cautious), optimistic: wordedResult(shownNow.range.optimistic) } },
        decimals,
      })
    : null;

  // What the inflation panel says about the country being picked.
  const formSeries = seriesFor(form.country);
  const formDefault = formSeries ? inflationDefault(formSeries, latestYear) : null;
  const formCountry = form.country ? countryByCode.get(form.country) ?? null : null;
  const formHistory = historyState(form.country);
  // The note under the reader's own return is worked out from the form once
  // typing has paused (noteForm), not on every keystroke: it sits in a live
  // region, and a note that changed with each character was read out again
  // and again (#786, #902). It pauses on its own: the result's settled form
  // waits for every box to be right, and a wrong box elsewhere left the note
  // describing an old return. While its own box holds an error there is none.
  const noteSeries = seriesFor(noteForm.country);
  const noteDefault = noteSeries ? inflationDefault(noteSeries, latestYear) : null;
  const ownReal = (() => {
    if (errors.ownReturn) return null;
    const own = parseField('ownReturn', noteForm.ownReturn, numberLocale);
    const inf = noteForm.inflation.trim() === '' ? noteDefault?.average ?? null : parseField('inflation', noteForm.inflation, numberLocale);
    return own === null || inf === null ? null : toReal(own, inf);
  })();
  // By the figure as written, as the table beside the result is (#888).
  // Read only where the reader's own return is asked for.
  const formNote = ownReal === null ? null : { kind: realReturnNote(ownReal), real: pct(ownReal, numberLocale) };
  const num = (n: number) => n.toLocaleString(numberLocale);

  // What the folded taxes and fees hold, in words and never in figures.
  const inUse = (['relief', 'feePct', 'gainsTax'] as const).filter((k) => (parseField(k, form[k], numberLocale) ?? 0) > 0);
  const moreStatus = inUse.length === 0 ? strings.more.none : t(strings.more.inUse, { list: inUse.map((k) => strings.more[k]).join(', ') });
  // The starting figures are an example until one of them is changed.
  const pristine = !hasErrors && isPristineState(toState(form, settled, numberLocale), defaultCurrency, defaultCountry);
  const resetUndo = useResetUndo<{ form: typeof form; settled: ToolState; settledForm: typeof form; moreOpen: boolean }>(
    [form],
    { said: strings.actions.resetSaid, undo: exportStrings.undo, undone: exportStrings.undone },
    (was) => { setForm(was.form); setSettled(was.settled); setSettledForm(was.settledForm); setMoreOpen(was.moreOpen); },
  );

  function reset() {
    track('free_invest_or_pay_off_reset');
    setMoreOpen(false);
    // Nothing to clear: the figures an earlier Reset kept stay.
    if (pristine) return;
    const blank = toForm(start, numberLocale);
    resetUndo.keep({ form, settled, settledForm, moreOpen }, [blank]);
    setForm(blank);
    setSettled(start);
    setSettledForm(blank);
  }

  const toolReady = useToolReady();
  // The example note goes at the first key, and the fold's status line hides
  // when a box inside it is wrong: the box being typed in stays put (#827).
  const exampleRow = useSteadyAbove<HTMLDivElement>();
  const moreRow = useSteadyAbove<HTMLElement>();
  const { form: restoredForm, restart } = useScenarioRestart(broken, () => setBroken(null));
  if (broken !== null) return <DamagedScenario words={exportStrings} restart={restart} />;
  return (
    <AmountLocaleContext.Provider value={amountLocale}>
    <ErrorLeadContext.Provider value={exportStrings.fieldError}>
    <UnreadableContext.Provider value={exportStrings.fieldUnreadable}>
    <div className="ifc-root iop-root" data-tool-root {...heldUntilReady(toolReady)}>
      <form ref={restoredForm} tabIndex={-1} className="ifc-form ph-no-capture" onSubmit={(e) => e.preventDefault()} aria-label={strings.formLabel}>
        <div className="iop-formHead" ref={exampleRow}>
          {resetUndo.line ?? <p className="iop-example">{pristine ? strings.example : ''}</p>}
          <button type="button" className="btn btn--quiet iop-reset" onClick={reset} {...resetUndo.button}>
            {strings.actions.reset}
          </button>
          {resetUndo.said}
        </div>
        <fieldset className="iop-section">
          <legend className="iop-legend">{strings.sections.debt}</legend>
          <div className="ifc-grid">
            <div className="ifc-field">
              <label className="ifc-label" htmlFor={id('currency')}>{strings.fields.currency}</label>
              <select
                id={id('currency')}
                className="ifc-input"
                value={form.currency}
                onChange={(e) => {
                  const currency = e.target.value;
                  setForm((f) => ({ ...f, currency }));
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{strings.currencies[c.code] ?? c.label}</option>
                ))}
              </select>
              <div className="ifc-fieldNote" />
            </div>
            <Field id={id('balance')} label={strings.fields.balance} value={form.balance} onChange={update('balance')} error={errors.balance ? t(strings.fields.amountError, { max: num(MAX_AMOUNT) }) : null} inputMode="decimal" />
            <Field id={id('debtRate')} label={strings.fields.debtRate} value={form.debtRate} onChange={update('debtRate')} hint={strings.fields.debtRateHint} error={errors.debtRate ? t(strings.fields.percentError, { min: 0, max: num(MAX_DEBT_RATE) }) : null} inputMode="decimal" unit="%" />
            <Field id={id('payment')} label={strings.fields.payment} value={form.payment} onChange={update('payment')} error={errors.payment ? t(strings.fields.amountError, { max: num(MAX_AMOUNT) }) : null} inputMode="decimal" />
          </div>
        </fieldset>

        <fieldset className="iop-section iop-section--single">
          <legend className="iop-legend">{strings.sections.extra}</legend>
          <Field id={id('extra')} label={strings.fields.extra} value={form.extra} onChange={update('extra')} hint={strings.fields.extraHint} error={errors.extra ? t(strings.fields.amountError, { max: num(MAX_AMOUNT) }) : null} inputMode="decimal" />
        </fieldset>

        <fieldset className="iop-section">
          <legend className="iop-legend">{strings.sections.inflation}</legend>
          <div className="ifc-grid">
            <div className="ifc-field">
              <label className="ifc-label" htmlFor={id('country')}>{strings.fields.country}</label>
              <select id={id('country')} className="ifc-input" value={form.country} onChange={(e) => chooseCountry(e.target.value)}>
                <option value="">{strings.fields.countryNone}</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
              <div className="ifc-fieldNote" />
            </div>
            <Field
              id={id('inflation')}
              label={strings.fields.inflation}
              value={form.inflation}
              placeholder={form.inflation.trim() === '' && formDefault ? formatForInput(Math.round(formDefault.average * 100) / 100, numberLocale) : undefined}
              onChange={update('inflation')}
              hint={strings.fields.inflationHint}
              error={errors.inflation ? t(strings.fields.percentError, { min: num(-99.99), max: num(MAX_INFLATION) }) : null}
              inputMode="text"
              unit="%"
            />
          </div>
          <div className="iop-countryNote" aria-live="polite">
            {formCountry && formHistory === 'loading' && <p className="ifc-hint">{strings.country.loading}</p>}
            {formCountry && formHistory === 'error' && <p className="ifc-hint">{strings.country.error}</p>}
            {formCountry && formHistory === 'ready' && !formDefault && <p className="ifc-hint">{t(strings.country.noDefault, { country: formCountry.name })}</p>}
            {formCountry && formDefault && (
              <p className="ifc-hint">
                {t(strings.country.average, { country: formCountry.name, first: formDefault.first, last: formDefault.last, avg: pct(formDefault.average, numberLocale, 2) })}{' '}
                {formDefault.fiveYear !== null
                  ? t(strings.country.context, { five: pct(formDefault.fiveYear, numberLocale, 2), last: formDefault.last, latest: pct(formDefault.latest, numberLocale, 2) })
                  : t(strings.country.contextNoFive, { last: formDefault.last, latest: pct(formDefault.latest, numberLocale, 2) })}
                {form.inflation.trim() !== '' && (
                  <>
                    {' '}
                    <button type="button" className="iop-linkBtn" onClick={() => setForm((f) => ({ ...f, inflation: '' }))}>
                      {strings.fields.useCountry}
                    </button>
                  </>
                )}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset className="iop-section">
          <legend className="iop-legend">{strings.sections.invest}</legend>
          <div className="iop-choices" role="radiogroup" aria-label={strings.returns.legend}>
            {RETURN_CHOICES.map((choice) => (
              <label key={choice} className="iop-choice">
                <input
                  type="radio"
                  name={id('returns')}
                  value={choice}
                  checked={form.returns === choice}
                  onChange={() => setForm((f) => ({ ...f, returns: choice }))}
                />
                <span className="iop-choiceText">
                  <span className="iop-choiceLabel">{strings.returns[choice].label}</span>
                  <span className="ifc-hint">{t(strings.returns[choice].desc, { rate: choice === 'own' ? '' : pct(rates({ ...toInputs(settled, 0), returns: choice }).investReal, numberLocale) })}</span>
                </span>
              </label>
            ))}
          </div>
          {form.returns === 'own' && (
            <>
              <Field id={id('ownReturn')} alsoDescribedBy={id('ownSwings')} label={strings.fields.ownReturn} value={form.ownReturn} onChange={update('ownReturn')} hint={strings.fields.ownReturnHint} error={errors.ownReturn ? t(strings.fields.percentError, { min: num(-99.99), max: num(MAX_INFLATION) }) : null} inputMode="text" unit="%" />
              <div className="iop-returnNote" aria-live="polite">
                {formNote?.kind === 'above-range' && <p className="iop-note">{t(strings.returns.above, { real: formNote.real, historical: pct(QUOTED_RATES.historical.stocks * 100, numberLocale), top: REAL_RETURN_TOP })}</p>}
                {formNote?.kind === 'below-zero' && <p className="iop-note">{t(strings.returns.below, { real: formNote.real })}</p>}
                {formNote?.kind === null && <p className="ifc-hint">{t(strings.returns.realIs, { real: formNote.real })}</p>}
              </div>
              <p id={id('ownSwings')} className="ifc-hint">{strings.returns.ownSwings}</p>
            </>
          )}
        </fieldset>

        <details className="iop-more" open={moreOpen || moreError} onToggle={(e) => { if (moreError && !e.currentTarget.open) e.currentTarget.open = true; else setMoreOpen(e.currentTarget.open); }}>
          <summary className="iop-moreSummary disclosure" ref={moreRow}>
            <span className="iop-moreTitle">{strings.more.title}</span>
            {!moreError && <span className="iop-moreStatus">{moreStatus}</span>}
          </summary>
          <div className="iop-moreBody">
  <Field id={id('relief')} label={strings.fields.relief} value={form.relief} onChange={update('relief')} hint={strings.fields.reliefHint} error={errors.relief ? t(strings.fields.percentError, { min: 0, max: 100 }) : null} inputMode="decimal" unit="%" />
            <div className="ifc-grid">
            <Field id={id('feePct')} label={strings.fields.fee} value={form.feePct} onChange={update('feePct')} error={errors.feePct ? t(strings.fields.percentError, { min: 0, max: num(MAX_FEE_PCT) }) : null} inputMode="decimal" unit="%" />
            <Field id={id('gainsTax')} label={strings.fields.gainsTax} value={form.gainsTax} onChange={update('gainsTax')} hint={strings.fields.gainsTaxHint} error={errors.gainsTax ? t(strings.fields.percentError, { min: 0, max: 100 }) : null} inputMode="decimal" unit="%" />
            </div>
          </div>
        </details>

        <fieldset className="iop-section iop-section--date">
          <legend className="iop-legend">{strings.horizons.legend}</legend>
          <div className="iop-choices iop-choices--date" role="radiogroup" aria-label={strings.horizons.legend}>
            {HORIZONS.map((h) => (
              <label key={h} className="iop-choice">
                <input
                  type="radio"
                  name={id('horizon')}
                  value={h}
                  checked={form.horizon === h}
                  onChange={() => setForm((f) => ({ ...f, horizon: h }))}
                />
                <span className="iop-choiceText">
                  <span className="iop-choiceLabel">{strings.horizons[h]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

      </form>

      {/* The one announcement: the settled answer, or why there is none.
          The results below are not a live region. */}
      <ResultAnnouncement
        notice={share.notice}
        quiet={!hydrated || (form === linkForm && historyState(settled.country) === 'loading')}
        delay={hasErrors ? WITHHELD_SAID_AFTER : undefined}
        text={hasErrors
          ? strings.results.fix
          : withheld
            ? ''
            : inflation === null
            ? strings.country.needed
            : problem
              ? t(strings.problems[problem], { years: MAX_MONTHS / 12 })
              : shownNow ? `${shownNow.lines[1]} ${shownNow.lines[0]} ${shownNow.lines[2]}` : ''}
      />

      <section className="ifc-results iop-results" aria-labelledby={id('results')}>
        <h2 id={id('results')} className="ifc-resultsTitle">{strings.results.heading}</h2>
        <Withheld reason={withheld ? (hasErrors ? strings.results.fix : '') : null}>
        {inflation === null && <p className="iop-note">{strings.country.needed}</p>}
        {problem && <p className="iop-note">{t(strings.problems[problem], { years: MAX_MONTHS / 12 })}</p>}
        {computed && (
          <Results
            strings={strings}
            result={computed.result}
            range={computed.range}
            ownReal={settled.returns === 'own' && inflation !== null ? toReal(settled.ownReturn, inflation) : null}
            debtReal={computed.rates.debtReal}
            investReal={computed.rates.investReal}
            numberLocale={numberLocale}
            money={money}
            todayAt={form.todayAt}
            onTodayAt={(todayAt) => setForm((f) => ({ ...f, todayAt }))}
            basisName={id('basis')}
          />
        )}
        </Withheld>
      </section>

      <ToolExport
        strings={exportStrings}
        share={
          <span className="iop-share">
            <button type="button" className="btn btn--outline" onClick={copyShareLink} aria-disabled={waiting || undefined} data-attr="free-invest-or-pay-off-share">
              <SwapLabel label={strings.actions.copy} alternate={strings.actions.copied} swapped={copied} />
            </button>
            <span className="ifc-hint">{strings.actions.shareNote}</span>
          </span>
        }
        shareResult={<ShareUrlBar url={share.url} failed={share.failed} label={strings.actions.copiedBar} failedLabel={strings.actions.copyPrompt} aria={strings.actions.shareUrlAria} count={share.notice.n} />}
        xlsxAttr="free-invest-or-pay-off-export-xlsx"
        pdfAttr="free-invest-or-pay-off-export-pdf"
        ready={!waiting && shownNow !== null}
        settling={waiting && !hasErrors && shownNow !== null}
        onSpreadsheet={downloadSpreadsheet}
        onPrint={printPage}
      />

      {report && !withheld && <ToolReport report={report} strings={exportStrings} locale={amountLocale ?? numberLocale} />}
    </div>
    </UnreadableContext.Provider>
    </ErrorLeadContext.Provider>
    </AmountLocaleContext.Provider>
  );
}

/**
 * The gap, investing minus paying off, said once in words: the middle
 * scenario, then the 10th and the 90th as "1 scenario in 10". Each figure is
 * worded by its sign, so a positive 10th is never called "behind" and a
 * negative 90th never "ahead"; a figure of nothing says only which side the
 * scenarios beyond it fall on. With nothing at both ends there is only the
 * middle to say.
 */
export function gapSentence(d: { p10: number; p50: number; p90: number }, g: Strings['results']['gap'], money: (v: number) => string): string {
  const amount = (v: number) => ({ amount: money(Math.abs(v)) });
  const middle = d.p50 > 0 ? t(g.middleInvest, amount(d.p50)) : d.p50 < 0 ? t(g.middlePayoff, amount(d.p50)) : g.middleLevel;
  if (d.p10 === 0 && d.p90 === 0) return middle;
  const low = d.p10 < 0 ? t(g.lowBehind, amount(d.p10)) : d.p10 > 0 ? t(g.lowAhead, amount(d.p10)) : g.lowLevel;
  const high = d.p90 > 0 ? t(g.highAhead, amount(d.p90)) : d.p90 < 0 ? t(g.highBehind, amount(d.p90)) : g.highLevel;
  return `${middle} ${low} ${high}`;
}

/** The result in sentences, as the page says it and the files repeat it. */
export function resultLines(exact: Result, strings: Strings, locale: string, money: (v: number) => string, todayAt: TodayBasis = 'month'): string[] {
  // Simulated amounts are worded to what the scenarios can tell apart.
  const r = wordedResult(exact);
  const s = strings.results;
  const when = whenText(r.months, strings, locale);
  const investAhead = Math.round(r.bAhead * 100);
  const even = exact.diff.p10 === 0 && exact.diff.p90 === 0;
  return [
    t(s.on, { when }),
    // Level for one of two reasons, and the sentence names the one that applies.
    even ? (exact.onePath === 'cleared-at-once' ? s.shareEvenFirstPayment : exact.onePath === 'first-month' ? s.shareEvenFirstMonth : s.shareEven) : t(s.share, { invest: investAhead, payoff: 100 - investAhead }),
    gapSentence(r.diff, s.gap, money),
    t(s.avoided, { amount: money(r.interestAvoided), today: money(todayAt === 'end' ? r.interestAvoidedTodayAtEnd : r.interestAvoidedToday) }),
  ];
}

function Results({
  strings,
  result: r,
  range,
  ownReal,
  debtReal,
  investReal,
  numberLocale,
  money,
  todayAt,
  onTodayAt,
  basisName,
}: {
  strings: Strings;
  result: Result;
  range: { cautious: Result; optimistic: Result } | null;
  ownReal: number | null;
  debtReal: number;
  investReal: number;
  numberLocale: string;
  money: (v: number) => string;
  todayAt: TodayBasis;
  onTodayAt: (basis: TodayBasis) => void;
  basisName: string;
}) {
  const s = strings.results;
  const lines = resultLines(r, strings, numberLocale, money, todayAt);
  const paths = [
    { key: 'a', name: s.payoffPath, p: wordedResult(r).a, paid: r.payoffMonthA, owed: 0, interest: r.interestA },
    { key: 'b', name: s.investPath, p: wordedResult(r).b, paid: r.payoffMonthB, owed: r.remainingB, interest: r.interestB },
  ];
  // The two paths are compared line for line, so each line's amounts share one size.
  const rangeLength = longestAmount(...paths.flatMap((p) => [money(p.p.p10), money(p.p.p90)]));
  const middleLength = longestAmount(...paths.map((p) => money(p.p.p50)));
  return (
    <div className="iop-answer">
      <p className="ifc-headline iop-headline"><Amounts>{lines[1]}</Amounts></p>
      <p><Amounts>{`${lines[0]} ${lines[2]}`}</Amounts></p>
      {/* What the figures mean and why they are rounded, folded: the
          sentence above says the range once (owner, Nov 29 2026). */}
      <details className="iop-more iop-readFigures">
        <summary className="iop-moreSummary disclosure">
          <span className="iop-moreTitle">{s.readFigures}</span>
        </summary>
        <div className="iop-moreBody">
          <p className="ifc-hint">{s.gapNote}</p>
          <p className="ifc-hint">{t(s.rounded, { paths: r.paths.toLocaleString(numberLocale) })}</p>
        </div>
      </details>

      <div className="iop-paths">
        {paths.map((p) => (
          <div key={p.key} className="iop-path">
            <h3 className="iop-pathName">{p.name}</h3>
            <p className="ifc-hint">{s.netWealth}</p>
            <p className="iop-pathRange"><Amounts shared={rangeLength}>{t(s.range, { p10: money(p.p.p10), p90: money(p.p.p90) })}</Amounts></p>
            <p className="iop-pathMiddle"><Amounts shared={middleLength}>{t(s.middle, { p50: money(p.p.p50) })}</Amounts></p>
            <ul className="iop-pathFacts">
              <li>{t(p.paid <= r.months ? s.paidIn : s.paidAfter, { when: whenText(p.paid, strings, numberLocale) })}</li>
              {p.owed > 0 && <li><Amounts>{t(s.stillOwed, { amount: money(p.owed) })}</Amounts></li>}
              <li><Amounts>{t(s.interest, { amount: money(p.interest) })}</Amounts></li>
            </ul>
          </div>
        ))}
      </div>

      <RangeChart strings={strings} paths={paths.map((p) => ({ name: p.name, p: p.p }))} money={money} />

      <p><Amounts>{lines[3]}</Amounts></p>
      {/* The reader's choice of how that figure in today's money is counted;
          folded, with the choice in use named on the row. */}
      <details className="iop-more iop-basis">
        <summary className="iop-moreSummary disclosure">
          <span className="iop-moreTitle iop-basisTitle">{s.basis.title}</span>
          <span className="ifc-srOnly">, </span>
          <span className="iop-moreStatus">{s.basis[todayAt]}</span>
        </summary>
        <div className="iop-moreBody">
          <div className="iop-choices iop-choices--date" role="radiogroup" aria-label={s.basis.title}>
            {(['month', 'end'] as const).map((b) => (
              <label key={b} className="iop-choice">
                <input type="radio" name={basisName} value={b} checked={todayAt === b} onChange={() => onTodayAt(b)} />
                <span className="iop-choiceText">
                  <span className="iop-choiceLabel">{s.basis[b]}</span>
                  <span className="ifc-hint">{s.basis[b === 'month' ? 'monthHint' : 'endHint']}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </details>
      <p className="ifc-hint">{t(s.rates, { debt: pct(debtReal, numberLocale), invest: pct(investReal, numberLocale) })}</p>

      {range && ownReal !== null && (
        <div className="iop-side">
          <h3 className="iop-pathName">{s.side.heading}</h3>
          {/* Records where three columns do not fit (tool-recordTable); the roles keep it a table for screen readers. */}
          <table className="iop-table tool-recordTable" role="table">
            <caption className="ifc-hint">{s.side.caption}</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">{s.side.figure}</th>
                <th scope="col" role="columnheader">{s.side.invest}</th>
                <th scope="col" role="columnheader">{s.side.gap}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {[
                { label: t(s.side.yours, { rate: pct(ownReal, numberLocale) }), res: r },
                { label: t(s.side.cautious, { rate: pct(REAL_RETURN_BOTTOM, numberLocale) }), res: range.cautious },
                { label: t(s.side.optimistic, { rate: pct(REAL_RETURN_TOP, numberLocale) }), res: range.optimistic },
              ].map((row) => (
                <tr key={row.label} role="row">
                  <th scope="row" role="rowheader">{row.label}</th>
                  <td role="cell"><span className="tool-recordLabel" aria-hidden="true">{s.side.invest}</span>{Math.round(row.res.bAhead * 100)}</td>
                  <td role="cell"><span className="tool-recordLabel" aria-hidden="true">{s.side.gap}</span><Amount>{money(wordedResult(row.res).diff.p50)}</Amount></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * Each path's net wealth from the 10th to the 90th scenario, with the middle
 * marked, on one scale that spans both ranges (and zero, when a range goes
 * below it). Both paths are drawn the same way, so neither looks like the
 * answer. Plain HTML bars, so the labels are text at the page's size on any
 * screen; the bars are hidden from screen readers, which read the same
 * figures from the list.
 */
/**
 * The ends of the range chart's scale, with a little room around the figures.
 * The room never carries the scale across zero: when nothing is negative it
 * stops at zero, and when nothing is positive it stops there too, so a zero
 * line is drawn only where the bars cross it (#881).
 */
export function rangeScale(low: number, high: number): { lo: number; hi: number } {
  const span = Math.max(high - low, Math.abs(high) * 0.05, 1);
  const crosses = low < 0 && high > 0;
  const lo = crosses ? low - span * 0.05 : low - span * 0.15;
  const hi = high + span * 0.05;
  return { lo: low >= 0 ? Math.max(0, lo) : lo, hi: high <= 0 && low < 0 ? Math.min(0, hi) : hi };
}

function RangeChart({ strings, paths, money }: { strings: Strings; paths: { name: string; p: Result['a'] }[]; money: (v: number) => string }) {
  const s = strings.results;
  const { lo, hi } = rangeScale(Math.min(...paths.map((p) => p.p.p10)), Math.max(...paths.map((p) => p.p.p90)));
  const at = (v: number) => `${(((v - lo) / (hi - lo)) * 100).toFixed(2)}%`;
  // Both paths' figures are compared, so they share one size.
  return (
    <figure className="iop-chart" data-attr="free-invest-or-pay-off-chart">
      <figcaption className="ifc-hint">{s.chartTitle}</figcaption>
      <ul className="iop-chartRows">
        {paths.map((p) => (
          <li key={p.name} className="iop-chartRow">
            {/* Each bar is named on screen; its three figures, which the
                cards above already show, are read out to screen readers only. */}
            <span className="iop-chartName" aria-hidden="true">{p.name}</span>
            {/* Said, not drawn: plain text, since a unit fitted to a 1px box would be drawn at a fraction of a pixel. */}
            <span className="iop-chartLabel ifc-srOnly">{t(s.chartLabel, { path: p.name, p10: money(p.p.p10), p50: money(p.p.p50), p90: money(p.p.p90) })}</span>
            <span className="iop-track" aria-hidden="true">
              {lo < 0 && hi > 0 && <span className="iop-zero" style={{ left: at(0) }} />}
              <span className="iop-bar" style={{ left: at(p.p.p10), width: `calc(${at(p.p.p90)} - ${at(p.p.p10)})` }} />
              <span className="iop-mid" style={{ left: at(p.p.p50) }} />
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Field(props: {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  hint?: string;
  error: string | null;
  inputMode: 'decimal' | 'numeric' | 'text';
  unit?: string;
  placeholder?: string;
  /** The id of fixed text elsewhere on the page that also describes this box. */
  alsoDescribedBy?: string;
}) {
  const unreadable = useContext(UnreadableContext);
  const pause = useInputPause();
  const error = pause.typing ? null : props.error;
  const hintId = `${props.id}-hint`;
  const errorId = `${props.id}-error`;
  const describedBy = [error ? errorId : null, props.hint ? hintId : null, props.alsoDescribedBy ?? null].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ifc-field" {...pause.events}>
      <label className="ifc-label" htmlFor={props.id}>{props.label}</label>
      <div className={`ifc-inputWrap${props.unit ? ' ifc-inputWrap--unit' : ''}`}>
        <input
          enterKeyHint="done"
          {...markerSelect}
          id={props.id}
          className="ifc-input"
          type="text"
          inputMode={props.inputMode}
          autoComplete="off"
          value={props.value}
          placeholder={props.placeholder}
          onChange={props.onChange}
          aria-invalid={error ? true : undefined}
          // The error is named once, through aria-describedby: given there and
          // as aria-errormessage too, some screen readers read it twice (#899).
          aria-describedby={describedBy}
        />
        {props.unit && <span className="ifc-unit" aria-hidden="true">{props.unit}</span>}
      </div>
      <div className="ifc-fieldNote">
        {error && <span className="ifc-error" id={errorId}><ErrorText>{props.value.trim() === '?' ? unreadable : error}</ErrorText></span>}
        {props.hint && <span className="ifc-hint" id={hintId}>{props.hint}</span>}
      </div>
    </div>
  );
}


// The parts of the page, for their own tests: each can be mounted or called
// without the whole calculator around it. The page itself uses only the
// default export.
export { Field, RangeChart, Results, loadHistory, pct, toInputs, track, whenText };
