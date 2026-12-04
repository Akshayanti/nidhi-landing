---
name: numbers-and-amounts
description: How screen readers speak signs (hyphen vs U+2212), where sign and rounding fixes tend to miss a path, the compact-number path, per-locale digits and precision traps
metadata:
  type: project
---

- **NVDA and the minus sign** (symbols.dic, en/es/cs; hi falls back to English, no mr locale found): a hyphen or U+2212 directly before a digit or `$£€¥.` is read "minus". Otherwise "-" is level most (silent at the default) and "−" is level some (spoken). So "CHF-1,500", "-₹1,500", "-R$" with a hyphen are read as positive; with U+2212 they say minus. Amounts now go through `sharedSigns` in `src/utils/shared/money.ts` (U+2212 first); `trueMinus` (`formatAmount.ts`) covers export cells. Check new copy and new format paths for a hyphen minus; catalog copy once carried "-42.9%" and "-100%" (gone by Dec 4).
- **Sign and rounding fixes miss siblings.** A −0 fix in `formatAmount` did not reach percent formats or report cells; Intl writes "-0%" for tiny negatives. `signDisplay: 'negative'` throws before Safari 15.4 / Firefox 116, so round then `|| 0` is the safe form. Check visible cards, live region, chart labels, export and print.
- **Compact form path:** `formatAmount`'s own short form runs whenever the amount's currency locale is not English and not cs: every Spanish page, and any currency with a non-English locale (CHF de-CH, JPY, BRL, SEK) on other pages. Copy that pins a compact bug to "Spanish, Hindi and Marathi pages" is wrong.
- **Digits per locale:** the island's number locale is the currency's, not the page's (hi/mr pages with INR keep Latin digits, en-IN). A bare month name in cs needs nominative (catalog `monthsName`), and reusing an "in {month}" phrase inside a template with its own postposition breaks hi/mr.
- **Precision:** small inflation amounts use two significant figures; a range straddling 10 mixes precisions ("€9.6" beside "€12"), left to the owner.
- **Sentence amounts** from `formatAmount` are plain strings, not `<Amount>`: they hold on one line only through no-break spaces (cs/es); outside `/free/` (guides) amounts can still break at 400%/320.
- **Percent arithmetic in worked examples** written as a plain division gives 0.025 on a calculator: the step must say "× 100".

**How to apply:** for any number-format change, read the live-region text and an export, in a currency that puts letters before the sign (CHF), in all five languages. Related: [[focus-and-announcements]], [[standing-decisions]].
