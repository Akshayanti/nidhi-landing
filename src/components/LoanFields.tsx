import { useId, useRef, useState } from 'react';
import { ErrorText, useAfterDraw } from './toolShared.tsx';
import { LocaleNumberInput } from './LocaleNumberInput.tsx';
import { MAX_TERM_MONTHS } from '../utils/loan/math.ts';
import { MAX_LINK_LUMP_SUMS } from '../utils/shared/linkInput.ts';
import type { Dict } from '../i18n/strings/types.ts';

type Words = Dict['tools']['loanComparison']['island']['card'];
type Props = {
  value: string;
  onChange: (value: string) => void;
  words: Words;
  invalid: boolean;
  errorId: string;
  children?: React.ReactNode;
};

/** Months remain the only unit in the engine, links and exports. Keep the
 * split while editing. An external change (e.g. reset) replaces both boxes. */
export function LoanTerm({ value, words, invalid, errorId, onChange, duration, children, error }: Props & { error: React.ReactNode; duration: (n: number) => string }) {
  const id = useId();
  const [split, setSplit] = useState({ value, years: '', months: value });
  if (value !== split.value) setSplit({ value, years: '', months: value });
  const whole = (text: string) => /^\d*$/.test(text);
  function edit(years: string, months: string) {
    const total = Number(years) * 12 + Number(months);
    const next = years === '' && months === '' ? '' :
      whole(years) && Number(months) >= 0 && Number.isFinite(total) ? String(total) : 'NaN';
    setSplit({ years, months, value: next });
    onChange(next);
  }
  const fractionalYear = !whole(split.years);
  const badYears = invalid && (fractionalYear || (split.years !== '' && whole(split.months)));
  const badMonths = invalid && !fractionalYear && (split.months !== '' || split.years === '');
  const total = Number(value);
  return (
    <fieldset className="lc-entryGroup" aria-describedby={id + '-help'}>
      <legend className="lc-fieldLabel lc-fieldLabel--required">{children}</legend>
      <div className="lc-pair">
        <div>
          <label className="lc-fieldLabel" htmlFor={id + '-years'}>{words.termYears}</label>
          <LocaleNumberInput id={id + '-years'} className="lc-input" inputMode="numeric" autoComplete="off"
            value={split.years} onValueChange={(v) => edit(v, split.months)}
            aria-invalid={badYears || undefined} aria-describedby={badYears ? errorId : undefined} />
        </div>
        <div>
          <label className="lc-fieldLabel" htmlFor={id + '-term'}>{words.termMonths}</label>
          <LocaleNumberInput id={id + '-term'} className="lc-input" inputMode="numeric" autoComplete="off"
            value={split.months} onValueChange={(v) => edit(split.years, v)}
            aria-invalid={badMonths || undefined} aria-describedby={badMonths ? errorId : undefined} />
        </div>
      </div>
      <p className="lc-fieldHelp" id={id + '-help'}>{words.termHelp}</p>
      {error && invalid && fractionalYear ? <p className="lc-error" id={errorId}><ErrorText>{words.wholeYears}</ErrorText></p> : error}
      {Number.isInteger(total) && total > 0 && total <= MAX_TERM_MONTHS && (
        <p className="lc-fieldHelp">{words.totalMonths} {total}{total >= 12 && <> ({duration(total)})</>}</p>
      )}
    </fieldset>
  );
}

type Payment = { key: number; month: string; amount: string };

function readPayments(value: string): Payment[] {
  const pairs = value.split(';').filter((p) => p.trim() !== '');
  return (pairs.length ? pairs : ['']).map((pair, key) => {
    const colon = pair.indexOf(':');
    return { key, month: colon < 0 ? pair : pair.slice(0, colon), amount: colon < 0 ? '' : pair.slice(colon + 1) };
  });
}

/** Only the existing month:amount pairs leave this component. A partially
 * entered pair must block the calculation, unlike an untouched blank row. */
