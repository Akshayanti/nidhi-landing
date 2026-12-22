import { Fragment, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CURRENCIES } from '../utils/shared/money.ts';
import {
  aggregate,
  anyConverted,
  decodeCsv,
  getCurrencyLabel,
  isSingleCurrency,
  rateGap,
  ratesPending,
  ratesFailureShown,
  sharesUnknown,
  concentrationShares,
  isSupportedCurrency,
  isUnreadableAmount,
  ownedAndOwed,
  parseCSV,
  ratesForBase,
  unreadableCount,
  type AssetRow,
  type HeldRates,
  type ParseError,
} from '../utils/multi-currency-net-worth/math.ts';
import {
  decodeFromQueryString,
  encodeShared,
  isPristineFullData,
  makeDefaultRows,
  MAX_ROWS,
  publishableState,
  redactedRefusal,
  endsSharedView,
  SHARED_STATE_GLOBAL,
  sharedResult,
  type ShareMode,
  type SharedPositionData,
} from '../utils/multi-currency-net-worth/url.ts';
import { CHART_SERIES, CHART_SERIES_ON, RISK_COLORS as PALETTE_RISK_COLORS } from '../styles/palette.ts';
import { MarkerGlyph, SeriesMarker } from './chart/SeriesMarker.tsx';
import { useChartRem } from './chart/useChartRem.ts';
import { MeasureSamples, useMeasuredText } from './chart/MeasuredText.tsx';
import { arrivedByLanguageSwitch, publishToolState } from '../utils/shared/toolState.ts';
import { downloadBlob, downloadWorkbook, guardText, isoDate, printResults } from '../utils/shared/exportFile.ts';
import { netWorthSheets } from '../utils/multi-currency-net-worth/export.ts';
import { netWorthReport } from '../utils/multi-currency-net-worth/report.ts';
import { RatesError, httpErrorReason, ratesErrorReason, ratesRequestUrl } from '../utils/multi-currency-net-worth/rates.ts';
import { SwapLabel, ToolExport, ToolReport } from './ToolExport.tsx';
import { typedIn } from './typedText.ts';
import { LocaleNumberInput, NumberLocaleContext } from './LocaleNumberInput.tsx';
import { AmountLocaleContext, useMoney } from './useMoney.ts';
import { longestAmount } from '../utils/shared/amountUnits.ts';
import { Amount, Amounts } from './Amounts.tsx';
import { format } from '../i18n/format.ts';
import { plural } from '../i18n/plural.ts';
import type { Dict } from '../i18n/strings/types.ts';
import { ErrorLeadContext, ErrorText, focusEntry, heldUntilReady, ignoreRepeat, LinkField, useLetGoOnLeave, useRetype, NoticeRegion, UndoLine, type Removed, ResultAnnouncement, type Notice, UnreadableContext, useAfterDraw, useResetUndo, useSteadyAbove, useToolReady, Withheld, WITHHELD_SAID_AFTER } from './toolShared.tsx';

// ---------------------------------------------------------------------------
// Copy
// ---------------------------------------------------------------------------

/**
 * Every word this island says, handed in as a prop by the page.
 *
 * A prop rather than `dict(locale)` on purpose: `dict()` reads a
 * runtime-indexed table holding every language and every tool, so nothing tree
 * shakes and the client bundle would carry all of it to render one calculator.
 * One locale's `island` subtree serializes into the hydration payload instead,
 * and the type import above is erased at compile time.
 *
 * The subtree is plain data by construction (strings and nested groups of
 * them) because it has to survive that serialization. A function or an `Intl`
 * instance in the catalog would not.
 */
type Strings = Dict['tools']['multiCurrencyNetWorth']['island'];

// ---------------------------------------------------------------------------
// PostHog telemetry
// ---------------------------------------------------------------------------

// The PostHog object on `window` is declared once, in the types file under src/types/.