export function ExtraPayments({ value, onChange, words, currency, invalid }: Props & { currency: string }) {
  const id = useId();
  const [draft, setDraft] = useState(() => ({ value, rows: readPayments(value) }));
  const [removed, setRemoved] = useState<{ row: Payment; index: number } | null>(null);
  const afterDraw = useAfterDraw();
  const next = useRef(MAX_LINK_LUMP_SUMS + 1);
  const undo = useRef<HTMLButtonElement>(null);
  if (draft.value !== value) {
    setDraft({ value, rows: readPayments(value) });
    setRemoved(null);
  }
  function change(rows: Payment[]) {
    // Pasted separators cannot create a second payment.
    const side = (part: string) => /[:;]/.test(part) ? 'NaN' : part;
    const text = rows.filter((p) => p.month || p.amount).map((p) => side(p.month) + ':' + side(p.amount)).join(';');
    setDraft({ value: text, rows });
    if (text !== value) onChange(text);
  }
  function remove(row: Payment, index: number) {
    setRemoved({ row, index });
    change(draft.rows.filter((p) => p !== row));
    afterDraw(() => undo.current?.focus());
  }
  function restore() {
    if (!removed) return;
    const rows = draft.rows.slice();
    rows.splice(removed.index, 0, removed.row);
    change(rows);
    setRemoved(null);
    afterDraw(() => document.getElementById(id + '-' + removed.row.key + '-month')?.focus());
  }
  return (
    <fieldset className="lc-entryGroup" aria-describedby={id + '-help'}>
      <legend className="lc-fieldLabel">{words.lumps}</legend>
      <p className="lc-fieldHelp" id={id + '-help'}>{words.lumpsHelp}</p>
      {draft.rows.map((row, i) => {
        const prefix = id + '-' + row.key;
        const month = Number(row.month);
        const filled = Boolean(row.month || row.amount);
        const badMonth = invalid && filled && (!Number.isInteger(month) || month < 1 || month > MAX_TERM_MONTHS);
        const badAmount = invalid && filled && (!Number.isFinite(Number(row.amount)) || Number(row.amount) <= 0);
        const edit = (patch: Partial<Payment>) => change(draft.rows.map((p) => p === row ? { ...p, ...patch } : p));
        return (
          <fieldset className="lc-entryGroup lc-paymentRow" key={row.key}>
            <legend>{words.paymentNumber} {i + 1}</legend>
            <div className="lc-pair">
              <div>
                <label className="lc-fieldLabel" htmlFor={prefix + '-month'}>{words.paymentMonth}</label>
                <LocaleNumberInput id={prefix + '-month'} inputMode="numeric" className="lc-input" autoComplete="off"
                  value={row.month} onValueChange={(v) => edit({ month: v })}
                  aria-invalid={badMonth || undefined} aria-describedby={badMonth ? prefix + '-month-error' : undefined} />
                {badMonth ? <p className="lc-error" id={prefix + '-month-error'}><ErrorText>{words.paymentMonthError}</ErrorText></p>
                  : Number.isInteger(month) && month > 0 && month <= MAX_TERM_MONTHS && <p className="lc-fieldHelp">{words.paymentYear} {Math.ceil(month / 12)}</p>}
              </div>
              <div>
                <label className="lc-fieldLabel" htmlFor={prefix + '-amount'}>{words.paymentAmount} ({currency})</label>
                <LocaleNumberInput id={prefix + '-amount'} inputMode="decimal" className="lc-input" autoComplete="off"
                  value={row.amount} onValueChange={(v) => edit({ amount: v })}
                  aria-invalid={badAmount || undefined} aria-describedby={badAmount ? prefix + '-amount-error' : undefined} />
                {badAmount && <p className="lc-error" id={prefix + '-amount-error'}><ErrorText>{words.paymentAmountError}</ErrorText></p>}
              </div>
            </div>
            <button type="button" className="btn btn--quiet" onClick={() => remove(row, i)}>{words.removePayment} {i + 1}</button>
          </fieldset>
        );
      })}
      {removed && <button type="button" ref={undo} className="btn btn--outline" onClick={restore}>{words.undoPayment} {removed.index + 1}</button>}
      <button type="button" className="btn btn--outline" aria-disabled={draft.rows.length >= MAX_LINK_LUMP_SUMS || undefined}
        onClick={() => {
          if (draft.rows.length >= MAX_LINK_LUMP_SUMS) return;
          const key = next.current++;
          change([...draft.rows, { key, month: '', amount: '' }]);
          setRemoved(null);
          afterDraw(() => document.getElementById(id + '-' + key + '-month')?.focus());
        }}>{words.addPayment}</button>
    </fieldset>
  );
}