function track(event: string, properties?: Record<string, unknown>) {
  // Stryker disable next-line StringLiteral: equivalent. Without a window the call below throws a ReferenceError that the catch swallows, so returning early and not returning look the same to every caller.
  if (typeof window === 'undefined') return;
  try {
    // Stryker disable next-line OptionalChaining: equivalent. Without the analytics library, or without its send method, the call as written stops quietly and the mutant throws a TypeError that the catch below swallows.
    window.posthog?.capture?.(event, properties);
  } catch {
    /* never let analytics throw block UI updates */
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// Frankfurter v2 blends the day's rates from central banks and other official
// sources, which covers every currency the tools offer (v1 served only the
// ECB's set). The request itself is built in rates.ts.
const SUPPORTED_CODES = new Set(CURRENCIES.map((c) => c.code));
/** How long the exchange-rate request may take before it counts as failed. */
const RATES_TIMEOUT_MS = 15_000;

// Chart series and risk colors come from src/styles/palette.ts (single
// source of truth shared with global.css).
const CHART_COLORS = CHART_SERIES;
const RISK_COLORS: Record<string, string> = PALETTE_RISK_COLORS;

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/** What Reset clears and its Undo brings back. Held in memory only. */
interface Cleared {
  rows: AssetRow[];
  functionalCurrency: string;
  exampleRows: AssetRow[];
  isReadOnlyView: boolean;
  sharedPositions: SharedPositionData[] | null;
  sharedRedacted: boolean;
  sharedUnreadable: number;
  sharedInDoubt: boolean;
  arrivedShared: boolean;
  /** What the language switch was carrying: a received view keeps the link's own state. */
  carried: string;
}

/**
 * `defaultCurrency` is the page's starting currency (TOOL_DEFAULT_CURRENCY in
 * src/utils/shared/toolState.ts, chosen by the page component for its
 * language): the spending currency and the currency of blank rows when no
 * shared state arrived, after a reset, and for rows added later. A shared
 * link's state decodes the same on every page.
 */
export default function MultiCurrencyNetWorth({
  strings,
  exportStrings,
  defaultCurrency,
  numberLocale,
  amountLocale,
}: {
  strings: Strings;
  exportStrings: Dict['tools']['export'];
  defaultCurrency: string;
  /** How the page writes numbers, for reading the boxes: 'en', 'en-IN' or 'es'. */
  numberLocale: string;
  /** How the page writes amounts (`TOOL_AMOUNT_LOCALE`), or null for each currency's own style. */
  amountLocale: string | null;
}) {
  const [rows, setRows] = useState<AssetRow[]>(() => makeDefaultRows(defaultCurrency));
  const [functionalCurrency, setFunctionalCurrency] = useState<string>(defaultCurrency);
  // The rates are "units per one of the base currency", so they are kept
  // with the base they were asked for and used only while that is still the
  // spending currency (ratesForBase): after a change of currency there is
  // no total until the new rates arrive, never one worked out with the old.
  const [heldRates, setRates] = useState<HeldRates | null>(null);
  const rates = ratesForBase(heldRates, functionalCurrency);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState(false);
  const [ratesRetryKey, setRatesRetryKey] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [isReadOnlyView, setIsReadOnlyView] = useState(false);
  const [sharedPositions, setSharedPositions] = useState<SharedPositionData[] | null>(null);
  // Which kind of shared link this view came from: a redacted one carries no amounts.
  const [sharedRedacted, setSharedRedacted] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareMode, setShareMode] = useState<ShareMode | null>(null);
  // Stryker disable next-line BooleanLiteral: equivalent. Only the share dialog reads this, and opening the dialog (openShareModal) sets it false in the same update that shows it.
  const [copied, setCopied] = useState(false);
  // The browser would not copy (an in-app browser, a refused permission): the address is shown to copy by hand.
  // Stryker disable next-line BooleanLiteral: equivalent. Only the share dialog reads this, and opening the dialog (openShareModal) sets it false in the same update that shows it.
  const [copyFailed, setCopyFailed] = useState(false);
  // Stryker disable next-line StringLiteral: equivalent. Only the share dialog reads this, and opening the dialog (openShareModal) empties it in the same update that shows it.
  const [shareUrl, setShareUrl] = useState('');
  // What the share dialog's one status region says: copied, or copy it by hand.
  // Stryker disable next-line ObjectLiteral,StringLiteral: equivalent. Only the share dialog reads this, and opening the dialog (openShareModal) sets the whole notice in the same update that shows it.
  const [shareNotice, setShareNotice] = useState<Notice>({ text: '', n: 0 });
  // One timer for the button's "Copied": a second copy restarts it.
  const copiedTimer = useRef<number | undefined>(undefined);
  const [csvErrors, setCsvErrors] = useState<ParseError[]>([]);
  const [csvConfirmPending, setCsvConfirmPending] = useState<AssetRow[] | null>(null);
  // The rows "See an example" filled in, so the note and "Clear example" know
  // which rows are the example. View state only: never shared, stored or tracked.
  // Stryker disable next-line ArrayDeclaration: equivalent. The list is only compared with the rows, field by field (sameRow): the mutant's string has no name, and a row's name is always a string, so it matches no row, as an empty list matches none.
  const [exampleRows, setExampleRows] = useState<AssetRow[]>([]);
  // Whether the CSV actions are unfolded. View state only.
  const [csvOpen, setCsvOpen] = useState(false);
  // A file over the row limit was refused whole.
  const [csvTooLong, setCsvTooLong] = useState(false);
  // A link or a switched list that was not whole: none of it was loaded (#794).
  const [refused, setRefused] = useState<'link' | 'transfer' | 'old' | null>(null);
  // What the page opened with. Its banner leaves at the first edit and its space
  // stays: above the field being typed in, removing it moved the field (#795).
  const [arrivedRefused, setArrivedRefused] = useState<'link' | 'transfer' | 'old' | null>(null);
  const [arrivedShared, setArrivedShared] = useState(false);
  // The rows a shared view's sender could not have read.
  const [sharedUnreadable, setSharedUnreadable] = useState(0);
  // An older link that cannot say whether every rate was known (#795).
  // Stryker disable next-line BooleanLiteral: equivalent. Read only in a shared view, and the one place that starts a shared view (the effect below) sets this in the same update.
  const [sharedInDoubt, setSharedInDoubt] = useState(false);

  const functionalCurrencySelectId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hydrate from a shared link on mount. ToolStateGuard in the page head has
  // already moved its state out of the address bar into a window property,
  // before analytics started (see SHARED_STATE_GLOBAL in the url module).
  useEffect(() => {
    // Stryker disable next-line StringLiteral: equivalent. Effects run only in a browser, where `window` is always there, so the guard never returns whatever it is compared with.
    if (typeof window === 'undefined') return;
    const raw = (window as unknown as Record<string, unknown>)[SHARED_STATE_GLOBAL];
    const shared = typeof raw === 'string' ? raw : '';
    const decoded = decodeFromQueryString(shared);
    // No shared state: start in this page's currency. A shared state keeps
    // the codec's reading (no currency means EUR), so links mean the same anywhere.
    setRows(shared && !decoded.refused ? decoded.rows : makeDefaultRows(defaultCurrency));
    setFunctionalCurrency(shared && !decoded.refused ? decoded.functionalCurrency : defaultCurrency);
    setRefused(decoded.refused ?? null);
    setArrivedRefused(decoded.refused ?? null);
    // Stryker disable next-line LogicalOperator: equivalent. The decoder gives a read-only result its positions and no other result any (decodeFull, decodeRedacted in url.ts), so both are there or neither is.
    setArrivedShared(Boolean(decoded.isReadOnly && decoded.sharedPositions));
    // Stryker disable next-line LogicalOperator: equivalent. The decoder gives a read-only result its positions and no other result any (decodeFull, decodeRedacted in url.ts), so both are there or neither is.
    if (decoded.isReadOnly && decoded.sharedPositions) {
      setSharedUnreadable(unreadableCount(decoded.rows));
      setSharedInDoubt(decoded.inDoubt === true);
      setSharedPositions(decoded.sharedPositions);
      setSharedRedacted(decoded.shareMode === 'redacted');
      setIsReadOnlyView(true);
      // Capture utm_source so funnels can split direct shares (utm_source=share)
      // from other inbound campaigns. Mirrors the behavior on LoanCompare.tsx
      // (the cross-tool consistency was an explicit audit finding).
      // A language switch carries the shared view too, but it was already
      // counted on the page it came from.
      const utmSource = new URLSearchParams(window.location.search).get('utm_source');
      if (!arrivedByLanguageSwitch()) {
        track('free_multi_currency_net_worth_shared_view_opened', {
          // Stryker disable next-line StringLiteral: unreachable. A read-only result always says its kind, 'full' or 'redacted' (decodeFull, decodeRedacted in url.ts), so the fallback is never used.
          mode: decoded.shareMode ?? 'unknown',
          positions: decoded.sharedPositions.length,
          utm_source: utmSource ?? null,
        });
      }
    }
    setHydrated(true);
  },
  // Stryker disable next-line ArrayDeclaration: equivalent. Any list that never changes runs the effect once, on mount, as the empty one does.
  []);

  // Keeps what is on screen where the header's language switch can carry it,
  // after the # and only at click time (see src/utils/shared/toolState.ts).
  // Never the address: nothing here writes to it.
  // A read-only shared view keeps the link's own state, which is already in
  // the property, so a switch opens the same view; your own figures travel in
  // the editable layout, so a switch never turns them into a read-only view.
  useEffect(() => {
    if (!hydrated || isReadOnlyView) return;
    // Until something is entered, a refused list stays what a switch carries,
    // so the next page refuses it too and does not open blank.
    if (refused && isPristineFullData(rows, functionalCurrency, defaultCurrency)) return;
    // Untouched publishes '' so the other language opens with its own
    // starting currency; anything changed carries as encoded.
    publishToolState(SHARED_STATE_GLOBAL, publishableState(rows, functionalCurrency, defaultCurrency));
  }, [hydrated, isReadOnlyView, refused, rows, functionalCurrency, defaultCurrency]);

  // Fetch exchange rates when functional currency changes.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    setRatesLoading(true);
    setRatesError(false);

    // Built only for a currency the tools know (rates.ts): the request
    // names the spending currency and nothing else. A request that never
    // answers ends in the error banner, not in a "loading" notice that
    // stays up for good.
    const ratesUrl = ratesRequestUrl(functionalCurrency);
    const stalled = new AbortController();
    const timer = setTimeout(() => stalled.abort(), RATES_TIMEOUT_MS);
    (ratesUrl === null ? Promise.reject(new RatesError('unknown_currency')) : fetch(ratesUrl, { signal: stalled.signal }))
      .then((res) => {
        if (!res.ok) throw new RatesError(httpErrorReason(res.status));
        return res.json();
      })
      .then((data: unknown) => {
        if (cancelled) return;
        if (!Array.isArray(data)) throw new RatesError('parse');
        // One row per quote; keep the tools' own currencies, plus the base
        // currency itself (rate = 1), which v2 does not list.
        // Stryker disable next-line ObjectLiteral: equivalent. Nothing looks up the base currency's own rate: aggregate (math.ts) takes the spending currency's amount as it is, and the rates sheet (export.ts) lists the other currencies only.
        const fetched: Record<string, number> = { [functionalCurrency]: 1 };
        for (const row of data as { quote?: unknown; rate?: unknown }[]) {
          if (typeof row?.quote === 'string' && typeof row.rate === 'number' && row.rate > 0 && SUPPORTED_CODES.has(row.quote)) {
            fetched[row.quote] = row.rate;
          }
        }
        setRates({ base: functionalCurrency, rates: fetched });
        setRatesLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setRatesError(true);
        setRatesLoading(false);
        // Surface fetch failures as their own event so we can measure how
        // often the upstream Frankfurter API actually fails for real users
        // (separate from the retry click, which only fires after we render
        // the fallback banner). The reason is one of a fixed list
        // (rates.ts), never the error's own message, which can hold an
        // address or whatever a proxy wrote.
        const reason = ratesErrorReason(err);
        track('free_multi_currency_net_worth_rates_error', {
          functionalCurrency,
          reason,
        });
      });

    return () => { cancelled = true; clearTimeout(timer); stalled.abort(); };
  }, [functionalCurrency, hydrated, ratesRetryKey]);

  // The inputs are never written into the address while you type: a URL can
  // reach analytics and server logs. They only leave the form in a share
  // link, after the # (CLAUDE.md, "Free tools keep inputs out of URLs").

  // Compute positions. In read-only mode, reconstruct from URL-stored data.
  const result = useMemo(() => {
    // Stryker disable next-line LogicalOperator: equivalent. The two are set together where a shared view starts and cleared together where it ends (leaveSharedView), in one update each, so no render sees one without the other.
    if (isReadOnlyView && sharedPositions) {
      // Stryker disable next-line ArrowFunction: equivalent. The label only fills each position's `riskLabel`, which nothing reads: the page, the sheets and the report all work the label out from `riskLevel`.
      return sharedResult(sharedPositions, functionalCurrency, (level) => riskLabel(strings, level));
    }
    return aggregate(rows, functionalCurrency, rates);
  }, [rows, functionalCurrency, rates, isReadOnlyView, sharedPositions, strings]);

  // Everything in the spending currency needs no exchange rates, so the rate
  // banners (loading, unavailable) do not apply.
  const singleCurrency = isSingleCurrency(result, functionalCurrency);
  const ratesView = { loading: ratesLoading, failed: ratesError, shared: isReadOnlyView, singleCurrency, held: rates !== null };
  const pendingRates = ratesPending(ratesView, result.hasRates);
  const noRateAtAll = rateGap(result, functionalCurrency, !(isReadOnlyView && sharedRedacted)) === 'all';

  // ---- Row operations ----

  // A shared view is its sender's until it is edited. From the first edit it
  // is the reader's own form, worked out from its rows: no banner, frozen
  // total or doubt. Frozen under an edit, the total was of other rows (#795).
  const leaveSharedView = useCallback(() => {
    setIsReadOnlyView(false);
    // Stryker disable next-line CallExpression: equivalent. The positions are read only in a shared view, and nothing starts one again after the page has loaded, so what is left here is never read.
    setSharedPositions(null);
    // Stryker disable next-line BooleanLiteral,CallExpression: equivalent, set true or left as it was. Read beside `isReadOnlyView`, which stays false from here on, and to decide whether an edit calls this function again, which then changes nothing: every other value it sets is already set, and stays so.
    setSharedRedacted(false);
    // Stryker disable next-line CallExpression: equivalent. The count is read only in a shared view, and nothing starts one again after the page has loaded, so what is left here is never read.
    setSharedUnreadable(0);
    // Stryker disable next-line BooleanLiteral,CallExpression: equivalent, set true or left as it was. Read only in a shared view, and nothing starts one again after the page has loaded, so what is set here is never read.
    setSharedInDoubt(false);
    setRefused(null);
  },
  // Stryker disable next-line ArrayDeclaration: equivalent. The callback uses only state setters, which never change, so the list only has to never change.
  []);

  const updateRow = useCallback((index: number, patch: Partial<AssetRow>) => {
    if (endsSharedView(sharedRedacted, patch)) leaveSharedView();
    setRows((prev) => {
      const next = prev.slice();
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }, [sharedRedacted, leaveSharedView]);

  // We compute `next` outside the updater and reuse it for both setState
  // and analytics. Putting `track()` *inside* a setState updater would
  // double-fire under React 18 StrictMode (the dev-mode invariant
  // double-invokes updaters); production wouldn't see it, but anyone
  // running `npm run dev` against a real PostHog key would.
  // The row count as of the last Add, ahead of the redraw: two Adds handled
  // before the page draws again would both see the old `rows` (#826).
  const rowCount = useRef(rows.length);
  // The row removed last, which Undo brings back. Held in memory only: never
  // in a link, the address, storage or an event.
  const [removed, setRemoved] = useState<Removed<AssetRow> | null>(null);
  const afterDraw = useAfterDraw();
  const rootRef = useRef<HTMLDivElement>(null);
  const rowAt = useCallback((index: number) => rootRef.current?.querySelectorAll<HTMLElement>('.mcnw-assetRow')[index], []);
  const focusRow = (index: number) => {
    const row = rowAt(index);
    focusEntry(row, row?.querySelector('input'));
  };
  useLayoutEffect(() => { rowCount.current = rows.length; }, [rows.length]);
  const addRow = useCallback(() => {
    if (rowCount.current >= MAX_ROWS) return;
    // Stryker disable next-line StringLiteral: equivalent. endsSharedView (url.ts) treats every string alike: it asks only whether the edit is a string.
    if (endsSharedView(sharedRedacted, 'add')) leaveSharedView();
    rowCount.current += 1;
    const added = rowCount.current - 1;
    setRemoved(null);
    afterDraw(() => focusRow(added));
    setRows((prev) => [
      ...prev,
      { name: '', value: '', currency: defaultCurrency, type: 'asset' as const },
    ]);
    // The count is the ref's, not the updater's: StrictMode runs an updater
    // twice, never this callback.
    track('free_multi_currency_net_worth_asset_added', { count: rowCount.current });
  }, [defaultCurrency, sharedRedacted, leaveSharedView, afterDraw]);

  const putBack = useRetype();
  useLetGoOnLeave(() => setRemoved(null));

  const removeRow = useCallback((index: number) => {
    if (rows.length <= 1) return;
    // Stryker disable next-line StringLiteral: equivalent. endsSharedView (url.ts) treats every string alike: it asks only whether the edit is a string.
    if (endsSharedView(sharedRedacted, 'remove')) leaveSharedView();
    const typed = rows.map((_, i) => typedIn(rowAt(i)));
    putBack(rowAt, typed.filter((_, i) => i !== index));
    setRemoved((last) => ({ entry: rows[index], typed: typed[index], index, n: (last?.n ?? 0) + 1 }));
    setRows((prev) => prev.filter((_, i) => i !== index));
    track('free_multi_currency_net_worth_asset_removed', { count: rows.length - 1 });
  }, [rows, sharedRedacted, leaveSharedView, putBack, rowAt]);

  // Puts the row back where it was; what was changed in the others since stays.
  const undoRemove = ({ entry, typed, index }: Removed<AssetRow>) => {
    setRows((prev) => [...prev.slice(0, index), entry, ...prev.slice(index)]);
    setRemoved(null);
    const others = rows.map((_, i) => typedIn(rowAt(i)));
    putBack(rowAt, [...others.slice(0, index), typed, ...others.slice(index)]);
    afterDraw(() => focusRow(index));
  };

  // A file can finish loading after the reader has started a new row.
  const filledRows = rows.filter((r) => r.name.trim() !== '' || r.value.trim() !== '').length;
  const hasDraft = useRef(false);
  useLayoutEffect(() => { hasDraft.current = filledRows > 0; }, [filledRows]);

  // ---- CSV upload ----

  const handleCsvFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Read as bytes, so a file saved in an older code page still shows
        // its letters; the type column may use this page's own two words.
        const text = decodeCsv(new Uint8Array(reader.result as ArrayBuffer));
        const { rows: parsed, errors: parseErrors } = parseCSV(text, { asset: [strings.row.asset], liability: [strings.row.liability] });
        // Over the limit nothing is imported, not the first rows of it.
        // Stryker disable next-line MethodExpression: equivalent. The one error without a line is the empty file's, which parseCSV returns alone and with no rows: the sum is then 0 or 1, both under the limit.
        const tooLong = parsed.length + parseErrors.filter((e) => e.line > 0).length > MAX_ROWS;
        setCsvTooLong(tooLong);
        if (tooLong) {
          setCsvErrors([]);
          setCsvConfirmPending(null);
          return;
        }
        setCsvErrors(parseErrors);
        // Surface parse errors as their own event so we can measure CSV
        // friction. Properties carry counts and a coarse classification
        // (we look for the first error keyword); never the bad rows
        // themselves, which can contain user data.
        if (parseErrors.length > 0) {
          // Stryker disable next-line OptionalChaining,StringLiteral: equivalent. There is at least one error here (the line above), and every error parseCSV makes has a message, so neither guard is used.
          const firstMsg = parseErrors[0]?.message ?? '';
          let firstReason: 'invalid_value' | 'unsupported_currency' | 'empty' | 'columns' | 'other' = 'other';
          if (firstMsg.includes('not a valid positive number')) firstReason = 'invalid_value';
          else if (firstMsg.includes('not a supported currency')) firstReason = 'unsupported_currency';
          else if (firstMsg.includes('empty')) firstReason = 'empty';
          else if (firstMsg.includes('Expected at least')) firstReason = 'columns';
          track('free_multi_currency_net_worth_csv_parse_errors', {
            errorCount: parseErrors.length,
            validRowCount: parsed.length,
            firstReason,
          });
        }
        if (parsed.length > 0) {
          if (hasDraft.current) {
            // Existing data: confirm before overwriting.
            setCsvConfirmPending(parsed);
          } else {
            applyCsvRows(parsed);
          }
        }
      };
      reader.readAsArrayBuffer(file);
    },
    [strings.row.asset, strings.row.liability],
  );

  const applyCsvRows = useCallback((newRows: AssetRow[]) => {
    // The form always has a row.
    const padded = newRows.length < 1
      ? [{ name: '', value: '', currency: defaultCurrency, type: 'asset' as const }]
      : newRows;
    leaveSharedView();
    setRows(padded);
    setRemoved(null);
    setCsvConfirmPending(null);
    // The lines that could not be read stay listed beside the rows that
    // were loaded: a file that was only partly read must not look whole.
    track('free_multi_currency_net_worth_csv_uploaded', { count: newRows.length });
  },
  // Stryker disable next-line ArrayDeclaration: equivalent. `leaveSharedView` never changes, and `defaultCurrency` is used only for the blank row above, which is never made (both callers pass the rows of a file that had at least one), so an older copy of this callback does the same.
  [defaultCurrency, leaveSharedView]);

  const confirmCsvOverwrite = useCallback(() => {
    if (csvConfirmPending) {
      applyCsvRows(csvConfirmPending);
      track('free_multi_currency_net_worth_csv_overwrite_confirmed', { count: csvConfirmPending.length });
    }
  }, [csvConfirmPending, applyCsvRows]);

  const cancelCsvOverwrite = useCallback(() => {
    setCsvConfirmPending(null);
    setCsvErrors([]);
    track('free_multi_currency_net_worth_csv_overwrite_cancelled');
  },
  // Stryker disable next-line ArrayDeclaration: equivalent. The callback uses only state setters, which never change, so the list only has to never change.
  []);

  // ---- Sharing ----

  const hasData = rows.some((r) => r.value.trim() !== '');

  // A row that cannot be read hides every result (#793), and a full link
  // still carries that row, so sharing stays on for it.
  const unreadableRows = isReadOnlyView ? sharedUnreadable : unreadableCount(rows);
  const withheld = unreadableRows > 0
    ? format(plural(numberLocale, unreadableRows, strings.table.withheldOne, strings.table.withheldFew, strings.table.withheldMany), { count: unreadableRows })
    : isReadOnlyView && sharedInDoubt ? strings.results.olderLink : null;
  const canShare = hasData && (withheld !== null || (result.hasRates !== 'none' && result.positions.length > 0));
  // Which copy is the latest; a change of choice, opening and closing count too.
  const copyTurn = useRef(0);
  const openShareModal = useCallback(() => {
    // Allow share when rates are 'full' or 'partial' but not 'none':
    // a partial share encodes what's known and the recipient sees the
    // same gap the sender saw.
    if (!canShare) return;
    copyTurn.current += 1;
    // Asked each time the dialog opens: full or hidden is never assumed.
    setShareMode(null);
    setShareUrl('');
    setCopied(false);
    // Stryker disable next-line BooleanLiteral,CallExpression: equivalent, set true or left as it was. Read only while a copied address is shown, and there is none after this; every copy that shows one sets this again.
    setCopyFailed(false);
    // Stryker disable next-line StringLiteral: equivalent. A notice whose count is 0 is never said (useNotice in toolShared.tsx), and every copy gives the notice its own words.
    setShareNotice({ text: '', n: 0 });
    setShareModalOpen(true);
    track('free_multi_currency_net_worth_share_modal_opened');
  }, [canShare]);

  const copyShareLinkFromModal = useCallback(async () => {
    // Stryker disable next-line StringLiteral: equivalent. A click runs only in a browser, where `window` is always there, so the guard never returns whatever it is compared with.
    if (typeof window === 'undefined') return;
    // Stryker disable next-line StringLiteral: equivalent. The guard never returns: where it would, the dialog works out the same refusal from the same rows, result and kind of link, and gives its copy button no handler (ShareModal).
    if (!shareMode || (shareMode === 'redacted' && redactedRefusal(rows, result))) return;
    const qs = encodeShared(rows, result.positions, functionalCurrency, shareMode);
    const url = `${window.location.origin}${window.location.pathname}?utm_source=share&utm_medium=referral&utm_campaign=free_tools&utm_content=multi_currency_net_worth#${qs}`;
    // A late answer says nothing once the other kind is chosen or the dialog is
    // closed: it would put this link under the other choice.
    copyTurn.current += 1;
    const turn = copyTurn.current;
    try {
      await navigator.clipboard.writeText(url);
      if (turn !== copyTurn.current) return;
      setShareUrl(url);
      setCopyFailed(false);
      setCopied(true);
      setShareNotice((s) => ({ text: strings.toolbar.copiedLabel, n: s.n + 1 }));
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2500);
      track('free_multi_currency_net_worth_share_copied', { mode: shareMode });
    } catch {
      if (turn !== copyTurn.current) return;
      setShareUrl(url);
      setCopyFailed(true);
      setCopied(false);
      setShareNotice((s) => ({ text: strings.toolbar.copyPrompt, n: s.n + 1 }));
    }
  }, [rows, result, functionalCurrency, shareMode, strings.toolbar.copiedLabel, strings.toolbar.copyPrompt]);

  const resetUndo = useResetUndo<Cleared>(
    [rows, functionalCurrency],
    { said: strings.toolbar.resetSaid, undo: exportStrings.undo, undone: exportStrings.undone, dataAttr: 'mcnw-reset-undo' },
    (was) => {
      setRows(was.rows);
      setFunctionalCurrency(was.functionalCurrency);
      setExampleRows(was.exampleRows);
      // A shared view comes back as it was received, banner and hidden amounts
      // included, and so does what the language switch carries for it.
      setIsReadOnlyView(was.isReadOnlyView);
      setSharedPositions(was.sharedPositions);
      setSharedRedacted(was.sharedRedacted);
      setSharedUnreadable(was.sharedUnreadable);
      setSharedInDoubt(was.sharedInDoubt);
      setArrivedShared(was.arrivedShared);
      if (was.isReadOnlyView) publishToolState(SHARED_STATE_GLOBAL, was.carried);
    },
  );
  const reset = () => {
    track('free_multi_currency_net_worth_reset');
    // A removed row goes with everything else, also when the rest is empty.
    setRemoved(null);
    // With nothing entered only the messages go: Undo after an earlier Reset stays.
    if (isReadOnlyView || !isPristineFullData(rows, functionalCurrency, defaultCurrency)) {
      const blank = makeDefaultRows(defaultCurrency);
      const carried = (window as unknown as Record<string, unknown>)[SHARED_STATE_GLOBAL];
      resetUndo.keep({
        rows, functionalCurrency, exampleRows, isReadOnlyView, sharedPositions, sharedRedacted, sharedUnreadable, sharedInDoubt, arrivedShared,
        carried: typeof carried === 'string' ? carried : '',
      }, [blank, defaultCurrency]);
      setRows(blank);
      setFunctionalCurrency(defaultCurrency);
    }
    leaveSharedView();
    // Nothing is being typed: the space a left banner kept can go.
    setArrivedShared(false);
    setArrivedRefused(null);
    setCsvTooLong(false);
    setCsvErrors([]);
    setCsvConfirmPending(null);
    // Stryker disable next-line ArrayDeclaration: equivalent. The mutant's string matches no row (sameRow compares a row's fields, and a string has none), as an empty list matches none.
    setExampleRows([]);
    setCsvOpen(false);
  };

  // A row whose amount cannot be read is not counted as an item.
  const filledCount = rows.filter((r) => r.value.trim() !== '' && !isUnreadableAmount(r.value)).length;

  // A copy holds what the results show and no more: a shared view that hides
  // amounts gives currencies and shares only. The event says only which kind.
  const showAmounts = !(isReadOnlyView && sharedRedacted);
  const exportReady = !withheld && !pendingRates && result.positions.length > 0 && (isReadOnlyView || hasData);
  const downloadSpreadsheet = () => {
    const sheets = netWorthSheets({
      island: strings,
      common: exportStrings,
      functionalCurrency,
      result,
      rows: isReadOnlyView ? null : rows,
      rates: isReadOnlyView ? null : rates,
      showAmounts,
      riskLabel: (level) => riskLabel(strings, level),
      date: isoDate(),
      page: `${window.location.origin}${window.location.pathname}`,
    });
    downloadWorkbook(sheets, 'net-worth');
    track('free_multi_currency_net_worth_exported', { format: 'xlsx' });
  };
  const printPage = () => {
    track('free_multi_currency_net_worth_exported', { format: 'pdf' });
    printResults();
  };

  // ---- The example ----
  // Offered only while nothing has been typed in any row, so it can never
  // replace an entry. The names are the page's own words and the amounts are
  // fixed figures: nothing here is a typed value.
  const sameRow = (a: AssetRow, b: AssetRow) => a.name === b.name && a.value === b.value && a.currency === b.currency && a.type === b.type;
  const untouched = !isReadOnlyView && rows.every((r) => r.name.trim() === '' && r.value.trim() === '');
  const exampleLeft = rows.filter((r) => exampleRows.some((e) => sameRow(e, r))).length;
  // Both example buttons remove themselves when pressed, which would drop
  // focus to the top of the page: it goes to the first row's name instead.
  const focusFirstRow = () => {
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLInputElement>('.mcnw-cellName input')?.focus());
  };
  const showExample = () => {
    const scale = EXAMPLE_SCALE[functionalCurrency] ?? 1;
    const other = functionalCurrency === 'USD' ? 'EUR' : 'USD';
    const filled: AssetRow[] = [
      { name: strings.example.savings, value: String(12000 * scale), currency: functionalCurrency, type: 'asset' },
      { name: strings.example.investments, value: String(30000 * scale), currency: functionalCurrency, type: 'asset' },
      // Stryker disable next-line ArithmeticOperator: equivalent. `other` is the euro or the US dollar, and neither has a scale (EXAMPLE_SCALE), so the amount is multiplied or divided by 1.
      { name: strings.example.abroad, value: String(8000 * (EXAMPLE_SCALE[other] ?? 1)), currency: other, type: 'asset' },
      { name: strings.example.loan, value: String(9000 * scale), currency: functionalCurrency, type: 'liability' },
    ];
    // It fills the form, so a refusal is over: clearing it then carries an empty form (#794).
    leaveSharedView();
    setExampleRows(filled);
    setRows(filled);
    setRemoved(null);
    focusFirstRow();
  };
  const clearExample = () => {
    const kept = rows.filter((r) => !exampleRows.some((e) => sameRow(e, r)));
    setRows(kept.length > 0 ? kept : makeDefaultRows(defaultCurrency));
    setRemoved(null);
    // Stryker disable next-line ArrayDeclaration: equivalent. The mutant's string matches no row (sameRow compares a row's fields, and a string has none), as an empty list matches none.
    setExampleRows([]);
    focusFirstRow();
  };

  const goToRow = (index: number) => {
    setShareModalOpen(false);
    // Stryker disable next-line StringLiteral,CallExpression: equivalent, set to other words or left as it was. Only the share dialog reads this; it has just closed, and opening it again empties this first.
    setShareUrl('');
    // Stryker disable next-line BooleanLiteral,CallExpression: equivalent, set true or left as it was. Only the share dialog reads this; it has just closed, and opening it again sets this false first.
    setCopied(false);
    // After the dialog has handed focus back to what opened it.
    requestAnimationFrame(() => rootRef.current?.querySelectorAll<HTMLInputElement>('.mcnw-cellValue input')[index]?.focus());
  };
  // The removed row's own place in the table, so the rows under it stay put on a wide screen.
  const undoRow = (last: Removed<AssetRow>) => (
    <div className="mcnw-tableRow mcnw-undoRow" role="row">
      <div className="mcnw-tableCell" role="cell" aria-colspan={5}>
        <UndoLine
          key={last.n}
          said={strings.row.removed}
          label={exportStrings.undo}
          dataAttr="mcnw-asset-undo"
          onUndo={() => undoRemove(last)}
        />
      </div>
    </div>
  );
  // The line after a Reset goes at the first key: the box being typed in stays put.
  const toolbar = useSteadyAbove<HTMLDivElement>();
  const addLimitId = useId();
  // The save button is described by the line that says what its file is for (#964).
  const csvNoteId = useId();
  const atLimit = rows.length >= MAX_ROWS;
  const toolReady = useToolReady();
  return (
    <NumberLocaleContext.Provider value={numberLocale}>
    <AmountLocaleContext.Provider value={amountLocale}>
    <ErrorLeadContext.Provider value={exportStrings.fieldError}>
    <UnreadableContext.Provider value={exportStrings.fieldUnreadable}>
    <div className="mcnw-root" data-tool-root ref={rootRef} {...heldUntilReady(toolReady)}>
      {arrivedRefused && (
        <div className={`mcnw-banner mcnw-bannerWarn${refused && untouched ? '' : ' mcnw-banner--left'}`} role="alert">
          <span>{arrivedRefused === 'old' ? strings.table.refusedOld : format(arrivedRefused === 'link' ? strings.table.refusedLink : strings.table.refusedTransfer, { max: MAX_ROWS })}</span>
        </div>
      )}

      {/* ---- Read-only view banner ---- */}
      {arrivedShared && (
        <div className={`mcnw-banner mcnw-bannerInfo${isReadOnlyView ? '' : ' mcnw-banner--left'}`}>
          {strings.shared.readOnly}
        </div>
      )}

      {/* ---- Asset table ---- */}
      <div className="mcnw-tableSection">
        {/* ---- Toolbar ---- */}
        <div className="mcnw-toolbar" ref={toolbar} role="toolbar" aria-label={strings.toolbar.aria}>
          <div className="mcnw-funcCurrencyField">
            <label className="mcnw-fieldLabel" htmlFor={functionalCurrencySelectId}>
              {strings.toolbar.currencyLabel}
            </label>
            <select
              id={functionalCurrencySelectId}
              className="mcnw-select"
              aria-describedby={`${functionalCurrencySelectId}-help`}
              value={functionalCurrency}
              onChange={(e) => {
                const next = e.target.value;
                leaveSharedView();
                setFunctionalCurrency(next);
                track('free_multi_currency_net_worth_func_currency_changed', { currency: next });
              }}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {strings.currencies[c.code] ?? c.label}
                </option>
              ))}
            </select>
            <p id={`${functionalCurrencySelectId}-help`} className="mcnw-fieldHelp">
              {strings.toolbar.currencyHelp}
            </p>
          </div>

          <div className="mcnw-toolbarActions">
            {resetUndo.line}
            <button
              type="button"
              className="btn btn--quiet mcnw-resetBtn"
              {...resetUndo.button}
              onClick={reset}
              data-attr="mcnw-reset"
            >
              {strings.toolbar.reset}
            </button>
            {resetUndo.said}
          </div>
        </div>

        <div className="mcnw-tableHeader">
          <h2 className="mcnw-sectionTitle">{strings.table.heading}</h2>
          <span className="mcnw-rowCount">
            {format(plural(numberLocale, filledCount, strings.table.itemsOne, strings.table.itemsFew, strings.table.itemsMany), { count: filledCount })}
          </span>
        </div>

        {exampleLeft > 0 && (
          <p className="mcnw-exampleNote">
            <span>{strings.example.note}</span>
            <button type="button" className="mcnw-linkBtn" onClick={clearExample}>{strings.example.clear}</button>
          </p>
        )}

        <div className="mcnw-table" role="table" aria-label={strings.table.aria}>
          <div className="mcnw-tableHead" role="rowgroup">
            <div className="mcnw-tableRow mcnw-tableRowHead" role="row">
              <div className="mcnw-tableCell mcnw-cellName" role="columnheader">{strings.table.colName}</div>
              <div className="mcnw-tableCell mcnw-cellValue" role="columnheader">{strings.table.colValue}</div>
              <div className="mcnw-tableCell mcnw-cellCurrency" role="columnheader">{strings.table.colCurrency}</div>
              <div className="mcnw-tableCell mcnw-cellType" role="columnheader">{strings.table.colType}</div>
              <div className="mcnw-tableCell mcnw-cellActions" role="columnheader">
                <span className="mcnw-srOnly">{strings.table.colActions}</span>
              </div>
            </div>
          </div>
          <div className="mcnw-tableBody" role="rowgroup">
            {rows.map((row, i) => (
              <Fragment key={i}>
                {removed?.index === i && undoRow(removed)}
                <AssetRowInput
                  row={row}
                  index={i}
                  total={rows.length}
                  strings={strings}
                  onChange={(patch) => updateRow(i, patch)}
                  onRemove={rows.length > 1 ? () => removeRow(i) : undefined}
                />
              </Fragment>
            ))}
            {removed?.index === rows.length && undoRow(removed)}
          </div>
        </div>

        <div className="mcnw-tableFooter">
          <button
            type="button"
            className="btn btn--outline mcnw-addBtn"
            onClick={addRow}
            aria-disabled={atLimit || undefined}
            aria-describedby={atLimit ? addLimitId : undefined}
            data-attr="mcnw-asset-add"
          >
            {strings.table.addAsset}
          </button>
          {/* Always in the page, so that a screen reader hears it when it fills. */}
          <p className="mcnw-limit" id={addLimitId} role="status">
            {atLimit && format(strings.table.addLimit, { max: MAX_ROWS })}
          </p>
        </div>

        <details
          className="mcnw-csvFold"
          open={csvOpen || csvTooLong || csvErrors.length > 0 || csvConfirmPending !== null}
          onToggle={(e) => setCsvOpen(e.currentTarget.open)}
        >
          <summary className="mcnw-csvFoldSummary disclosure">{strings.table.csvFold}</summary>
          <div className="mcnw-csvFoldBody">
              <button
                type="button"
                className="btn btn--outline mcnw-csvBtn"
                // Stryker disable next-line OptionalChaining: equivalent. The file box is always drawn beside this button, so its ref is set whenever the button can be pressed.
                onClick={() => fileInputRef.current?.click()}
                data-attr="mcnw-csv-upload"
              >
                {strings.table.uploadCsv}
              </button>
              <button
                type="button"
                className="btn btn--outline mcnw-downloadBtn"
                onClick={() => {
                  const filled = rows.filter((r) => r.value.trim() !== '');
                  if (filled.length > 0) {
                    downloadCSV(filled, 'full');
                    track('free_multi_currency_net_worth_csv_downloaded', { count: filled.length });
                  }
                }}
                disabled={!hasData || isReadOnlyView || Boolean(withheld)}
                title={strings.table.downloadTitle}
                aria-describedby={csvNoteId}
                data-attr="mcnw-csv-download"
              >
                {strings.table.downloadCsv}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="mcnw-srOnly"
                aria-label={strings.table.uploadCsvAria}
                tabIndex={-1}
                onChange={(e) => {
                  // Stryker disable next-line OptionalChaining: equivalent. A file box always has a list of files, empty when none was chosen (HTMLInputElement.files is null only for other kinds of input).
                  const file = e.target.files?.[0];
                  if (file) handleCsvFile(file);
                  // Reset so the same file can be re-uploaded.
                  e.target.value = '';
                }}
              />
              <p className="mcnw-csvNote" id={csvNoteId}>
                {format(strings.table.csvNote, { button: exportStrings.spreadsheet, heading: exportStrings.heading })}
              </p>
          </div>
        </details>

        {/* CSV confirm dialog */}
        {csvConfirmPending && (
          <CSVConfirmDialog
            currentCount={filledRows}
            pendingCount={csvConfirmPending.length}
            strings={strings}
            onConfirm={confirmCsvOverwrite}
            onCancel={cancelCsvOverwrite}
          />
        )}

        {/* CSV parse errors */}
        {csvTooLong && (
          <div className="mcnw-csvErrors" role="alert">
            <p className="mcnw-csvErrorsTitle">{format(strings.table.csvLimit, { max: MAX_ROWS })}</p>
          </div>
        )}
        {csvErrors.length > 0 && (
          <div className="mcnw-csvErrors" role="alert">
            <p className="mcnw-csvErrorsTitle">
              {format(plural(numberLocale, csvErrors.length, strings.table.errorTitleOne, strings.table.errorTitleFew, strings.table.errorTitleMany), { count: csvErrors.length })}
            </p>
            <ul>
              {csvErrors.map((e) => (
                <li key={e.line}>
                  {format(strings.table.errorLine, {
                    line: e.line,
                    message: format(strings.table.csvErrors[e.reason], { ...(e.values ?? {}), asset: strings.row.asset, liability: strings.row.liability }),
                  })}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ---- Rate status ---- */}
      {/* After the table, by the results they describe: they follow every key, and above it they moved the field typed in (#795). */}
      {ratesFailureShown(ratesView, Boolean(withheld || (refused && untouched))) && (
        <div className="mcnw-banner mcnw-bannerWarn" role="alert">
          <span>
            {strings.rates.errorBefore}{' '}
            {hasData && !canShare && <>{strings.rates.shareOff}{' '}</>}
            <button
              type="button"
              className="btn btn--outline mcnw-retryBtn"
              data-attr="mcnw-rates-retry"
              // Stryker disable next-line ArithmeticOperator: equivalent. The key is only compared with its last value, to ask for the rates again: one less is as new a value as one more.
              onClick={() => { setRatesRetryKey((k) => k + 1); track('free_multi_currency_net_worth_rates_retry'); }}
            >
              {strings.rates.retry}
            </button>
          </span>
        </div>
      )}
      {ratesLoading && !ratesError && !singleCurrency && (
        <div className="mcnw-banner mcnw-bannerInfo" role="status">
          {strings.rates.loading}
        </div>
      )}
      {/*
        Partial-rates banner: surfaces the case where the rates response
        came back successfully but is missing one or more currencies the
        user holds. The headline total excludes those positions, and each
        affected per-currency card already flags `rateUnavailable`. We
        still warn at the top so the user doesn't read the total as a
        complete picture.
      */}
      {/* A shared view's rates are its sender's: this page's own request does not matter to it. */}
      {!withheld && result.hasRates === 'partial' && (isReadOnlyView || (!ratesLoading && (!ratesError || rates !== null))) && (
        <div className="mcnw-banner mcnw-bannerWarn" role="status" aria-live="polite">
          <span>
            {/* Without any rate there is no total below to be left out of. */}
            {noRateAtAll ? strings.rates.errorBefore : strings.rates.partial}
          </span>
        </div>
      )}

      {/* ---- Results panel ---- */}
      <TotalAnnouncement withheld={withheld} result={result} functionalCurrency={functionalCurrency} hidden={isReadOnlyView && sharedRedacted} strings={strings} />
      <ResultsPanel
        withheld={withheld}
        result={result}
        functionalCurrency={functionalCurrency}
        pendingRates={pendingRates}
        rows={isReadOnlyView ? undefined : rows}
        hideAmounts={isReadOnlyView && sharedRedacted}
        strings={strings}
        onExample={untouched ? showExample : undefined}
        actions={
          <ToolExport
            strings={exportStrings}
            share={
              <>
            <button
              type="button"
              className="btn btn--outline mcnw-shareBtn"
              onClick={openShareModal}
              disabled={!canShare}
              title={strings.toolbar.shareTitle}
              data-attr="mcnw-share-open"
            >
              {strings.toolbar.share}
            </button>
              </>
            }
            xlsxAttr="mcnw-export-xlsx"
            pdfAttr="mcnw-export-pdf"
            ready={exportReady}
            onSpreadsheet={downloadSpreadsheet}
            onPrint={printPage}
          />
        }
      />

      {!withheld && !pendingRates && <PrintedReport
        strings={strings}
        exportStrings={exportStrings}
        functionalCurrency={functionalCurrency}
        result={result}
        rows={isReadOnlyView ? null : rows}
        rates={isReadOnlyView ? null : rates}
        showAmounts={showAmounts}
      />}

      {/* ---- Share modal ---- */}
      {shareModalOpen && (
        <ShareModal
          rows={rows}
          withheld={withheld}
          // Only the sender's own form has a row to go to.
          onGoToRow={isReadOnlyView ? undefined : goToRow}
          result={result}
          functionalCurrency={functionalCurrency}
          shareMode={shareMode}
          // Another kind of link is another address: the copied one goes.
          onChangeMode={(mode) => { copyTurn.current += 1; setShareMode(mode); setShareUrl(''); setCopyFailed(false); setCopied(false); setShareNotice({ text: '', n: 0 }); }}
          notice={shareNotice}
          copied={copied}
          copyFailed={copyFailed}
          shareUrl={shareUrl}
          onCopy={copyShareLinkFromModal}
          onClose={() => { copyTurn.current += 1; setShareModalOpen(false); setShareUrl(''); setCopied(false); }}
          strings={strings}
        />
      )}
    </div>
    </UnreadableContext.Provider>
    </ErrorLeadContext.Provider>
    </AmountLocaleContext.Provider>
    </NumberLocaleContext.Provider>
  );
}

/** Example amounts are round figures in the page's currency; these keep them
 *  plausible where one unit buys less. Fixed figures, not typed values. */
const EXAMPLE_SCALE: Record<string, number> = { INR: 50, CZK: 20, JPY: 100, KRW: 1000, IDR: 10000, VND: 10000, HUF: 200 };

// ---------------------------------------------------------------------------
// Asset row input
// ---------------------------------------------------------------------------

interface AssetRowInputProps {
  row: AssetRow;
  index: number;
  total: number;
  strings: Strings;
  onChange: (patch: Partial<AssetRow>) => void;
  onRemove?: () => void;
}

function AssetRowInput({ row, index, total, strings, onChange, onRemove }: AssetRowInputProps) {
  const rowId = useId();
  const nameId = `${rowId}-name`;
  const valueId = `${rowId}-value`;
  const currencyId = `${rowId}-currency`;
  const typeId = `${rowId}-type`;
  const valueErrorId = `${rowId}-value-error`;
  // An amount the tool cannot read is marked once the reader pauses or
  // leaves the box, not on the first keystroke of something still being
  // typed. The message is a fixed sentence: it never repeats what was typed.
  const unreadable = isUnreadableAmount(row.value);
  const [settled, setSettled] = useState(unreadable);
  // Every unreadable entry is held as "NaN", so the value alone does not
  // change while someone keeps typing ("5x", "5xy"): each keystroke is
  // counted, and the pause is waited for again after every one (#873).
  const [keystrokes, setKeystrokes] = useState(0);
  useEffect(() => {
    if (!unreadable) { setSettled(false); return undefined; }
    const timer = setTimeout(() => setSettled(true), 600);
    return () => clearTimeout(timer);
  }, [unreadable, row.value, keystrokes]);
  // The mark that arrived, as against text being typed here.
  const unreadableText = useContext(UnreadableContext);
  const [typed, setTyped] = useState(false);
  const arrived = !typed && row.value === 'NaN';
  const showValueError = unreadable && (settled || arrived);
  // The aria names and the remove button report a position in the table, so
  // they count from one the way a reader counts rows.
  const at = format(strings.row.nameAria, { index: index + 1, total });

  return (
    <div className="mcnw-tableRow mcnw-assetRow" role="row" tabIndex={-1} aria-labelledby={`${rowId}-at`}>
      <span id={`${rowId}-at`} hidden>{format(strings.row.rowAria, { index: index + 1, total })}</span>
      <div className="mcnw-tableCell mcnw-cellName" role="cell">
        <span className="mcnw-cellLabel" aria-hidden="true">{strings.table.colName}</span>
        <label htmlFor={nameId} className="mcnw-srOnly">
          {at}
        </label>
        <input
          id={nameId}
          type="text"
          enterKeyHint="done"
          className="mcnw-input"
          value={row.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={strings.row.namePlaceholder}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div className="mcnw-tableCell mcnw-cellValue" role="cell">
        <span className="mcnw-cellLabel" aria-hidden="true">{strings.table.colValue}</span>
        <label htmlFor={valueId} className="mcnw-srOnly">
          {format(strings.row.valueAria, { index: index + 1 })}
        </label>
        <LocaleNumberInput
          id={valueId}
          inputMode="decimal"
          className="mcnw-input"
          value={row.value}
          // Stryker disable next-line ArithmeticOperator: equivalent. The count is only compared with its last value, to wait for the pause again: one less is as new a value as one more.
          onValueChange={(v) => { setTyped(true); setKeystrokes((n) => n + 1); onChange({ value: v }); }}
          onBlur={() => { if (unreadable) setSettled(true); }}
          placeholder={strings.row.valuePlaceholder}
          autoComplete="off"
          aria-invalid={showValueError ? true : undefined}
          aria-describedby={showValueError ? valueErrorId : undefined}
        />
        {showValueError && <span className="mcnw-rowError" id={valueErrorId}><ErrorText>{arrived ? unreadableText : strings.row.valueError}</ErrorText></span>}
      </div>
      <div className="mcnw-tableCell mcnw-cellCurrency" role="cell">
        <span className="mcnw-cellLabel" aria-hidden="true">{strings.table.colCurrency}</span>
        <label htmlFor={currencyId} className="mcnw-srOnly">
          {format(strings.row.currencyAria, { index: index + 1 })}
        </label>
        <select
          id={currencyId}
          className="mcnw-select mcnw-selectSm"
          value={row.currency}
          onChange={(e) => onChange({ currency: e.target.value })}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </select>
      </div>
      <div className="mcnw-tableCell mcnw-cellType" role="cell">
        <span className="mcnw-cellLabel" aria-hidden="true">{strings.table.colType}</span>
        <label htmlFor={typeId} className="mcnw-srOnly">
          {format(strings.row.typeAria, { index: index + 1 })}
        </label>
        <select
          id={typeId}
          className="mcnw-select mcnw-selectSm"
          value={row.type}
          onChange={(e) => onChange({ type: e.target.value as AssetRow['type'] })}
        >
          <option value="asset">{strings.row.asset}</option>
          <option value="liability">{strings.row.liability}</option>
        </select>
      </div>
      <div className="mcnw-tableCell mcnw-cellActions" role="cell">
        {onRemove && (
          <button
            type="button"
            className="btn btn--quiet mcnw-removeBtn"
            onClick={onRemove}
            onKeyDown={ignoreRepeat}
            aria-label={format(strings.row.removeAria, { index: index + 1 })}
            data-attr="mcnw-asset-remove"
          >
            {strings.row.removeTitle}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Results panel
// ---------------------------------------------------------------------------

interface ResultsPanelProps {
  /** Why there are no results: the total, chart and shares all wait (#793). The actions stay. */
  withheld?: string | null;
  result: ReturnType<typeof aggregate>;
  functionalCurrency: string;
  pendingRates: boolean;
  strings: Strings;
  hidePct?: boolean;
  hideAmounts?: boolean;
  /** The entered rows, for the owned/owed split. Absent in shared views, which only carry per-currency totals. */
  rows?: AssetRow[];
  /** "Save or share these results", right after the total; absent in the share preview. */
  actions?: React.ReactNode;
  /** Fills in an example. Present only while no row has anything typed in it. */
  onExample?: () => void;
}

/**
 * The tool's one announcement: the total, said once typing has settled. Silent
 * when there is no total to say (nothing entered, amounts hidden, no rates).
 */
function TotalAnnouncement({ withheld, result, functionalCurrency, hidden, strings }: { withheld: string | null; result: ResultsPanelProps['result']; functionalCurrency: string; hidden: boolean; strings: Strings }) {
  const { formatMoney } = useMoney();
  let total: string | null = null;
  if (!hidden && result.positions.length > 0) {
    if (isSingleCurrency(result, functionalCurrency)) {
      total = formatMoney(Math.round(result.positions[0].netAmountOriginal * getFactor(functionalCurrency)), functionalCurrency).replace('-', '\u2212');
    } else if (result.hasRates !== 'none' && rateGap(result, functionalCurrency, true) !== 'all') {
      total = formatMoney(Math.round(result.totalNetWorthFunctional * getFactor(functionalCurrency)), functionalCurrency).replace('-', '\u2212');
    }
  }
  return (
    <ResultAnnouncement
      text={withheld ?? (total ? format(result.hasRates === 'partial' ? strings.results.announcePartial : strings.results.announce, { total }) : '')}
      delay={withheld ? WITHHELD_SAID_AFTER : undefined}
    />
  );
}

/**
 * The class of a drawn amount: red when it is owed or below zero, the same red
 * as in the planner (docs/interface-rules.md). Read from the minus sign the
 * amount shows, so colour and sign never disagree.
 */
function owedClass(drawn: string): string | undefined {
  return drawn.includes('\u2212') ? 'mcnw-owed' : undefined;
}

/** One amount, red with its minus sign when it is owed or below zero. */
function SignedAmount({ children, shared }: { children: string; shared?: number }) {
  return <span className={owedClass(children)}><Amount shared={shared}>{children}</Amount></span>;
}

function ResultsPanel({ withheld = null, result, functionalCurrency, pendingRates, strings, hidePct = false, hideAmounts = false, rows, actions, onExample }: ResultsPanelProps) {
  const { formatMoney, formatPercent } = useMoney();
  // Net worth of zero or less: no position is a share of it, so no card states one.
  // A shared view without amounts has no total to judge by and shows what it was given.
  const noShares = result.noShares === true;
  if (result.positions.length === 0 && withheld) {
    return (
      <section className="mcnw-results">
        <p className="tool-resultReason">{withheld}</p>
        {actions}
      </section>
    );
  }
  if (result.positions.length === 0) {
    return (
      <section className="mcnw-results">
        {/* No export box here: there is nothing to save yet. */}
        <div className="mcnw-emptyState">
          <p className="mcnw-emptyLead">{strings.results.empty}</p>
          <p>{strings.results.emptyShows}</p>
          {onExample && (
            <button type="button" className="btn btn--outline mcnw-exampleBtn" onClick={onExample}>{strings.example.show}</button>
          )}
        </div>
      </section>
    );
  }

  // Everything in the spending currency: no exchange rates are involved, so
  // show what is owned and owed instead of a donut that is 100% one colour
  // and a risk card that has nothing to assess. Needs no rates at all.
  if (isSingleCurrency(result, functionalCurrency)) {
    // A true minus sign, like the shares below; the amount is drawn as one unit (Amounts.tsx).
    const money = (v: number) => formatMoney(Math.round(v * getFactor(functionalCurrency)), functionalCurrency).replace('-', '\u2212');
    const split = rows ? ownedAndOwed(rows, functionalCurrency) : null;
    const splitLength = split ? longestAmount(money(split.owned), money(split.owed > 0 ? -split.owed : 0)) : 0;
    // A redacted shared link carries no amounts; its view passes hideAmounts,
    // so the total reads "Hidden" rather than a zero it never had.
    return (
      <section className="mcnw-results">
        <Withheld reason={withheld}>
        {hideAmounts ? (
          <div className="mcnw-total mcnw-total--hidden">
            <span className="mcnw-totalLabel">{strings.results.totalLabel}</span>
            <span className="mcnw-totalValue mcnw-totalValue--hidden">{strings.results.hidden}</span>
          </div>
        ) : (
          <div className="mcnw-total">
            <span className="mcnw-totalLabel">{strings.results.totalLabel}</span>
            <span className="mcnw-totalValue"><SignedAmount>{money(result.positions[0].netAmountOriginal)}</SignedAmount></span>
          </div>
        )}
        {split && !hideAmounts && (
          // What is owned and what is owed are compared, so they share one size.
          <dl className="mcnw-split">
            <div><dt>{strings.results.whatYouOwn}</dt><dd><Amount shared={splitLength}>{money(split.owned)}</Amount></dd></div>
            <div><dt>{strings.results.whatYouOwe}</dt><dd><SignedAmount shared={splitLength}>{money(split.owed > 0 ? -split.owed : 0)}</SignedAmount></dd></div>
          </dl>
        )}
        <p className="mcnw-singleNote">
          {format(strings.results.singleNote, { currency: getCurrencyLabel(functionalCurrency, strings.currencies) })}
        </p>
        </Withheld>
        {actions}
      </section>
    );
  }

  // 'none' = no rates at all, fall back to original-currency display.
  // 'full' or 'partial' = converted total is meaningful (partial is a sum
  // of the positions whose rate was returned; the missing-rate banner
  // tells the user that the total is incomplete).
  const gap = rateGap(result, functionalCurrency, !hideAmounts);
  const ratesUsable = result.hasRates !== 'none' && gap !== 'all';
  // A currency without a rate is in no total: what is left is a subtotal, and
  // no share, band or chart can be drawn from it (#795).
  const partial = gap === 'some';
  // With no rates at all the spending currency has no share either: its card
  // says so, as the sheet does, and has no sentence about "0%" (#887).
  const unknown = sharesUnknown(result, functionalCurrency);
  const totalWord = partial ? strings.results.totalPartial : strings.results.totalLabel;
  // What is owed, net, carries its minus sign on every card: a badge can say
  // "debt", but the spending currency's card has no such badge, and the same
  // amount is signed in the sheet, the report and the file.
  const cardMoney = (value: number, code: string) =>
    formatMoney(Math.round(value * getFactor(code)), code).replace('-', '\u2212');
  const displayCurrency = ratesUsable ? functionalCurrency : result.positions[0].code;
  // Stryker disable next-line LogicalOperator: equivalent. The label is read only where amounts are shown and the rates are usable (the two conditions below), so what it holds anywhere else is never read.
  const totalLabel = !hideAmounts && ratesUsable
    ? formatMoney(Math.round(result.totalNetWorthFunctional * getFactor(displayCurrency)), displayCurrency).replace('-', '\u2212')
    : null;

  return (
    <section className="mcnw-results">
      <Withheld reason={withheld}>
      {/* Total NW */}
      {hideAmounts ? (
        <div className="mcnw-total mcnw-total--hidden">
          <span className={`mcnw-totalLabel${partial ? ' mcnw-totalLabel--partial' : ''}`}>{totalWord}</span>
          <span className="mcnw-totalValue mcnw-totalValue--hidden">{strings.results.hidden}</span>
        </div>
      ) : ratesUsable && totalLabel ? (
        <div className="mcnw-total">
          <span className={`mcnw-totalLabel${partial ? ' mcnw-totalLabel--partial' : ''}`}>{totalWord}</span>
          <span className="mcnw-totalValue"><span className={owedClass(totalLabel)}><Amounts>{totalLabel}</Amounts></span></span>
          {partial && (
            <span className="mcnw-totalHint">
              {strings.results.partialHint}
            </span>
          )}
        </div>
      ) : null}

      </Withheld>

      {actions}

      <Withheld reason={withheld} unsaid>

      {/* Donut chart */}
      {!gap && <ConcentrationChart positions={result.positions} functionalCurrency={functionalCurrency} strings={strings} />}

      {/* Risk cards */}
      <div className="mcnw-riskCards">
        <h3 className="mcnw-riskCardsTitle">{strings.results.riskHeading}</h3>
        {result.positions.map((pos) => (
          <div key={pos.code} className={`mcnw-riskCard mcnw-riskCard--${gap || pos.rateUnavailable ? 'unbanded' : pos.riskLevel}`}>
            <div className="mcnw-riskCardHead">
              {/* The currency comes first for a screen reader; the band is shown first (CSS order). */}
              <span className="mcnw-riskCurrency">
                {getCurrencyLabel(pos.code, strings.currencies)}
                {pos.rateUnavailable || (unknown && gap !== 'all') ? (
                  // The spending currency's own rate is 1: what is not known is its share (#922).
                  !pendingRates && <> · <span className="mcnw-riskHidden">{pos.isFunctional ? strings.results.shareUnknown : strings.results.rateUnavailable}</span></>
                ) : gap === 'all' ? null : hidePct || partial ? (
                  <> · <span className="mcnw-riskHidden">{hidePct ? strings.results.hidden : strings.results.shareUnavailable}</span></>
                ) : (
                  // Exposure, named as what it is: with a debt in another currency it can pass 100%.
                  pos.pctOfTotal !== 0 && !noShares && <> · {Math.abs(pos.pctOfTotal) > 999 ? strings.results.overOfNetWorth : format(strings.results.ofNetWorth, { pct: formatPercent(pos.pctOfTotal, functionalCurrency).replace('-', '\u2212') })}</>
                )}
                {!hideAmounts && gap !== 'all' && !pos.rateUnavailable && pos.netAmountFunctional !== 0 && <> · <SignedAmount>{cardMoney(pos.netAmountFunctional, functionalCurrency)}</SignedAmount></>}
                {/* Unconverted, in its own currency, from the rows. */}
                {!hideAmounts && (pos.rateUnavailable || gap === 'all') && <> · <SignedAmount>{cardMoney(pos.netAmountOriginal, pos.code)}</SignedAmount></>}
              </span>
              {!gap && (
                <span
                  className="mcnw-riskBadge"
                  style={{ background: RISK_COLORS[pos.rateUnavailable ? 'unbanded' : pos.riskLevel] ?? 'var(--color-text-muted)' }}
                >
                  {/* Without a rate there is no share to band: never "low". */}
                  {riskBadge(strings, pos.rateUnavailable ? 'unbanded' : pos.riskLevel)}
                </span>
              )}
            </div>
            {/* The badge names the level; a card with no band says why here. With no
                rate, the paragraph below says so once (#618). */}
            {!gap && !pos.rateUnavailable && pos.riskLevel === 'unbanded' && <p className="mcnw-riskLabel">{riskLabel(strings, pos.riskLevel)}</p>}
            {((!gap && !(unknown && !pos.rateUnavailable)) || (partial && pos.rateUnavailable)) && <Recommendation pos={pos} functionalCurrency={functionalCurrency} hidePct={hidePct} noShares={noShares} strings={strings} />}
          </div>
        ))}
      </div>
      {/* The last line of the results, and only when an amount was converted:
          (a) reference rates differ from the rates a bank or broker gives;
          (b) the shares say where net worth sits today, and do not account
          for plans, tax residency or how much risk suits the reader. (b) is
          said only beside a share or a band: not over a subtotal, nor when
          net worth is zero or less. A view that hides the percentages still
          shows the bands, so it keeps (b). */}
      {anyConverted(result) && (
        <p className="mcnw-disclaimer">{[strings.results.ratesNote, ...(!gap && !noShares ? [strings.results.disclaimer] : [])].join(' ')}</p>
      )}
      </Withheld>
    </section>
  );
}

/**
 * What prints: the results as the page shows them, the total as the answer.
 * A shared view that hides amounts prints currencies and shares only.
 * Hidden on screen (see ToolReport).
 */
function PrintedReport({ strings, exportStrings, functionalCurrency, result, rows, rates, showAmounts }: {
  strings: Strings;
  exportStrings: Dict['tools']['export'];
  functionalCurrency: string;
  result: ReturnType<typeof aggregate>;
  rows: AssetRow[] | null;
  rates: Record<string, number> | null;
  showAmounts: boolean;
}) {
  const { formatMoney, amountLocale } = useMoney();
  const r = strings.results;
  const single = result.positions.length > 0 && isSingleCurrency(result, functionalCurrency);
  const money = (v: number) => formatMoney(Math.round(v * getFactor(functionalCurrency)), functionalCurrency).replace('-', '\u2212');
  const answer: string[] = [];
  if (result.positions.length === 0) answer.push(r.empty);
  else if (!showAmounts) answer.push(`${r.totalLabel}: ${r.hidden}`);
  else if (single) answer.push(`${r.totalLabel}: ${money(result.positions[0].netAmountOriginal)}`);
  else if (rateGap(result, functionalCurrency, true) === 'all') answer.push(r.rateUnavailable);
  else if (result.hasRates !== 'none') {
    answer.push(`${result.hasRates === 'partial' ? r.totalPartial : r.totalLabel}: ${money(result.totalNetWorthFunctional)}`);
    if (result.hasRates === 'partial') answer.push(r.partialHint);
  }
  const report = netWorthReport({
    island: strings,
    common: exportStrings,
    functionalCurrency,
    result,
    rows,
    rates,
    showAmounts,
    riskLabel: (level) => riskLabel(strings, level),
    answer,
  });
  return <ToolReport report={report} strings={exportStrings} locale={amountLocale ?? 'en-US'} />;
}

/**
 * Per-currency descriptive line. The voice is intentionally factual:
 *   - State the size of the position.
 *   - Quantify the sensitivity of net worth to a hypothetical FX move.
 *   - Stop. The user decides whether their plan justifies that exposure.
 *
 * An earlier revision used phrases like "Consider diversifying" and
 * "No action needed". Those are recommendations and the platform's
 * regulatory stance forbids them on free, unauthenticated tools (see
 * docs/strategy/regulatory-advisory-classification.md in the app repo).
 * If you ever feel tempted to re-add advisory wording here, treat it as
 * the same kind of bug as a math error. The same goes for a translation of
 * these lines: a band says how big a share is, never what to do about it.
 */
function Recommendation({ pos, functionalCurrency, hidePct = false, noShares = false, strings }: { pos: ReturnType<typeof aggregate>['positions'][0]; functionalCurrency: string; hidePct?: boolean; noShares?: boolean; strings: Strings }) {
  const { amountLocale, formatAmount } = useMoney();
  if (pos.rateUnavailable) {
    return (
      <p className="mcnw-riskRec">
        {format(strings.rec.noRate, { code: pos.code, currency: functionalCurrency })}
      </p>
    );
  }
  const code = pos.code;
  if (pos.riskLevel === 'functional') {
    if (hidePct) {
      return <p className="mcnw-riskRec">{strings.rec.functionalHidden}</p>;
    }
    // Owing in another currency puts more than the whole of net worth in the
    // spending currency, and owing in the spending currency puts less than
    // none of it there: neither is clamped into a sentence about a share.
    if (noShares) {
      // With nothing left after debts, net worth does not "sit in other
      // currencies": the shortfall may be in this one, which no rate moves.
      return (
        <p className="mcnw-riskRec">
          {pos.netAmountOriginal < 0 ? format(strings.rec.functionalDebtNoShares, { currency: functionalCurrency }) : strings.rec.unbandedHidden}
        </p>
      );
    }
    if (pos.pctOfTotal < 0) {
      return <p className="mcnw-riskRec">{format(strings.rec.functionalDebt, { currency: functionalCurrency })}</p>;
    }
    if (pos.pctOfTotal >= 100.5) {
      return (
        <p className="mcnw-riskRec">
          {format(strings.rec.functionalOver, { pct: pos.pctOfTotal.toFixed(0), currency: functionalCurrency })}
        </p>
      );
    }
    const pct = Math.max(0, Math.min(100, pos.pctOfTotal));
    const rest = Math.max(0, 100 - pct);
    const values = { pct: pct.toFixed(0), rest: rest.toFixed(0), currency: functionalCurrency };
    if (pct > 50) {
      return (
        <p className="mcnw-riskRec">
          {format(strings.rec.functionalMost, values)}
        </p>
      );
    }
    if (pct > 20) {
      return (
        <p className="mcnw-riskRec">
          {format(strings.rec.functionalMuch, values)}
        </p>
      );
    }
    return (
      <p className="mcnw-riskRec">
        {format(strings.rec.functionalLittle, values)}
      </p>
    );
  }
  if (pos.riskLevel === 'net-debt') {
    // Which way a move goes, and how much: a tenth of what is owed, net, in
    // the spending currency, as the card for a holding with no share says it
    // (#972). A shared view without amounts says only the direction.
    const tenth = Math.round(Math.abs(pos.netAmountFunctional) / 10);
    const values = { code, currency: functionalCurrency };
    return (
      <p className="mcnw-riskRec">
        {format(strings.rec.netDebt, values)}
        {!hidePct && tenth > 0 && ` ${format(strings.rec.netDebtSize, { ...values, amount: formatAmount(tenth, functionalCurrency) })}`}
      </p>
    );
  }
  if (pos.riskLevel === 'unbanded') {
    // No share to state. What a 10% move does is still known when the amounts
    // are: a tenth of the holding. A shared view without amounts says only why
    // there is no share.
    // An approximation, so a whole amount, as the chart's legend prints.
    const tenth = Math.round(Math.abs(pos.netAmountFunctional) / 10);
    return (
      <p className="mcnw-riskRec">
        {hidePct || tenth === 0
          ? strings.rec.unbandedHidden
          : format(strings.rec.unbandedShown, { code, currency: functionalCurrency, amount: formatAmount(tenth, functionalCurrency) })}
      </p>
    );
  }
  // Approximate net-worth sensitivity to a 10% FX move:
  //   change_to_NW% ≈ pct_of_NW × 10% / 100  =  pct / 10 (in percentage points)
  // i.e. a 50% USD position with USD/EUR moving 10% nudges NW by ~5%.
  // We round the displayed sensitivity to one decimal and floor it at 0.1
  // so a 1% position doesn't render as "0.1%" with confusing precision.
  const absPct = Math.abs(pos.pctOfTotal);
  const sensitivity = Math.max(0.1, absPct / 10);
  const sensitivityStr = amountLocale
    ? sensitivity.toLocaleString(amountLocale, { maximumFractionDigits: sensitivity >= 1 ? 0 : 1 })
    : sensitivity >= 1 ? sensitivity.toFixed(0) : sensitivity.toFixed(1);
  const values = { pct: absPct.toFixed(0), sensitivity: sensitivityStr, code, currency: functionalCurrency };
  if (pos.riskLevel === 'elevated') {
    return (
      <p className="mcnw-riskRec">
        {format(hidePct ? strings.rec.elevatedHidden : strings.rec.elevatedShown, values)}
      </p>
    );
  }
  if (pos.riskLevel === 'moderate') {
    return (
      <p className="mcnw-riskRec">
        {format(hidePct ? strings.rec.moderateHidden : strings.rec.moderateShown, values)}
      </p>
    );
  }
  // Low band.
  return (
    <p className="mcnw-riskRec">
      {format(hidePct ? strings.rec.lowHidden : strings.rec.lowShown, values)}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Share modal
// ---------------------------------------------------------------------------

interface ShareModalProps {
  rows: AssetRow[];
  withheld: string | null;
  onGoToRow?: (index: number) => void;
  result: ReturnType<typeof aggregate>;
  functionalCurrency: string;
  /** Null until the sender picks: nothing is chosen for them. */
  shareMode: ShareMode | null;
  onChangeMode: (mode: ShareMode) => void;
  /** Said by the dialog's one status region. */
  notice: Notice;
  copied: boolean;
  copyFailed: boolean;
  shareUrl: string;
  onCopy: () => void;
  onClose: () => void;
  strings: Strings;
}

function ShareModal({
  rows,
  withheld,
  onGoToRow,
  result,
  functionalCurrency,
  shareMode,
  onChangeMode,
  notice,
  copied,
  copyFailed,
  shareUrl,
  onCopy,
  onClose,
  strings,
}: ShareModalProps) {
  const numberLocale = useContext(NumberLocaleContext);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const modalTitleId = useId();

  // A refused copy leaves the address to copy by hand: focus goes to it (and
  // selects it), so "Copy this link:" is not pointing at a field still to find.
  // Each refusal has its own notice, so a second one moves focus again.
  const urlField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Stryker disable next-line OptionalChaining: equivalent. With an address to show, the field that holds it is drawn in the same update, so its ref is set before this effect runs.
    if (copyFailed && shareUrl) urlField.current?.focus();
    // On a short screen (a phone held sideways) the bar can open below the
    // part of the dialog in view: it is brought into view, the least way (#639).
    if (shareUrl) urlField.current?.closest('.mcnw-shareUrlBar')?.scrollIntoView?.({ block: 'nearest' });
  }, [copyFailed, shareUrl, notice.n]);

  // The parent passes a new `onClose` on every render. Kept in a ref, it
  // leaves the effect below to run once, when the dialog opens: run again
  // on each render, its cleanup and its first step moved keyboard focus to
  // the first option whenever the dialog's button changed its label (#602).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Read when Tab is pressed, not once: the copied address is a field
    // that appears later, and it is then the dialog's last stop.
    const focusable = () =>
      [...dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )].filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
    focusable()[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const stops = focusable();
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      // A radio group is one stop, entered at its checked option: Shift+Tab
      // from any option of the first group is Shift+Tab from the first stop.
      // Without this, focus left the window from the second option and
      // Escape stopped working (#642).
      const sameGroup = (a: Element | null, b: Element | undefined) =>
        a instanceof HTMLInputElement && b instanceof HTMLInputElement &&
        a.type === 'radio' && b.type === 'radio' && a.name !== '' && a.name === b.name;
      // Entering a radio group lands on its checked option, as Tab does.
      const enter = (el: HTMLElement | undefined) =>
        el instanceof HTMLInputElement && el.type === 'radio' && el.name !== ''
          ? dialog!.querySelector<HTMLElement>(`input[type="radio"][name="${el.name}"]:checked`) ?? el
          : el;
      if (e.shiftKey) {
        if (at === first || sameGroup(at, first) || !dialog!.contains(at)) {
          e.preventDefault();
          enter(last)?.focus();
        }
      } else {
        if (at === last || sameGroup(at, last) || !dialog!.contains(at)) {
          e.preventDefault();
          enter(first)?.focus();
        }
      }
    }

    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  },
  // Stryker disable next-line ArrayDeclaration: equivalent. Any list that never changes runs the effect once, when the dialog opens, as the empty one does.
  []);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  const isFull = shareMode === 'full';
  const previewResult = useMemo(
    () => buildPreviewResult(result, isFull),
    [result, isFull],
  );

  const nonEmpty = rows.filter((r) => r.value.trim() !== '');
  // Redacted stays a choice and says why it cannot be copied; it never becomes Full (#795).
  const refusal = shareMode === 'redacted' ? redactedRefusal(rows, result) : null;
  const refusalId = useId();
  const chooseId = useId();
  // "Copy link" before a choice says what is missing and goes to the question.
  const [asked, setAsked] = useState(false);
  const askFirst = () => {
    setAsked(true);
    dialogRef.current?.querySelector<HTMLInputElement>('input[name="shareMode"]')?.focus();
  };
  const words = strings.shareModal;
  // Stryker disable next-line StringLiteral: equivalent. Without a refusal the text is read nowhere: both places that use it ask for the refusal first.
  const refusalText = !refusal ? ''
    : refusal.reason === 'rates'
      ? words.refusedRates
      : format(plural(numberLocale, refusal.count, words.refusedRowsOne, words.refusedRowsFew, words.refusedRowsMany), { count: refusal.count });
  // Said through the dialog's one region. Its count is below zero, apart from
  // a copy's, and differs by reason, so a change of reason is said as well.
  // Stryker disable next-line EqualityOperator: equivalent. The two counts only have to differ from each other and from a copy's, which is 1 or more: which reason has which does not matter.
  const refusalNotice = refusal ? { text: refusalText, n: refusal.reason === 'rates' ? -1 : -2 } : null;

  return (
    <div className="mcnw-modalOverlay" onClick={handleOverlayClick}>
      <div
        className="mcnw-modalDialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={modalTitleId}
      >
        <h2 className="mcnw-modalTitle" id={modalTitleId}>{strings.shareModal.title}</h2>

        <div className="mcnw-modalBody">
          {/* ---- Left pane: options ---- */}
          <div className="mcnw-modalOptions">
            <fieldset className="mcnw-modalFieldset" aria-describedby={asked && !shareMode ? chooseId : undefined}>
              <legend className="mcnw-modalLegend">{strings.shareModal.legend}</legend>

              <label className="mcnw-modalCheck">
                <input
                  type="radio"
                  name="shareMode"
                  value="full"
                  checked={isFull}
                  onChange={() => onChangeMode('full')}
                />
                <span>
                  <strong>{strings.shareModal.fullName}</strong>
                  <small>{strings.shareModal.fullDesc}</small>
                </span>
              </label>

              <label className="mcnw-modalCheck">
                <input
                  type="radio"
                  name="shareMode"
                  value="redacted"
                  checked={shareMode === 'redacted'}
                  onChange={() => onChangeMode('redacted')}
                />
                <span>
                  <strong>{strings.shareModal.redactedName}</strong>
                  <small>{strings.shareModal.redactedDesc}</small>
                </span>
              </label>
            </fieldset>

            {!shareMode && <p id={chooseId} className={asked ? 'mcnw-modalChoose is-asked' : 'mcnw-modalChoose'}>{asked ? words.chooseFirst : words.choose}</p>}

            {refusal && (
              <div className="mcnw-modalRefusal">
                <p id={refusalId}>{refusalText}</p>
                {onGoToRow && (
                  <button type="button" className="btn btn--outline" aria-describedby={refusalId} onClick={() => onGoToRow(refusal.row)}>{words.goToRow}</button>
                )}
              </div>
            )}

            <div className="mcnw-modalFooter">
              <button type="button" className="btn btn--quiet mcnw-modalCancelBtn" onClick={onClose} data-attr="mcnw-share-cancel">
                {strings.shareModal.cancel}
              </button>
              <button
                type="button"
                className="btn btn--primary mcnw-modalCopyBtn"
                onClick={refusal ? undefined : shareMode ? onCopy : askFirst}
                aria-disabled={refusal ? true : undefined}
                aria-describedby={refusal ? refusalId : shareMode ? undefined : chooseId}
                data-attr="mcnw-share-copy"
              >
                <SwapLabel label={strings.shareModal.copy} alternate={strings.shareModal.copied} swapped={copied} steady />
              </button>
            </div>
            {/* The dialog's one status region: here from the moment the
                dialog opens, empty until a copy, and only its text changes.
                The bar under it is not a live region, and it stays until the
                kind of link changes or the dialog closes (#603). */}
            <NoticeRegion notice={refusalNotice ?? (asked && !shareMode ? { text: words.chooseFirst, n: -3 } : notice)} />
            {shareUrl && (
              <div className="mcnw-shareUrlBar">
                <span className="mcnw-shareUrlLabel">{copyFailed ? strings.toolbar.copyPrompt : strings.toolbar.copiedLabel}</span>
                <LinkField
                  ref={urlField}
                  className="mcnw-shareUrlInput"
                  link={shareUrl}
                  onFocus={(e) => { e.target.select(); e.target.scrollLeft = 0; }}
                  aria-label={strings.toolbar.shareUrlAria}
                />
              </div>
            )}
          </div>

          {/* ---- Right pane: preview ---- */}
          <div className="mcnw-modalPreview">
            <h3 className="mcnw-modalPreviewTitle">
              {strings.shareModal.previewHeading}
              {isFull && (
                <span className="mcnw-modalPreviewBadge">
                  {format(plural(numberLocale, nonEmpty.length, strings.table.itemsOne, strings.table.itemsFew, strings.table.itemsMany), { count: nonEmpty.length })}
                </span>
              )}
            </h3>
            <div className="mcnw-modalPreviewBody">
              {shareMode ? (
              <ResultsPanel
                withheld={withheld}
                result={previewResult}
                functionalCurrency={functionalCurrency}
                pendingRates={false}
                hidePct={false}
                hideAmounts={!isFull}
                strings={strings}
              />
              ) : <p className="mcnw-modalChoose">{words.previewEmpty}</p>}
              {isFull && nonEmpty.length > 0 && (
                <div className="mcnw-modalAssetList">
                  <table className="mcnw-modalAssetTable">
                    <thead>
                      <tr>
                        <th>{strings.table.colName}</th>
                        <th className="is-num">{strings.table.colValue}</th>
                        <th>{strings.table.colCurrency}</th>
                        <th>{strings.table.colType}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nonEmpty.map((row, i) => (
                        <tr key={i}>
                          <td>{row.name || <em>-</em>}</td>
                          <td className="is-num">{row.value}</td>
                          <td>{row.currency}</td>
                          <td>{row.type === 'liability' ? strings.row.liability : strings.row.asset}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SVG Donut chart
// ---------------------------------------------------------------------------

/** One line of the words in the donut's hole: `drop` orders which goes first when they do not all fit. */
interface CentreLine {
  cls: string;
  text: string;
  main?: boolean;
  drop: number;
}

/**
 * The words in the donut's hole, sized from the reader's text size (#676;
 * council, Nov 21 2026): the main figure at 1 rem, the others at 0.875 rem.
 * Lines that would not fit inside the hole are left off one at a time, the
 * highest `drop` first; the legend beside the donut says the same.
 */
function DonutCentre({ svgRef, width, cx, cy, r, lines }: { svgRef: React.RefObject<SVGSVGElement | null>; width: number; cx: number; cy: number; r: number; lines: CentreLine[] }) {
  const { rem } = useChartRem(svgRef, width);
  const sizeOf = (l: CentreLine) => (l.main ? 1 : 0.875) * rem;
  const measured = useMeasuredText(svgRef, lines.map((l) => ({ cls: l.cls, text: l.text, size: sizeOf(l) })));
  const layout = (shown: CentreLine[]) => {
    const heights = shown.map((l) => 1.2 * sizeOf(l));
    let y = cy - heights.reduce((a, b) => a + b, 0) / 2;
    return shown.map((l, i) => {
      const size = sizeOf(l);
      const top = y + 0.1 * size;
      y += heights[i];
      return { l, size, top, bottom: top + size, baseline: top + 0.8 * size };
    });
  };
  // Inside the hole when both corners of its box are: the half-width the
  // circle leaves at the box's farther edge holds half the line.
  const fits = (placed: ReturnType<typeof layout>) => placed.every(({ l, size, top, bottom }) => {
    const dy = Math.max(Math.abs(top - cy), Math.abs(bottom - cy));
    return dy < r && measured.width({ cls: l.cls, text: l.text, size }) / 2 <= Math.sqrt(r * r - dy * dy);
  });
  let shown = lines;
  while (shown.length > 0 && !fits(layout(shown))) {
    const worst = Math.max(...shown.map((l) => l.drop));
    shown = shown.filter((l) => l.drop !== worst);
  }
  return (
    <>
      <MeasureSamples list={measured.list} />
      {layout(shown).map(({ l, size, baseline }) => (
        <text key={l.cls} x={cx} y={Math.round(baseline * 10) / 10} textAnchor="middle" className={l.cls} style={{ fontSize: `${size}px` }}>{l.text}</text>
      ))}
    </>
  );
}

interface ConcentrationChartProps {
  positions: ReturnType<typeof aggregate>['positions'];
  functionalCurrency: string;
  strings: Strings;
}

function ConcentrationChart({ positions: allPositions, functionalCurrency, strings }: ConcentrationChartProps) {
  const numberLocale = useContext(NumberLocaleContext);
  const { formatAmount, formatPercent } = useMoney();
  const [active, setActive] = useState<string | null>(null);
  const legendId = useId();
  const svgRef = useRef<SVGSVGElement>(null);

  // Escape clears the highlighted currency wherever focus is.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  // A currency with no exchange rate cannot be compared with the others, so it
  // stays out of the donut and is named underneath instead.
  const unavailable = allPositions.filter((p) => p.rateUnavailable);
  const positions = allPositions.filter((p) => !p.rateUnavailable);

  // Use functional-currency amounts for proportional sizing; fall back to
  // pctOfTotal for shared links that carry shares but no amounts.
  const getAmount = (p: typeof positions[0]) => {
    if (p.netAmountFunctional !== 0) return Math.abs(p.netAmountFunctional);
    return Math.abs(p.pctOfTotal);
  };

  const total = positions.reduce((sum, p) => sum + getAmount(p), 0);
  // A shared link in redacted mode carries shares but no amounts.
  const showAmounts = positions.some((p) => p.netAmountFunctional !== 0);

  if (total === 0) {
    return (
      <div className="mcnw-chartSection">
        <h3 className="mcnw-chartTitle">{strings.chart.heading}</h3>
        <p className="mcnw-chartEmpty">
          {unavailable.length > 0 && positions.length === 0
            ? strings.chart.emptyNoRates
            : strings.chart.emptyNoValues}
        </p>
      </div>
    );
  }

  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 104;
  const innerR = 64;
  const pop = 7; // how far the highlighted slice moves out

  const pct = (amount: number) => formatPercent((amount / total) * 100, functionalCurrency);
  const amountOf = (p: typeof positions[0]) => formatAmount(p.netAmountFunctional, functionalCurrency).replace('-', '\u2212');

  // Build arcs. Coordinates are rounded so server and browser render the same.
  const r2 = (n: number) => n.toFixed(2);
  let cumulative = 0;
  const arcs = positions.map((pos, i) => {
    const amount = getAmount(pos);
    const fraction = amount / total;
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += amount;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const largeArc = fraction > 0.5 ? 1 : 0;
    const mid = (startAngle + endAngle) / 2;
    const at = (r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    // A single currency is a full ring: two half arcs, since one arc cannot
    // start and end at the same point.
    const d =
      fraction >= 0.9999
        ? `M ${cx - outerR} ${cy} A ${outerR} ${outerR} 0 1 1 ${cx + outerR} ${cy} A ${outerR} ${outerR} 0 1 1 ${cx - outerR} ${cy} ` +
          `M ${cx - innerR} ${cy} A ${innerR} ${innerR} 0 1 0 ${cx + innerR} ${cy} A ${innerR} ${innerR} 0 1 0 ${cx - innerR} ${cy} Z`
        : (() => {
            const [x1, y1] = at(outerR, startAngle);
            const [x2, y2] = at(outerR, endAngle);
            const [ix1, iy1] = at(innerR, startAngle);
            const [ix2, iy2] = at(innerR, endAngle);
            return [
              `M ${r2(x1)} ${r2(y1)}`,
              `A ${outerR} ${outerR} 0 ${largeArc} 1 ${r2(x2)} ${r2(y2)}`,
              `L ${r2(ix2)} ${r2(iy2)}`,
              `A ${innerR} ${innerR} 0 ${largeArc} 0 ${r2(ix1)} ${r2(iy1)}`,
              'Z',
            ].join(' ');
          })();
    const dx = r2(pop * Math.cos(mid));
    const dy = r2(pop * Math.sin(mid));
    // The series' marker, drawn on the slice when the slice is wide enough
    // to hold it, so a slice can be matched to its legend entry by shape.
    const slot = i % CHART_COLORS.length;
    const markR = (outerR + innerR) / 2;
    const mark = fraction >= 0.05 ? { x: cx + markR * Math.cos(mid), y: cy + markR * Math.sin(mid) } : null;
    return { pos, d, color: CHART_COLORS[slot], ink: CHART_SERIES_ON[slot], slot, mark, amount, dx, dy };
  });

  const activeArc = arcs.find((a) => a.pos.code === active) ?? null;
  const announce = activeArc
    ? format(showAmounts ? strings.chart.announceWithAmount : strings.chart.announce, {
        name: getCurrencyLabel(activeArc.pos.code, strings.currencies),
        pct: pct(activeArc.amount),
        amount: amountOf(activeArc.pos),
      })
    : '';

  return (
    <div className="mcnw-chartSection">
      <h3 className="mcnw-chartTitle">{strings.chart.heading}</h3>
      <div className="mcnw-chartWrap" onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null); }}>
        <svg
          ref={svgRef}
          className="mcnw-chart"
          viewBox={`-10 -10 ${size + 20} ${size + 20}`}
          role="img"
          aria-label={format(strings.chart.aria, { list: arcs.map((a) => `${getCurrencyLabel(a.pos.code, strings.currencies)}: ${pct(a.amount)}`).join(strings.chart.listSeparator) })}
          aria-describedby={legendId}
          focusable="false"
        >
          <title>{strings.chart.heading}</title>
          {arcs.map((arc) => {
            const on = arc.pos.code === active;
            return (
              <path
                key={arc.pos.code}
                d={arc.d}
                fill={arc.color}
                className={`mcnw-slice${active && !on ? ' mcnw-slice--dim' : ''}`}
                transform={on ? `translate(${arc.dx} ${arc.dy})` : undefined}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(arc.pos.code); }}
                onClick={() => setActive((cur) => (cur === arc.pos.code ? null : arc.pos.code))}
              />
            );
          })}
          {arcs.map((arc) => arc.mark && (
            <g
              key={`mark-${arc.pos.code}`}
              className="mcnw-sliceMark"
              opacity={active && arc.pos.code !== active ? 0.35 : undefined}
              transform={arc.pos.code === active ? `translate(${arc.dx} ${arc.dy})` : undefined}
            >
              <MarkerGlyph index={arc.slot} cx={arc.mark.x} cy={arc.mark.y} r={7} color={arc.ink} />
            </g>
          ))}
          <DonutCentre
            svgRef={svgRef}
            width={size + 20}
            cx={cx}
            cy={cy}
            r={innerR - 4}
            lines={activeArc
              ? [
                  { cls: 'mcnw-chartCenterCode', text: activeArc.pos.code, drop: 2 },
                  { cls: 'mcnw-chartCenterLabel', text: pct(activeArc.amount), main: true, drop: 1 },
                  ...(showAmounts ? [{ cls: 'mcnw-chartCenterSub', text: amountOf(activeArc.pos), drop: 3 }] : []),
                ]
              : [
                  { cls: 'mcnw-chartCenterLabel', text: String(positions.length), main: true, drop: 1 },
                  { cls: 'mcnw-chartCenterSub', text: plural(numberLocale, positions.length, strings.chart.currencyOne, strings.chart.currencyFew, strings.chart.currencyMany), drop: 2 },
                ]}
          />
        </svg>

        {/* Legend: each entry highlights its slice on hover, focus or tap. Not a
            toggle (no aria-pressed): focus picks an entry, so a second tap could
            never release it; the region below says what is picked (#488). */}
        <ul className="mcnw-legend" id={legendId} aria-label={strings.chart.legendAria}>
          {arcs.map((arc) => (
            <li key={arc.pos.code}>
              <button
                type="button"
                className={`mcnw-legendItem${arc.pos.code === active ? ' mcnw-legendItem--on' : ''}`}
                onMouseEnter={() => setActive(arc.pos.code)}
                onFocus={() => setActive(arc.pos.code)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(arc.pos.code)}
              >
                <SeriesMarker index={arc.slot} color={arc.color} className="mcnw-legendSwatch" />
                <span className="mcnw-legendCode">{arc.pos.code}</span>
                <span className="mcnw-legendPct">{pct(arc.amount)}</span>
                {showAmounts && <span className="mcnw-legendAmount"><SignedAmount>{amountOf(arc.pos)}</SignedAmount></span>}
              </button>
            </li>
          ))}
        </ul>
        <span className="chart-srOnly" aria-live="polite">{announce}</span>
      </div>
      {unavailable.length > 0 && (
        <p className="mcnw-chartNote">
          {format(strings.chart.note, { codes: unavailable.map((p) => p.code).join(', '), currency: functionalCurrency })}
        </p>
      )}

      {/* Screen-reader table */}
      {/* A table ignores width and overflow, so the visually hidden box wraps it. */}
      <div className="mcnw-srOnly">
        <table>
          <caption>{strings.chart.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{strings.chart.tableColCurrency}</th>
              <th scope="col">{strings.chart.tableColConcentration}</th>
              <th scope="col">{strings.chart.tableColRisk}</th>
            </tr>
          </thead>
          <tbody>
            {arcs.map((a) => (
              <tr key={a.pos.code}>
                <td>{getCurrencyLabel(a.pos.code, strings.currencies)}</td>
                <td>{pct(a.amount)}</td>
                <td>{riskLabel(strings, a.pos.riskLevel)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CSV confirm dialog
// ---------------------------------------------------------------------------

interface CSVConfirmDialogProps {
  currentCount: number;
  pendingCount: number;
  strings: Strings;
  onConfirm: () => void;
  onCancel: () => void;
}

function CSVConfirmDialog({ currentCount, pendingCount, strings, onConfirm, onCancel }: CSVConfirmDialogProps) {
  const numberLocale = useContext(NumberLocaleContext);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const headingId = useId();

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const cancelBtn = dialog.querySelector<HTMLElement>('.mcnw-csvConfirmNo');
    // Stryker disable next-line OptionalChaining: equivalent. The dialog always draws its Cancel button, so there is one to focus.
    cancelBtn?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
        return;
      }
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          // Stryker disable next-line OptionalChaining: equivalent. This line is reached only when focus is on the first stop, so there are stops, and a last one.
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          // Stryker disable next-line OptionalChaining: equivalent. This line is reached only when focus is on the last stop, so there are stops, and a first one.
          first?.focus();
        }
      }
    }

    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onCancel]);

  return (
    <div
      className="mcnw-csvConfirm"
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={headingId}
    >
      <p id={headingId}>
        {format(plural(numberLocale, currentCount, strings.csv.confirmOne, strings.csv.confirmFew, strings.csv.confirmMany), {
          current: currentCount,
          pending: pendingCount,
        })}
      </p>
      <div className="mcnw-csvConfirmActions">
        <button type="button" className="btn btn--danger mcnw-csvConfirmYes" onClick={onConfirm} data-attr="mcnw-csv-overwrite-confirm">
          {strings.csv.replace}
        </button>
        <button type="button" className="btn btn--quiet mcnw-csvConfirmNo" onClick={onCancel} data-attr="mcnw-csv-overwrite-cancel">
          {strings.csv.cancel}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * The band labels, in the page's language.
 *
 * `aggregate()` in math.ts also puts a label on each position, and it is the
 * English one. These read the level and the catalog instead, so a translated
 * page never renders an English band. If you change the labels in math.ts,
 * nothing here needs to change; if the *level names* change there, the switch
 * below does.
 */
function riskLabel(strings: Strings, level: string): string {
  switch (level) {
    case 'functional': return strings.results.labelFunctional;
    case 'net-debt': return strings.results.labelNetDebt;
    case 'elevated': return strings.results.labelElevated;
    case 'moderate': return strings.results.labelModerate;
    case 'unbanded': return strings.results.labelUnbanded;
    default: return strings.results.labelLow;
  }
}

/** The short badge above a risk card, which says the band and nothing more. */
function riskBadge(strings: Strings, level: string): string {
  switch (level) {
    case 'functional': return strings.results.badgeFunctional;
    case 'net-debt': return strings.results.badgeNetDebt;
    case 'elevated': return strings.results.badgeElevated;
    case 'moderate': return strings.results.badgeModerate;
    case 'unbanded': return strings.results.badgeUnbanded;
    default: return strings.results.badgeLow;
  }
}

function buildPreviewResult(
  realResult: ReturnType<typeof aggregate>,
  isFull: boolean,
): ReturnType<typeof aggregate> {
  // As the link is written: without amounts, a net worth of zero or less
  // carries the concentration in place of a share (see encodePositionRedacted).
  const concentration = !isFull && realResult.noShares ? concentrationShares(realResult.positions) : null;
  const positions = realResult.positions.map((p) => ({
    ...p,
    pctOfTotal: concentration ? concentration.get(p.code) ?? 0 : p.pctOfTotal,
    netAmountFunctional: isFull ? p.netAmountFunctional : 0,
    netAmountOriginal: isFull ? p.netAmountOriginal : 0,
  }));

  const totalNetWorthFunctional = isFull
    ? realResult.totalNetWorthFunctional
    : 0;

  return {
    positions,
    totalNetWorthFunctional,
    // Anonymous preview suppresses amounts entirely, so it must report
    // `'none'`. The full preview inherits whatever the underlying result
    // had ('full' | 'partial' | 'none'); the share modal will not let
    // the user copy a link if the underlying result is 'none' anyway.
    // A missing rate still hides the shares there, beside the refusal.
    hasRates: isFull || realResult.hasRates === 'partial' ? realResult.hasRates : 'none',
    noShares: realResult.noShares,
  };
}

function getFactor(currency: string): number {
  const c = CURRENCIES.find((x) => x.code === currency);
  return c?.factor ?? 100;
}

/**
 * The downloaded file, and the tool's own input format.
 *
 * The header and the type column stay in English in every language: this file
 * is meant to be edited and uploaded again, and `parseCSV` detects a header by
 * looking for the words `value` and `currency` and reads the type column as
 * `asset` or `liability`. Translating either would make the tool reject the
 * file it wrote.
 */
function downloadCSV(rows: AssetRow[], mode: 'full' | 'anon') {
  const header = mode === 'full'
    ? 'Name,Value,Currency,Type'
    : 'Name,Currency,Type';
  const lines = rows.map((r) => {
    // A name that would start a spreadsheet formula is led with an
    // apostrophe; `parseCSV` takes it off again when the file comes back.
    // Space at a name's ends is not kept when the file is read, so it is not
    // written: guarded as it will be read, " '=1" keeps its apostrophe and a
    // name that is one tab does not come back as an apostrophe (#931).
    const guarded = guardText(r.name.replace(/[\r\n]+/g, ' ').trim());
    const name = /[",]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
    const type = r.type === 'liability' ? 'Liability' : 'Asset';
    if (mode === 'full') {
      // An amount from a link written before the boxes held plain digits may
      // be grouped with commas ("250,000"): written as it is, it was three
      // columns, and the tool refused its own file (#931). The digits the
      // tool reads are written, made whole (".5" and "5." are 0.5 and 5 to the
      // tool, and not numbers to its import); what it cannot read is quoted
      // where it must be.
      const amount = !isUnreadableAmount(r.value) ? r.value.replace(/[\s,]/g, '').replace(/^\./, '0.').replace(/\.$/, '') : r.value;
      const value = /[",\r\n]/.test(amount) ? `"${amount.replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"` : amount;
      return `${name},${value},${r.currency},${type}`;
    }
    return `${name},${r.currency},${type}`;
  });
  const csv = [header, ...lines].join('\n');
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    mode === 'full' ? 'asset-details.csv' : 'asset-details-anonymous.csv',
  );
}

// The parts of the page, for their own tests: each can be mounted or called
// without the whole calculator around it. The page itself uses only the
// default export.
export {
  AssetRowInput, CSVConfirmDialog, ConcentrationChart, DonutCentre, PrintedReport, Recommendation, ResultsPanel,
  ShareModal, TotalAnnouncement, buildPreviewResult, downloadCSV, getFactor, riskBadge, riskLabel,
};
