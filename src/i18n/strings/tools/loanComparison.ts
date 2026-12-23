/**
 * The loan comparison calculator's copy, in both languages.
 *
 * Two halves. `page` is what `src/components/pages/LoanComparisonPage.astro`
 * renders: the heading, the seven FAQ groups, and the related-reading cards.
 * `island` is what `src/components/LoanCompare.tsx` renders: the toolbar, up to
 * five vendor cards of eight fields each, the two charts, the three analysis
 * tabs and every word the tool puts on screen or reads out.
 *
 * What is not here. The `data-attr` labels, which analytics reads and the
 * privacy notice's changelog names; the lesson slugs, which have to match real
 * entries in `src/content/blog`; the FAQ group ids, which are anchors in the
 * page; the formula, which is notation; and the tool's `SHARED_STATE_GLOBAL`,
 * which the island, the head guard and the layout all have to agree on. All of
 * those live in the two components, and the two lists that pair them with copy
 * (the FAQ groups, the related cards) are the same length and the same order as
 * the ones here, indexed by this file.
 *
 * The currency names are not here either. The three tools' currency dropdowns
 * read their names from `./currencies.ts`, beside this file, so a currency
 * renamed once is renamed in all three; what arrives in `island.currencies` is
 * that list spread in, because a prop is how the island is handed its copy.
 * Currency codes stay Latin in every language, as does `APR`.
 *
 * `island` reaches the tool as a prop, one locale's slice and not the whole
 * catalog: `dict(locale)` reads a runtime-indexed table holding every language
 * and every tool, so nothing tree-shakes and the client chunk would carry all of
 * it to render one calculator.
 *
 * Two of the tool's sentences are not its own. The months it prints come from
 * `formatMonths` in the engine, and so do the messages it shows when a loan
 * cannot be priced; neither knows about languages. The first is reassembled
 * here (`island.months`), and the second is matched and replaced (`island.engine`).
 */
import { currenciesCs, currenciesEn, currenciesEs, currenciesHi, currenciesMr } from './currencies.ts';

export const loanComparisonEn = {
  meta: {
    title: 'Loan Comparison Calculator: Side-by-Side, Multi-Currency | nidhi',
    description:
      'Free loan comparison calculator. Compare two to five offers side by side: monthly payment, payoff time, total interest, APR, and total cost. Multi-currency.',
  },
  /**
   * Structured data. The schema.org enumerations, the price and its currency
   * are machine values and stay in the component; everything a search result
   * shows a reader is here.
   */
  schema: {
    name: 'nidhi loan comparison',
    alternateNames: [
      'nidhi Loan Comparison Calculator',
      'nidhi Loan Comparator',
      'nidhi Loan Calculator',
      'nidhi Multi-Currency Loan Comparator',
      'nidhi Multi-Currency Loan Calculator',
      'nidhi Side-by-Side Loan Comparison',
    ],
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript. Modern browser.',
    featureList: [
      'Compare 2 to 5 loan offers side by side',
      'APR (Annual Percentage Rate) for each offer, folding fees into a single comparable rate',
      'Interest vs. principal split chart for each loan, showing where each payment goes across the life of the loan',
      'Multi-currency support across 38 currencies, including USD, EUR, GBP, CHF, JPY, INR, CNY, CAD, AUD, SGD',
      'Solve for monthly payment given a fixed term, or for payoff time given a fixed payment',
      'Model origination fees and extra monthly principal',
      'Advanced mode: fixed-then-variable loans with the payment recalculated when the rate changes, discount-points break-even, lump-sum prepayments, prepayment penalty modelling',
      'Horizon analysis (“if I sell at month N”) showing principal repaid, interest paid, balance remaining, and total cash out per offer',
      'Refinance scenario builder comparing “keep” vs. “refinance” with closing costs and break-even horizon',
      'Cent-precise integer amortization schedule',
      'Shareable URL for any comparison state, including all advanced fields',
    ],
  },
  page: {
    /** Above the planner waitlist box: why the planner matters for this tool. */
    useCases: [
      "Comparing a bank's offer with a dealer's financing by total cost, not just the monthly payment.",
      "Checking what refinancing would cost or save against keeping the loan you have, closing costs and any early repayment penalty included.",
      "Seeing how much an extra payment each month would save, and how much sooner the loan ends.",
    ],
    plannerPoints: [
      "The loan you choose will sit with your other debts, beside what you own.",
      "It will show what buying a home with a mortgage does to your savings and retirement.",
    ],
    breadcrumb: {
      home: 'Home',
      freeTools: 'Free tools',
      this: 'Loan comparison',
    },
    /** Split around the `<span class="lc-wideOnly">`, which phones hide. */
    title: {
      lead: 'Loan comparison',
      wide: ': compare loan offers side by side',
    },
    /** Three parts, for the same phone-only span. The spaces are the markup's. */
    lead: {
      before:
        'Enter two to five loan offers. See the monthly payment, payoff time, total amount paid, and APR: the one-number cost that folds the fee into the rate.',
      wide: 'Watch where each payment splits between interest and principal.',
      after: 'Everything runs in your browser; nothing you type is sent anywhere.',
    },
    faq: {
      heading: 'Frequently asked questions',
      /** Seven groups, in the order `FAQ_GROUP_IDS` names them. */
      groups: [
        {
          title: 'Getting started',
          items: [
            {
              q: 'How does this loan comparison work?',
              a: 'To compare two to five offers side by side, enter each lender’s loan amount, annual interest rate, and either the term in years and months or the monthly payment. The calculator builds a full amortization schedule for each loan and shows the monthly payment, total months to payoff, total interest, APR (which folds the fee into the rate), and total amount paid.',
            },
            {
              q: 'What kinds of loans can I compare?',
              a: 'Mortgages, auto loans, personal loans, and student loans on standard repayment plans. The calculator handles fixed-rate loans and fixed-then-variable loans, where an initial fixed rate is followed by a different rate. Interest-only periods and balloon payments are not modelled.',
            },
            {
              q: 'How many loans can I compare at once?',
              a: 'Two to five. You start with two cards side by side. Add more with the “Add an offer” tile. Each card has a remove button.',
            },
            {
              q: 'Can I compare loans with different terms or rates?',
              a: 'Yes. Each offer can have different terms, rates, fees, and monthly payments. Each card lets you solve for monthly payment (fixed term) or payoff time (fixed monthly payment).',
            },
            {
              q: 'Which fields are required?',
              a: 'Loan amount, annual interest rate, and either the term in years and months or the monthly payment (depending on which you want to solve for). These are marked with a red asterisk. If you choose “Fixed, then variable”, the initial fixed period and the subsequent rate are needed too. Every other field on the card (origination fee, extra principal, points, lump sums, prepayment penalty) is optional and you can leave it at its default.',
            },
            {
              q: 'Is my data sent anywhere?',
              a: 'No. Everything runs in your browser; no inputs are sent to any server. Nothing goes into the page address while you use the tool. When you copy a share link, your values go into the link after the # sign, a part of the address browsers never send to a server, and the page removes them from the address bar before analytics start.',
            },
          ],
        },
        {
          title: 'APR and fees',
          items: [
            {
              q: 'What is APR and how is it calculated here?',
              a: 'APR (Annual Percentage Rate) folds the upfront fee into the cost of borrowing as a single annualized rate, so two offers with different fees can be compared on one number. This calculator computes APR by treating the fee as an upfront deduction from the principal disbursed to the borrower, then solving for the monthly rate at which the present value of the contractual payment stream equals that net amount. That monthly rate is then multiplied by 12 to give the yearly figure, which puts the APR on the same basis as the rate you enter: with no fee, the two are equal. This is how documents in the US and India state it, and how Australia states its comparison rate (worked out on a standard example loan). Canada and Japan do not compound either, but use their own formulas, so with fees their figures can differ from this one. Documents in the EU (where the figure is called APRC), the UK, Switzerland, Brazil, Mexico, Turkey and Hong Kong compound the monthly rate over the year instead, so the figure on them is higher for the same loan: 6.50% here is 6.70% there, and 20% is 21.94%. Other countries may use either or their own rule, so check which one a lender\'s document uses before comparing it with this figure.',
            },
            {
              q: 'Why is APR usually higher than the headline rate?',
              a: 'The headline rate prices only the cost of the principal itself. APR also prices in the fee, which the borrower pays but does not get to use, so the rate the borrower pays on the money they actually receive is higher. Two loans with identical headline rates can have very different APRs, and a loan with a lower headline rate can have a higher APR than one with a higher headline rate but no fee. On documents that compound the monthly rate, as in the EU and the UK, APR is a little above the headline rate even with no fee; here, with no fee, the two are equal. For an in-depth treatment, see the lesson on understanding loan terms.',
            },
            {
              q: 'Does APR include the extra principal I plan to pay each month?',
              a: 'No. APR is a measure of the contractual cost the lender is charging, not of any voluntary actions you take. Extra principal payments are optional, and including them would understate the disclosed APR. The “Where each payment goes” chart and the APR row both use the contract schedule (without extra principal); the monthly payment, time-to-payoff, and total-paid figures all reflect the schedule that includes your extra payments.',
            },
            {
              q: 'Should I include mandatory insurance or bundled products in the fee?',
              a: 'If a lender requires you to buy a product alongside the loan (life insurance, an account, an investment product), the cost of that product is part of your real cost of borrowing. APR rules differ by jurisdiction on whether such products must be included in the official APR disclosure. A cost paid once at the start goes in the fee field. A cost paid every month, such as an insurance premium, is not modelled: adding its lifetime total as a fee treats it as paid on day one, which overstates the APR. Read that APR as an upper limit; the total paid still counts the premium in full, so compare the totals too.',
            },
            {
              q: 'Does the calculator handle origination fees and closing costs?',
              a: 'Yes. Enter them in the “Origination / closing fee” field under “Costs and fees” on each offer card. Each offer’s total amount paid and APR both include the fees.',
            },
          ],
        },
        {
          title: 'Prepayments, points, and penalties',
          items: [
            {
              q: 'Can I model paying extra principal each month?',
              a: 'Yes. Enter an amount under “Extra principal per month” in the Prepayments group on each offer card. The calculator applies it directly to the principal each month, shortening the payoff timeline and reducing total interest.',
            },
            {
              q: 'How are lump-sum prepayments entered?',
              a: 'Enter each payment on its own row. For example, for a 5,000 prepayment at the end of the first year, enter 12 as the month and 5000 as the amount. Payments in the same month are added together. Each extra payment reduces the principal after that month’s regular payment. The interest for that month stays the same. The loan typically pays off earlier than the contractual term and the total interest drops accordingly.',
            },
            {
              q: 'How does the points break-even work?',
              a: 'Discount points are an upfront cost that buys a lower interest rate. Whether they pay off depends on how long you keep the loan. Enter the cost of points and the rate reduction they purchased, and the calculator builds a hypothetical “no points paid” baseline (same loan, fee minus points cost, rate plus reduction) and compares the two. The “Points break-even” row shows how many months of lower payments are needed to recoup the upfront cost. If the new monthly payment is not actually lower, the break-even is reported as “never”.',
            },
            {
              q: 'How does the prepayment penalty work?',
              a: 'Some loans charge a penalty if you pay them off early. Enter the penalty as a percent of the remaining balance and the last month at which it applies. The penalty is charged only when the loan is fully paid off (via lumps, extra principal, or a refinance) on or before that month. The calculator adds the penalty to that offer’s total amount paid. Some contracts also charge for paying off part of a loan early, often above a yearly allowance; that is not modelled.',
            },
          ],
        },
        {
          title: 'Fixed-then-variable loans',
          items: [
            {
              q: 'How does the calculator handle a loan whose rate is fixed at first and then changes (a hybrid or ARM loan in the US)?',
              a: 'Switch the rate type to “Fixed, then variable” in the “Rate structure” group, then enter the initial fixed period (e.g. 60 months for a rate fixed for five years) and the rate that takes effect after the fixed window. The amortization schedule uses the initial rate until the transition month. By default, the calculator uses the new rate and remaining balance to recalculate the payment. The loan term stays the same. The APR uses this schedule, with the rate you entered. Some lenders, often on floating-rate home loans in India, keep the payment the same and change the term instead. This changes the total interest. To see how, choose “Keep the payment and change the term” under “When the rate changes”. A real variable rate can also change many times; this shows one change.',
            },
            {
              q: 'Why is the “Fixed, then variable” option disabled when I picked “Months to pay off”?',
              a: 'The calculator needs a fixed contractual term to recalculate the payment when the rate changes. With “Months to pay off”, you supply a fixed monthly payment instead. Switch “Work out” to “Monthly payment” to enable the option.',
            },
          ],
        },
        {
          title: 'Analysis tabs',
          items: [
            {
              q: 'What does the “Where each payment goes” chart show?',
              a: 'It splits a representative monthly payment from each year of the loan into its interest and principal portions, stacked on a single bar. Every bar has the same total height (the same monthly payment), but the split shifts dramatically: in the early years almost all of the payment is interest, while in the final years almost all of it is principal. In this model, an extra payment early in a long loan saves more interest than the same payment late: each euro taken off the principal early is not charged interest for the rest of the term.',
            },
            {
              q: 'What is the horizon analysis (“if I sell or refinance at...”)?',
              a: 'Loans look very different at month 36 vs. month 360. The “Selling early” tab asks: at the month you select, how much principal have you actually repaid, how much interest have you paid, what is the remaining balance, and what is the total cash you have spent so far (payments plus origination fees)? This view is useful if you expect to sell, move, or refinance well before the contractual end of the loan, because the offer with the lowest total cost over 360 months may not be the lowest-cost one if you exit at month 60.',
            },
            {
              q: 'How does the refinance scenario builder work?',
              a: 'Pick which offer to refinance, the month at which the refinance happens, the new rate, the new term, and any closing costs. The calculator compares the total cash spent under “keep the original loan to its end” against “make the original payments through the refinance month, then pay off the remaining balance with a new loan that runs to its own contractual end”. If the original loan has an early repayment penalty that still applies in the refinance month, it is added to the refinance side. Extra payments and later lump sums you entered for the original loan continue on the new one, so both sides are paid down the same way. It also reports a break-even horizon: how many months of lower payments are needed before the closing costs paid at the refinance, and any such penalty, are recouped (when closing costs are added to the new loan instead, the break-even counts the larger balance: it is the month from which the payments saved outweigh the extra still owed). The break-even compares the payments due on each loan, without extra payments. If those payments never make up the cost, the break-even is “never”.',
            },
          ],
        },
        {
          title: 'Sharing and accuracy',
          items: [
            {
              q: 'Are share links self-contained?',
              a: 'Yes. The share link encodes every input the recipient needs: every per-offer field (rate type, later rate, points, lump sums, prepayment penalty), the currency, the active analysis tab, and the horizon and refinance scenario inputs. The recipient lands on the same view you were looking at with all of your inputs reproduced. The URL only contains values that differ from defaults, so a fresh comparison still produces a compact link.',
            },
            {
              q: 'How accurate are the calculations?',
              a: 'All amortization is computed in integer cents to avoid floating-point rounding error. The closed-form monthly-payment formula is rounded to the nearest cent, and the final payment in each schedule is reconciled so that the sum of principal payments matches the original loan amount exactly. APR is solved by bisection on the present-value equation against the same integer-cent schedule, to a precision well below any real lender disclosure.',
            },
          ],
        },
        {
          title: 'Multi-currency support',
          items: [
            {
              q: 'Which currencies are supported?',
              a: 'Thirty-eight currencies are supported, including the Euro (EUR), US Dollar (USD), British Pound (GBP), Swiss Franc (CHF), Japanese Yen (JPY), Indian Rupee (INR), Chinese Yuan (CNY), Canadian Dollar (CAD), Australian Dollar (AUD), Singapore Dollar (SGD), Bangladeshi Taka (BDT), Kenyan Shilling (KES), the West and Central African CFA francs (XOF, XAF), and the main Nordic, Central European, Latin American, South Asian, South-East Asian and African currencies. Each currency is displayed using its own locale conventions. For example, INR uses Indian-style lakh/crore grouping (1,23,45,678) and JPY uses no decimals.',
            },
            {
              q: 'What does “multi-currency” mean here?',
              a: 'It means the calculator formats inputs and outputs using the conventions of whichever currency you pick. The symbol, decimal places, and digit grouping all change with the locale. The maths itself is identical: a fixed-rate amortizing loan behaves the same whether you call the units dollars, rupees, or yen. All loans in a single comparison share one currency, because comparing nominal payments across different currencies (without a current exchange rate) would be misleading.',
            },
          ],
        },
      ],
    },
    related: {
      heading: 'Before you sign anything',
      /** Three cards, in the order `RELATED_CANDIDATES` lists the slugs. */
      items: [
        {
          kicker: 'How to compare',
          title: 'Understanding loan terms',
          desc: 'APR, amortization, fixed vs variable, prepayment penalties: the fine print that decides which offer has the lowest total cost.',
        },
        {
          kicker: 'Before you borrow',
          title: 'An emergency fund',
          desc: 'Many people build a buffer before taking on a loan, so that one bad month does not mean a missed payment.',
        },
        {
          kicker: 'Mental model',
          title: 'Appreciation vs depreciation',
          desc: 'A house can gain value while you pay it off. A car usually loses it. The same monthly payment is not the same deal.',
        },
        {
          kicker: 'After you sign',
          title: 'How to get out of debt',
          desc: 'A practical method for paying down what you owe without burning out halfway through.',
        },
        {
          kicker: 'Fundamentals',
          title: 'What counts as a liability',
          desc: 'The difference between debt that builds something and debt that just drains the household.',
        },
      ],
      footerTag: 'Read more on debt and loans',
      footerAll: 'Or browse every lesson',
    },
  },
  island: {
    /** The spreadsheet's own sheets and columns; the rest reuses the labels below. */
    export: {
      tool: 'Loan comparison',
      /** The printed report's "What this means": interprets the answer, never advises. */
      meaning: 'The range shows how far apart the offers’ total costs are, with fees and penalties counted. The lowest total is not always the lowest monthly payment: a longer term usually lowers the payment and raises the total. Which matters more depends on your budget, how long you expect to keep the loan, and terms this comparison leaves out.',
      /** Under the report's comparison table: the PDF leaves the schedules out. */
      schedulesNote: 'Each offer’s month-by-month schedule is in the spreadsheet.',
      scheduleLabel: 'Schedules',
      scheduleText: 'One sheet per offer, month by month, including any extra principal and lump sums: the schedule the charts and totals use.',
      sheets: { summary: 'Summary' },
      months: 'Months',
      aprPct: 'APR, %',
      computed: 'Calculated',
      monthlyAtStart: 'Monthly payment at start',
      monthlyAfterChange: 'Monthly payment after rate change',
      fromMonth: 'From month',
      paymentNote: 'Payment note',
      /** The summary's last column, there only when an offer has a note: what the card says under its result. */
      notes: 'Notes',
      noPaymentChange: 'No payment change',
      keptPaid: 'From month {month}, the scheduled payment stays the same. The loan pays off in month {payoffMonth}.',
      keptNever: 'From month {month}, the scheduled payment stays the same. The loan is not paid off.',
      keptLimit: 'From month {month}, the scheduled payment stays the same. The loan is not paid off within the calculation limit of {limit} months.',
      balance: 'Balance left',
    },
    /** The 38 currency names, shared by the three tools: see `./currencies.ts`. */
    currencies: currenciesEn,
    /** The bar above the cards: currency, share and reset. */
    toolbar: {
      aria: 'Loan comparison actions',
      currencyLabel: 'Display currency',
      currencyHelp: 'Changing currency only updates the starting example. Figures you enter or open from a link are never converted.',
      sample: 'Sample:',
      share: 'Copy a link to this comparison',
      shareCopied: 'Link copied',
      shareTitle: 'Copy a link that includes all your loan details',
      reset: 'Reset',
      /** After Reset, beside the button that undoes it: what the form holds now. */
      resetSaid: 'Reset to the example offers.',
      copiedBar: 'Link copied. It contains the numbers you entered.',
      shareUrlAria: 'Shareable link URL',
      shareStatus: 'Shareable link copied to clipboard.',
      /** The fallback prompt when the clipboard is unavailable. */
      copyPrompt: 'Copy this link:',
    },
    /**
     * Phones show one card at a time behind these buttons. The labels are
     * slot letters only ("A", "Vendor A"), so nothing typed can reach
     * click capture through a button's text.
     */
    /** Heading the vendor cards, for screen readers; the cards' badges sit under it. */
    cardsHeading: 'Loan offers',
    example: 'Example offers. Replace the figures with your own.',
    /** In place of the tool, when a link written with a check did not arrive whole (#820): one sentence, one button. */
    link: {
      /** The heading of the notice below, for a reader who moves by headings. Not shown. */
      damagedHeading: 'This link cannot be opened',
      damaged: 'This comparison link is incomplete or has changed. Ask the sender for the full link, or start a new comparison.',
      startNew: 'Start a new comparison',
    },
    phoneTabs: {
      groupAria: 'Offer to show',
      tabName: 'Offer {label}',
      add: 'Add',
      addAria: 'Add another offer to compare ({n} of {max})',
      addCard: 'Add an offer',
      addCardHint: 'Compare up to {max}',
    },
    card: {
      badge: 'Offer {label}',
      removeAria: 'Remove offer {label} from comparison',
      removeTitle: 'Remove',
      /** Said once an entry is gone, beside the button that brings it back. No letter or number: the entries after it have taken them. */
      removed: 'Offer removed.',
      name: 'Lender name',
      principal: 'Loan amount',
      rate: 'Annual interest rate (%)',
      solveFor: 'Work out',
      modeTerm: 'Monthly payment',
      modePayment: 'Months to pay off',
      term: 'Loan term',
      termInMonths: 'Term (months)',
      monthly: 'Monthly payment',
      requiredTitle: 'Required',
      foldSet: 'Filled in',
      foldNone: 'None',
      /** The one row each card shows for its four optional groups. */
      moreOptions: 'More options',
      /** Beside "More options" while the card is untouched: what is inside, not "None". */
      moreOptionsContents: "Rate type, fees, extra payments",
      statusHybrid: 'Fixed, then variable',
      statusFixed: 'Fixed rate',
      /** The Rate structure row's status when the payment is kept at the rate change. */
      statusHybridKept: 'Fixed, then variable. The payment stays the same.',
      /** What the lender does when the rate changes: a new payment, or the same payment over a different term. */
      atChange: {
        label: 'When the rate changes',
        term: 'Change the payment and keep the term',
        payment: 'Keep the payment and change the term',
        hint: 'Keeping the payment can make the loan end earlier or later. The loan may never pay off if payments do not cover the interest.',
      },
      rateStructure: {
        title: 'Rate structure',
        hint: 'Fixed, or fixed at first and variable later',
      },
      rateTypeAria: 'Rate type',
      fixed: 'Fixed',
      hybrid: 'Fixed, then variable',
      /** Split around the two `<em>`s, which repeat two labels above. */
      hybridHint: {
        before: 'Fixed-then-variable loans need a fixed term. Switch ',
        solveFor: 'Work out',
        mid: ' above to ',
        modeTerm: 'Monthly payment',
        after: ' to enable these fields.',
      },
      initialFixed: 'Initial fixed period (months)',
      initialFixedHelp: 'It varies by country: 24 or 60 months (2 or 5 years) are common in the UK, for example, and 60, 84 or 120 months (5, 7 or 10 years) in the US.',
      subsequentRate: 'Subsequent rate (%)',
      subsequentRateHelp:
        'Rate after the fixed period ends. Real adjustable loans follow a reference rate; this is your own assumption, not a forecast.',
      costs: {
        title: 'Costs and fees',
        hint: 'Origination, closing, and discount points',
      },
      fee: 'Origination / closing fee',
      pointsCost: 'Discount points cost',
      pointsCostHelp:
        'Already counted in the fee above. Entering it again here lets the calculator show the points break-even.',
      pointsReduction: 'Rate reduction from points (percentage points)',
      pointsReductionHelp: 'e.g. 0.25 means the points cut your rate by 0.25 percentage points.',
      prepayments: {
        title: 'Prepayments',
        hint: 'Pay extra each month or in lump sums',
      },
      extra: 'Extra principal per month',
      lumps: 'Lump-sum prepayments',
      termYears: 'Years',
      termMonths: 'Months',
      termHelp: 'Years and months are added together. For 7 years, enter 7 in Years or 84 in Months. Clear the other box.',
      wholeYears: 'Enter whole years. Use the months box for part of a year.',
      totalMonths: 'Total months',
      paymentMonth: 'Month number',
      paymentAmount: 'Payment amount',
      paymentNumber: 'Extra payment',
      paymentYear: 'Year',
      paymentMonthError: 'Enter a whole month from 1 to 1,200.',
      paymentAmountError: 'Enter an amount above zero.',
      addPayment: 'Add a payment',
      removePayment: 'Remove payment',
      undoPayment: 'Undo removal of payment',
      lumpsHelp: 'Enter the month number from the start of the loan and the amount. Payments in the same month are added together.',
      penalty: {
        title: 'Prepayment penalty',
        hint: 'Some loans charge a fee for paying off early',
      },
      penaltyPct: 'Penalty (% of balance)',
      penaltyUntil: 'Penalty applies through (month)',
      penaltyUntilHelp:
        'Leave at 0 if there is no penalty. Charged only when the loan is paid off on or before this month, which includes refinancing it in the refinance scenario.',
    },
    /** The three numbers on the face of a card, and the detail under it. */
    results: {
      monthly: 'Monthly',
      monthlyExtra: '{base} + {extra} extra',
      monthlyFirst: 'Months 1 to {lastMonth}',
      monthlyFrom: 'From month {month}',
      monthlyLast: 'Month {month}, last payment',
      monthlyLaterNote: 'The later payment uses the rate you entered, not a forecast.',
      monthlyIncludesExtra: 'includes {extra} extra each month',
      paidOffBeforeChange: 'Paid off in month {payoffMonth}, before the rate changes',
      // The payment is kept at the rate change: when the loan ends, or that it does not. {n}, {term} and {limit} are counts of months as the tool writes them; where those end in a full stop (Spanish, Czech), the sentence does not add its own.
      keptNote: 'The payment stays the same after the rate change.',
      /** Said to a screen reader, once typing has settled, while only one offer has a result. */
      announceOne: 'Monthly payment {monthly}. Total paid {total}.',
      payoff: 'Payoff',
      payoffMonth: 'Month {month}',
      payoffLater: '{n} later than the entered term of {term}.',
      payoffEarlier: '{n} earlier than the entered term of {term}.',
      payoffOnTerm: 'Matches the entered term of {term}.',
      notPaidOff: 'Not paid off',
      notPaidLess: 'From month {month}, the payment is less than the monthly interest. The balance grows.',
      notPaidEqual: 'From month {month}, the payment only covers the monthly interest. The balance does not decrease.',
      beyondLimit: 'Beyond the calculation limit',
      beyondLimitNote: 'The loan is not paid off within {limit}. Its final payoff and totals have not been calculated.',
      noFiniteTotal: 'No finite total',
      notAvailable: 'Not available',
      apr: 'APR',
      /** An APR that cannot be computed, as when the fee swallows the loan. */
      aprNa: 'n/a',
      /** Under a card's APR: the basis the figure is on. */
      aprBasis: 'Same basis as your rate',
      /** Under the side-by-side table, folded: why a lender's document can show a higher figure. */
      aprDocs: 'Loan documents in the EU, the UK and some other countries compound the monthly charges, so the yearly figure on them (APRC, RPSN, TAE) is higher than the APR here for the same loan. The gap grows as the rate rises: 6.50% here is 6.70% there, and 20% is 21.94%.',
      /** The fold's title, under the side-by-side table, that holds aprDocs. */
      aprDocsSummary: 'Why your loan document may show a higher rate',
      aprFees: 'Includes fees',
      aprNoFees: 'No fees',
      /** The APR row's hint when the required payments alone do not repay the loan (#999); the note under the result says why. */
      aprWithheld: 'Required payments alone do not repay the loan',
      totalPaid: 'Total paid',
      showDetails: 'Show details',
      timeToPayoff: 'Time to pay off',
      paymentsOne: '1 payment',
      paymentsMany: '{n} payments',
      paymentsFew: '{n} payments',
      totalInterest: 'Total interest',
      fees: 'Fees',
      penalty: 'Prepayment penalty',
      penaltyHint: 'Charged because the loan paid off early within the penalty window',
      breakEven: 'Points break-even',
      /** Where a break-even does not exist, in the tool's own voice. */
      never: 'never',
      breakEvenSaves: 'Saves {amount} over the term',
      /** The points lose money over this loan. `{amount}` is how much. */
      breakEvenCosts: 'Costs {amount} more over the term: the loan ends before the points pay for themselves',
      breakEvenNever: 'Points do not lower the monthly enough to recoup',
    },
    /**
     * The side-by-side table. It describes the spread and never names a
     * winner: naming one among real offers is credit intermediation under the
     * EU Consumer Credit Directive, which is why the wording is neutral in both
     * languages rather than merely translated.
     */
    delta: {
      heading: 'Side-by-side',
      empty: 'Enter valid inputs for at least two offers to see how they compare.',
      /** Both sentences emphasize their money figures, so both split around them. */
      sameBefore: 'All offers come out at the same total cost of ',
      sameAfter: '.',
      rangeBefore: 'Total cost ranges from ',
      rangeTo: ' to ',
      rangeAcross: ' across the offers below: a spread of ',
      rangeAfter: '.',
      /** The table's own column heading, for screen readers only. */
      metricAria: 'Metric',
      /** Accessible name of the phone table's key of letters and offer names. */
      keyAria: 'Offers',
      monthlyPayment: 'Monthly payment',
      monthsToPayoff: 'Time to pay off',
      /** Under the side-by-side table. */
      aprNote: 'The APR in this table is on the same basis as your rate.',
      aprInclFees: 'APR (incl. fees)',
      totalInterest: 'Total interest',
      totalPaid: 'Total paid',
      diffRow: 'Difference vs. lowest total cost',
      notComparable: 'Not comparable',
      noRange: 'Fewer than two of these offers are paid off, so there is no range of totals to compare.',
      fix: 'Fix the highlighted fields to compare the offers.',
      baseline: 'baseline',
      baselineAria: 'baseline (lowest total cost)',
    },
    /** The four analysis views, named by the ids the tab strip owns. */
    tabs: {
      aria: 'Analysis',
      listAria: 'Analysis views',
      charts: {
        label: 'Charts',
        hint: 'Balance over time and how each payment splits',
      },
      horizon: {
        label: 'Selling early',
        hint: 'Where you stand if you sell or refinance early',
      },
      refi: {
        label: 'Refinance',
        hint: 'Compare keep vs. refinance with break-even',
      },
      how: {
        label: 'How it works',
        hint: 'Formula and methodology',
      },
    },
    charts: {
      balanceHeading: 'Balance over time',
      balanceLead:
        "Each line is one offer's outstanding balance, month by month. The dot on the axis marks when it is paid off.",
      splitHeading: 'Where each payment goes',
      splitLead:
        'Same monthly payment every month. Early on, almost all of it is interest; near the end, almost all of it is principal.',
      vendorLabel: 'Offer',
      autoOption: 'Auto (lowest total cost)',
      incomplete: ' (incomplete)',
      splitEmpty:
        'Enter valid inputs above to see how each payment splits between interest and principal.',
      /**
       * The sentence under the split chart, split around the `<strong>` that
       * holds the vendor's name and the two `<em>`s that hold the years. The
       * clause about extra principal appears only when one is set.
       */
      caption: {
        before: 'Showing ',
        afterName: "'s contract schedule",
        noExtras: ' (without optional extra principal; APR-equivalent view)',
        /** Term-free: true of a five-year loan and of a thirty-year one. */
        extra: '. An extra payment early in the loan stops interest on that amount for all the years left; the same payment near the end has few months left to save on.',
      },
    },
    /** Every word the balance chart can put on screen or read out. */
    balance: {
      empty: 'Enter valid inputs above to see a payoff chart.',
      ariaPrefix: 'Loan balance over time. ',
      seriesLine: '{name}: starts at {amount}, paid off in {months}.',
      start: 'Start',
      year: 'Year {y}',
      month: 'Month {m}',
      yearMonth: 'Year {y}, month {m}',
      paidOff: 'Paid off, {interest} interest',
      left: '{balance} left, {interest} interest',
      legendNote: 'paid off in {months}',
      legendNotPaid: 'not paid off',
      legendBeyond: 'beyond the calculation limit',
      seriesLineNotPaid: '{name}: starts at {amount}, not paid off.',
      seriesLineBeyond: '{name}: starts at {amount}, payoff beyond the calculation limit.',
      shownThrough: 'Balance shown through month {month}.',
      swipe: 'Swipe to see the whole chart →',
      /** The slider and the four step buttons under the chart (#950). */
      sliderLabel: 'Year',
      previousYear: 'Previous year',
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      nextYear: 'Next year',
      groupAria:
        'Balance chart. Use the left and right arrow keys to read each year, with Shift for single months.',
      title: 'Loan balance over time',
      axisYears: 'Years',
      hint: 'Point at the chart, tap it, or use the arrow keys to read the balances in any year.',
      tableCaption: 'Loan balance over time, sampled by month',
    },
    /** Every word the interest/principal chart can put on screen or read out. */
    split: {
      ariaPrefix: 'Where each monthly payment goes for {vendor}. ',
      ariaRow: '{when}: interest {interest} ({pct}%), principal {principal}.',
      title: 'Where each payment goes',
      /** The two eyebrows, in sentence case: the chart sets them in spaced
       *  capitals while they fit, and as written at the largest text sizes. */
      eyebrowInterest: 'Interest',
      eyebrowPrincipal: 'Principal',
      footnote: 'Same payment every month, the split changes',
      tableCaption: 'Interest and principal split for {vendor}, sampled across the loan',
    },
    /** Column headings the two charts' screen-reader tables share. */
    words: {
      month: 'Month',
      payment: 'Payment',
      interest: 'Interest',
      principal: 'Principal',
    },
    how: {
      heading: 'How the comparison works',
      intro:
        'For each lender, the calculator builds a full amortization schedule using the standard fully-amortizing formula:',
      /** The first bullet, split around the three symbols the formula names. */
      symbols: {
        p: ' is the loan principal, ',
        r: ' is the monthly interest rate (annual rate ÷ 12), and ',
        n: ' is the number of monthly payments.',
      },
      monthly:
        "Each month's interest is computed on the outstanding balance, the payment is split between interest and principal, and the balance is reduced. The schedule is worked out to the smallest unit of the currency, such as the cent. Many lenders work out interest by the day, so the interest on a statement changes a little with the length of each month; this calculator charges a twelfth of the yearly rate every month, so its figures can differ from a lender's by small amounts.",
      /** Split around the `<strong>` lead, as the rest of these bullets are. */
      apr: {
        strong: 'APR',
        rest: ' folds the origination/closing fee into the rate by treating the fee as an upfront deduction from what you actually receive, then solving for the monthly rate at which the present value of the contractual payments equals that net amount. That monthly rate × 12 is the yearly figure shown, on the same basis as the rate you enter; documents in the EU, the UK and some other countries compound it over the year, so theirs reads higher.',
      },
      hybrid: {
        strong: 'Fixed-then-variable loans',
        rest: ' use the initial rate for the fixed window, then recast the payment at the transition month so the loan still amortizes within the original term at the subsequent rate.',
      },
      lumps: {
        strong: 'Lump-sum prepayments',
        rest: " are applied as principal after the regular monthly payment, so they don't accrue interest the same month.",
      },
      penalties: {
        strong: 'Prepayment penalties',
        rest: " apply only when the loan is fully paid off on or before the penalty's last month: by extra payments, by lump sums, or by refinancing it in the refinance scenario.",
      },
      note: 'Everything runs in your browser, and nothing you type is sent anywhere. Use the “Copy a link to this comparison” button to put every number you entered into an address you can give to someone else.',
    },
    horizon: {
      heading: 'If I sell or refinance at...',
      lead: 'Loans look very different at month 36 vs. month 360. Each row shows where the borrower actually stands on that date.',
      /** Precedes the horizon, which the slider renders beside it. */
      label: 'Horizon: ',
      inputAria: 'Horizon in months (text)',
      /** The horizon box left empty (#823). */
      required: 'Enter a horizon in months, from 1 up.',
      empty: 'Enter valid inputs to see horizon snapshots.',
      principalRepaid: 'Principal repaid',
      interestPaid: 'Interest paid',
      balanceRemaining: 'Balance remaining',
      totalCashOut: 'Total cash out',
    },
    refi: {
      heading: 'Refinance scenario',
      lead: "Compare keeping a loan to refinancing it at a future month. Useful when rates drop or you're considering paying off a loan before its rate changes.",
      whichLoan: 'Refinance which loan?',
      /** A required refinance box left empty (#823). */
      required: 'Enter a refinance month, a new rate and a new term.',
      /** One required refinance box left empty, said by itself (#823). */
      requiredMonth: 'Enter the month to refinance at.',
      requiredRate: 'Enter the new rate.',
      requiredTerm: 'Enter the new term in months.',
      atMonth: 'Refinance at month',
      newRate: 'New rate (%)',
      newTerm: 'New term (months)',
      newFee: 'New closing costs',
      rollFee: 'Roll closing costs into new principal',
      empty: 'Pick a valid offer and enter a refinance month, rate, and term to see savings.',
      keepTotal: 'Keep current loan: total',
      refiTotal: 'Refinance: total paid (current loan up to the refinance, then the new loan)',
      saves: 'Refinancing saves',
      costsMore: 'Refinancing costs more',
      breakEven: 'Time to break even after refinancing',
      /**
       * What a screen reader is told once typing in the refinance scenario has
       * settled. `{time}` is the break-even row's value as the page shows it.
       */
      announceSaves: 'Refinancing saves {amount} in total. Time to break even: {time}.',
      announceCosts: 'Refinancing costs {amount} more in total. Time to break even: {time}.',
      announcePenalty: 'The early repayment penalty of {amount} is included.',
      breakEvenHint: 'How long the lower payments due take to pay back what the refinance costs in cash: closing costs paid at the refinance and any early repayment penalty. Extra payments are left out.',
      breakEvenLongerTerm: 'A longer new term lowers the payment but adds payments at the end, so a refinance can break even and still cost more in total: the totals above show which.',
      breakEvenNever: 'The payments due never make up what refinancing costs',
      penalty: 'Early repayment penalty on the current loan',
      penaltyHint: 'Refinancing pays the current loan off early. Included in the refinance total.',
      extrasCarried: 'The extra principal and lump sums you entered continue on the new loan in this comparison, as they do on the current one.',
      fromFirstMonth: 'From the first month',
      fromFirstMonthHint: 'Nothing is paid to refinance, and the payment due is lower straight away.',
      nothingToRecoup: 'No costs to recoup',
      nothingToRecoupHint: 'Nothing is paid to refinance, and the payment due is not lower.',
      breakEvenBalanceHint: 'Counting the larger balance: closing costs are in the new loan, so this is when the payments saved outweigh the extra still owed on it and any early repayment penalty. Extra payments are left out.',
      breakEvenBalanceLongerTerm: 'A longer new term keeps charging interest after the current loan would have ended, so a refinance can break even here and still cost more in total: the totals above show which.',
      breakEvenBalanceNever: 'The payments saved never outweigh the extra owed on the new loan',
    },
    disclaimer: {
      summary: 'What this assumes and leaves out',
      /** One assumption an item: the page draws a list, and the printed report one line each. */
      items: [
        'Calculations assume monthly compounding and on-time payments.',
        'APR is quoted on the same basis as the rate you enter (the monthly rate × 12) and is computed against the contractual schedule (without voluntary extras), folding the origination/closing fee into the effective cost of borrowing.',
        'Jurisdictions differ on which other costs (mandatory insurance, account products, taxes) must be included in their official APR/APRC disclosure.',
        'A one-off cost can be added to the fee field. A cost paid every month is not modelled, and adding its lifetime total as a fee overstates the APR.',
        'Canadian fixed-rate mortgages are usually stated with half-yearly compounding (Canada’s Interest Act allows yearly or half-yearly) and Brazilian and some UK products use other compounding conventions. On those products the monthly-compounding figures here will be slightly off.',
        'Real adjustable-rate loans track an index plus a margin and may have rate caps that this calculator does not enforce. The subsequent rate you enter is your own what-if rate.',
        'When the rate changes, this calculator recalculates the payment so the loan still ends on its original term, unless you choose “Keep the payment and change the term”. Some lenders, often with floating-rate home loans in India, keep the payment the same and change the number of months instead, which changes the total interest.',
        'A real variable rate can also change many times. This shows one change.',
        'Property taxes, building or community service charges, home insurance, and the tax treatment of loan interest in your jurisdiction are not modelled.',
        'These figures are estimates from the numbers you entered. The figures in a lender’s own offer document are the ones that count.',
      ],
    },
    /**
     * A count of months, as this tool writes it. The engine's own
     * `formatMonths` returns English ("3 yr 6 mo"), and it is shared with the
     * tests that pin those counts, so the tool reassembles it here from these
     * four forms plus the singular. Hindi marks the singular on the month only:
     * साल does not change with the count.
     */
    months: {
      na: 'n/a',
      one: '1 mo',
      some: '{m} mo',
      year: '1 yr',
      years: '{y} yr',
      yearsAndMonth: '{years} 1 mo',
      yearsSome: '{years} {m} mo',
    },
    /**
     * The messages the engine can hand back, addressed by what they say.
     *
     * `src/utils/loan/math.ts` writes them in English because it computes
     * schedules and knows nothing about languages. The tool matches each one by
     * a phrase only it contains (`ENGINE_PHRASES` in `LoanCompare.tsx`) and shows
     * this instead, so a Hindi reader is not handed an English sentence in the
     * one place the tool has to be understood rather than read. A message the
     * engine grows later matches nothing and falls through unchanged, which is
     * a visible English sentence rather than a blank one.
     */
    engine: {
      errors: {
        principal: 'Principal must be greater than zero.',
        payment: 'Monthly payment must be greater than zero.',
        belowInterest:
          "Monthly payment is too low to ever pay off the loan; it does not even cover the first month's interest.",
        notAmortizing: 'Loan does not amortize within {months} months. Increase the monthly payment.',
        term: 'Term must be at least one month.',
        /** `computeLoan`'s checks on what the reader typed, before any schedule is built. */
        amount: 'Enter a loan amount greater than zero.',
        /** The amount or payment box holds something that is not a number (#898). Never quotes what was typed. */
        amountUnreadable: 'The loan amount could not be read. Use digits only, such as 250000.',
        paymentUnreadable: 'The monthly payment could not be read. Use digits only, such as 1500.',
        amountMax: 'This loan amount is too large for the tool. Enter a smaller amount.',
        tooSmall: 'The loan is too small for this term. Enter a larger amount or a shorter term.',
        /** A term was typed, not a payment: the message names the boxes this reader filled in. */
        interestOnly: 'With this amount, rate and term, the monthly payment only covers the interest, so the loan is never paid off. Enter a lower rate, a shorter term or a larger amount.',
        rate: 'Enter an interest rate of 0 or more.',
        /** A month of the rate change that is not a whole one from 1 up. Names the box and the other choice by their labels; never quotes what was typed. */
        initialFixed: 'The initial fixed period is a whole number of months, from 1 up. Correct it, or choose “Fixed” under “Rate structure”.',
        termMin: 'Enter a term of at least one month.',
        termMax: 'Term cannot exceed {months} months.',
        paymentEnter: 'Enter a monthly payment greater than zero.',
        hybridMode: 'Fixed-then-variable loans need a fixed term: under “Work out”, choose “Monthly payment”.',
        refiOriginal: 'Original loan is invalid; cannot compute refinance.',
        /** An optional box of the offer holds something that is not a number. Never quotes what was typed. */
        optionalUnreadable: 'One of the optional boxes cannot be read. Use digits only, or clear the box.',
        /** The points cost is larger than the fee it is part of. Never quotes what was typed. */
        pointsAboveFee: 'The points cost is more than the fee above. The fee includes the points, so it cannot be smaller. Enter a larger fee or a smaller points cost.',
        /** A rate that changes, with the month of the change or the later rate left out. Names the two boxes and the other choice by their labels. */
        rateChangeIncomplete: 'This offer’s rate is fixed, then variable, so it needs an initial fixed period of at least one month and a subsequent rate. Fill in what is missing, or choose “Fixed” under “Rate structure”.',
        /** A lump sum whose month is not a whole one from 1 to 1,200. Never quotes what was typed. */
        lumpMonth: 'Enter a whole month from 1 to 1,200 for each extra payment.',
        /** A term that is part of a month. Never quotes what was typed. */
        termWhole: 'The term is a whole number of months, such as 360. Correct it.',
        /** A month the prepayment penalty applies through that is part of a month. Echoes the box's label; never quotes what was typed. */
        penaltyMonth: 'The month the penalty applies through is a whole month, such as 36. Correct it, or clear the box.',
        refiMonth: 'Refinance month must be at least 1.',
        refiMonthEnd: 'Refinance month must be before the original loan ends.',
        refiRate: 'The new rate must be 0 or more.',
        refiTerm: 'New term must be at least 1 month.',
        refiBalance: 'Original loan has no remaining balance at the refinance month.',
        newLoan: 'New loan is not valid.',
      },
      warnings: {
        precision:
          'Internal precision check: principal sum {sum} ≠ {expected}. Please report this.',
        subsequentRate:
          'After the initial fixed period, the subsequent rate is so high that the recast payment barely covers interest.',
        /** A note, not a fault: the fixed period is as long as the term or longer, so the loan is worked out at one rate. */
        rateNeverChanges: 'The rate does not change within this term, so the subsequent rate is not used.',
        /** A note: a lump sum dated after the payoff changes nothing. One sentence for one, one for several, which names the first month. */
        lumpUnused: 'This loan is paid off in month {payoffMonth}, before the lump sum in month {month} would be paid, so it is not used.',
        lumpsUnused: 'This loan is paid off in month {payoffMonth}, before the lump sums from month {month} on would be paid, so they are not used.',
        /** A note: a lump sum larger than what is owed in its month. No amount in it. */
        lumpPartUsed: 'The lump sum in month {month} is more than is owed then, so only part of it is used.',
        lumpsPartUsed: 'The lump sums in month {month} are more than is owed then, so only part of them is used.',
        /** A note: no APR, because the required payment is no more than the first month's interest, while the reader's own payments repay the loan (#999). */
        aprNever: 'No APR is shown: the required payment alone never repays this loan, as it covers no more than the first month’s interest. What you pay on top of it repays the loan, but an APR is worked out only on the payments the contract requires.',
        /** The same, for a payment kept when the rate changes that covers no more than the interest from then on (#999). */
        aprAfterChange: 'No APR is shown: after the rate changes, the required payment covers no more than the interest, so on its own it never repays this loan. What you pay on top of it repays the loan, but an APR is worked out only on the payments the contract requires.',
        /** The same, for required payments that do not repay the loan within the 1,200 months the calculator works out (#999). */
        aprLimit: 'No APR is shown: the required payments alone do not repay this loan within 1,200 months, the longest this calculator works out. What you pay on top of them repays the loan, but an APR is worked out only on the payments the contract requires.',
        /** A note: the term's last payment is more than twice the usual one, because the payment and each month's interest are rounded, and what stayed owed each month added up over a long term (#1000). Not "rounded down": in about one case in a hundred the payment was rounded up and the interest's rounding alone left it (9,631.98 at 30.759% over 408 months). The cause is a small payment over many months, at any rate: never say a high rate (Stephanie). The month is the one number in it. */
        lastPayment: 'The last payment, in month {month}, is more than twice the monthly payment. The monthly payment and each month’s interest are rounded to the smallest unit of the currency, so each month a little can stay owed. Over a long term that adds up, along with any interest on it, and the last payment clears it. A lender may round differently, so a contract’s last payment can differ.',
      },
    },
  },
};

/**
 * The Hindi edition. Same shape by construction, and the same figures: nothing
 * here spells an amount or a month out by hand, so the two editions cannot
 * disagree about what the calculator computed.
 *
 * The words follow `docs/i18n/hi-glossary.md`, section "The free tools": मासिक
 * किस्त, लोन राशि, सालाना ब्याज दर, अवधि (महीने), चुकाने के महीने, किस्तों का
 * शेड्यूल, मूलधन, ब्याज, बकाया, कुल लागत, लोन शुल्क और कागज़ी खर्च, डिस्काउंट
 * पॉइंट्स, बराबरी का समय, रीफ़ाइनेंस, समय से पहले भुगतान, एकमुश्त राशि, जुर्माना,
 * लोन देने वाला (prose) and लोन ऑफ़र (a card), बची हुई रकम.
 * `बराबरी का समय` is a phrase rather than the loanword ब्रेक-ईवन because the row
 * answers "after how long does this pay for itself".
 *
 * What stays Latin: the currency codes, `APR`, `ARM`, `nidhi`, and the two
 * numbers in the formula. Currency amounts are not translated at all:
 * `formatAmount` and `formatMoney` write them by the chosen currency's own
 * conventions, and the currency names in the dropdown are `currenciesHi` from
 * `./currencies.ts`, the one list all three tools share.
 *
 * Register: the lessons'. Each answer says what the calculator does and where
 * it stops, and none of them tells the reader which loan to take: the tool is
 * careful not to crown a winner even by implication, and the Hindi keeps that
 * care rather than translating it away.
 */
export const loanComparisonHi: typeof loanComparisonEn = {
  meta: {
    title: 'लोन तुलना कैलकुलेटर: साथ-साथ तुलना, कई मुद्राओं में | nidhi',
    description:
      'मुफ़्त लोन तुलना कैलकुलेटर। दो से पाँच ऑफ़र साथ-साथ रखें: मासिक किस्त, चुकाने का समय, कुल ब्याज, APR और कुल लागत। कई मुद्राओं में।',
  },
  schema: {
    name: 'nidhi लोन की तुलना',
    alternateNames: [
      'nidhi लोन तुलना कैलकुलेटर',
      'nidhi लोन तुलना टूल',
      'nidhi लोन कैलकुलेटर',
      'nidhi कई मुद्राओं वाला लोन तुलना टूल',
      'nidhi कई मुद्राओं वाला लोन कैलकुलेटर',
      'nidhi साथ-साथ लोन की तुलना',
    ],
    operatingSystem: 'कोई भी (वेब ब्राउज़र)',
    browserRequirements: 'JavaScript चाहिए। आधुनिक ब्राउज़र।',
    featureList: [
      'दो से पाँच लोन ऑफ़र की साथ-साथ तुलना',
      'हर ऑफ़र का APR (सालाना प्रतिशत दर), जो शुल्क को भी एक ही तुलनीय दर में जोड़ देता है',
      'हर लोन के लिए ब्याज और मूलधन के बँटवारे का चार्ट, जो दिखाता है कि पूरी अवधि में हर किस्त कहाँ जाती है',
      '38 मुद्राओं का सपोर्ट, जिनमें INR, USD, EUR, GBP, CHF, JPY, CNY, CAD, AUD, SGD शामिल हैं',
      'तय अवधि देकर मासिक किस्त निकालें, या तय किस्त देकर चुकाने का समय निकालें',
      'लोन शुल्क और हर महीने का अतिरिक्त मूलधन जोड़कर देखें',
      'एडवांस्ड मोड: दर बदलने पर किस्त नए सिरे से निकाली जाने वाले, पहले तय फिर बदलती दर वाले लोन, डिस्काउंट पॉइंट्स की बराबरी, एकमुश्त राशि, और समय से पहले भुगतान पर जुर्माना',
      'हॉराइज़न विश्लेषण (“अगर मैं महीने N पर बेच दूँ”) हर लोन ऑफ़र के लिए: चुकाया गया मूलधन, दिया गया ब्याज, बची हुई रकम और अब तक गई कुल नकदी',
      'रीफ़ाइनेंस परिदृश्य, जो “पुराना लोन चलाते रहें” और “रीफ़ाइनेंस” की तुलना कागज़ी खर्च और बराबरी के समय के साथ करता है',
      'मुद्रा की सबसे छोटी इकाई (जैसे सेंट या पैसा) तक सटीक, पूर्णांकों में बना किस्तों का शेड्यूल',
      'किसी भी तुलना का शेयर करने योग्य लिंक, एडवांस्ड फ़ील्ड समेत',
    ],
  },
  page: {
    useCases: [
      "बैंक के ऑफ़र और डीलर की फ़ाइनेंसिंग की तुलना कुल लागत से करना, सिर्फ़ मासिक किस्त से नहीं।",
      "यह देखना कि रीफ़ाइनेंस करने से मौजूदा लोन रखने के मुकाबले कितना खर्च या बचत होगी, क्लोज़िंग खर्च और समय से पहले चुकाने का कोई जुर्माना मिलाकर।",
      "यह देखना कि हर महीने थोड़ा ज़्यादा चुकाने से कितनी बचत होगी, और लोन कितनी जल्दी ख़त्म होगा।",
    ],
    plannerPoints: [
      "आपका चुना हुआ लोन आपके बाकी कर्ज़ों के साथ, आपकी संपत्ति के बगल में रहेगा।",
      "यह दिखाएगा कि होम लोन लेकर घर ख़रीदने से आपकी बचत और रिटायरमेंट पर क्या असर पड़ता है।",
    ],
    breadcrumb: {
      home: 'होम',
      freeTools: 'मुफ़्त टूल',
      this: 'लोन की तुलना',
    },
    title: {
      lead: 'लोन की तुलना',
      wide: ': लोन के ऑफ़र साथ-साथ रखकर देखें',
    },
    lead: {
      before:
        'दो से पाँच लोन ऑफ़र भरें। मासिक किस्त, चुकाने का समय, कुल चुकाई गई राशि और APR देखें: लागत का वह एक आँकड़ा जो शुल्क को दर में जोड़ देता है।',
      wide: 'देखें कि हर किस्त ब्याज और मूलधन में कैसे बँटती है।',
      after: 'सब कुछ आपके ब्राउज़र में चलता है; आपका टाइप किया कुछ भी कहीं नहीं भेजा जाता।',
    },
    faq: {
      heading: 'अक्सर पूछे जाने वाले सवाल',
      groups: [
        {
          title: 'शुरुआत कैसे करें',
          items: [
            {
              q: 'लोन की तुलना का यह टूल कैसे काम करता है?',
              a: 'दो से पाँच लोन ऑफ़र की साथ-साथ तुलना के लिए हर लोन देने वाले की लोन राशि, सालाना ब्याज दर, और साल व महीनों में अवधि या मासिक किस्त भरें। कैलकुलेटर हर लोन का पूरा किस्तों का शेड्यूल बनाता है और मासिक किस्त, चुकाने के कुल महीने, कुल ब्याज, APR (जो शुल्क को दर में जोड़ देता है) और कुल चुकाई गई राशि दिखाता है।',
            },
            {
              q: 'किस तरह के लोन की तुलना की जा सकती है?',
              a: 'मॉर्गेज, कार लोन, पर्सनल लोन, और आम चुकौती योजनाओं वाले एजुकेशन लोन। कैलकुलेटर तय ब्याज वाले लोन और पहले तय, फिर बदलती दर वाले लोन दोनों संभालता है, जिनमें शुरुआत में एक तय दर रहती है और उसके बाद दूसरी दर लागू होती है। केवल ब्याज वाली अवधि और बैलून भुगतान इसमें शामिल नहीं हैं।',
            },
            {
              q: 'एक बार में कितने लोन की तुलना हो सकती है?',
              a: 'दो से पाँच। शुरुआत साथ-साथ रखे दो कार्ड से होती है। “लोन ऑफ़र जोड़ें” वाली टाइल से और जोड़ें। हर कार्ड पर हटाने का बटन है।',
            },
            {
              q: 'अलग-अलग अवधि या दर वाले लोन की तुलना हो सकती है?',
              a: 'हाँ। हर लोन ऑफ़र की अवधि, दर, शुल्क और मासिक किस्त अलग-अलग हो सकती है। हर कार्ड पर आप मासिक किस्त (तय अवधि से) या चुकाने का समय (तय मासिक किस्त से) निकाल सकते हैं।',
            },
            {
              q: 'कौन-से फ़ील्ड ज़रूरी हैं?',
              a: 'लोन राशि, सालाना ब्याज दर, और साल व महीनों में अवधि या मासिक किस्त (इस पर निर्भर कि आप क्या निकालना चाहते हैं)। इन पर लाल तारे का निशान है। अगर आप “पहले तय, फिर बदलती” चुनते हैं, तो शुरुआत की तय अवधि और बाद की दर भी चाहिए। कार्ड का बाकी हर फ़ील्ड (लोन शुल्क, अतिरिक्त मूलधन, पॉइंट्स, एकमुश्त राशि, समय से पहले भुगतान पर जुर्माना) वैकल्पिक है और उसे शुरुआती मान पर छोड़ा जा सकता है।',
            },
            {
              q: 'क्या मेरा डेटा कहीं भेजा जाता है?',
              a: 'नहीं। सब कुछ आपके ब्राउज़र में चलता है; कोई भी भरा हुआ आँकड़ा किसी सर्वर पर नहीं भेजा जाता। टूल इस्तेमाल करते समय पेज के पते में कुछ भी नहीं जाता। जब आप शेयर लिंक कॉपी करते हैं, तो आपके आँकड़े लिंक में # चिह्न के बाद जाते हैं, और पते का वह हिस्सा ब्राउज़र कभी सर्वर पर नहीं भेजता; पेज उन्हें एनालिटिक्स शुरू होने से पहले ऐड्रेस बार से हटा देता है।',
            },
          ],
        },
        {
          title: 'APR और शुल्क',
          items: [
            {
              q: 'APR क्या है और यहाँ उसकी गणना कैसे होती है?',
              a: 'APR (सालाना प्रतिशत दर) शुरू में लगने वाले शुल्क को उधार लेने की लागत में जोड़कर एक ही सालाना दर बना देता है, जिससे अलग-अलग शुल्क वाले दो ऑफ़र एक ही आँकड़े पर तुलनीय हो जाते हैं। यह कैलकुलेटर APR ऐसे निकालता है: शुल्क को उस राशि से पहले ही काटा हुआ मानता है जो उधार लेने वाले को असल में मिलती है, और फिर वह मासिक दर निकालता है जिस पर अनुबंध की किस्तों का वर्तमान मूल्य उस शुद्ध राशि के बराबर हो जाए। फिर इस मासिक दर को 12 से गुणा करके सालाना आँकड़ा बनता है, यानी APR उसी आधार पर होता है जिस पर आपकी भरी हुई दर: शुल्क न हो, तो दोनों बराबर होते हैं। अमेरिका और भारत के काग़ज़ों में यह इसी तरह लिखा जाता है, और ऑस्ट्रेलिया अपनी तुलना दर (comparison rate) भी इसी तरह बताता है, जो एक मानक उदाहरण लोन पर निकाली जाती है। कनाडा और जापान भी चक्रवृद्धि नहीं जोड़ते, पर अपने-अपने सूत्र अपनाते हैं, इसलिए शुल्क होने पर उनके आँकड़े इस आँकड़े से अलग हो सकते हैं। यूरोपीय संघ (जहाँ इस आँकड़े को APRC कहते हैं), ब्रिटेन, स्विट्ज़रलैंड, ब्राज़ील, मेक्सिको, तुर्की और हांगकांग के काग़ज़ों में मासिक दर पर साल भर की चक्रवृद्धि (compounding) जोड़ी जाती है, इसलिए उसी लोन के लिए उन पर लिखा आँकड़ा ऊँचा होता है: यहाँ का 6.50% वहाँ 6.70% होता है, और 20% वहाँ 21.94%। बाकी देश इनमें से कोई एक या अपना नियम अपना सकते हैं, इसलिए इस आँकड़े से तुलना करने से पहले देख लें कि लोन देने वाले के काग़ज़ में कौन-सा तरीक़ा है।',
            },
            {
              q: 'APR आम तौर पर सामने लिखी दर से ऊँचा क्यों होता है?',
              a: 'सामने लिखी दर केवल मूलधन की लागत बताती है। APR शुल्क को भी जोड़ता है, जो उधार लेने वाला चुकाता तो है पर इस्तेमाल नहीं कर पाता, इसलिए जो पैसा उसे असल में मिलता है, उस पर उसकी असली दर ऊँची हो जाती है। एक जैसी सामने लिखी दर वाले दो लोन के APR बहुत अलग हो सकते हैं, और कम सामने लिखी दर वाले लोन का APR उस लोन से ऊँचा हो सकता है जिसकी दर ज़्यादा है पर कोई शुल्क नहीं। जिन काग़ज़ों में मासिक दर पर चक्रवृद्धि (compounding) जोड़ी जाती है, जैसे यूरोपीय संघ और ब्रिटेन में, उनमें APR बिना शुल्क के भी सामने लिखी दर से थोड़ा ऊँचा रहता है; यहाँ, शुल्क न हो, तो दोनों बराबर होते हैं। विस्तार से समझने के लिए लोन की शर्तों वाला पाठ देखें।',
            },
            {
              q: 'क्या APR में हर महीने चुकाया जाने वाला मेरा अतिरिक्त मूलधन शामिल है?',
              a: 'नहीं। APR इस बात का माप है कि लोन देने वाला अनुबंध में कितनी लागत वसूल रहा है, न कि आपकी अपनी मर्ज़ी से किए गए भुगतानों का। अतिरिक्त मूलधन देना वैकल्पिक है, और उसे जोड़ने से बताया गया APR कम दिखने लगेगा। “हर किस्त कहाँ जाती है” चार्ट और APR की पंक्ति, दोनों अनुबंध वाला शेड्यूल इस्तेमाल करते हैं (बिना अतिरिक्त मूलधन); मासिक किस्त, चुकाने का समय और कुल चुकाई गई राशि वाले आँकड़े उस शेड्यूल को दिखाते हैं जिसमें आपका अतिरिक्त भुगतान शामिल है।',
            },
            {
              q: 'क्या ज़रूरी बीमा या साथ में बिकने वाले प्रोडक्ट शुल्क में जोड़ने चाहिए?',
              a: 'अगर लोन देने वाला उसके साथ कोई प्रोडक्ट खरीदने को कहता है (जीवन बीमा, कोई खाता, कोई निवेश प्रोडक्ट), तो उस प्रोडक्ट की लागत भी आपकी असली उधार लागत का हिस्सा है। APR के नियम इस बात पर अलग-अलग देशों में अलग हैं कि ऐसे प्रोडक्ट लोन के काग़ज़ों में बताए गए आधिकारिक APR में शामिल करने ही होंगे या नहीं। जो लागत शुरुआत में एक बार चुकाई जाती है, वह शुल्क वाले फ़ील्ड में जाती है। जो लागत हर महीने चुकाई जाती है, जैसे बीमे का प्रीमियम, वह यहाँ शामिल नहीं है: उसकी पूरी अवधि की रकम शुल्क में जोड़ने पर वह पहले ही दिन चुकाई हुई मानी जाती है, जिससे APR असल से ज़्यादा दिखता है। उस APR को ऊपरी सीमा मानें; कुल चुकाई गई रकम में प्रीमियम फिर भी पूरा गिना जाता है, इसलिए कुल रकमों की भी तुलना करें।',
            },
            {
              q: 'क्या कैलकुलेटर लोन शुल्क और कागज़ी खर्च संभालता है?',
              a: 'हाँ। इन्हें हर लोन ऑफ़र के कार्ड पर “लागत और शुल्क” के नीचे “लोन शुल्क और कागज़ी खर्च” वाले फ़ील्ड में भरें। हर लोन ऑफ़र की कुल चुकाई गई राशि और APR, दोनों में ये शुल्क शामिल होते हैं।',
            },
          ],
        },
        {
          title: 'समय से पहले भुगतान, पॉइंट्स और जुर्माना',
          items: [
            {
              q: 'क्या हर महीने अतिरिक्त मूलधन चुकाने का हिसाब लगाया जा सकता है?',
              a: 'हाँ। हर लोन ऑफ़र के कार्ड पर “समय से पहले भुगतान” वाले हिस्से में “हर महीने अतिरिक्त मूलधन” के नीचे राशि भर दें। कैलकुलेटर हर महीने उतनी राशि से सीधे मूलधन घटा देता है, जिससे चुकाने का समय छोटा हो जाता है और कुल ब्याज घट जाता है।',
            },
            {
              q: 'एकमुश्त राशि कैसे भरी जाती है?',
              a: 'हर भुगतान अलग पंक्ति में भरें। जैसे, पहले साल के अंत में 5,000 का अतिरिक्त भुगतान करना हो तो महीने के नंबर में 12 और राशि में 5000 भरें। एक ही महीने के भुगतान जोड़ दिए जाते हैं। उस महीने की नियमित किस्त के बाद एकमुश्त भुगतान से मूलधन घटता है। इससे उस महीने का ब्याज नहीं बदलता। आम तौर पर लोन तय समय से पहले चुक जाता है और कुल ब्याज कम हो जाता है।',
            },
            {
              q: 'डिस्काउंट पॉइंट्स की बराबरी कैसे काम करती है?',
              a: 'डिस्काउंट पॉइंट्स शुरू में दिया जाने वाला खर्च है, जो कम ब्याज दर खरीदता है। यह फ़ायदे में आएगा या नहीं, यह इस पर निर्भर है कि लोन कितने समय तक चलेगा। पॉइंट्स की लागत और उनसे मिली दर में कमी भर दें, और कैलकुलेटर “पॉइंट्स नहीं दिए” वाला काल्पनिक आधार बनाकर (वही लोन, शुल्क में से पॉइंट्स की लागत घटाकर, दर में कमी जोड़कर) दोनों की तुलना करता है। “पॉइंट्स की बराबरी” वाली पंक्ति बताती है कि शुरू का यह खर्च निकलने में कितने महीनों की कम किस्तें लगेंगी। अगर नई मासिक किस्त असल में कम नहीं है, तो बराबरी का समय “कभी नहीं” बताया जाता है।',
            },
            {
              q: 'समय से पहले भुगतान पर जुर्माना कैसे काम करता है?',
              a: 'कुछ लोन समय से पहले चुकाने पर जुर्माना लगाते हैं। जुर्माना बची हुई रकम के प्रतिशत के रूप में भरें, साथ में वह आख़िरी महीना जिस तक यह लागू है। जुर्माना तभी लगता है जब लोन उस महीने में या उससे पहले पूरी तरह चुक जाए (एकमुश्त राशि, अतिरिक्त मूलधन या रीफ़ाइनेंस से)। कैलकुलेटर जुर्माने को उस लोन ऑफ़र की कुल चुकाई गई राशि में जोड़ देता है। कुछ अनुबंध लोन का हिस्सा समय से पहले चुकाने पर भी शुल्क लेते हैं, अक्सर सालाना छूट की सीमा से ऊपर; वह इस हिसाब में शामिल नहीं है।',
            },
          ],
        },
        {
          title: 'पहले तय, फिर बदलती दर वाले लोन',
          items: [
            {
              q: 'कैलकुलेटर ऐसे लोन को कैसे संभालता है जिसकी दर पहले तय रहती है और फिर बदलती है (अमेरिका में हाइब्रिड या ARM लोन)?',
              a: '“दर का ढाँचा” वाले हिस्से में दर का प्रकार “पहले तय, फिर बदलती” करें, फिर शुरुआत की तय अवधि (जैसे पाँच साल की तय दर के लिए 60 महीने) और उसके बाद लागू होने वाली दर भरें। किस्तों का शेड्यूल बदलाव वाले महीने तक शुरुआती दर इस्तेमाल करता है। शुरू से तय सेटिंग में कैलकुलेटर नई दर और बची हुई रकम से किस्त नए सिरे से निकालता है। लोन की अवधि वही रहती है। APR आपकी भरी हुई दर के साथ इसी शेड्यूल पर बनता है। कुछ लोन देने वाले, अक्सर भारत में बदलती दर वाले होम लोन में, किस्त वही रखते हैं और उसकी जगह अवधि बदलते हैं। इससे कुल ब्याज बदल जाता है। इसका असर देखने के लिए “दर बदलने पर” के नीचे “किस्त वही रहे, अवधि बदले” चुनें। असली बदलती दर कई बार भी बदल सकती है; यहाँ एक ही बदलाव दिखता है।',
            },
            {
              q: '“चुकाने के महीने” चुनने पर “पहले तय, फिर बदलती” विकल्प बंद क्यों हो जाता है?',
              a: 'दर बदलने पर किस्त नए सिरे से निकालने के लिए कैलकुलेटर को तय अनुबंध अवधि चाहिए। “चुकाने के महीने” में इसकी जगह आप तय मासिक किस्त देते हैं। यह विकल्प चालू करने के लिए “क्या निकालना है” को “मासिक किस्त” पर बदलें।',
            },
          ],
        },
        {
          title: 'विश्लेषण के टैब',
          items: [
            {
              q: '“हर किस्त कहाँ जाती है” चार्ट क्या दिखाता है?',
              a: 'यह लोन के हर साल की एक प्रतिनिधि मासिक किस्त को ब्याज और मूलधन के हिस्सों में बाँटकर एक ही स्तंभ पर ऊपर-नीचे दिखाता है। हर स्तंभ की कुल ऊँचाई एक जैसी है (क्योंकि मासिक किस्त एक जैसी है), पर बँटवारा बहुत बदलता है: शुरुआती सालों में किस्त का लगभग पूरा हिस्सा ब्याज होता है, और आखिरी सालों में लगभग पूरा मूलधन। इस हिसाब में लंबे लोन की शुरुआत में किया गया अतिरिक्त भुगतान, बाद में किए गए उतने ही भुगतान से ज़्यादा ब्याज बचाता है: शुरू में घटाए गए मूलधन के हर यूरो पर बाकी पूरी अवधि का ब्याज नहीं लगता।',
            },
            {
              q: 'हॉराइज़न (किस महीने तक का हिसाब) विश्लेषण (“अगर मैं बेचूँ या रीफ़ाइनेंस करूँ...”) क्या है?',
              a: 'महीने 36 और महीने 360 पर लोन बहुत अलग दिखते हैं। हॉराइज़न टैब पूछता है: जो महीना आप चुनें, उस तक आपने असल में कितना मूलधन चुकाया, कितना ब्याज दिया, कितना बकाया बचा, और अब तक कुल कितनी नकदी खर्च हुई (किस्तें और लोन शुल्क मिलाकर)? यह नज़रिया तब काम का है जब आप लोन की अनुबंध अवधि ख़त्म होने से काफ़ी पहले बेचने, शहर बदलने या रीफ़ाइनेंस करने की सोच रहे हों, क्योंकि जो लोन ऑफ़र 360 महीनों में सबसे कम कुल लागत पर आता है, ज़रूरी नहीं कि वही महीने 60 पर निकलने पर भी सबसे सस्ता हो।',
            },
            {
              q: 'रीफ़ाइनेंस परिदृश्य बनाने वाला हिस्सा कैसे काम करता है?',
              a: 'चुनें कि कौन-सा लोन रीफ़ाइनेंस करना है, किस महीने में, नई दर, नई अवधि और कागज़ी खर्च। कैलकुलेटर “पुराना लोन आखिर तक चलाते रहने” में कुल खर्च की तुलना “रीफ़ाइनेंस वाले महीने तक पुरानी किस्तें देकर, बची हुई रकम नए लोन से चुकाकर, वह लोन अपनी अनुबंध अवधि तक चलाने” से करता है। अगर पुराने लोन पर जल्दी चुकाने का जुर्माना है और वह रीफ़ाइनेंस वाले महीने में अब भी लागू है, तो वह रीफ़ाइनेंस वाले पक्ष में जुड़ता है। पुराने लोन के लिए भरी गई अतिरिक्त किस्तें और बाद की एकमुश्त राशियाँ नए लोन पर भी जारी रहती हैं, ताकि दोनों पक्ष एक ही तरह चुकाए जाएँ। यह बराबरी का समय भी बताता है: रीफ़ाइनेंस के समय चुकाए गए कागज़ी खर्च और ऐसे किसी जुर्माने के निकलने में कितने महीनों की कम किस्तें लगेंगी (अगर कागज़ी खर्च नए लोन में जोड़ा जाए, तो बराबरी का समय बड़े बकाए को भी गिनता है: यह वह महीना है जब से किस्तों में हुई बचत अतिरिक्त बकाए से ज़्यादा हो जाती है)। बराबरी का समय दोनों लोन की देय किस्तों की तुलना करता है, अतिरिक्त भुगतानों के बिना। अगर वे किस्तें यह खर्च कभी नहीं निकाल पातीं, तो बराबरी का समय “कभी नहीं” बताया जाता है।',
            },
          ],
        },
        {
          title: 'शेयर करना और सटीकता',
          items: [
            {
              q: 'क्या शेयर लिंक अपने आप में पूरे होते हैं?',
              a: 'हाँ। शेयर लिंक में वह सब कुछ भरा होता है जो दूसरे इंसान को चाहिए: हर लोन ऑफ़र का हर फ़ील्ड (दर का प्रकार, बाद की दर, पॉइंट्स, एकमुश्त राशि, समय से पहले भुगतान पर जुर्माना), मुद्रा, खुला हुआ विश्लेषण टैब, और हॉराइज़न तथा रीफ़ाइनेंस के आँकड़े। लिंक खोलने वाला उसी नज़रिये पर पहुँचता है जो आप देख रहे थे, आपके सारे आँकड़ों के साथ। लिंक में केवल वही मान जाते हैं जो शुरुआती मानों से अलग हैं, इसलिए नई तुलना का लिंक छोटा ही रहता है।',
            },
            {
              q: 'गणना कितनी सटीक है?',
              a: 'पूरा किस्तों का शेड्यूल मुद्रा की सबसे छोटी इकाई (जैसे सेंट या पैसा) के पूर्णांकों में बनाया जाता है, ताकि दशमलव की गोलाई से ग़लती न हो। सूत्र से निकली मासिक किस्त सबसे नज़दीकी इकाई तक गोल की जाती है, और हर शेड्यूल की आखिरी किस्त ऐसे मिलाई जाती है कि मूलधन की सारी किस्तों का जोड़ लोन राशि के ठीक बराबर हो। APR उसी पूर्णांकों वाले शेड्यूल पर वर्तमान मूल्य के समीकरण को द्विभाजन से हल करके निकाला जाता है, इतनी सटीकता से कि किसी असली लोन देने वाले के काग़ज़ों में बताया गया APR भी उतना सटीक नहीं होता।',
            },
          ],
        },
        {
          title: 'कई मुद्राओं का सपोर्ट',
          items: [
            {
              q: 'कौन-सी मुद्राएँ शामिल हैं?',
              a: '38 मुद्राएँ शामिल हैं, जिनमें भारतीय रुपया (INR), अमेरिकी डॉलर (USD), यूरो (EUR), ब्रिटिश पाउंड (GBP), स्विस फ़्रैंक (CHF), जापानी येन (JPY), चीनी युआन (CNY), कनाडाई डॉलर (CAD), ऑस्ट्रेलियाई डॉलर (AUD), सिंगापुर डॉलर (SGD), बांग्लादेशी टका (BDT), केन्याई शिलिंग (KES), पश्चिम और मध्य अफ़्रीकी CFA फ़्रैंक (XOF, XAF), और नॉर्डिक, मध्य यूरोपीय, लैटिन अमेरिकी, दक्षिण एशियाई, दक्षिण-पूर्व एशियाई तथा अफ़्रीकी प्रमुख मुद्राएँ हैं। हर मुद्रा अपनी ही परंपरा से दिखाई जाती है। उदाहरण के लिए, INR में भारतीय लाख/करोड़ वाला समूहन (1,23,45,678) होता है और JPY में दशमलव नहीं लिखा जाता।',
            },
            {
              q: 'यहाँ “कई मुद्राओं” का क्या मतलब है?',
              a: 'इसका मतलब है कि कैलकुलेटर इनपुट और नतीजे उसी मुद्रा की परंपरा से लिखता है जो आप चुनते हैं। चिह्न, दशमलव के स्थान और अंकों का समूहन, सब उसी मुद्रा के हिसाब से बदल जाते हैं। गणित वही रहता है: तय दर वाला किस्तों में चुकने वाला लोन एक जैसा ही चलता है, चाहे उसकी इकाई को डॉलर कहें, रुपया या येन। एक ही तुलना में सारे लोन एक ही मुद्रा में रहते हैं, क्योंकि अलग-अलग मुद्राओं की नाममात्र किस्तों की तुलना, ताज़ा विनिमय दर (exchange\u00A0rate) के बिना, भ्रम में डालती है।',
            },
          ],
        },
      ],
    },
    related: {
      heading: 'कुछ भी साइन करने से पहले',
      items: [
        {
          kicker: 'तुलना कैसे करें',
          title: 'लोन की शर्तें समझें',
          desc: 'APR, किस्तों का शेड्यूल, तय बनाम बदलती दर, समय से पहले भुगतान पर जुर्माना: वही बारीक शर्तें तय करती हैं कि किस ऑफ़र की कुल लागत सबसे कम है।',
        },
        {
          kicker: 'उधार लेने से पहले',
          title: 'आपातकालीन कोष',
          desc: 'कई लोग लोन लेने से पहले कुछ पैसे अलग रख लेते हैं, ताकि एक खराब महीने की वजह से किस्त न छूटे।',
        },
        {
          kicker: 'सोचने का तरीक़ा',
          title: 'क़ीमत बढ़ना और घटना',
          desc: 'जब तक आप घर का लोन चुकाते हैं, घर की क़ीमत बढ़ सकती है। कार की आम तौर पर घटती है। एक जैसी मासिक किस्त का मतलब एक जैसा सौदा नहीं।',
        },
        {
          kicker: 'साइन करने के बाद',
          title: 'कर्ज़ से कैसे निकलें',
          desc: 'जो चुकाना है उसे बीच में थककर छोड़ दिए बिना चुकाने का एक व्यावहारिक तरीक़ा।',
        },
        {
          kicker: 'बुनियादी बातें',
          title: 'देनदारी में क्या गिना जाता है',
          desc: 'कुछ बनाने वाले कर्ज़ और घर का पैसा बस बहा देने वाले कर्ज़ के बीच का फ़र्क़।',
        },
      ],
      footerTag: 'कर्ज़ और लोन पर और पढ़ें',
      footerAll: 'या सारे पाठ देखें',
    },
  },
  island: {
    export: {
      tool: 'लोन की तुलना',
      meaning: 'यह दायरा दिखाता है कि शुल्क और जुर्माना जोड़कर ऑफ़र की कुल लागत में कितना फ़र्क है। सबसे कम कुल रकम का मतलब हमेशा सबसे कम मासिक किस्त नहीं होता: लंबी अवधि से किस्त आम तौर पर घटती है और कुल रकम बढ़ती है। आपके लिए क्या ज़्यादा मायने रखता है, यह आपके बजट पर, आप लोन कितने समय तक रखना चाहते हैं इस पर, और उन शर्तों पर निर्भर है जो यह तुलना शामिल नहीं करती।',
      schedulesNote: 'हर ऑफ़र का महीने-दर-महीने का शेड्यूल स्प्रेडशीट में है।',
      scheduleLabel: 'किस्तों का शेड्यूल',
      scheduleText: 'हर ऑफ़र के लिए एक शीट, महीने-दर-महीने, अतिरिक्त मूलधन और एकमुश्त राशि समेत: वही शेड्यूल जिससे चार्ट और कुल रकम बनती हैं।',
      sheets: { summary: 'सारांश' },
      months: 'महीने',
      aprPct: 'APR, %',
      computed: 'गणना हुई',
      monthlyAtStart: 'शुरुआत में मासिक किस्त',
      monthlyAfterChange: 'दर बदलने के बाद मासिक किस्त',
      fromMonth: 'किस महीने से',
      paymentNote: 'किस्त पर टिप्पणी',
      notes: 'टिप्पणियाँ',
      noPaymentChange: 'किस्त नहीं बदलती',
      keptPaid: 'महीना {month} से तय किस्त वही रहती है। लोन महीना {payoffMonth} में चुक जाता है।',
      keptNever: 'महीना {month} से तय किस्त वही रहती है। लोन नहीं चुकता।',
      keptLimit: 'महीना {month} से तय किस्त वही रहती है। {limit} महीनों की गणना सीमा के भीतर लोन नहीं चुकता।',
      balance: 'बची हुई रकम',
    },
    currencies: currenciesHi,
    toolbar: {
      aria: 'लोन की तुलना के काम',
      currencyLabel: 'किस मुद्रा में दिखाना है',
      currencyHelp: 'मुद्रा बदलने से सिर्फ़ शुरुआती उदाहरण की रकमें बदलती हैं। आपके भरे हुए या लिंक से खुले आँकड़े वही रहते हैं।',
      sample: 'नमूना:',
      share: 'इस तुलना का लिंक कॉपी करें',
      shareCopied: 'लिंक कॉपी हो गया',
      shareTitle: 'ऐसा लिंक कॉपी करें जिसमें आपके लोन की सारी जानकारी हो',
      reset: 'रीसेट करें',
      resetSaid: 'अब उदाहरण के ऑफ़र दिख रहे हैं।',
      copiedBar: 'लिंक कॉपी हो गया। इसमें आपके लिखे आँकड़े हैं।',
      shareUrlAria: 'शेयर करने योग्य लिंक का पता',
      shareStatus: 'शेयर करने योग्य लिंक क्लिपबोर्ड पर कॉपी हो गया।',
      copyPrompt: 'यह लिंक कॉपी करें:',
    },
    cardsHeading: 'लोन ऑफ़र',
    example: 'उदाहरण के ऑफ़र। इनकी जगह अपने आँकड़े भरें।',
    link: {
      damagedHeading: 'यह लिंक नहीं खुल सकता',
      damaged: 'तुलना का यह लिंक अधूरा है या बदल गया है। भेजने वाले से पूरा लिंक माँगें, या नई तुलना शुरू करें।',
      startNew: 'नई तुलना शुरू करें',
    },
    phoneTabs: {
      groupAria: 'कौन-सा लोन ऑफ़र दिखाना है',
      tabName: 'लोन ऑफ़र {label}',
      add: 'जोड़ें',
      addAria: 'तुलना के लिए एक और लोन ऑफ़र जोड़ें ({max} में से {n})',
      addCard: 'लोन ऑफ़र जोड़ें',
      addCardHint: 'ज़्यादा से ज़्यादा {max} की तुलना',
    },
    card: {
      badge: 'लोन ऑफ़र {label}',
      removeAria: 'लोन ऑफ़र {label} को तुलना से हटाएँ',
      removeTitle: 'हटाएँ',
      removed: 'लोन ऑफ़र हटा दिया गया।',
      name: 'लोन देने वाले का नाम',
      principal: 'लोन राशि',
      rate: 'सालाना ब्याज दर (%)',
      solveFor: 'क्या निकालना है',
      modeTerm: 'मासिक किस्त',
      modePayment: 'चुकाने के महीने',
      term: 'लोन की अवधि',
      termInMonths: 'अवधि (महीने)',
      monthly: 'मासिक किस्त',
      requiredTitle: 'ज़रूरी',
      foldSet: 'भरा हुआ',
      foldNone: 'कुछ नहीं',
      moreOptions: 'और विकल्प',
      moreOptionsContents: "ब्याज दर का प्रकार, फ़ीस, अतिरिक्त भुगतान",
      statusHybrid: 'पहले तय, फिर बदलती',
      statusFixed: 'तय दर',
      /** The Rate structure row's status when the payment is kept at the rate change. */
      statusHybridKept: 'पहले तय, फिर बदलती। किस्त वही रहती है।',
      /** What the lender does when the rate changes: a new payment, or the same payment over a different term. */
      atChange: {
        label: 'दर बदलने पर',
        term: 'किस्त बदले, अवधि वही रहे',
        payment: 'किस्त वही रहे, अवधि बदले',
        hint: 'किस्त वही रखने पर लोन पहले या बाद में ख़त्म हो सकता है। अगर किस्तें ब्याज भी न चुका पाएँ, तो हो सकता है लोन कभी न चुके।',
      },
      rateStructure: {
        title: 'दर का ढाँचा',
        hint: 'तय, या पहले तय और बाद में बदलती',
      },
      rateTypeAria: 'दर का प्रकार',
      fixed: 'तय',
      hybrid: 'पहले तय, फिर बदलती',
      hybridHint: {
        before: 'पहले तय, फिर बदलती दर वाले लोन के लिए तय अवधि ज़रूरी है। ये फ़ील्ड चालू करने के लिए ऊपर ',
        solveFor: 'क्या निकालना है',
        mid: ' को ',
        modeTerm: 'मासिक किस्त',
        after: ' पर बदल दें।',
      },
      initialFixed: 'शुरुआत की तय अवधि (महीने)',
      initialFixedHelp: 'यह देश के हिसाब से बदलता है: जैसे ब्रिटेन में 24 या 60 महीने (2 या 5 साल) आम हैं, और अमेरिका में 60, 84 या 120 महीने (5, 7 या 10 साल)।',
      subsequentRate: 'बाद की दर (%)',
      subsequentRateHelp:
        'तय अवधि ख़त्म होने के बाद की दर। असली बदलती दर वाले लोन किसी संदर्भ दर के साथ चलते हैं; यह आपका अपना अनुमान है, कोई पूर्वानुमान नहीं।',
      costs: {
        title: 'लागत और शुल्क',
        hint: 'लोन शुल्क, कागज़ी खर्च और डिस्काउंट पॉइंट्स',
      },
      fee: 'लोन शुल्क और कागज़ी खर्च',
      pointsCost: 'डिस्काउंट पॉइंट्स की लागत',
      pointsCostHelp:
        'यह ऊपर के शुल्क में पहले ही जुड़ा है। यहाँ दोबारा भरने पर कैलकुलेटर पॉइंट्स की बराबरी दिखा पाता है।',
      pointsReduction: 'पॉइंट्स से दर में कमी (प्रतिशत अंक)',
      pointsReductionHelp: 'जैसे 0.25 का मतलब है कि पॉइंट्स ने आपकी दर 0.25 प्रतिशत अंक (percentage\u00A0point) घटा दी।',
      prepayments: {
        title: 'समय से पहले भुगतान',
        hint: 'हर महीने कुछ ज़्यादा, या एकमुश्त राशि',
      },
      extra: 'हर महीने अतिरिक्त मूलधन',
      lumps: 'एकमुश्त राशि',
      termYears: 'साल',
      termMonths: 'महीने',
      termHelp: 'साल और महीने आपस में जोड़े जाते हैं। 7 साल के लिए साल में 7 या महीने में 84 भरें। दूसरा खाना खाली करें।',
      wholeYears: 'पूरे साल भरें। साल के हिस्से के लिए महीने वाला खाना इस्तेमाल करें।',
      totalMonths: 'कुल महीने',
      paymentMonth: 'महीने का नंबर',
      paymentAmount: 'भुगतान राशि',
      paymentNumber: 'अतिरिक्त भुगतान',
      paymentYear: 'साल',
      paymentMonthError: '1 से 1,200 तक का पूरा महीना भरें।',
      paymentAmountError: 'शून्य से ज़्यादा राशि भरें।',
      addPayment: 'भुगतान जोड़ें',
      removePayment: 'भुगतान हटाएँ',
      undoPayment: 'हटाया गया भुगतान वापस लाएँ',
      lumpsHelp: 'लोन शुरू होने से गिनकर महीने का नंबर और भुगतान की राशि भरें। एक ही महीने के भुगतान जोड़ दिए जाते हैं।',
      penalty: {
        title: 'समय से पहले भुगतान पर जुर्माना',
        hint: 'कुछ लोन जल्दी चुका देने पर शुल्क लगाते हैं',
      },
      penaltyPct: 'जुर्माना (बकाए का प्रतिशत)',
      penaltyUntil: 'जुर्माना किस महीने तक लागू है',
      penaltyUntilHelp:
        'जुर्माना न हो तो 0 छोड़ दें। यह तभी लगता है जब लोन इस महीने या इससे पहले पूरा चुक जाए, रीफ़ाइनेंस वाले हिस्से में उसे रीफ़ाइनेंस करने पर भी।',
    },
    results: {
      monthly: 'मासिक',
      monthlyExtra: '{base} + {extra} अतिरिक्त',
      monthlyFirst: 'महीना 1 से {lastMonth} तक',
      monthlyFrom: 'महीना {month} से',
      monthlyLast: 'महीना {month}, आख़िरी किस्त',
      monthlyLaterNote: 'बाद की किस्त आपकी भरी हुई दर पर बनी है, यह कोई पूर्वानुमान नहीं है।',
      monthlyIncludesExtra: 'हर महीने {extra} अतिरिक्त शामिल',
      paidOffBeforeChange: 'दर बदलने से पहले, महीना {payoffMonth} में चुक गया',
      // The payment is kept at the rate change: when the loan ends, or that it does not. {n}, {term} and {limit} are counts of months as the tool writes them; where those end in a full stop (Spanish, Czech), the sentence does not add its own.
      keptNote: 'दर बदलने के बाद भी किस्त वही रहती है।',
      announceOne: 'मासिक किस्त {monthly}। कुल चुकाया {total}।',
      payoff: 'कब चुकेगा',
      payoffMonth: 'महीना {month}',
      payoffLater: 'भरी हुई {term} की अवधि से {n} बाद।',
      payoffEarlier: 'भरी हुई {term} की अवधि से {n} पहले।',
      payoffOnTerm: 'भरी हुई {term} की अवधि के बराबर।',
      notPaidOff: 'नहीं चुकता',
      notPaidLess: 'महीना {month} से किस्त महीने के ब्याज से कम है। बकाया बढ़ता जाता है।',
      notPaidEqual: 'महीना {month} से किस्त सिर्फ़ महीने का ब्याज चुकाती है। बकाया घटता नहीं।',
      beyondLimit: 'गणना की सीमा से आगे',
      beyondLimitNote: 'लोन {limit} में नहीं चुकता। वह कब चुकेगा और कुल रकम कितनी होगी, यह निकाला नहीं गया।',
      noFiniteTotal: 'कोई सीमित कुल नहीं',
      notAvailable: 'उपलब्ध नहीं',
      apr: 'APR',
      aprNa: 'लागू नहीं',
      /** Under a card's APR: the basis the figure is on. */
      aprBasis: 'आपकी दर वाले हिसाब से ही',
      /** Under the side-by-side table, folded: why a lender's document can show a higher figure. */
      aprDocs: 'यूरोपीय संघ, ब्रिटेन और कुछ दूसरे देशों के लोन के काग़ज़ों में हर महीने के ब्याज पर चक्रवृद्धि (compounding) जोड़ी जाती है, इसलिए उसी लोन के लिए उन पर लिखा सालाना आँकड़ा (APRC, RPSN, TAE) यहाँ के APR से ऊँचा होता है। दर जितनी ऊँची, फ़र्क उतना बड़ा: यहाँ का 6.50% वहाँ 6.70% होता है, और 20% वहाँ 21.94%।',
      aprDocsSummary: 'आपके लोन के काग़ज़ों में दर ज़्यादा क्यों दिख सकती है',
      aprFees: 'शुल्क जुड़ा हुआ',
      aprNoFees: 'कोई शुल्क नहीं',
      aprWithheld: 'सिर्फ़ ज़रूरी किस्तों से लोन नहीं चुकता',
      totalPaid: 'कुल चुकाया',
      showDetails: 'पूरा हिसाब देखें',
      timeToPayoff: 'चुकाने का समय',
      paymentsOne: '{n} किस्त',
      paymentsMany: '{n} किस्तें',
      paymentsFew: '{n} किस्तें',
      totalInterest: 'कुल ब्याज',
      fees: 'शुल्क',
      penalty: 'समय से पहले भुगतान पर जुर्माना',
      penaltyHint: 'यह इसलिए लगा कि लोन जुर्माने की अवधि के भीतर चुक गया',
      breakEven: 'पॉइंट्स की बराबरी',
      never: 'कभी नहीं',
      breakEvenSaves: 'पूरी अवधि में {amount} की बचत',
      breakEvenCosts: 'पूरी अवधि में {amount} ज़्यादा लगते हैं: पॉइंट्स की लागत निकलने से पहले ही लोन ख़त्म हो जाता है',
      breakEvenNever: 'पॉइंट्स मासिक किस्त इतनी नहीं घटाते कि लागत निकल जाए',
    },
    delta: {
      heading: 'साथ-साथ',
      empty: 'तुलना देखने के लिए कम से कम दो लोन ऑफ़र के सही आँकड़े भरें।',
      sameBefore: 'सभी लोन ऑफ़र की कुल लागत एक ही निकलती है: ',
      sameAfter: '।',
      rangeBefore: 'नीचे दिए लोन ऑफ़र में कुल लागत ',
      rangeTo: ' से ',
      rangeAcross: ' तक है: यानी ',
      rangeAfter: ' का फ़र्क़।',
      metricAria: 'मापदंड',
      /** Accessible name of the phone table's key of letters and offer names. */
      keyAria: 'ऑफ़र',
      monthlyPayment: 'मासिक किस्त',
      monthsToPayoff: 'चुकाने का समय',
      /** Under the side-by-side table. */
      aprNote: 'इस तालिका का APR आपकी दर वाले हिसाब से ही है।',
      aprInclFees: 'APR (शुल्क समेत)',
      totalInterest: 'कुल ब्याज',
      totalPaid: 'कुल चुकाया',
      diffRow: 'सबसे कम कुल लागत से फ़र्क़',
      notComparable: 'तुलना संभव नहीं',
      noRange: 'इनमें से दो से कम ऑफ़र चुकते हैं, इसलिए कुल रकमों की तुलना के लिए कोई दायरा नहीं है।',
      fix: 'लोन ऑफ़र की तुलना देखने के लिए चिह्नित खाने ठीक करें।',
      baseline: 'आधार',
      baselineAria: 'आधार (सबसे कम कुल लागत)',
    },
    tabs: {
      aria: 'विश्लेषण',
      listAria: 'विश्लेषण के नज़रिए',
      charts: {
        label: 'चार्ट',
        hint: 'समय के साथ बकाया, और हर किस्त का बँटवारा',
      },
      horizon: {
        label: 'जल्दी बेचने पर',
        hint: 'जल्दी बेचने या रीफ़ाइनेंस करने पर आप कहाँ होंगे',
      },
      refi: {
        label: 'रीफ़ाइनेंस',
        hint: 'जारी रखने और रीफ़ाइनेंस की तुलना, बराबरी के समय के साथ',
      },
      how: {
        label: 'यह कैसे काम करता है',
        hint: 'सूत्र और तरीक़ा',
      },
    },
    charts: {
      balanceHeading: 'समय के साथ बकाया',
      balanceLead:
        'हर लकीर एक लोन ऑफ़र का बकाया है, महीने दर महीने। अक्ष पर लगी बिंदी बताती है कि वह कब चुक गया।',
      splitHeading: 'हर किस्त कहाँ जाती है',
      splitLead:
        'हर महीने किस्त एक ही है। शुरुआत में उसका लगभग पूरा हिस्सा ब्याज होता है; आखिर में लगभग पूरा मूलधन।',
      vendorLabel: 'लोन ऑफ़र',
      autoOption: 'अपने आप (सबसे कम कुल लागत)',
      incomplete: ' (अधूरा)',
      splitEmpty:
        'ऊपर सही आँकड़े भरें, ताकि दिख सके कि हर किस्त ब्याज और मूलधन में कैसे बँटती है।',
      caption: {
        before: 'दिखाया गया है: ',
        afterName: ' का अनुबंध के हिसाब से किस्तों का शेड्यूल',
        noExtras: ' (वैकल्पिक अतिरिक्त मूलधन के बिना; APR जैसा नज़रिया)',
        /** Term-free: true of a five-year loan and of a thirty-year one. */
        extra: '। लोन की शुरुआत में किया गया अतिरिक्त भुगतान उस रकम पर बाक़ी सभी सालों का ब्याज रोक देता है; आख़िर के क़रीब वही भुगतान कुछ ही महीनों का ब्याज बचाता है।',
      },
    },
    balance: {
      empty: 'ऊपर सही आँकड़े भरें, ताकि चुकौती का चार्ट दिख सके।',
      ariaPrefix: 'समय के साथ लोन का बकाया। ',
      seriesLine: '{name}: शुरुआत {amount} से, चुकने में लगा समय: {months}।',
      start: 'शुरुआत',
      year: 'साल {y}',
      month: 'महीना {m}',
      yearMonth: 'साल {y}, महीना {m}',
      paidOff: 'चुक गया, {interest} ब्याज',
      left: '{balance} बाकी, {interest} ब्याज',
      legendNote: 'चुकने का समय: {months}',
      legendNotPaid: 'नहीं चुकता',
      legendBeyond: 'गणना की सीमा से आगे',
      seriesLineNotPaid: '{name}: शुरुआत {amount} से, नहीं चुकता।',
      seriesLineBeyond: '{name}: शुरुआत {amount} से, चुकना गणना की सीमा से आगे।',
      shownThrough: 'बकाया महीना {month} तक दिखाया गया है।',
      swipe: 'पूरा चार्ट देखने के लिए साइड में स्वाइप करें →',
      /** The slider and the four step buttons under the chart (#950). */
      sliderLabel: 'साल',
      previousYear: 'पिछला साल',
      previousMonth: 'पिछला महीना',
      nextMonth: 'अगला महीना',
      nextYear: 'अगला साल',
      groupAria:
        'बकाए का चार्ट। हर साल का आँकड़ा पढ़ने के लिए बाएँ और दाएँ तीर की कुंजियाँ इस्तेमाल करें, और एक-एक महीने के लिए Shift दबाएँ।',
      title: 'समय के साथ लोन का बकाया',
      axisYears: 'साल',
      hint: 'चार्ट पर पॉइंटर ले जाएँ, उस पर टैप करें, या तीर की कुंजियों से किसी भी साल का बकाया पढ़ें।',
      tableCaption: 'समय के साथ लोन का बकाया, महीने-महीने के नमूनों में',
    },
    split: {
      ariaPrefix: '{vendor} की हर मासिक किस्त कहाँ जाती है। ',
      ariaRow: '{when}: ब्याज {interest} ({pct}%), मूलधन {principal}।',
      title: 'हर किस्त कहाँ जाती है',
      eyebrowInterest: 'ब्याज',
      eyebrowPrincipal: 'मूलधन',
      footnote: 'किस्त हर महीने एक ही, बँटवारा बदलता रहता है',
      tableCaption: '{vendor} के ब्याज और मूलधन का बँटवारा, पूरे लोन से लिए नमूनों में',
    },
    words: {
      month: 'महीना',
      payment: 'किस्त',
      interest: 'ब्याज',
      principal: 'मूलधन',
    },
    how: {
      heading: 'तुलना कैसे होती है',
      intro:
        'हर लोन ऑफ़र के लिए कैलकुलेटर किस्तों में पूरा चुकने वाले लोन के मानक सूत्र से पूरा किस्तों का शेड्यूल बनाता है:',
      symbols: {
        p: ' लोन का मूलधन है, ',
        r: ' मासिक ब्याज दर है (सालाना दर ÷ 12), और ',
        n: ' मासिक किस्तों की संख्या है।',
      },
      monthly:
        'हर महीने का ब्याज उस समय के बकाए पर लगता है, किस्त ब्याज और मूलधन में बँटती है, और बकाया घट जाता है। किस्तों का शेड्यूल मुद्रा की सबसे छोटी इकाई तक निकाला जाता है, जैसे पैसा या सेंट। कई लोन देने वाले ब्याज दिन के हिसाब से निकालते हैं, इसलिए स्टेटमेंट पर ब्याज हर महीने की लंबाई के साथ थोड़ा बदलता है; यह कैलकुलेटर हर महीने सालाना दर का बारहवाँ हिस्सा लगाता है, इसलिए इसके आँकड़े लोन देने वाले के आँकड़ों से थोड़े अलग हो सकते हैं।',
      apr: {
        strong: 'APR',
        rest: ' लोन शुल्क और कागज़ी खर्च को दर में इस तरह जोड़ता है: शुल्क को उस राशि से पहले ही काटा हुआ मानता है जो आपको असल में मिलती है, और फिर वह मासिक दर निकालता है जिस पर अनुबंध की किस्तों का वर्तमान मूल्य उस शुद्ध राशि के बराबर हो जाए। यहाँ का सालाना आँकड़ा यही मासिक दर × 12 है, आपकी भरी हुई दर के ही आधार पर; यूरोपीय संघ, ब्रिटेन और कुछ दूसरे देशों के काग़ज़ों में इस पर साल भर की चक्रवृद्धि जोड़ी जाती है, इसलिए उनका आँकड़ा ऊँचा होता है।',
      },
      hybrid: {
        strong: 'पहले तय, फिर बदलती दर वाले लोन',
        rest: ' तय अवधि तक शुरुआती दर इस्तेमाल करते हैं, और फिर दर बदलने वाले महीने पर किस्त नए सिरे से निकालते हैं, ताकि लोन बाद की दर पर भी मूल अवधि के भीतर ही चुक जाए।',
      },
      lumps: {
        strong: 'एकमुश्त राशि',
        rest: ' आम मासिक किस्त के बाद सीधे मूलधन घटाती है, इसलिए उसी महीने उस पर ब्याज नहीं बनता।',
      },
      penalties: {
        strong: 'समय से पहले भुगतान पर जुर्माना',
        rest: ' तभी लगता है जब लोन जुर्माने की अवधि के आखिरी महीने या उससे पहले पूरा चुक जाए: अतिरिक्त किस्तों से, एकमुश्त राशि से, या रीफ़ाइनेंस वाले हिस्से में उसे रीफ़ाइनेंस करने से।',
      },
      note: 'सब कुछ आपके ब्राउज़र में चलता है, और आपका टाइप किया कुछ भी कहीं नहीं भेजा जाता। हर भरा हुआ आँकड़ा एक पते में बदलकर किसी और को देने के लिए “इस तुलना का लिंक कॉपी करें” बटन इस्तेमाल करें।',
    },
    horizon: {
      heading: 'अगर मैं बेचूँ या रीफ़ाइनेंस करूँ...',
      lead: 'महीने 36 पर और महीने 360 पर लोन बहुत अलग दिखते हैं। हर पंक्ति बताती है कि उस तारीख़ तक उधार लेने वाला असल में कहाँ खड़ा है।',
      label: 'हॉराइज़न: ',
      inputAria: 'हॉराइज़न महीनों में (टेक्स्ट)',
      required: 'हॉराइज़न महीनों में भरें, 1 या उससे ज़्यादा।',
      empty: 'हॉराइज़न के आँकड़े देखने के लिए सही इनपुट भरें।',
      principalRepaid: 'चुकाया गया मूलधन',
      interestPaid: 'दिया गया ब्याज',
      balanceRemaining: 'बची हुई रकम',
      totalCashOut: 'कुल खर्च हुई नकदी',
    },
    refi: {
      heading: 'रीफ़ाइनेंस परिदृश्य',
      lead: 'किसी लोन को चलाते रहने और आगे किसी महीने उसका रीफ़ाइनेंस कराने की तुलना करें। यह तब काम आता है जब दरें गिर जाएँ, या आप किसी लोन की दर बदलने से पहले उसे चुका देने की सोच रहे हों।',
      whichLoan: 'किस लोन का रीफ़ाइनेंस?',
      required: 'रीफ़ाइनेंस का महीना, नई दर और नई अवधि भरें।',
      requiredMonth: 'रीफ़ाइनेंस का महीना भरें।',
      requiredRate: 'नई दर भरें।',
      requiredTerm: 'नई अवधि महीनों में भरें।',
      atMonth: 'किस महीने में रीफ़ाइनेंस',
      newRate: 'नई दर (%)',
      newTerm: 'नई अवधि (महीने)',
      newFee: 'नया कागज़ी खर्च',
      rollFee: 'कागज़ी खर्च नए मूलधन में जोड़ दें',
      empty: 'बचत देखने के लिए कोई सही लोन ऑफ़र चुनें और रीफ़ाइनेंस का महीना, दर तथा अवधि भरें।',
      keepTotal: 'पुराना लोन चलाते रहें: कुल',
      refiTotal: 'रीफ़ाइनेंस: कुल चुकाया (रीफ़ाइनेंस तक पुराना लोन, फिर नया लोन)',
      saves: 'रीफ़ाइनेंस से बचत',
      costsMore: 'रीफ़ाइनेंस में ज़्यादा खर्च',
      breakEven: 'रीफ़ाइनेंस के बाद बराबरी का समय',
      announceSaves: 'रीफ़ाइनेंस से कुल बचत: {amount}। बराबरी का समय: {time}।',
      announceCosts: 'रीफ़ाइनेंस में कुल ज़्यादा खर्च: {amount}। बराबरी का समय: {time}।',
      announcePenalty: 'इसमें जल्दी चुकाने का जुर्माना {amount} शामिल है।',
      breakEvenHint: 'कम देय किस्तों से रीफ़ाइनेंस का नकद खर्च निकलने में कितना समय लगता है: रीफ़ाइनेंस के समय चुकाया गया कागज़ी खर्च और जल्दी चुकाने का जुर्माना, अगर हो। अतिरिक्त भुगतान इसमें नहीं गिने जाते।',
      breakEvenLongerTerm: 'नई अवधि लंबी हो तो किस्त घटती है, पर आख़िर में और किस्तें जुड़ जाती हैं, इसलिए रीफ़ाइनेंस का खर्च निकल आने पर भी कुल खर्च ज़्यादा हो सकता है: ऊपर के कुल आँकड़े बताते हैं कि यहाँ क्या हुआ है।',
      breakEvenNever: 'देय किस्तों से रीफ़ाइनेंस का खर्च कभी नहीं निकलता',
      penalty: 'पुराने लोन पर जल्दी चुकाने का जुर्माना',
      penaltyHint: 'रीफ़ाइनेंस से पुराना लोन समय से पहले चुक जाता है। यह रीफ़ाइनेंस के कुल में शामिल है।',
      extrasCarried: 'इस तुलना में भरा गया अतिरिक्त मूलधन और एकमुश्त राशियाँ नए लोन पर भी जारी रहती हैं, जैसे पुराने लोन पर।',
      fromFirstMonth: 'पहले महीने से',
      fromFirstMonthHint: 'रीफ़ाइनेंस के लिए कुछ नहीं चुकाना पड़ता, और देय किस्त तुरंत कम हो जाती है।',
      nothingToRecoup: 'निकालने के लिए कोई खर्च नहीं',
      nothingToRecoupHint: 'रीफ़ाइनेंस के लिए कुछ नहीं चुकाना पड़ता, और देय किस्त कम नहीं है।',
      breakEvenBalanceHint: 'बड़े बकाए को गिनते हुए: कागज़ी खर्च नए लोन में जुड़ा है, इसलिए यह वह समय है जब किस्तों में हुई बचत नए लोन पर बचे अतिरिक्त बकाए और जल्दी चुकाने के जुर्माने (अगर हो) से ज़्यादा हो जाती है। अतिरिक्त भुगतान इसमें नहीं गिने जाते।',
      breakEvenBalanceLongerTerm: 'नई अवधि लंबी हो तो मौजूदा लोन के ख़त्म होने के समय के बाद भी ब्याज लगता रहता है, इसलिए यहाँ रीफ़ाइनेंस का खर्च निकल आने पर भी कुल खर्च ज़्यादा हो सकता है: ऊपर के कुल आँकड़े बताते हैं कि यहाँ क्या हुआ है।',
      breakEvenBalanceNever: 'किस्तों में हुई बचत नए लोन पर बचे अतिरिक्त बकाए से कभी ज़्यादा नहीं होती',
    },
    disclaimer: {
      summary: 'क्या माना गया है और क्या शामिल नहीं',
      items: [
        'गणना में ब्याज का हर महीने जुड़ना (चक्रवृद्धि) और भुगतान समय पर होना माना गया है।',
        'APR आपकी भरी हुई दर वाले आधार पर ही बताया जाता है (मासिक दर × 12) और अनुबंध वाले शेड्यूल पर निकाला जाता है (अपनी मर्ज़ी के अतिरिक्त भुगतान के बिना)। इसमें लोन शुल्क और कागज़ी खर्च को उधार की असली लागत में जोड़ा जाता है।',
        'लोन के काग़ज़ों में बताए जाने वाले आधिकारिक APR/APRC में और कौन-सी लागतें (अनिवार्य बीमा, खाते से जुड़े प्रोडक्ट, कर) शामिल करनी होंगी, यह हर अधिकार क्षेत्र में अलग है।',
        'एक बार की लागत शुल्क वाले फ़ील्ड में जोड़ी जा सकती है। हर महीने चुकाई जाने वाली लागत इस हिसाब में शामिल नहीं है, और उसका पूरी अवधि का कुल शुल्क के रूप में जोड़ने पर APR असल से ज़्यादा दिखता है।',
        'कनाडा के तय दर वाले मॉर्गेज आम तौर पर छमाही चक्रवृद्धि के साथ बताए जाते हैं (कनाडा का Interest Act सालाना या छमाही की इजाज़त देता है), और ब्राज़ील के तथा ब्रिटेन के कुछ प्रोडक्ट चक्रवृद्धि के दूसरे तरीक़े अपनाते हैं। ऐसे प्रोडक्ट पर यहाँ के मासिक चक्रवृद्धि वाले आँकड़े थोड़े अलग होंगे।',
        'असली बदलती दर वाले लोन किसी इंडेक्स और मार्जिन के हिसाब से चलते हैं और उनमें दर की ऊपरी सीमाएँ हो सकती हैं, जिन्हें यह कैलकुलेटर लागू नहीं करता। आपकी भरी हुई बाद की दर आपका अपना “अगर ऐसा हो” वाला आँकड़ा है।',
        'दर बदलने पर यह कैलकुलेटर किस्त नए सिरे से निकालता है ताकि लोन अपनी मूल अवधि पर ही ख़त्म हो, जब तक आप “किस्त वही रहे, अवधि बदले” न चुनें। कुछ लोन देने वाले, अक्सर भारत में बदलती दर वाले होम लोन में, किस्त वही रखते हैं और उसकी जगह महीनों की संख्या बदलते हैं, जिससे कुल ब्याज बदल जाता है।',
        'असली बदलती दर कई बार भी बदल सकती है। यहाँ एक ही बदलाव दिखता है।',
        'संपत्ति कर, इमारत या सोसाइटी के सेवा शुल्क, घर का बीमा, और आपके अधिकार क्षेत्र में लोन के ब्याज पर कर के नियम इस हिसाब में शामिल नहीं हैं।',
        'ये आँकड़े आपकी भरी हुई संख्याओं से निकले अनुमान हैं। लोन देने वाले के अपने ऑफ़र दस्तावेज़ में दिए आँकड़े ही मान्य होते हैं।',
      ],
    },
    months: {
      na: 'लागू नहीं',
      one: '1 महीना',
      some: '{m} महीने',
      year: '1 साल',
      years: '{y} साल',
      yearsAndMonth: '{years} 1 महीना',
      yearsSome: '{years} {m} महीने',
    },
    engine: {
      errors: {
        principal: 'मूलधन शून्य से ज़्यादा होना चाहिए।',
        payment: 'मासिक किस्त शून्य से ज़्यादा होनी चाहिए।',
        belowInterest:
          'मासिक किस्त इतनी कम है कि लोन कभी चुक ही नहीं सकता; वह पहले महीने का ब्याज भी पूरा नहीं भरती।',
        notAmortizing:
          'लोन {months} महीनों में नहीं चुक पाता। मासिक किस्त बढ़ाएँ।',
        term: 'अवधि कम से कम एक महीने की होनी चाहिए।',
        amount: 'शून्य से ज़्यादा लोन राशि भरें।',
        amountUnreadable: 'लोन राशि पढ़ी नहीं जा सकी। सिर्फ़ अंक लिखें, जैसे 250000।',
        paymentUnreadable: 'मासिक किस्त पढ़ी नहीं जा सकी। सिर्फ़ अंक लिखें, जैसे 1500।',
        amountMax: 'यह लोन राशि इस टूल के लिए बहुत बड़ी है। छोटी राशि भरें।',
        tooSmall: 'इस अवधि के लिए लोन बहुत छोटा है। बड़ी राशि या छोटी अवधि भरें।',
        interestOnly: 'इस राशि, ब्याज दर और अवधि पर मासिक किस्त सिर्फ़ ब्याज भर पाती है, इसलिए लोन कभी नहीं चुकता। कम ब्याज दर, छोटी अवधि या बड़ी राशि भरें।',
        rate: 'ब्याज दर शून्य या उससे ज़्यादा भरें।',
        initialFixed: 'शुरुआत की तय अवधि पूरे महीनों में होती है, 1 महीने या उससे ज़्यादा। इसे ठीक करें, या “दर का ढाँचा” में “तय” चुनें।',
        termMin: 'कम से कम एक महीने की अवधि भरें।',
        termMax: 'अवधि {months} महीनों से ज़्यादा नहीं हो सकती।',
        paymentEnter: 'शून्य से ज़्यादा मासिक किस्त भरें।',
        hybridMode: 'पहले तय, फिर बदलती दर वाले लोन के लिए तय अवधि चाहिए: “क्या निकालना है” में “मासिक किस्त” चुनें।',
        refiOriginal: 'पुराना लोन सही नहीं है; रीफ़ाइनेंस की गणना नहीं हो सकती।',
        optionalUnreadable: 'वैकल्पिक बॉक्सों में से एक पढ़ा नहीं जा सका। सिर्फ़ अंक लिखें, या बॉक्स खाली कर दें।',
        /** The points cost is larger than the fee it is part of. Never quotes what was typed. */
        pointsAboveFee: 'पॉइंट्स की लागत ऊपर के शुल्क से ज़्यादा है। शुल्क में पॉइंट्स शामिल होते हैं, इसलिए वह इससे कम नहीं हो सकता। बड़ा शुल्क या पॉइंट्स की कम लागत भरें।',
        rateChangeIncomplete: 'इस लोन ऑफ़र की दर पहले तय, फिर बदलती है, इसलिए इसमें शुरुआत की तय अवधि (कम से कम एक महीना) और बाद की दर, दोनों चाहिए। जो छूटा है उसे भरें, या “दर का ढाँचा” में “तय” चुनें।',
        lumpMonth: 'हर अतिरिक्त भुगतान के लिए 1 से 1,200 तक का पूरा महीना भरें।',
        termWhole: 'अवधि पूरे महीनों में होती है, जैसे 360। इसे ठीक करें।',
        penaltyMonth: 'जुर्माना जिस महीने तक लागू है, वह पूरा महीना होता है, जैसे 36। इसे ठीक करें, या बॉक्स खाली कर दें।',
        refiMonth: 'रीफ़ाइनेंस का महीना कम से कम 1 होना चाहिए।',
        refiMonthEnd: 'रीफ़ाइनेंस का महीना पुराने लोन के ख़त्म होने से पहले होना चाहिए।',
        refiRate: 'नई दर शून्य या उससे ज़्यादा होनी चाहिए।',
        refiTerm: 'नई अवधि कम से कम 1 महीने की होनी चाहिए।',
        refiBalance: 'रीफ़ाइनेंस वाले महीने में पुराने लोन का कोई बकाया नहीं बचता।',
        newLoan: 'नया लोन सही नहीं है।',
      },
      warnings: {
        precision:
          'भीतरी सटीकता की जाँच: मूलधन की किस्तों का जोड़ {sum} है, जबकि {expected} होना चाहिए। कृपया इसकी सूचना दें।',
        subsequentRate:
          'शुरुआती तय अवधि के बाद की दर इतनी ऊँची है कि नए सिरे से निकाली गई किस्त मुश्किल से ब्याज निकालती है।',
        rateNeverChanges: 'इस अवधि के भीतर दर नहीं बदलती, इसलिए बाद की दर इस्तेमाल नहीं होती।',
        lumpUnused: 'यह लोन महीना {payoffMonth} में चुक जाता है, महीना {month} की एकमुश्त राशि चुकाए जाने से पहले ही, इसलिए वह इस्तेमाल नहीं होती।',
        lumpsUnused: 'यह लोन महीना {payoffMonth} में चुक जाता है, महीना {month} से आगे की एकमुश्त राशियाँ चुकाए जाने से पहले ही, इसलिए वे इस्तेमाल नहीं होतीं।',
        lumpPartUsed: 'महीना {month} की एकमुश्त राशि उस समय के बकाया से ज़्यादा है, इसलिए उसका एक हिस्सा ही इस्तेमाल होता है।',
        lumpsPartUsed: 'महीना {month} की एकमुश्त राशियाँ उस समय के बकाया से ज़्यादा हैं, इसलिए उनका एक हिस्सा ही इस्तेमाल होता है।',
        aprNever: 'यहाँ APR नहीं दिखाया गया: सिर्फ़ ज़रूरी किस्त से यह लोन कभी नहीं चुकता, क्योंकि वह पहले महीने के ब्याज से ज़्यादा नहीं है। आप जो उसके ऊपर से चुकाते हैं, उससे लोन चुक जाता है, पर APR सिर्फ़ उन किस्तों पर निकाला जाता है जो अनुबंध में ज़रूरी हैं।',
        aprAfterChange: 'यहाँ APR नहीं दिखाया गया: दर बदलने के बाद ज़रूरी किस्त ब्याज से ज़्यादा नहीं है, इसलिए अकेले उससे यह लोन कभी नहीं चुकता। आप जो उसके ऊपर से चुकाते हैं, उससे लोन चुक जाता है, पर APR सिर्फ़ उन किस्तों पर निकाला जाता है जो अनुबंध में ज़रूरी हैं।',
        aprLimit: 'यहाँ APR नहीं दिखाया गया: सिर्फ़ ज़रूरी किस्तों से यह लोन 1,200 महीनों में नहीं चुकता, जो इस कैलकुलेटर की सबसे लंबी गिनती है। आप जो उनके ऊपर से चुकाते हैं, उससे लोन चुक जाता है, पर APR सिर्फ़ उन किस्तों पर निकाला जाता है जो अनुबंध में ज़रूरी हैं।',
        lastPayment: 'महीना {month} की आखिरी किस्त मासिक किस्त के दोगुने से ज़्यादा है। मासिक किस्त और हर महीने का ब्याज मुद्रा की सबसे छोटी इकाई तक गोल किए जाते हैं, इसलिए हर महीने थोड़ी-सी रकम बकाया रह सकती है। लंबी अवधि में यह जुड़ती जाती है, उस पर जो भी ब्याज लगे उसके साथ, और आखिरी किस्त इसे चुका देती है। लोन देने वाला गोलाई अलग तरह से कर सकता है, इसलिए अनुबंध की आखिरी किस्त अलग हो सकती है।',
      },
    },
  },
};

/**
 * The Spanish edition. Same shape and the same figures as the other two.
 *
 * The words follow `docs/i18n/es-glossary.md`, "The free tools": cuota
 * mensual, cantidad del préstamo, tasa de interés anual, plazo, tabla de
 * amortización, saldo pendiente, capital, comisión de apertura y gastos
 * iniciales, puntos de descuento, punto de equilibrio, pago anticipado,
 * refinanciar. A "vendor" is the lender, `entidad financiera`, shortened to
 * `entidad` on the cards. Lump sums are `pagos extraordinarios`.
 *
 * `APR` and `ARM` stay Latin, as in every language; APR is glossed once as
 * the tasa de porcentaje anual (not *tasa anual equivalente*, which is what
 * TAE stands for), and the EU APRC is called the TAE, its name in the
 * directive's Spanish text. The tool's figure is on the same basis as the rate
 * typed; the label stays APR, and the copy names TAE for the compounded one. The months use `a.` for años so that one
 * form serves 1 and many years, as `yr` does in English.
 */
export const loanComparisonEs: typeof loanComparisonEn = {
  meta: {
    title: 'Comparador de préstamos: lado a lado y multimoneda | nidhi',
    description:
      'Comparador de préstamos gratuito: de dos a cinco ofertas lado a lado, con cuota mensual, plazo, intereses totales, APR y costo total. En varias monedas.',
  },
  schema: {
    name: 'Comparador de préstamos de nidhi',
    alternateNames: [
      'Calculadora de comparación de préstamos de nidhi',
      'Calculadora para comparar préstamos de nidhi',
      'Calculadora de préstamos de nidhi',
      'Comparador de préstamos en varias monedas de nidhi',
      'Calculadora de préstamos en varias monedas de nidhi',
      'Comparación de préstamos lado a lado de nidhi',
    ],
    operatingSystem: 'Cualquiera (navegador web)',
    browserRequirements: 'Requiere JavaScript. Navegador moderno.',
    featureList: [
      'Compara de 2 a 5 ofertas de préstamo lado a lado',
      'APR (tasa de porcentaje anual) de cada oferta, que incorpora las comisiones en una sola tasa comparable',
      'Gráfico del reparto entre intereses y capital de cada préstamo, que muestra adónde va cada cuota durante toda la vida del préstamo',
      'Compatible con 38 monedas, entre ellas USD, EUR, GBP, CHF, JPY, INR, CNY, CAD, AUD, SGD',
      'Calcula la cuota mensual a partir de un plazo fijo, o el tiempo hasta liquidar el préstamo a partir de una cuota fija',
      'Incluye la comisión de apertura y los pagos extra al capital cada mes',
      'Modo avanzado: préstamos de tasa fija y luego variable, con la cuota recalculada cuando cambia la tasa, punto de equilibrio de los puntos de descuento, pagos extraordinarios y penalización por pago anticipado',
      'Análisis por horizonte («si vendo en el mes N») con el capital devuelto, los intereses pagados, el saldo pendiente y el desembolso total de cada oferta',
      'Escenario de refinanciación que compara «mantener» y «refinanciar» con gastos iniciales y punto de equilibrio',
      'Tabla de amortización exacta hasta la unidad monetaria más pequeña (como el céntimo o el centavo), calculada con números enteros',
      'Enlace para compartir cualquier comparación, con todos los campos avanzados',
    ],
  },
  page: {
    useCases: [
      "Comparar la oferta de un banco con la financiación de un concesionario por el costo total, no solo por la cuota mensual.",
      "Ver cuánto costaría o ahorraría refinanciar frente a mantener el préstamo que tienes, con los gastos de cierre y cualquier penalización por amortización anticipada incluidos.",
      "Ver cuánto ahorraría un pago extra cada mes y cuánto antes terminaría el préstamo.",
    ],
    plannerPoints: [
      "El préstamo que elijas estará junto a tus otras deudas, al lado de lo que tienes.",
      "Mostrará qué supone para tus ahorros y tu jubilación comprar una vivienda con hipoteca.",
    ],
    breadcrumb: {
      home: 'Inicio',
      freeTools: 'Herramientas gratuitas',
      this: 'Comparador de préstamos',
    },
    title: {
      lead: 'Comparador de préstamos',
      wide: ': compara ofertas de préstamo lado a lado',
    },
    lead: {
      before:
        'Escribe de dos a cinco ofertas de préstamo. Consulta la cuota mensual, el tiempo hasta liquidar, el total pagado y el APR: la cifra única de costo que incorpora la comisión a la tasa.',
      wide: 'Observa cómo se reparte cada cuota entre intereses y capital.',
      after: 'Todo funciona en tu navegador; nada de lo que escribes se envía a ninguna parte.',
    },
    faq: {
      heading: 'Preguntas frecuentes',
      groups: [
        {
          title: 'Cómo empezar',
          items: [
            {
              q: '¿Cómo funciona este comparador de préstamos?',
              a: 'Para comparar de dos a cinco ofertas lado a lado, escribe la cantidad del préstamo de cada entidad financiera, la tasa de interés anual y el plazo en años y meses o la cuota mensual. La calculadora construye la tabla de amortización completa de cada préstamo y muestra la cuota mensual, el total de meses hasta liquidar, los intereses totales, el APR (que incorpora la comisión a la tasa) y el total pagado.',
            },
            {
              q: '¿Qué tipos de préstamos puedo comparar?',
              a: 'Hipotecas, préstamos para vehículos, préstamos personales y préstamos de estudios con planes de pago estándar. La calculadora admite préstamos a tasa fija y préstamos de tasa fija y luego variable, en los que una tasa fija inicial va seguida de otra tasa distinta. No modela periodos en los que solo se pagan intereses ni pagos finales abultados (cuota balón).',
            },
            {
              q: '¿Cuántos préstamos puedo comparar a la vez?',
              a: 'De dos a cinco. Empiezas con dos tarjetas lado a lado. Puedes añadir más con el recuadro «Añadir oferta». Cada tarjeta tiene un botón para quitarla.',
            },
            {
              q: '¿Puedo comparar préstamos con plazos o tasas distintos?',
              a: 'Sí. Cada oferta puede tener plazos, tasas, comisiones y cuotas mensuales distintos. En cada tarjeta puedes calcular la cuota mensual (con plazo fijo) o el tiempo hasta liquidar (con cuota mensual fija).',
            },
            {
              q: '¿Qué campos son obligatorios?',
              a: 'La cantidad del préstamo, la tasa de interés anual y el plazo en años y meses o la cuota mensual (según lo que quieras calcular). Están marcados con un asterisco rojo. Si eliges «Fija y luego variable», también hacen falta el periodo fijo inicial y la tasa posterior. Todos los demás campos de la tarjeta (comisión de apertura, capital extra, puntos, pagos extraordinarios, penalización por pago anticipado) son opcionales y puedes dejarlos con su valor predeterminado.',
            },
            {
              q: '¿Se envían mis datos a algún sitio?',
              a: 'No. Todo funciona en tu navegador; ningún dato que escribes se envía a ningún servidor. Mientras usas la herramienta, no se añade nada a la dirección de la página. Cuando copias un enlace para compartir, tus valores van en el enlace después del signo #, una parte de la dirección que los navegadores nunca envían a un servidor, y la página los quita de la barra de direcciones antes de que se inicie la analítica.',
            },
          ],
        },
        {
          title: 'APR y comisiones',
          items: [
            {
              q: '¿Qué es el APR y cómo se calcula aquí?',
              a: 'El APR (Annual Percentage Rate, la tasa de porcentaje anual) incorpora la comisión inicial al costo del préstamo en una sola tasa anualizada, de modo que dos ofertas con comisiones distintas se pueden comparar con una sola cifra. Esta calculadora obtiene el APR tratando la comisión como una deducción inicial del capital que recibe quien pide el préstamo y buscando después la tasa mensual con la que el valor actual de los pagos contractuales es igual a esa cantidad neta. Esa tasa mensual se multiplica después por 12 para dar la cifra anual, de modo que el APR tiene la misma base que la tasa que escribes: sin comisión, las dos son iguales. Así lo indican los documentos de EE. UU. y la India, y así expresa Australia su tasa de comparación (calculada sobre un préstamo de ejemplo estándar). Canadá y Japón tampoco capitalizan, pero usan fórmulas propias, así que con comisiones sus cifras pueden diferir de esta. Los documentos de la UE (donde la cifra se llama TAE), el Reino Unido, Suiza, Brasil, México (CAT), Turquía y Hong Kong capitalizan la tasa mensual durante el año, así que la cifra que muestran es más alta para el mismo préstamo: un 6,50 % aquí es un 6,70 % allí, y un 20 % es un 21,94 %. Otros países pueden usar una de las dos o una regla propia, así que comprueba cuál usa el documento de la entidad antes de compararlo con esta cifra.',
            },
            {
              q: '¿Por qué el APR suele ser más alto que la tasa anunciada?',
              a: 'La tasa anunciada solo pone precio al capital en sí. El APR también incluye la comisión, que quien pide el préstamo paga pero no llega a usar, así que la tasa que paga sobre el dinero que realmente recibe es más alta. Dos préstamos con la misma tasa anunciada pueden tener APR muy distintos, y un préstamo con una tasa anunciada más baja puede tener un APR más alto que otro con una tasa anunciada más alta pero sin comisión. En los documentos que capitalizan la tasa mensual, como en la UE y el Reino Unido, el APR queda algo por encima de la tasa anunciada incluso sin comisión; aquí, sin comisión, las dos son iguales. Para verlo a fondo, consulta la lección sobre las condiciones de los préstamos.',
            },
            {
              q: '¿El APR incluye el capital extra que pienso pagar cada mes?',
              a: 'No. El APR mide el costo contractual que cobra la entidad financiera, no lo que tú decidas hacer de forma voluntaria. Los pagos extra al capital son opcionales, e incluirlos haría que el APR informado pareciera más bajo de lo que es. El gráfico «Adónde va cada cuota» y la fila del APR usan la tabla contractual (sin capital extra); la cuota mensual, el tiempo hasta liquidar el préstamo y el total pagado reflejan la tabla que incluye tus pagos extra.',
            },
            {
              q: '¿Hay que incluir en la comisión los seguros obligatorios o los productos vinculados?',
              a: 'Si una entidad te exige contratar un producto junto con el préstamo (un seguro de vida, una cuenta, un producto de inversión), el costo de ese producto forma parte de tu costo real del préstamo. Las normas sobre el APR varían según la jurisdicción en cuanto a si esos productos deben incluirse en la cifra oficial. Un costo que se paga una sola vez al principio va en el campo de la comisión. Un costo que se paga cada mes, como la prima de un seguro, no se incluye en el cálculo: sumar su total de toda la vida del préstamo como comisión lo trata como pagado el primer día, lo que infla el APR. Toma ese APR como un límite superior; el total pagado sigue contando la prima completa, así que compara también los totales.',
            },
            {
              q: '¿La calculadora tiene en cuenta la comisión de apertura y los gastos iniciales?',
              a: 'Sí. Escríbelas en el campo «Comisión de apertura y gastos iniciales», dentro de «Costos y comisiones», en la tarjeta de cada oferta. El total pagado y el APR de cada oferta incluyen las comisiones.',
            },
          ],
        },
        {
          title: 'Pagos anticipados, puntos y penalizaciones',
          items: [
            {
              q: '¿Puedo simular un pago extra al capital cada mes?',
              a: 'Sí. Escribe una cantidad en «Capital extra al mes», dentro del grupo «Pagos anticipados» de la tarjeta de cada oferta. La calculadora la aplica directamente al capital cada mes, lo que acorta el tiempo hasta liquidar el préstamo y reduce los intereses totales.',
            },
            {
              q: '¿Cómo se escriben los pagos extraordinarios?',
              a: 'Escribe cada pago en su propia fila. Por ejemplo, para un pago anticipado de 5000 al final del primer año, escribe 12 como mes y 5000 como cantidad. Los pagos del mismo mes se suman. El pago extraordinario reduce el capital después de la cuota ordinaria de ese mes. Los intereses de ese mes no cambian. Normalmente el préstamo se liquida antes del plazo contractual y los intereses totales bajan en consecuencia.',
            },
            {
              q: '¿Cómo funciona el punto de equilibrio de los puntos de descuento?',
              a: 'Los puntos de descuento (pagos por adelantado para bajar la tasa) son un costo inicial que compra una tasa de interés más baja. Que compensen o no depende de cuánto tiempo mantengas el préstamo. Escribe el costo de los puntos y la rebaja de tasa que compraron, y la calculadora construye una referencia hipotética «sin puntos» (el mismo préstamo, con la comisión menos el costo de los puntos y la tasa más la rebaja) y compara ambas. La fila «Punto de equilibrio de los puntos» muestra cuántos meses de cuotas más bajas hacen falta para recuperar el costo inicial. Si la nueva cuota mensual no es realmente más baja, el punto de equilibrio figura como «nunca».',
            },
            {
              q: '¿Cómo funciona la penalización por pago anticipado?',
              a: 'Algunos préstamos cobran una penalización si los liquidas antes de tiempo. Escribe la penalización como porcentaje del saldo pendiente y el último mes en que se aplica. Solo se cobra cuando el préstamo se liquida por completo (con pagos extraordinarios, capital extra o una refinanciación) en ese mes o antes. La calculadora suma la penalización al total pagado de esa oferta. Algunos contratos también cobran por liquidar antes de tiempo una parte del préstamo, a menudo por encima de un margen anual; eso no se incluye en el cálculo.',
            },
          ],
        },
        {
          title: 'Préstamos de tasa fija y luego variable',
          items: [
            {
              q: '¿Cómo trata la calculadora un préstamo con una tasa fija al principio que después cambia (en EE. UU., híbrido o ARM)?',
              a: 'Cambia el tipo de tasa a «Fija y luego variable» en el grupo «Estructura de la tasa» y escribe el periodo fijo inicial (por ejemplo, 60 meses para una tasa fija durante cinco años) y la tasa que se aplica después del periodo fijo. La tabla de amortización usa la tasa inicial hasta el mes de transición. De forma predeterminada, la calculadora usa la nueva tasa y el saldo pendiente para recalcular la cuota. El plazo del préstamo no cambia. El APR usa esta tabla, con la tasa que escribiste. Algunas entidades, a menudo en préstamos hipotecarios de tasa variable en la India, mantienen la cuota y cambian el plazo. Esto modifica el total de intereses. Para ver cómo, elige «Se mantiene la cuota y cambia el plazo» en «Cuando cambia la tasa». Una tasa variable real también puede cambiar muchas veces; aquí se muestra un solo cambio.',
            },
            {
              q: '¿Por qué la opción «Fija y luego variable» está desactivada cuando elijo «Meses hasta liquidar»?',
              a: 'La calculadora necesita un plazo contractual fijo para recalcular la cuota cuando cambia la tasa. Con «Meses hasta liquidar», indicas en su lugar una cuota mensual fija. Cambia «Calcular» a «Cuota mensual» para activar la opción.',
            },
          ],
        },
        {
          title: 'Pestañas de análisis',
          items: [
            {
              q: '¿Qué muestra el gráfico «Adónde va cada cuota»?',
              a: 'Divide una cuota mensual representativa de cada año del préstamo en su parte de intereses y su parte de capital, apiladas en una sola barra. Todas las barras tienen la misma altura total (la misma cuota mensual), pero el reparto cambia mucho: en los primeros años casi toda la cuota son intereses, y en los últimos casi toda es capital. En este modelo, un pago extra al principio de un préstamo largo ahorra más intereses que el mismo pago más tarde: cada euro que se descuenta del capital al principio deja de generar intereses durante el resto del plazo.',
            },
            {
              q: '¿Qué es el análisis por horizonte («si vendo o refinancio en...»)?',
              a: 'Un préstamo se ve muy distinto en el mes 36 que en el mes 360. La pestaña «Vender antes» pregunta: en el mes que elijas, ¿cuánto capital has devuelto realmente, cuántos intereses has pagado, cuál es el saldo pendiente y cuánto dinero has desembolsado en total hasta ese momento (cuotas más comisión de apertura)? Esta vista es útil si prevés vender, mudarte o refinanciar bastante antes del final contractual del préstamo, porque la oferta con el menor costo total a 360 meses puede no ser la de menor costo si sales en el mes 60.',
            },
            {
              q: '¿Cómo funciona el escenario de refinanciación?',
              a: 'Elige qué oferta refinanciar, el mes en que se refinancia, la nueva tasa, el nuevo plazo y los gastos iniciales. La calculadora compara el dinero total desembolsado si «mantienes el préstamo original hasta el final» con el de «pagar las cuotas originales hasta el mes de la refinanciación y luego liquidar el saldo pendiente con un préstamo nuevo que dura hasta su propio final contractual». Si el préstamo original tiene una penalización por pago anticipado que sigue vigente en el mes de la refinanciación, se suma al lado de la refinanciación. Los pagos extra y los pagos extraordinarios posteriores que escribiste para el préstamo original continúan en el nuevo, de modo que ambos lados se amortizan igual. También indica un punto de equilibrio: cuántos meses de cuotas más bajas hacen falta para recuperar los gastos iniciales pagados al refinanciar y esa penalización, si la hay (si los gastos iniciales se suman al préstamo nuevo, el punto de equilibrio cuenta el saldo mayor: es el mes a partir del cual lo ahorrado en cuotas supera lo que se debe de más). El punto de equilibrio compara las cuotas exigidas en cada préstamo, sin pagos extra. Si esas cuotas nunca compensan el costo, el punto de equilibrio es «nunca».',
            },
          ],
        },
        {
          title: 'Compartir y precisión',
          items: [
            {
              q: '¿Los enlaces para compartir están completos por sí solos?',
              a: 'Sí. El enlace para compartir codifica todo lo que necesita quien lo recibe: todos los campos de cada oferta (tipo de tasa, tasa posterior, puntos, pagos extraordinarios, penalización por pago anticipado), la moneda, la pestaña de análisis activa y los datos del horizonte y del escenario de refinanciación. Quien lo abre llega a la misma vista que estabas viendo, con todos tus datos. La dirección solo contiene los valores que difieren de los predeterminados, así que una comparación nueva sigue produciendo un enlace corto.',
            },
            {
              q: '¿Qué precisión tienen los cálculos?',
              a: 'Toda la amortización se calcula en números enteros de la unidad monetaria más pequeña (como céntimos o centavos) para evitar errores de redondeo de coma flotante. La fórmula cerrada de la cuota mensual se redondea a la unidad más cercana, y la última cuota de cada tabla se ajusta para que la suma de los pagos de capital coincida exactamente con la cantidad del préstamo original. El APR se resuelve por bisección sobre la ecuación del valor actual con la misma tabla en enteros, con una precisión muy superior a la de cualquier información oficial de una entidad financiera.',
            },
          ],
        },
        {
          title: 'Varias monedas',
          items: [
            {
              q: '¿Qué monedas se admiten?',
              a: 'Se admiten treinta y ocho monedas, entre ellas el euro (EUR), el dólar estadounidense (USD), la libra esterlina (GBP), el franco suizo (CHF), el yen japonés (JPY), la rupia india (INR), el yuan chino (CNY), el dólar canadiense (CAD), el dólar australiano (AUD), el dólar de Singapur (SGD), el taka bangladesí (BDT), el chelín keniano (KES), los francos CFA de África Occidental y Central (XOF, XAF) y las principales monedas nórdicas, centroeuropeas, latinoamericanas, del sur y el sudeste de Asia y africanas. Todas las cantidades se escriben como se escriben las cifras en español, con el símbolo o el código detrás (1.234.567,80 €, 1.234.567,80 ₹), y cada moneda conserva sus decimales: el JPY, por ejemplo, no usa decimales.',
            },
            {
              q: '¿Qué significa aquí «varias monedas»?',
              a: 'Significa que la calculadora trabaja en la moneda que elijas: los resultados llevan su símbolo y sus decimales, escritos como se escriben las cifras en español. Los cálculos son idénticos: un préstamo a tasa fija que se amortiza se comporta igual tanto si llamas a las unidades dólares como rupias o yenes. Todos los préstamos de una misma comparación comparten una moneda, porque comparar cuotas nominales en monedas distintas (sin un tipo de cambio actualizado) sería engañoso.',
            },
          ],
        },
      ],
    },
    related: {
      heading: 'Antes de firmar nada',
      items: [
        {
          kicker: 'Cómo comparar',
          title: 'Entender las condiciones de un préstamo',
          desc: 'APR, amortización, tasa fija o variable, penalizaciones por pago anticipado: la letra pequeña que decide qué oferta tiene el menor costo total.',
        },
        {
          kicker: 'Antes de pedir prestado',
          title: 'Un fondo de emergencia',
          desc: 'Muchas personas reúnen un colchón antes de pedir un préstamo, para que un mal mes no signifique dejar de pagar una cuota.',
        },
        {
          kicker: 'Modelo mental',
          title: 'Revalorización y depreciación',
          desc: 'Una casa puede ganar valor mientras la pagas. Un vehículo normalmente lo pierde. La misma cuota mensual no significa el mismo trato.',
        },
        {
          kicker: 'Después de firmar',
          title: 'Cómo salir de las deudas',
          desc: 'Un método práctico para reducir lo que debes sin agotarte a mitad de camino.',
        },
        {
          kicker: 'Fundamentos',
          title: 'Qué cuenta como pasivo',
          desc: 'La diferencia entre la deuda que construye algo y la que solo le quita dinero al hogar.',
        },
      ],
      footerTag: 'Más sobre deudas y préstamos',
      footerAll: 'O explora todas las lecciones',
    },
  },
  island: {
    export: {
      tool: 'Comparador de préstamos',
      meaning: 'El rango muestra cuánto se separan los costos totales de las ofertas, con comisiones y penalizaciones incluidas. El total más bajo no siempre es la cuota mensual más baja: un plazo más largo suele bajar la cuota y subir el total. Qué pesa más depende de tu presupuesto, de cuánto tiempo pienses mantener el préstamo y de condiciones que esta comparación deja fuera.',
      schedulesNote: 'La tabla de amortización mes a mes de cada oferta está en la hoja de cálculo.',
      scheduleLabel: 'Tablas de amortización',
      scheduleText: 'Una hoja por oferta, mes a mes, con el capital extra y los pagos extraordinarios que haya: la tabla que usan los gráficos y los totales.',
      sheets: { summary: 'Resumen' },
      months: 'Meses',
      aprPct: 'APR, %',
      computed: 'Calculado',
      monthlyAtStart: 'Cuota mensual al inicio',
      monthlyAfterChange: 'Cuota mensual tras el cambio de tasa',
      fromMonth: 'Desde el mes',
      paymentNote: 'Nota sobre la cuota',
      notes: 'Notas',
      noPaymentChange: 'La cuota no cambia',
      keptPaid: 'Desde el mes {month}, la cuota programada se mantiene. El préstamo se liquida en el mes {payoffMonth}.',
      keptNever: 'Desde el mes {month}, la cuota programada se mantiene. El préstamo no se liquida.',
      keptLimit: 'Desde el mes {month}, la cuota programada se mantiene. El préstamo no se liquida dentro del límite de cálculo de {limit} meses.',
      balance: 'Saldo pendiente',
    },
    currencies: currenciesEs,
    toolbar: {
      aria: 'Acciones del comparador de préstamos',
      currencyLabel: 'Moneda en pantalla',
      currencyHelp: 'Al cambiar de moneda, solo se ajustan las cantidades del ejemplo inicial. Las cifras que introduzcas o abras desde un enlace no se convierten.',
      sample: 'Ejemplo:',
      share: 'Copiar un enlace a esta comparación',
      shareCopied: 'Enlace copiado',
      shareTitle: 'Copia un enlace que incluye todos los datos de tus préstamos',
      reset: 'Restablecer',
      resetSaid: 'Has vuelto a las ofertas de ejemplo.',
      copiedBar: 'Enlace copiado. Contiene las cifras que escribiste.',
      shareUrlAria: 'Dirección del enlace para compartir',
      shareStatus: 'Enlace para compartir copiado al portapapeles.',
      copyPrompt: 'Copia este enlace:',
    },
    cardsHeading: 'Ofertas de préstamo',
    example: 'Ofertas de ejemplo. Cambia las cifras por las tuyas.',
    link: {
      damagedHeading: 'Este enlace no se puede abrir',
      damaged: 'Este enlace de comparación está incompleto o ha cambiado. Pide el enlace completo a quien te lo envió, o empieza una comparación nueva.',
      startNew: 'Empezar una comparación nueva',
    },
    phoneTabs: {
      groupAria: 'Oferta que se muestra',
      tabName: 'Oferta {label}',
      add: 'Añadir',
      addAria: 'Añadir otra oferta para comparar ({n} de {max})',
      addCard: 'Añadir oferta',
      addCardHint: 'Compara hasta {max}',
    },
    card: {
      badge: 'Oferta {label}',
      removeAria: 'Quitar la oferta {label} de la comparación',
      removeTitle: 'Quitar',
      removed: 'Oferta quitada.',
      name: 'Nombre de la entidad',
      principal: 'Cantidad del préstamo',
      rate: 'Tasa de interés anual (%)',
      solveFor: 'Calcular',
      modeTerm: 'Cuota mensual',
      modePayment: 'Meses hasta liquidar',
      term: 'Plazo del préstamo',
      termInMonths: 'Plazo (meses)',
      monthly: 'Cuota mensual',
      requiredTitle: 'Obligatorio',
      foldSet: 'Con datos',
      foldNone: 'Nada',
      moreOptions: 'Más opciones',
      moreOptionsContents: "Tipo de interés, comisiones, pagos extra",
      statusHybrid: 'Fija y luego variable',
      statusFixed: 'Tasa fija',
      /** The Rate structure row's status when the payment is kept at the rate change. */
      statusHybridKept: 'Fija y luego variable. La cuota se mantiene.',
      /** What the lender does when the rate changes: a new payment, or the same payment over a different term. */
      atChange: {
        label: 'Cuando cambia la tasa',
        term: 'Cambia la cuota y se mantiene el plazo',
        payment: 'Se mantiene la cuota y cambia el plazo',
        hint: 'Mantener la cuota puede hacer que el préstamo termine antes o después. Si las cuotas no cubren los intereses, puede que el préstamo nunca se liquide.',
      },
      rateStructure: {
        title: 'Estructura de la tasa',
        hint: 'Fija, o fija al principio y variable después',
      },
      rateTypeAria: 'Tipo de tasa',
      fixed: 'Fija',
      hybrid: 'Fija y luego variable',
      hybridHint: {
        before: 'Los préstamos de tasa fija y luego variable necesitan un plazo fijo. Cambia ',
        solveFor: 'Calcular',
        mid: ' arriba a ',
        modeTerm: 'Cuota mensual',
        after: ' para activar estos campos.',
      },
      initialFixed: 'Periodo fijo inicial (meses)',
      initialFixedHelp: 'Depende del país: en el Reino Unido, por ejemplo, son habituales 24 o 60 meses (2 o 5 años), y en EE. UU., 60, 84 o 120 meses (5, 7 o 10 años).',
      subsequentRate: 'Tasa posterior (%)',
      subsequentRateHelp:
        'Tasa cuando termina el periodo fijo. Los préstamos de tasa variable reales siguen una tasa de referencia; esta es tu propia suposición, no un pronóstico.',
      costs: {
        title: 'Costos y comisiones',
        hint: 'Comisión de apertura, gastos iniciales y puntos de descuento',
      },
      fee: 'Comisión de apertura y gastos iniciales',
      pointsCost: 'Costo de los puntos de descuento',
      pointsCostHelp:
        'Ya está incluido en la comisión de arriba. Escribirlo de nuevo aquí permite que la calculadora muestre el punto de equilibrio de los puntos.',
      pointsReduction: 'Rebaja de tasa por los puntos (p. p.)',
      pointsReductionHelp: 'Por ejemplo, 0,25 significa que los puntos bajan tu tasa 0,25 puntos porcentuales.',
      prepayments: {
        title: 'Pagos anticipados',
        hint: 'Pagos extra cada mes o pagos extraordinarios',
      },
      extra: 'Capital extra al mes',
      lumps: 'Pagos extraordinarios',
      termYears: 'Años',
      termMonths: 'Meses',
      termHelp: 'Los años y los meses se suman. Para 7 años, escribe 7 en Años o 84 en Meses. Deja vacía la otra casilla.',
      wholeYears: 'Escribe años enteros. Usa la casilla de meses para una fracción de año.',
      totalMonths: 'Meses en total',
      paymentMonth: 'Número de mes',
      paymentAmount: 'Cantidad del pago',
      paymentNumber: 'Pago extraordinario',
      paymentYear: 'Año',
      paymentMonthError: 'Escribe un mes entero del 1 al 1200.',
      paymentAmountError: 'Escribe una cantidad mayor que cero.',
      addPayment: 'Añadir un pago',
      removePayment: 'Quitar pago',
      undoPayment: 'Deshacer la eliminación del pago',
      lumpsHelp: 'Escribe el número de mes contado desde el inicio del préstamo y la cantidad. Los pagos del mismo mes se suman.',
      penalty: {
        title: 'Penalización por pago anticipado',
        hint: 'Algunos préstamos cobran una comisión por liquidarlos antes de tiempo',
      },
      penaltyPct: 'Penalización (% del saldo)',
      penaltyUntil: 'La penalización se aplica hasta el mes',
      penaltyUntilHelp:
        'Déjalo en 0 si no hay penalización. Solo se cobra cuando el préstamo se liquida en este mes o antes, también al refinanciarlo en el escenario de refinanciación.',
    },
    results: {
      monthly: 'Mensual',
      monthlyExtra: '{base} + {extra} de pago extra',
      monthlyFirst: 'Meses 1 a {lastMonth}',
      monthlyFrom: 'Desde el mes {month}',
      monthlyLast: 'Mes {month}, última cuota',
      monthlyLaterNote: 'La cuota posterior usa la tasa que escribiste, no es un pronóstico.',
      monthlyIncludesExtra: 'incluye {extra} de pago extra al mes',
      paidOffBeforeChange: 'Se liquida en el mes {payoffMonth}, antes de que cambie la tasa',
      // The payment is kept at the rate change: when the loan ends, or that it does not. {n}, {term} and {limit} are counts of months as the tool writes them; where those end in a full stop (Spanish, Czech), the sentence does not add its own.
      keptNote: 'La cuota se mantiene después del cambio de tasa.',
      announceOne: 'Cuota mensual {monthly}. Total pagado {total}.',
      payoff: 'Liquidación',
      payoffMonth: 'Mes {month}',
      payoffLater: '{n} después del plazo indicado de {term}',
      payoffEarlier: '{n} antes del plazo indicado de {term}',
      payoffOnTerm: 'Coincide con el plazo indicado de {term}',
      notPaidOff: 'No se liquida',
      notPaidLess: 'Desde el mes {month}, la cuota es menor que los intereses del mes. El saldo crece.',
      notPaidEqual: 'Desde el mes {month}, la cuota solo cubre los intereses del mes. El saldo no baja.',
      beyondLimit: 'Más allá del límite de cálculo',
      beyondLimitNote: 'En {limit} el préstamo no se liquida. No se han calculado su liquidación final ni sus totales.',
      noFiniteTotal: 'Sin total finito',
      notAvailable: 'No disponible',
      apr: 'APR',
      aprNa: 'n. d.',
      /** Under a card's APR: the basis the figure is on. */
      aprBasis: 'La misma base que tu tasa',
      /** Under the side-by-side table, folded: why a lender's document can show a higher figure. */
      aprDocs: 'Los documentos de préstamo de la UE, el Reino Unido y algunos otros países capitalizan los cargos mensuales, así que la cifra anual que muestran (TAE, APRC, RPSN) es más alta que el APR de aquí para el mismo préstamo. La diferencia crece con la tasa: un 6,50 % aquí es un 6,70 % allí, y un 20 % es un 21,94 %.',
      aprDocsSummary: 'Por qué tu contrato puede mostrar una tasa más alta',
      aprFees: 'Incluye comisiones',
      aprNoFees: 'Sin comisiones',
      aprWithheld: 'Las cuotas obligatorias por sí solas no devuelven el préstamo',
      totalPaid: 'Total pagado',
      showDetails: 'Ver detalles',
      timeToPayoff: 'Tiempo hasta liquidar',
      paymentsOne: '1 cuota',
      paymentsMany: '{n} cuotas',
      paymentsFew: '{n} cuotas',
      totalInterest: 'Intereses totales',
      fees: 'Comisiones',
      penalty: 'Penalización por pago anticipado',
      penaltyHint: 'Se cobra porque el préstamo se liquidó antes de tiempo dentro del periodo de penalización',
      breakEven: 'Punto de equilibrio de los puntos',
      never: 'nunca',
      breakEvenSaves: 'Ahorra {amount} durante el plazo',
      breakEvenCosts: 'Cuesta {amount} más durante el plazo: el préstamo termina antes de recuperar el costo de los puntos',
      breakEvenNever: 'Los puntos no bajan la cuota mensual lo suficiente para recuperar su costo',
    },
    delta: {
      heading: 'Lado a lado',
      empty: 'Escribe datos válidos de al menos dos ofertas para ver cómo se comparan.',
      sameBefore: 'Todas las ofertas salen con el mismo costo total: ',
      sameAfter: '.',
      rangeBefore: 'El costo total va de ',
      rangeTo: ' a ',
      rangeAcross: ' entre las ofertas de abajo: una diferencia de ',
      rangeAfter: '.',
      metricAria: 'Métrica',
      /** Accessible name of the phone table's key of letters and offer names. */
      keyAria: 'Ofertas',
      monthlyPayment: 'Cuota mensual',
      monthsToPayoff: 'Tiempo hasta liquidar',
      /** Under the side-by-side table. */
      aprNote: 'El APR de esta tabla tiene la misma base que tu tasa.',
      aprInclFees: 'APR (con comisiones)',
      totalInterest: 'Intereses totales',
      totalPaid: 'Total pagado',
      diffRow: 'Diferencia frente al menor costo total',
      notComparable: 'No se puede comparar',
      noRange: 'Menos de dos de estas ofertas se liquidan, así que no hay un rango de totales que comparar.',
      fix: 'Corrige los campos marcados para comparar las ofertas.',
      baseline: 'referencia',
      baselineAria: 'referencia (menor costo total)',
    },
    tabs: {
      aria: 'Análisis',
      listAria: 'Vistas de análisis',
      charts: {
        label: 'Gráficos',
        hint: 'Saldo pendiente a lo largo del tiempo y reparto de cada cuota',
      },
      horizon: {
        label: 'Vender antes',
        hint: 'Tu situación si vendes o refinancias antes',
      },
      refi: {
        label: 'Refinanciar',
        hint: 'Compara mantener y refinanciar, con punto de equilibrio',
      },
      how: {
        label: 'Cómo funciona',
        hint: 'Fórmula y metodología',
      },
    },
    charts: {
      balanceHeading: 'Saldo pendiente a lo largo del tiempo',
      balanceLead:
        'Cada línea es el saldo pendiente de una oferta, mes a mes. El punto sobre el eje marca cuándo queda liquidado.',
      splitHeading: 'Adónde va cada cuota',
      splitLead:
        'La misma cuota mensual cada mes. Al principio, casi toda son intereses; hacia el final, casi toda es capital.',
      vendorLabel: 'Oferta',
      autoOption: 'Automático (menor costo total)',
      incomplete: ' (incompleta)',
      splitEmpty:
        'Escribe datos válidos arriba para ver cómo se reparte cada cuota entre intereses y capital.',
      caption: {
        before: 'Se muestra la tabla de amortización de ',
        afterName: ' según el contrato',
        noExtras: ' (sin el capital extra opcional; la misma vista que el APR)',
        /** Term-free: true of a five-year loan and of a thirty-year one. */
        extra: '. Un pago extra al principio del préstamo evita los intereses sobre esa cantidad durante todos los años que quedan; el mismo pago cerca del final solo ahorra los de unos pocos meses.',
      },
    },
    balance: {
      empty: 'Escribe datos válidos arriba para ver un gráfico de amortización.',
      ariaPrefix: 'Saldo pendiente del préstamo a lo largo del tiempo. ',
      seriesLine: '{name}: empieza en {amount} y se liquida en {months}.',
      start: 'Inicio',
      year: 'Año {y}',
      month: 'Mes {m}',
      yearMonth: 'Año {y}, mes {m}',
      paidOff: 'Liquidado, {interest} de intereses',
      left: 'Quedan {balance}, {interest} de intereses',
      legendNote: 'liquidado en {months}',
      legendNotPaid: 'no se liquida',
      legendBeyond: 'más allá del límite de cálculo',
      seriesLineNotPaid: '{name}: empieza en {amount} y no se liquida.',
      seriesLineBeyond: '{name}: empieza en {amount}; su liquidación queda más allá del límite de cálculo.',
      shownThrough: 'Saldo mostrado hasta el mes {month}.',
      swipe: 'Desliza para ver todo el gráfico →',
      /** The slider and the four step buttons under the chart (#950). */
      sliderLabel: 'Año',
      previousYear: 'Año anterior',
      previousMonth: 'Mes anterior',
      nextMonth: 'Mes siguiente',
      nextYear: 'Año siguiente',
      groupAria:
        'Gráfico del saldo pendiente. Usa las flechas izquierda y derecha para leer cada año, y Shift para meses sueltos.',
      title: 'Saldo pendiente del préstamo a lo largo del tiempo',
      axisYears: 'Años',
      hint: 'Pasa el puntero por el gráfico, tócalo o usa las flechas para leer el saldo pendiente de cualquier año.',
      tableCaption: 'Saldo pendiente del préstamo a lo largo del tiempo, con meses de muestra',
    },
    split: {
      ariaPrefix: 'Adónde va cada cuota mensual de {vendor}. ',
      ariaRow: '{when}: intereses {interest} ({pct} %), capital {principal}.',
      title: 'Adónde va cada cuota',
      eyebrowInterest: 'Intereses',
      eyebrowPrincipal: 'Capital',
      footnote: 'La misma cuota cada mes, el reparto cambia',
      tableCaption: 'Reparto entre intereses y capital de {vendor}, con muestras a lo largo del préstamo',
    },
    words: {
      month: 'Mes',
      payment: 'Cuota',
      interest: 'Intereses',
      principal: 'Capital',
    },
    how: {
      heading: 'Cómo funciona la comparación',
      intro:
        'Para cada entidad financiera, la calculadora construye la tabla de amortización completa con la fórmula estándar de un préstamo que se amortiza por completo:',
      symbols: {
        p: ' es el capital del préstamo, ',
        r: ' es la tasa de interés mensual (tasa anual ÷ 12) y ',
        n: ' es el número de cuotas mensuales.',
      },
      monthly:
        'Los intereses de cada mes se calculan sobre el saldo pendiente, la cuota se reparte entre intereses y capital, y el saldo se reduce. La tabla de amortización se calcula hasta la unidad más pequeña de la moneda, como el céntimo o el centavo. Muchas entidades financieras calculan los intereses por días, así que los intereses de un extracto cambian un poco según la duración de cada mes; esta calculadora cobra cada mes una doceava parte de la tasa anual, por lo que sus cifras pueden diferir en pequeñas cantidades de las de una entidad.',
      apr: {
        strong: 'APR',
        rest: ' incorpora la comisión de apertura y los gastos iniciales a la tasa: trata la comisión como una deducción inicial de lo que realmente recibes y busca la tasa mensual con la que el valor actual de los pagos contractuales es igual a esa cantidad neta. Esa tasa mensual × 12 es la cifra anual que se muestra, con la misma base que la tasa que escribes; los documentos de la UE, el Reino Unido y algunos otros países la capitalizan durante el año, así que su cifra es más alta.',
      },
      hybrid: {
        strong: 'Los préstamos de tasa fija y luego variable',
        rest: ' usan la tasa inicial durante el periodo fijo y después recalculan la cuota en el mes de transición, para que el préstamo se siga amortizando dentro del plazo original a la tasa posterior.',
      },
      lumps: {
        strong: 'Los pagos extraordinarios',
        rest: ' se aplican al capital después de la cuota mensual ordinaria, así que no generan intereses ese mismo mes.',
      },
      penalties: {
        strong: 'Las penalizaciones por pago anticipado',
        rest: ' solo se aplican cuando el préstamo se liquida por completo en el último mes de la penalización o antes: con pagos extra, con pagos extraordinarios o al refinanciarlo en el escenario de refinanciación.',
      },
      note: 'Todo funciona en tu navegador, y nada de lo que escribes se envía a ninguna parte. Usa el botón «Copiar un enlace a esta comparación» para codificar todos los datos en una dirección que puedes pasar a otra persona.',
    },
    horizon: {
      heading: 'Si vendo o refinancio en...',
      lead: 'Un préstamo se ve muy distinto en el mes 36 que en el mes 360. Cada fila muestra la situación real de quien pidió el préstamo en esa fecha.',
      label: 'Horizonte: ',
      inputAria: 'Horizonte en meses (texto)',
      required: 'Escribe un horizonte en meses, de 1 en adelante.',
      empty: 'Escribe datos válidos para ver la situación en cada horizonte.',
      principalRepaid: 'Capital devuelto',
      interestPaid: 'Intereses pagados',
      balanceRemaining: 'Saldo pendiente',
      totalCashOut: 'Desembolso total',
    },
    refi: {
      heading: 'Escenario de refinanciación',
      lead: 'Compara mantener un préstamo con refinanciarlo en un mes futuro. Es útil cuando bajan las tasas o cuando te planteas liquidar un préstamo antes de que cambie su tasa.',
      whichLoan: '¿Qué préstamo refinanciar?',
      required: 'Escribe el mes de la refinanciación, la nueva tasa y el nuevo plazo.',
      requiredMonth: 'Escribe el mes de la refinanciación.',
      requiredRate: 'Escribe la nueva tasa.',
      requiredTerm: 'Escribe el nuevo plazo en meses.',
      atMonth: 'Refinanciar en el mes',
      newRate: 'Nueva tasa (%)',
      newTerm: 'Nuevo plazo (meses)',
      newFee: 'Nuevos gastos iniciales',
      rollFee: 'Financiar los gastos iniciales dentro del nuevo préstamo',
      empty: 'Elige una oferta válida y escribe el mes, la tasa y el plazo de la refinanciación para ver el ahorro.',
      keepTotal: 'Mantener el préstamo actual: total',
      refiTotal: 'Refinanciar: total pagado (el préstamo actual hasta la refinanciación y después el nuevo)',
      saves: 'La refinanciación ahorra',
      costsMore: 'La refinanciación cuesta más',
      breakEven: 'Tiempo hasta el punto de equilibrio tras refinanciar',
      announceSaves: 'La refinanciación ahorra {amount} en total. Tiempo hasta el punto de equilibrio: {time}.',
      announceCosts: 'La refinanciación cuesta {amount} más en total. Tiempo hasta el punto de equilibrio: {time}.',
      announcePenalty: 'Incluye la penalización por pago anticipado de {amount}.',
      breakEvenHint: 'Cuánto tardan las cuotas exigidas más bajas en recuperar lo que la refinanciación cuesta en efectivo: los gastos iniciales pagados al refinanciar y la penalización por pago anticipado, si la hay. Los pagos extra no se cuentan.',
      breakEvenLongerTerm: 'Un plazo nuevo más largo baja la cuota pero añade cuotas al final, así que una refinanciación puede alcanzar el punto de equilibrio y aun así costar más en total: los totales de arriba muestran cuál es el caso.',
      breakEvenNever: 'Las cuotas exigidas nunca compensan lo que cuesta refinanciar',
      penalty: 'Penalización por pago anticipado del préstamo actual',
      penaltyHint: 'Refinanciar liquida el préstamo actual antes de tiempo. Incluida en el total de refinanciar.',
      extrasCarried: 'En esta comparación, el capital extra y los pagos extraordinarios que escribiste continúan en el préstamo nuevo, igual que en el actual.',
      fromFirstMonth: 'Desde el primer mes',
      fromFirstMonthHint: 'No se paga nada por refinanciar, y la cuota exigida es más baja desde el principio.',
      nothingToRecoup: 'No hay gastos que recuperar',
      nothingToRecoupHint: 'No se paga nada por refinanciar, y la cuota exigida no es más baja.',
      breakEvenBalanceHint: 'Contando el saldo mayor: los gastos iniciales están dentro del préstamo nuevo, así que este es el momento en que lo ahorrado en cuotas supera lo que se debe de más en él y la penalización por pago anticipado, si la hay. Los pagos extra no se cuentan.',
      breakEvenBalanceLongerTerm: 'Un plazo nuevo más largo sigue generando intereses después de la fecha en que habría terminado el préstamo actual, así que una refinanciación puede alcanzar aquí el punto de equilibrio y aun así costar más en total: los totales de arriba muestran cuál es el caso.',
      breakEvenBalanceNever: 'Lo ahorrado en cuotas nunca supera lo que se debe de más en el préstamo nuevo',
    },
    disclaimer: {
      summary: 'Qué se supone y qué queda fuera',
      items: [
        'Los cálculos suponen capitalización mensual y pagos puntuales.',
        'El APR se expresa con la misma base que la tasa que escribes (la tasa mensual × 12) y se calcula sobre la tabla contractual (sin pagos extra voluntarios), incorporando la comisión de apertura y los gastos iniciales al costo efectivo del préstamo.',
        'Las jurisdicciones difieren en qué otros costos (seguros obligatorios, productos vinculados a cuentas, impuestos) deben incluirse en su cifra oficial de APR/TAE.',
        'Un costo único puede sumarse al campo de la comisión. Un costo que se paga cada mes no se incluye en el cálculo, y sumar como comisión su total durante todo el préstamo infla el APR.',
        'Las hipotecas canadienses de tasa fija suelen expresarse con capitalización semestral (la Interest Act de Canadá permite la anual o la semestral), y los productos brasileños y algunos británicos usan otras convenciones de capitalización. En esos productos, las cifras con capitalización mensual de esta calculadora se desviarán ligeramente.',
        'Los préstamos de tasa variable reales siguen un índice más un margen y pueden tener topes de tasa que esta calculadora no aplica. La tasa posterior que escribes es tu propia hipótesis.',
        'Cuando la tasa cambia, esta calculadora recalcula la cuota para que el préstamo siga terminando en su plazo original, salvo que elijas «Se mantiene la cuota y cambia el plazo». Algunas entidades, a menudo en préstamos hipotecarios de tasa variable en la India, mantienen la cuota y cambian el número de meses, lo que modifica el total de intereses.',
        'Una tasa variable real también puede cambiar muchas veces. Aquí se muestra un solo cambio.',
        'No se modelan los impuestos sobre la propiedad, las cuotas del edificio o de servicios comunitarios, el seguro del hogar ni el tratamiento fiscal de los intereses del préstamo en tu jurisdicción.',
        'Estas cifras son estimaciones basadas en los números que escribiste. Las que cuentan son las del documento de oferta de la propia entidad financiera.',
      ],
    },
    months: {
      na: 'n. d.',
      one: '1 mes',
      some: '{m} meses',
      year: '1 año',
      years: '{y} años',
      yearsAndMonth: '{years} y 1 mes',
      yearsSome: '{years} y {m} meses',
    },
    engine: {
      errors: {
        principal: 'El capital debe ser mayor que cero.',
        payment: 'La cuota mensual debe ser mayor que cero.',
        belowInterest:
          'La cuota mensual es demasiado baja para liquidar el préstamo; ni siquiera cubre los intereses del primer mes.',
        notAmortizing: 'El préstamo no se amortiza en {months} meses. Aumenta la cuota mensual.',
        term: 'El plazo debe ser de al menos un mes.',
        amount: 'Escribe una cantidad del préstamo mayor que cero.',
        amountUnreadable: 'No se pudo leer la cantidad del préstamo. Usa solo cifras, por ejemplo 250000.',
        paymentUnreadable: 'No se pudo leer la cuota mensual. Usa solo cifras, por ejemplo 1500.',
        amountMax: 'Esta cantidad del préstamo es demasiado grande para la herramienta. Escribe una cantidad menor.',
        tooSmall: 'El préstamo es demasiado pequeño para este plazo. Escribe una cantidad mayor o un plazo más corto.',
        interestOnly: 'Con esta cantidad, esta tasa y este plazo, la cuota mensual solo cubre los intereses, así que el préstamo nunca se liquida. Escribe una tasa más baja, un plazo más corto o una cantidad mayor.',
        rate: 'Escribe una tasa de interés de 0 o más.',
        initialFixed: 'El periodo fijo inicial es un número entero de meses, de 1 en adelante. Corrígelo, o elige «Fija» en «Estructura de la tasa».',
        termMin: 'Escribe un plazo de al menos un mes.',
        termMax: 'El plazo no puede superar los {months} meses.',
        paymentEnter: 'Escribe una cuota mensual mayor que cero.',
        hybridMode:
          'Los préstamos de tasa fija y luego variable necesitan un plazo fijo: en «Calcular», elige «Cuota mensual».',
        refiOriginal: 'El préstamo original no es válido; no se puede calcular la refinanciación.',
        optionalUnreadable: 'No se pudo leer una de las casillas opcionales. Usa solo cifras o deja la casilla vacía.',
        /** The points cost is larger than the fee it is part of. Never quotes what was typed. */
        pointsAboveFee: 'El costo de los puntos es mayor que la comisión de arriba. La comisión incluye los puntos, así que no puede ser menor. Escribe una comisión mayor o un costo de puntos menor.',
        rateChangeIncomplete: 'La tasa de esta oferta es fija y luego variable, así que necesita un periodo fijo inicial de al menos un mes y una tasa posterior. Completa lo que falta, o elige «Fija» en «Estructura de la tasa».',
        lumpMonth: 'Escribe un mes entero del 1 al 1200 para cada pago extraordinario.',
        termWhole: 'El plazo es un número entero de meses, por ejemplo 360. Corrígelo.',
        penaltyMonth: 'El mes hasta el que se aplica la penalización es un mes entero, por ejemplo 36. Corrígelo o deja la casilla vacía.',
        refiMonth: 'El mes de refinanciación debe ser al menos 1.',
        refiMonthEnd: 'El mes de refinanciación debe ser anterior al final del préstamo original.',
        refiRate: 'La nueva tasa debe ser de 0 o más.',
        refiTerm: 'El nuevo plazo debe ser de al menos 1 mes.',
        refiBalance: 'El préstamo original no tiene saldo pendiente en el mes de refinanciación.',
        newLoan: 'El préstamo nuevo no es válido.',
      },
      warnings: {
        precision:
          'Comprobación interna de precisión: la suma del capital es {sum} ≠ {expected}. Avisa del error, por favor.',
        subsequentRate:
          'Tras el periodo fijo inicial, la tasa posterior es tan alta que la cuota recalculada apenas cubre los intereses.',
        rateNeverChanges: 'La tasa no cambia dentro de este plazo, así que la tasa posterior no se usa.',
        lumpUnused: 'Este préstamo se liquida en el mes {payoffMonth}, antes de que se haga el pago extraordinario del mes {month}, así que no se usa.',
        lumpsUnused: 'Este préstamo se liquida en el mes {payoffMonth}, antes de que se hagan los pagos extraordinarios a partir del mes {month}, así que no se usan.',
        lumpPartUsed: 'El pago extraordinario del mes {month} es mayor que el saldo pendiente en ese momento, así que solo se usa una parte.',
        lumpsPartUsed: 'Los pagos extraordinarios del mes {month} suman más que el saldo pendiente en ese momento, así que solo se usa una parte.',
        aprNever: 'No se muestra APR: la cuota obligatoria por sí sola nunca devuelve este préstamo, porque no supera los intereses del primer mes. Lo que pagas además de ella devuelve el préstamo, pero el APR se calcula solo sobre las cuotas que exige el contrato.',
        aprAfterChange: 'No se muestra APR: después del cambio de tasa, la cuota obligatoria no supera los intereses, así que por sí sola nunca devuelve este préstamo. Lo que pagas además de ella devuelve el préstamo, pero el APR se calcula solo sobre las cuotas que exige el contrato.',
        aprLimit: 'No se muestra APR: las cuotas obligatorias por sí solas no devuelven este préstamo en 1200 meses, lo más largo que calcula esta calculadora. Lo que pagas además de ellas devuelve el préstamo, pero el APR se calcula solo sobre las cuotas que exige el contrato.',
        lastPayment: 'La última cuota, en el mes {month}, es más del doble de la cuota mensual. La cuota mensual y los intereses de cada mes se redondean a la unidad más pequeña de la moneda, así que cada mes puede quedar pendiente una cantidad mínima. En un plazo largo eso se acumula, junto con los intereses que genere, y la última cuota lo liquida. Una entidad financiera puede redondear de otra manera, así que la última cuota de un contrato puede ser distinta.',
      },
    },
  },
};

/**
 * The Czech edition. Same shape and the same figures; vykání and „...“ quotes,
 * per `docs/i18n/cs-glossary.md`: úvěr, měsíční splátka, jistina, splátkový
 * kalendář, poskytovatel (the tool's "vendor"), mimořádná splátka, poplatek za
 * předčasné splacení, doba návratnosti, refinancování, marže.
 *
 * The label stays APR: the tool's figure is on the same basis as the rate
 * typed, and the copy names RPSN for the compounded one. Which costs an
 * official RPSN must include still differs, and the answers say so. Month counts are
 * abbreviated (*3 r. 2 měs.*), which keeps them free of plural forms. Like the
 * Spanish page, a Czech page writes every amount the Czech way, in every
 * currency (`TOOL_AMOUNT_LOCALE`), and the two currency answers describe that.
 *
 * Register: the lessons'. The tool never names a winner among real offers, and
 * the Czech keeps that care: *rozpětí*, *výchozí hodnota*, never *nejlepší*.
 */
export const loanComparisonCs: typeof loanComparisonEn = {
  meta: {
    title: 'Srovnání úvěrů: nabídky vedle sebe, ve více měnách | nidhi',
    description:
      'Kalkulačka pro srovnání úvěrů zdarma. Porovnejte dvě až pět nabídek vedle sebe: měsíční splátka, doba splácení, úroky celkem, APR a celkové náklady. Více měn.',
  },
  schema: {
    name: 'Srovnání úvěrů nidhi',
    alternateNames: [
      'Kalkulačka pro srovnání úvěrů nidhi',
      'Srovnávač úvěrů nidhi',
      'Úvěrová kalkulačka nidhi',
      'Srovnávač úvěrů ve více měnách nidhi',
      'Úvěrová kalkulačka ve více měnách nidhi',
      'Srovnání úvěrů vedle sebe nidhi',
    ],
    operatingSystem: 'Libovolný operační systém (webový prohlížeč)',
    browserRequirements: 'Vyžaduje JavaScript. Moderní prohlížeč.',
    featureList: [
      'Porovnání 2 až 5 nabídek úvěru vedle sebe',
      'APR (roční procentní sazba) pro každou nabídku, zahrnující poplatky do jedné srovnatelné sazby',
      'Graf rozdělení splátky na úrok a jistinu u každého úvěru: kam jde každá splátka po celou dobu úvěru',
      'Podpora 38 měn, včetně USD, EUR, GBP, CHF, JPY, INR, CNY, CAD, AUD, SGD',
      'Výpočet měsíční splátky při pevné době splatnosti, nebo doby splácení při pevné splátce',
      'Modelování poplatku za sjednání a mimořádné měsíční splátky jistiny',
      'Pokročilý režim: úvěry s pevnou a pak pohyblivou sazbou s přepočtem splátky při změně sazby, doba návratnosti bodů na snížení sazby, jednorázové mimořádné splátky, modelování poplatku za předčasné splacení',
      'Analýza horizontu („pokud prodám v měsíci N“): splacená jistina, zaplacené úroky, zbývající jistina a celkem vydané peníze u každé nabídky',
      'Scénář refinancování, který porovná „ponechat“ a „refinancovat“ včetně nákladů na uzavření a doby návratnosti',
      'Splátkový kalendář přesný na haléře, počítaný v celých číslech',
      'Odkaz ke sdílení na jakékoli srovnání, včetně všech pokročilých polí',
    ],
  },
  page: {
    useCases: [
      "Porovnat nabídku banky s financováním od prodejce podle celkových nákladů, nejen podle měsíční splátky.",
      "Zjistit, kolik by refinancování stálo nebo ušetřilo proti ponechání současného úvěru, včetně poplatků za uzavření a případné sankce za předčasné splacení.",
      "Zjistit, kolik ušetří mimořádná splátka každý měsíc a o kolik dřív úvěr skončí.",
    ],
    plannerPoints: [
      "Zvolený úvěr bude u vašich dalších dluhů, vedle toho, co vlastníte.",
      "Ukáže, co s vašimi úsporami a důchodem udělá koupě bydlení s hypotékou.",
    ],
    breadcrumb: {
      home: 'Domů',
      freeTools: 'Nástroje zdarma',
      this: 'Srovnání úvěrů',
    },
    title: {
      lead: 'Srovnání úvěrů',
      wide: ': porovnejte nabídky úvěrů vedle sebe',
    },
    lead: {
      before:
        'Zadejte dvě až pět nabídek úvěru. Uvidíte měsíční splátku, dobu splácení, celkem zaplacenou částku a\u00A0APR: náklady v\u00A0jednom čísle, které zahrnuje poplatek do sazby.',
      wide: 'Podívejte se, jak se každá splátka dělí mezi úrok a jistinu.',
      after: 'Vše běží ve vašem prohlížeči; nic, co zadáte, se nikam neposílá.',
    },
    faq: {
      heading: 'Časté dotazy',
      groups: [
        {
          title: 'Začínáme',
          items: [
            {
              q: 'Jak tato kalkulačka pro srovnání úvěrů funguje?',
              a: 'Chcete-li porovnat dvě až pět nabídek vedle sebe, zadejte u\u00A0každého poskytovatele výši úvěru, roční úrokovou sazbu a\u00A0buď dobu splatnosti v\u00A0letech a\u00A0měsících, nebo měsíční splátku. Kalkulačka pro každý úvěr sestaví celý splátkový kalendář a\u00A0ukáže měsíční splátku, počet měsíců do splacení, úroky celkem, APR (které zahrnuje poplatek do sazby) a\u00A0celkem zaplacenou částku.',
            },
            {
              q: 'Jaké úvěry můžu porovnat?',
              a: 'Hypotéky, úvěry na auto, spotřebitelské úvěry a studentské půjčky se standardním splácením. Kalkulačka zvládá úvěry s pevnou sazbou i úvěry s pevnou a pak pohyblivou sazbou, kde po počáteční pevné sazbě následuje jiná sazba. Období, kdy se splácí jen úrok, a velká závěrečná splátka (balónová) se nemodelují.',
            },
            {
              q: 'Kolik úvěrů můžu porovnat najednou?',
              a: 'Dvě až pět. Na začátku jsou dvě karty vedle sebe. Další přidáte dlaždicí „Přidat nabídku“. Každá karta má tlačítko pro odebrání.',
            },
            {
              q: 'Můžu porovnat úvěry s různou dobou splatnosti nebo sazbou?',
              a: 'Ano. Každá nabídka může mít jinou dobu splatnosti, sazbu, poplatky i\u00A0měsíční splátku. Na každé kartě si zvolíte, zda se počítá měsíční splátka (pevná doba splatnosti), nebo doba splácení (pevná měsíční splátka).',
            },
            {
              q: 'Která pole jsou povinná?',
              a: 'Výše úvěru, roční úroková sazba a\u00A0buď doba splatnosti v\u00A0letech a\u00A0měsících, nebo měsíční splátka (podle toho, co chcete spočítat). Tato pole jsou označená červenou hvězdičkou. Při volbě „Pevná, pak pohyblivá“ je potřeba vyplnit také počáteční období fixace a\u00A0následnou sazbu. Všechna ostatní pole na kartě (poplatek za sjednání, mimořádná splátka jistiny, body, jednorázové splátky, poplatek za předčasné splacení) jsou volitelná a\u00A0mohou zůstat na výchozí hodnotě.',
            },
            {
              q: 'Posílají se moje data někam?',
              a: 'Ne. Vše běží ve vašem prohlížeči; žádné údaje se neposílají na server. Při používání nástroje se do adresy stránky nic nezapisuje. Když zkopírujete odkaz ke sdílení, vaše hodnoty se vloží do odkazu za znak #, do části adresy, kterou prohlížeče nikdy neposílají na server, a stránka je odstraní z adresního řádku dřív, než se spustí analytika.',
            },
          ],
        },
        {
          title: 'APR a poplatky',
          items: [
            {
              q: 'Co je APR a jak se tady počítá?',
              a: 'APR (roční procentní sazba) zahrnuje počáteční poplatek do nákladů úvěru jako jednu roční sazbu, takže dvě nabídky s různými poplatky lze porovnat jedním číslem. Tato kalkulačka počítá APR tak, že poplatek bere jako srážku z jistiny vyplacené dlužníkovi předem a pak hledá měsíční sazbu, při které se současná hodnota smluvních splátek rovná této čisté částce. Tato měsíční sazba se pak vynásobí 12 a vznikne roční číslo, takže APR má stejný základ jako sazba, kterou zadáváte: bez poplatku se obě rovnají. Tak ho uvádějí dokumenty v USA a Indii a stejně uvádí Austrálie svou srovnávací sazbu (počítanou na standardním vzorovém úvěru). Kanada a Japonsko také nepočítají se složeným úročením, ale používají vlastní vzorce, takže se jejich čísla mohou při poplatcích od tohoto lišit. Dokumenty v EU (v češtině se používá označení RPSN), ve Spojeném království, ve Švýcarsku, Brazílii, Mexiku, Turecku a Hongkongu počítají s měsíční sazbou se složeným úročením za rok, takže číslo na nich je u stejného úvěru vyšší: 6,50 % tady je 6,70 % tam a 20 % je 21,94 %. Jiné země mohou používat jeden z obou způsobů nebo vlastní pravidlo, proto si před porovnáním s tímto číslem ověřte, který způsob používá dokument poskytovatele úvěru.',
            },
            {
              q: 'Proč je APR obvykle vyšší než nabízená sazba?',
              a: 'Nabízená sazba oceňuje jen náklady samotné jistiny. APR oceňuje i poplatek, který dlužník platí, ale nemůže ho použít, takže sazba z peněz, které dlužník skutečně dostane, je vyšší. Dva úvěry se stejnou nabízenou sazbou mohou mít velmi odlišné APR a úvěr s nižší nabízenou sazbou může mít vyšší APR než úvěr s vyšší nabízenou sazbou bez poplatku. V dokumentech, které počítají se složeným úročením měsíční sazby, jako v EU a ve Spojeném království, je APR o něco vyšší než nabízená sazba i bez poplatku; tady se bez poplatku obě rovnají. Podrobněji to rozebírá lekce o podmínkách úvěrů.',
            },
            {
              q: 'Zahrnuje APR mimořádnou splátku jistiny, kterou plánuji platit každý měsíc?',
              a: 'Ne. APR měří smluvní náklady, které účtuje poskytovatel, ne dobrovolné kroky, které uděláte vy. Mimořádné splátky jistiny jsou volitelné a jejich zahrnutí by uváděné APR podhodnotilo. Graf „Kam jde každá splátka“ i řádek APR používají smluvní kalendář (bez mimořádných splátek); měsíční splátka, doba do splacení a celkem zaplacená částka odrážejí kalendář včetně vašich mimořádných splátek.',
            },
            {
              q: 'Mám do poplatku zahrnout povinné pojištění nebo produkty v balíčku?',
              a: 'Pokud poskytovatel k úvěru vyžaduje koupi dalšího produktu (životní pojištění, účet, investiční produkt), jsou náklady na tento produkt součástí skutečných nákladů úvěru. Pravidla pro to, zda se takové produkty musí započítat do oficiálně uváděné sazby, se liší podle země. Náklad zaplacený jednorázově na začátku patří do pole poplatku. Náklad placený každý měsíc, například pojistné, výpočet nezahrnuje: když jeho celkovou výši přičtete k poplatku, počítá se, jako by byl zaplacen první den, a APR pak vychází vyšší, než je. Berte takové APR jako horní mez; celková zaplacená částka pojistné stále započítává celé, proto porovnejte i celkové částky.',
            },
            {
              q: 'Zvládá kalkulačka poplatek za sjednání a náklady na uzavření?',
              a: 'Ano. Zadejte je na každé kartě nabídky do pole „Poplatek za sjednání a\u00A0uzavření“ v\u00A0části „Náklady a\u00A0poplatky“. Celkem zaplacená částka i\u00A0APR každé nabídky tyto poplatky zahrnují.',
            },
          ],
        },
        {
          title: 'Mimořádné splátky, body a poplatky za předčasné splacení',
          items: [
            {
              q: 'Můžu modelovat mimořádnou splátku jistiny každý měsíc?',
              a: 'Ano. Zadejte částku do pole „Mimořádná splátka jistiny měsíčně“ ve skupině „Mimořádné splátky“ na každé kartě nabídky. Kalkulačka ji každý měsíc použije přímo na jistinu, čímž zkrátí dobu splácení a sníží úroky celkem.',
            },
            {
              q: 'Jak se zadávají jednorázové mimořádné splátky?',
              a: 'Každou splátku zadejte na samostatný řádek. Například pro mimořádnou splátku 5\u00A0000 na konci prvního roku zadejte 12 jako měsíc a\u00A05000 jako částku. Splátky ve stejném měsíci se sčítají. Jednorázová splátka sníží jistinu až po běžné měsíční splátce. Úrok za daný měsíc se tím nezmění. Úvěr se tak obvykle splatí dříve, než stanoví smlouva, a\u00A0celkem zaplatíte méně na úrocích.',
            },
            {
              q: 'Jak funguje doba návratnosti bodů?',
              a: 'Body na snížení sazby (discount points) představují platbu předem, za kterou získáte nižší úrokovou sazbu. Zda se vyplatí, závisí na tom, jak dlouho úvěr ponecháte. Zadejte cenu bodů a snížení sazby, které za ně dostanete, a kalkulačka sestaví srovnávací variantu „bez bodů“ (stejný úvěr, poplatek bez ceny bodů, sazba vyšší o snížení) a obě porovná. Řádek „Doba návratnosti bodů“ ukazuje, kolik měsíců nižších splátek je potřeba, aby se platba předem vrátila. Pokud nová měsíční splátka ve skutečnosti nižší není, je doba návratnosti uvedena jako „nikdy“.',
            },
            {
              q: 'Jak funguje poplatek za předčasné splacení?',
              a: 'Některé úvěry účtují poplatek, pokud je splatíte předčasně. Zadejte poplatek jako procento ze zbývající jistiny a\u00A0poslední měsíc, kdy platí. Poplatek se účtuje jen tehdy, když je úvěr zcela splacen (jednorázovými splátkami, mimořádnými splátkami jistiny nebo refinancováním) v\u00A0daném měsíci nebo dřív. Kalkulačka poplatek přičte k\u00A0celkem zaplacené částce dané nabídky. Některé smlouvy účtují poplatek i\u00A0za předčasné splacení části úvěru, často nad roční limit; to výpočet nezahrnuje.',
            },
          ],
        },
        {
          title: 'Úvěry s pevnou a pak pohyblivou sazbou',
          items: [
            {
              q: 'Jak kalkulačka zvládá úvěr, jehož sazba je nejdřív pevná a potom se změní (v USA hybridní úvěr nebo ARM)?',
              a: 'Ve skupině „Struktura sazby“ přepněte typ sazby na „Pevná, pak pohyblivá“ a\u00A0zadejte počáteční období fixace (např. 60 měsíců u\u00A0sazby fixované na pět let) a\u00A0sazbu, která platí po jeho skončení. Splátkový kalendář používá počáteční sazbu do měsíce, kdy se sazba mění. Ve výchozím nastavení kalkulačka z\u00A0nové sazby a\u00A0zbývající jistiny přepočítá splátku. Doba splatnosti zůstává stejná. APR vychází z\u00A0tohoto kalendáře se sazbou, kterou zadáte. Někteří poskytovatelé, často u\u00A0hypoték s\u00A0pohyblivou sazbou v\u00A0Indii, nechávají splátku stejnou a\u00A0místo toho mění dobu splatnosti. Tím se mění celkový úrok. Jak to vypadá, ukáže volba „Splátka zůstane, změní se doba splatnosti“ v\u00A0části „Když se změní sazba“. Skutečná pohyblivá sazba se také může změnit mnohokrát; tady je vidět jedna změna.',
            },
            {
              q: 'Proč je možnost „Pevná, pak pohyblivá“ nedostupná, když je zvoleno „Měsíce do splacení“?',
              a: 'Aby kalkulačka mohla při změně sazby přepočítat splátku, potřebuje pevnou smluvní dobu. Při volbě „Měsíce do splacení“ místo ní zadáváte pevnou měsíční splátku. Chcete-li tuto možnost zpřístupnit, přepněte „Počítat“ na „Měsíční splátka“.',
            },
          ],
        },
        {
          title: 'Záložky analýzy',
          items: [
            {
              q: 'Co ukazuje graf „Kam jde každá splátka“?',
              a: 'Rozdělí typickou měsíční splátku z každého roku úvěru na úrokovou část a část jistiny, naskládané do jednoho sloupce. Každý sloupec má stejnou celkovou výšku (stejnou měsíční splátku), ale poměr se výrazně posouvá: v prvních letech tvoří skoro celou splátku úrok, v posledních letech skoro celou jistina. V\u00a0tomto modelu mimořádná splátka na začátku dlouhodobého úvěru ušetří víc úroků než stejná splátka později: částka, o\u00a0kterou se jistina sníží, se už po zbývající dobu splácení neúročí.',
            },
            {
              q: 'Co je analýza horizontu („pokud prodám nebo refinancuji v...“)?',
              a: 'Úvěry vypadají v 36. měsíci úplně jinak než ve 360. měsíci. Záložka „Dřívější prodej“ se ptá: ve zvoleném měsíci, kolik jistiny je skutečně splaceno, kolik úroků zaplaceno, jaká je zbývající jistina a kolik peněz celkem už odešlo (splátky plus poplatky za sjednání)? Tento pohled se hodí, pokud čekáte, že prodáte, přestěhujete se nebo budete refinancovat dlouho před smluvním koncem úvěru, protože nabídka s nejnižšími celkovými náklady za 360 měsíců nemusí být nejlevnější, pokud úvěr ukončíte v 60. měsíci.',
            },
            {
              q: 'Jak funguje scénář refinancování?',
              a: 'Vyberte, který úvěr refinancovat, měsíc refinancování, novou sazbu, novou dobu splatnosti a případné náklady na uzavření. Kalkulačka porovná celkem vydané peníze u varianty „ponechat původní úvěr až do konce“ a varianty „platit původní splátky do měsíce refinancování a pak zbývající jistinu splatit novým úvěrem, který poběží do svého smluvního konce“. Pokud má původní úvěr poplatek za předčasné splacení, který v měsíci refinancování ještě platí, přičte se na stranu refinancování. Mimořádné splátky a pozdější jednorázové splátky, zadané u původního úvěru, pokračují i u nového, takže se obě varianty splácejí stejně. Uvádí také dobu návratnosti: kolik měsíců nižších splátek je potřeba, než se vrátí náklady na uzavření zaplacené při refinancování a případný poplatek (pokud se náklady na uzavření přičtou k novému úvěru, počítá doba návratnosti i s vyšší jistinou: je to měsíc, od kterého ušetřené splátky převáží to, co dlužíte navíc). Doba návratnosti porovnává předepsané splátky obou úvěrů, bez mimořádných splátek. Pokud tyto splátky náklady nikdy nevyrovnají, je doba návratnosti „nikdy“.',
            },
          ],
        },
        {
          title: 'Sdílení a přesnost',
          items: [
            {
              q: 'Obsahují odkazy ke sdílení vše potřebné?',
              a: 'Ano. Odkaz ke sdílení obsahuje každý údaj, který příjemce potřebuje: každé pole u každé nabídky (typ sazby, následná sazba, body, jednorázové splátky, poplatek za předčasné splacení), měnu, aktivní záložku analýzy a údaje pro horizont a scénář refinancování. Příjemce uvidí stejný pohled jako vy, se všemi vašimi údaji. Adresa obsahuje jen hodnoty, které se liší od výchozích, takže nové srovnání dá krátký odkaz.',
            },
            {
              q: 'Jak přesné jsou výpočty?',
              a: 'Celý splátkový kalendář se počítá v celých haléřích (centech), aby nevznikaly chyby zaokrouhlování v plovoucí čárce. Vzorec pro měsíční splátku se zaokrouhlí na nejbližší haléř a poslední splátka každého kalendáře se dorovná tak, aby součet splátek jistiny přesně odpovídal původní výši úvěru. APR se hledá metodou půlení intervalu v rovnici současné hodnoty nad stejným kalendářem v celých haléřích, s přesností výrazně vyšší, než vyžadují skutečně uváděné údaje poskytovatelů.',
            },
          ],
        },
        {
          title: 'Podpora více měn',
          items: [
            {
              q: 'Které měny jsou podporované?',
              a: 'Podporovaných měn je třicet osm, mezi nimi euro (EUR), americký dolar (USD), britská libra (GBP), švýcarský frank (CHF), japonský jen (JPY), indická rupie (INR), čínský jüan (CNY), kanadský dolar (CAD), australský dolar (AUD), singapurský dolar (SGD), bangladéšská taka (BDT), keňský šilink (KES), západoafrický a středoafrický frank CFA (XOF, XAF) a hlavní severské, středoevropské, latinskoamerické, jihoasijské, jihovýchodoasijské a africké měny. Všechny částky se píšou tak, jak se v češtině píšou čísla, se symbolem nebo kódem za číslem (1 234 567,80 €, 1 234 567,80 ₹), a každá měna si ponechává svá desetinná místa: JPY například desetinná místa nepoužívá.',
            },
            {
              q: 'Co tu znamená „více měn“?',
              a: 'Znamená to, že kalkulačka pracuje ve zvolené měně: výsledky nesou její symbol a desetinná místa, zapsané tak, jak se v češtině píšou čísla. Výpočty jsou totožné: anuitní úvěr s pevnou sazbou se chová stejně, ať jednotkám říkáte dolary, rupie, nebo jeny. Všechny úvěry v jednom srovnání sdílejí jednu měnu, protože porovnávat nominální splátky v různých měnách (bez aktuálního kurzu) by bylo zavádějící.',
            },
          ],
        },
      ],
    },
    related: {
      heading: 'Než cokoli podepíšete',
      items: [
        {
          kicker: 'Jak porovnávat',
          title: 'Podmínky úvěrů srozumitelně',
          desc: 'APR, splácení, pevná a pohyblivá sazba, poplatky za předčasné splacení: drobné písmo, které rozhoduje o tom, která nabídka má nejnižší celkové náklady.',
        },
        {
          kicker: 'Než si půjčíte',
          title: 'Finanční rezerva',
          desc: 'Mnoho lidí si před sjednáním úvěru vytváří rezervu, aby jeden špatný měsíc neznamenal vynechanou splátku.',
        },
        {
          kicker: 'Myšlenkový model',
          title: 'Zhodnocení a znehodnocení',
          desc: 'Dům může během splácení získat na hodnotě. Auto ji obvykle ztrácí. Stejná měsíční splátka neznamená stejný obchod.',
        },
        {
          kicker: 'Po podpisu',
          title: 'Jak se dostat z dluhů',
          desc: 'Praktický postup, jak splácet, co dlužíte, bez vyhoření v polovině cesty.',
        },
        {
          kicker: 'Základy',
          title: 'Co se počítá jako závazek',
          desc: 'Rozdíl mezi dluhem, který něco buduje, a dluhem, který domácnost jen vysává.',
        },
      ],
      footerTag: 'Další lekce o dluzích a úvěrech',
      footerAll: 'Nebo procházejte všechny lekce',
    },
  },
  island: {
    export: {
      tool: 'Srovnání úvěrů',
      meaning: 'Rozpětí ukazuje, jak daleko od sebe jsou celkové náklady nabídek, včetně poplatků, i těch za předčasné splacení. Nejnižší celková částka není vždy nejnižší měsíční splátka: delší doba splácení obvykle splátku sníží a celkovou částku zvýší. Co je důležitější, záleží na vašem rozpočtu, na tom, jak dlouho úvěr plánujete mít, a na podmínkách, které toto srovnání nezahrnuje.',
      schedulesNote: 'Splátkový kalendář každé nabídky po měsících najdete v tabulce.',
      scheduleLabel: 'Splátkové kalendáře',
      scheduleText: 'Jeden list na každou nabídku, měsíc po měsíci, včetně mimořádných splátek jistiny a jednorázových mimořádných splátek: kalendář, ze kterého vycházejí grafy i součty.',
      sheets: { summary: 'Souhrn' },
      months: 'Měsíce',
      aprPct: 'APR, %',
      computed: 'Spočítáno',
      monthlyAtStart: 'Měsíční splátka na začátku',
      monthlyAfterChange: 'Měsíční splátka po změně sazby',
      fromMonth: 'Od měsíce',
      paymentNote: 'Poznámka ke splátce',
      notes: 'Poznámky',
      noPaymentChange: 'Splátka se nemění',
      keptPaid: 'Od měsíce {month} zůstává pravidelná splátka stejná. Úvěr je splacen v měsíci {payoffMonth}.',
      keptNever: 'Od měsíce {month} zůstává pravidelná splátka stejná. Úvěr není splacen.',
      keptLimit: 'Od měsíce {month} zůstává pravidelná splátka stejná. Úvěr není splacen v rámci hranice výpočtu {limit} měsíců.',
      balance: 'Zbývající jistina',
    },
    currencies: currenciesCs,
    toolbar: {
      aria: 'Akce srovnání úvěrů',
      currencyLabel: 'Měna zobrazení',
      currencyHelp: 'Změna měny upraví jen částky ve výchozím příkladu. Částky, které zadáte nebo otevřete z odkazu, se nepřepočítávají.',
      sample: 'Ukázka:',
      share: 'Kopírovat odkaz na toto porovnání',
      shareCopied: 'Odkaz zkopírován',
      shareTitle: 'Zkopírovat odkaz, který obsahuje všechny údaje o úvěrech',
      reset: 'Obnovit výchozí',
      resetSaid: 'Obnoveny ukázkové nabídky.',
      copiedBar: 'Odkaz zkopírován. Obsahuje zadaná čísla.',
      shareUrlAria: 'Adresa odkazu ke sdílení',
      shareStatus: 'Odkaz ke sdílení zkopírován do schránky.',
      copyPrompt: 'Zkopírujte tento odkaz:',
    },
    cardsHeading: 'Nabídky úvěrů',
    example: 'Ukázkové nabídky. Nahraďte čísla svými.',
    link: {
      damagedHeading: 'Tento odkaz nelze otevřít',
      damaged: 'Tento odkaz na srovnání je neúplný nebo se změnil. Požádejte odesílatele o\u00a0celý odkaz, nebo začněte nové srovnání.',
      startNew: 'Začít nové srovnání',
    },
    phoneTabs: {
      groupAria: 'Zobrazená nabídka',
      tabName: 'Nabídka {label}',
      add: 'Přidat',
      addAria: 'Přidat další nabídku ke srovnání ({n} z {max})',
      addCard: 'Přidat nabídku',
      addCardHint: 'Porovnejte nabídky (max. {max})',
    },
    card: {
      badge: 'Nabídka {label}',
      removeAria: 'Odebrat nabídku {label} ze srovnání',
      removeTitle: 'Odebrat',
      removed: 'Nabídka odebrána.',
      name: 'Název poskytovatele',
      principal: 'Výše úvěru',
      rate: 'Roční úroková sazba (%)',
      solveFor: 'Počítat',
      modeTerm: 'Měsíční splátka',
      modePayment: 'Měsíce do splacení',
      term: 'Doba splatnosti',
      termInMonths: 'Doba splatnosti (měsíce)',
      monthly: 'Měsíční splátka',
      requiredTitle: 'Povinné',
      foldSet: 'Vyplněno',
      foldNone: 'Nic',
      moreOptions: 'Další možnosti',
      moreOptionsContents: "Typ sazby, poplatky, mimořádné splátky",
      statusHybrid: 'Pevná, pak pohyblivá',
      statusFixed: 'Pevná sazba',
      /** The Rate structure row's status when the payment is kept at the rate change. */
      statusHybridKept: 'Pevná, pak pohyblivá. Splátka zůstává stejná.',
      /** What the lender does when the rate changes: a new payment, or the same payment over a different term. */
      atChange: {
        label: 'Když se změní sazba',
        term: 'Změní se splátka, doba splatnosti zůstane',
        payment: 'Splátka zůstane, změní se doba splatnosti',
        hint: 'Když splátka zůstane stejná, může úvěr skončit dříve nebo později. Pokud splátky nepokryjí úroky, nemusí být úvěr splacen nikdy.',
      },
      rateStructure: {
        title: 'Struktura sazby',
        hint: 'Pevná, nebo nejdřív pevná a později pohyblivá',
      },
      rateTypeAria: 'Typ sazby',
      fixed: 'Pevná',
      hybrid: 'Pevná, pak pohyblivá',
      hybridHint: {
        before: 'Úvěry s pevnou a pak pohyblivou sazbou potřebují pevnou dobu splatnosti. Přepněte výše volbu ',
        solveFor: 'Počítat',
        mid: ' na hodnotu ',
        modeTerm: 'Měsíční splátka',
        after: ' a tato pole budou dostupná.',
      },
      initialFixed: 'Počáteční období fixace (měsíce)',
      initialFixedHelp: 'Liší se podle země: například ve Spojeném království je běžná fixace na 24 nebo 60 měsíců (2 nebo 5 let), v USA na 60, 84 nebo 120 měsíců (5, 7 nebo 10 let).',
      subsequentRate: 'Následná sazba (%)',
      subsequentRateHelp:
        'Sazba po skončení fixace. Skutečné úvěry s pohyblivou sazbou sledují referenční sazbu; tohle je váš vlastní předpoklad, ne prognóza.',
      costs: {
        title: 'Náklady a poplatky',
        hint: 'Sjednání, uzavření a body na snížení sazby',
      },
      fee: 'Poplatek za sjednání a uzavření',
      pointsCost: 'Cena bodů na snížení sazby',
      pointsCostHelp:
        'Už započítaná v poplatku výše. Když ji zadáte ještě sem, kalkulačka ukáže dobu návratnosti bodů.',
      pointsReduction: 'Snížení sazby díky bodům (p. b.)',
      pointsReductionHelp: 'Např. 0,25 znamená, že body sníží sazbu o 0,25 procentního bodu.',
      prepayments: {
        title: 'Mimořádné splátky',
        hint: 'Splácet navíc každý měsíc nebo jednorázově',
      },
      extra: 'Mimořádná splátka jistiny měsíčně',
      lumps: 'Jednorázové mimořádné splátky',
      termYears: 'Roky',
      termMonths: 'Měsíce',
      termHelp: 'Roky a\u00A0měsíce se sčítají. Pro 7 let zadejte 7 do pole „Roky“, nebo 84 do pole „Měsíce“. Druhé pole vymažte.',
      wholeYears: 'Zadejte celé roky. Pro část roku použijte pole pro měsíce.',
      totalMonths: 'Celkem měsíců',
      paymentMonth: 'Číslo měsíce',
      paymentAmount: 'Výše splátky',
      paymentNumber: 'Mimořádná splátka',
      paymentYear: 'Rok',
      paymentMonthError: 'Zadejte celý měsíc od 1 do 1 200.',
      paymentAmountError: 'Zadejte částku větší než nula.',
      addPayment: 'Přidat splátku',
      removePayment: 'Odebrat splátku',
      undoPayment: 'Vrátit odebranou splátku',
      lumpsHelp: 'Zadejte číslo měsíce od začátku úvěru a\u00A0částku. Splátky ve stejném měsíci se sčítají.',
      penalty: {
        title: 'Poplatek za předčasné splacení',
        hint: 'Některé úvěry účtují poplatek za splacení před koncem',
      },
      penaltyPct: 'Poplatek (% ze zbývající jistiny)',
      penaltyUntil: 'Poplatek platí do (měsíce)',
      penaltyUntilHelp:
        'Pokud poplatek není, nechte 0. Účtuje se jen tehdy, když je úvěr splacen v tomto měsíci nebo dřív, tedy i při jeho refinancování ve scénáři refinancování.',
    },
    results: {
      monthly: 'Měsíčně',
      monthlyExtra: '{base} + {extra} navíc',
      monthlyFirst: 'Měsíce 1 až {lastMonth}',
      monthlyFrom: 'Od měsíce {month}',
      monthlyLast: 'Měsíc {month}, poslední splátka',
      monthlyLaterNote: 'Pozdější splátka vychází ze zadané sazby, není to prognóza.',
      monthlyIncludesExtra: 'včetně {extra} navíc každý měsíc',
      paidOffBeforeChange: 'Splaceno v měsíci {payoffMonth}, před změnou sazby',
      // The payment is kept at the rate change: when the loan ends, or that it does not. {n}, {term} and {limit} are counts of months as the tool writes them; where those end in a full stop (Spanish, Czech), the sentence does not add its own.
      keptNote: 'Splátka zůstává po změně sazby stejná.',
      announceOne: 'Měsíční splátka {monthly}. Zaplaceno celkem {total}.',
      payoff: 'Splacení',
      payoffMonth: 'Měsíc {month}',
      payoffLater: 'O {n} později než zadaná doba splatnosti {term}',
      payoffEarlier: 'O {n} dříve než zadaná doba splatnosti {term}',
      payoffOnTerm: 'Odpovídá zadané době splatnosti {term}',
      notPaidOff: 'Nesplaceno',
      notPaidLess: 'Od měsíce {month} je splátka nižší než měsíční úrok. Zůstatek roste.',
      notPaidEqual: 'Od měsíce {month} splátka pokrývá jen měsíční úrok. Zůstatek neklesá.',
      beyondLimit: 'Za hranicí výpočtu',
      beyondLimitNote: 'Do {limit} úvěr splacen není. Konečné splacení a celkové částky nebyly vypočteny.',
      noFiniteTotal: 'Bez konečného součtu',
      notAvailable: 'Není k dispozici',
      apr: 'APR',
      aprNa: 'není k dispozici',
      /** Under a card's APR: the basis the figure is on. */
      aprBasis: 'Stejný základ jako vaše sazba',
      /** Under the side-by-side table, folded: why a lender's document can show a higher figure. */
      aprDocs: 'Úvěrové dokumenty v EU, ve Spojeném království a v některých dalších zemích počítají se složeným úročením měsíčních nákladů, takže roční číslo, které uvádějí (RPSN, APRC, TAE), je u stejného úvěru vyšší než APR tady. Rozdíl roste se sazbou: 6,50 % tady je 6,70 % tam a 20 % je 21,94 %.',
      aprDocsSummary: 'Proč může smlouva o úvěru ukazovat vyšší sazbu',
      aprFees: 'Včetně poplatků',
      aprNoFees: 'Bez poplatků',
      aprWithheld: 'Povinné splátky samy úvěr nesplatí',
      totalPaid: 'Zaplaceno celkem',
      showDetails: 'Zobrazit podrobnosti',
      timeToPayoff: 'Doba do splacení',
      paymentsOne: '1 splátka',
      paymentsMany: '{n} splátek',
      paymentsFew: '{n} splátky',
      totalInterest: 'Úroky celkem',
      fees: 'Poplatky',
      penalty: 'Poplatek za předčasné splacení',
      penaltyHint: 'Účtováno, protože úvěr byl splacen předčasně v době, kdy poplatek platí',
      breakEven: 'Doba návratnosti bodů',
      never: 'nikdy',
      breakEvenSaves: 'Za celou dobu ušetří {amount}',
      breakEvenCosts: 'Za celou dobu stojí o {amount} víc: úvěr skončí dřív, než se body vrátí',
      breakEvenNever: 'Body nesníží měsíční splátku natolik, aby se vrátily',
    },
    delta: {
      heading: 'Vedle sebe',
      empty: 'Zadejte platné údaje alespoň u dvou nabídek a uvidíte, jak si stojí.',
      sameBefore: 'Všechny nabídky vycházejí na stejné celkové náklady ',
      sameAfter: '.',
      rangeBefore: 'Celkové náklady se u nabídek níže pohybují od ',
      rangeTo: ' do ',
      rangeAcross: ': rozpětí ',
      rangeAfter: '.',
      metricAria: 'Ukazatel',
      /** Accessible name of the phone table's key of letters and offer names. */
      keyAria: 'Nabídky',
      monthlyPayment: 'Měsíční splátka',
      monthsToPayoff: 'Doba do splacení',
      /** Under the side-by-side table. */
      aprNote: 'APR v této tabulce má stejný základ jako vaše sazba.',
      aprInclFees: 'APR (vč. poplatků)',
      totalInterest: 'Úroky celkem',
      totalPaid: 'Zaplaceno celkem',
      diffRow: 'Rozdíl oproti nejnižším celkovým nákladům',
      notComparable: 'Nelze porovnat',
      noRange: 'Splaceny jsou méně než dvě z těchto nabídek, takže není rozpětí celkových částek k porovnání.',
      fix: 'Opravte zvýrazněná pole a\u00a0uvidíte porovnání nabídek.',
      baseline: 'výchozí',
      baselineAria: 'výchozí hodnota (nejnižší celkové náklady)',
    },
    tabs: {
      aria: 'Analýza',
      listAria: 'Pohledy analýzy',
      charts: {
        label: 'Grafy',
        hint: 'Zbývající jistina v čase a rozdělení každé splátky',
      },
      horizon: {
        label: 'Dřívější prodej',
        hint: 'Kde stojíte, pokud prodáte nebo refinancujete dřív',
      },
      refi: {
        label: 'Refinancování',
        hint: 'Porovnání ponechání a refinancování s dobou návratnosti',
      },
      how: {
        label: 'Jak to funguje',
        hint: 'Vzorec a metodika',
      },
    },
    charts: {
      balanceHeading: 'Zbývající jistina v čase',
      balanceLead:
        'Každá čára je zbývající jistina jedné nabídky, měsíc po měsíci. Tečka na ose označuje, kdy je úvěr splacen.',
      splitHeading: 'Kam jde každá splátka',
      splitLead:
        'Každý měsíc stejná splátka. Na začátku tvoří skoro celou splátku úrok; ke konci skoro celou splátku jistina.',
      vendorLabel: 'Nabídka',
      autoOption: 'Automaticky (nejnižší celkové náklady)',
      incomplete: ' (neúplná data)',
      splitEmpty:
        'Zadejte výše platné údaje a uvidíte, jak se každá splátka dělí mezi úrok a jistinu.',
      caption: {
        before: 'Zobrazeno: ',
        afterName: ', smluvní splátkový kalendář',
        noExtras: ' (bez volitelných mimořádných splátek jistiny; pohled odpovídající APR)',
        /** Term-free: true of a five-year loan and of a thirty-year one. */
        extra: '. Mimořádná splátka na začátku úvěru ušetří úroky z této částky za všechna zbývající léta; stejná splátka těsně před koncem ušetří úroky už jen za pár měsíců.',
      },
    },
    balance: {
      empty: 'Zadejte výše platné údaje a uvidíte graf splácení.',
      ariaPrefix: 'Zbývající jistina úvěru v čase. ',
      seriesLine: '{name}: začíná na {amount}, splaceno za {months}.',
      start: 'Začátek',
      year: 'Rok {y}',
      month: 'Měsíc {m}',
      yearMonth: 'Rok {y}, měsíc {m}',
      paidOff: 'Splaceno, úroky {interest}',
      left: 'Zbývá {balance}, úroky {interest}',
      legendNote: 'splaceno za {months}',
      legendNotPaid: 'nesplaceno',
      legendBeyond: 'za hranicí výpočtu',
      seriesLineNotPaid: '{name}: začíná na {amount}, nesplaceno.',
      seriesLineBeyond: '{name}: začíná na {amount}, splacení za hranicí výpočtu.',
      shownThrough: 'Zůstatek je zobrazen do měsíce {month}.',
      swipe: 'Přejeďte prstem a uvidíte celý graf →',
      /** The slider and the four step buttons under the chart (#950). */
      sliderLabel: 'Rok',
      previousYear: 'Předchozí rok',
      previousMonth: 'Předchozí měsíc',
      nextMonth: 'Další měsíc',
      nextYear: 'Další rok',
      groupAria:
        'Graf zbývající jistiny. Jednotlivé roky přečtete šipkami doleva a doprava, s klávesou Shift po měsících.',
      title: 'Zbývající jistina úvěru v čase',
      axisYears: 'Roky',
      hint: 'Ukažte na graf, klepněte na něj nebo použijte šipky a přečtěte zbývající jistinu v kterémkoli roce.',
      tableCaption: 'Zbývající jistina úvěru v čase, vybrané měsíce',
    },
    split: {
      ariaPrefix: 'Kam jde každá měsíční splátka: {vendor}. ',
      ariaRow: '{when}: úrok {interest} ({pct} %), jistina {principal}.',
      title: 'Kam jde každá splátka',
      eyebrowInterest: 'Úrok',
      eyebrowPrincipal: 'Jistina',
      footnote: 'Každý měsíc stejná splátka, mění se poměr',
      tableCaption: 'Rozdělení na úrok a jistinu: {vendor}, vybrané okamžiky během splácení úvěru',
    },
    words: {
      month: 'Měsíc',
      payment: 'Splátka',
      interest: 'Úrok',
      principal: 'Jistina',
    },
    how: {
      heading: 'Jak srovnání funguje',
      intro:
        'Pro každého poskytovatele kalkulačka sestaví celý splátkový kalendář podle standardního anuitního vzorce:',
      symbols: {
        p: ' je jistina úvěru, ',
        r: ' je měsíční úroková sazba (roční sazba ÷ 12) a ',
        n: ' je počet měsíčních splátek.',
      },
      monthly:
        'Úrok každého měsíce se počítá ze zbývající jistiny, splátka se rozdělí mezi úrok a jistinu a jistina se sníží. Splátkový kalendář se počítá na nejmenší jednotku měny, například na haléře nebo centy. Mnoho poskytovatelů úvěrů počítá úrok po dnech, takže úrok na výpisu se trochu mění podle délky měsíce; tato kalkulačka účtuje každý měsíc dvanáctinu roční sazby, a její čísla se proto mohou od čísel poskytovatele o malé částky lišit.',
      apr: {
        strong: 'APR',
        rest: ' zahrnuje poplatek za sjednání a uzavření do sazby tak, že ho bere jako srážku předem z toho, co skutečně dostanete, a pak hledá měsíční sazbu, při které se současná hodnota smluvních splátek rovná této čisté částce. Tato měsíční sazba × 12 je zobrazené roční číslo, na stejném základě jako sazba, kterou zadáváte; dokumenty v EU, ve Spojeném království a v některých dalších zemích počítají se složeným úročením za rok, takže jejich číslo je vyšší.',
      },
      hybrid: {
        strong: 'Úvěry s pevnou a pak pohyblivou sazbou',
        rest: ' používají po dobu fixace počáteční sazbu a v měsíci změny splátku přepočítají, aby se úvěr při následné sazbě i tak splatil v původní době.',
      },
      lumps: {
        strong: 'Jednorázové mimořádné splátky',
        rest: ' se použijí na jistinu až po běžné měsíční splátce, takže ve stejném měsíci nenesou úrok.',
      },
      penalties: {
        strong: 'Poplatky za předčasné splacení',
        rest: ' se uplatní jen tehdy, když je úvěr celý splacen v posledním měsíci platnosti poplatku nebo dřív: mimořádnými splátkami, jednorázovými splátkami nebo refinancováním ve scénáři refinancování.',
      },
      note: 'Vše běží ve vašem prohlížeči a nic, co zadáte, se nikam neposílá. Tlačítkem „Kopírovat odkaz na toto porovnání“ uložíte všechny údaje do adresy, kterou můžete předat někomu dalšímu.',
    },
    horizon: {
      heading: 'Pokud prodám nebo refinancuji v...',
      lead: 'Úvěry vypadají v 36. měsíci úplně jinak než ve 360. měsíci. Každý řádek ukazuje, kde dlužník k tomuto datu skutečně stojí.',
      label: 'Horizont: ',
      inputAria: 'Horizont v měsících (text)',
      required: 'Zadejte horizont v\u00a0měsících, od 1 výš.',
      empty: 'Zadejte platné údaje a uvidíte stav k danému horizontu.',
      principalRepaid: 'Splacená jistina',
      interestPaid: 'Zaplacené úroky',
      balanceRemaining: 'Zbývající jistina',
      totalCashOut: 'Celkem vydáno',
    },
    refi: {
      heading: 'Scénář refinancování',
      lead: 'Porovnejte ponechání úvěru s jeho refinancováním v budoucím měsíci. Hodí se, když sazby klesnou nebo zvažujete splacení úvěru před změnou jeho sazby.',
      whichLoan: 'Který úvěr refinancovat?',
      required: 'Zadejte měsíc refinancování, novou sazbu a\u00a0novou dobu splatnosti.',
      requiredMonth: 'Zadejte měsíc refinancování.',
      requiredRate: 'Zadejte novou sazbu.',
      requiredTerm: 'Zadejte novou dobu splatnosti v\u00a0měsících.',
      atMonth: 'Refinancovat v měsíci',
      newRate: 'Nová sazba (%)',
      newTerm: 'Nová doba splatnosti (měsíce)',
      newFee: 'Nové náklady na uzavření',
      rollFee: 'Přičíst náklady na uzavření k nové jistině',
      empty: 'Vyberte platnou nabídku a zadejte měsíc refinancování, sazbu a dobu splatnosti a uvidíte úsporu.',
      keepTotal: 'Ponechat současný úvěr: celkem',
      refiTotal: 'Refinancovat: zaplaceno celkem (současný úvěr do refinancování, pak nový úvěr)',
      saves: 'Refinancování ušetří',
      costsMore: 'Refinancování stojí víc',
      breakEven: 'Doba návratnosti po refinancování',
      announceSaves: 'Refinancování ušetří celkem {amount}. Doba návratnosti: {time}.',
      announceCosts: 'Refinancování stojí celkem o {amount} víc. Doba návratnosti: {time}.',
      announcePenalty: 'Zahrnuje poplatek za předčasné splacení {amount}.',
      breakEvenHint: 'Za jak dlouho nižší předepsané splátky vrátí to, co refinancování stojí v hotovosti: náklady na uzavření zaplacené při refinancování a případný poplatek za předčasné splacení. Mimořádné splátky se nepočítají.',
      breakEvenLongerTerm: 'Delší nová doba splatnosti splátku sníží, ale přidá splátky na konci, takže se refinancování může vrátit a přesto vyjít celkově dráž: co platí, ukazují celkové částky výše.',
      breakEvenNever: 'Předepsané splátky náklady na refinancování nikdy nevyrovnají',
      penalty: 'Poplatek za předčasné splacení současného úvěru',
      penaltyHint: 'Refinancováním se současný úvěr splatí předčasně. Je započten v celkové částce refinancování.',
      extrasCarried: 'V tomto srovnání pokračují zadané mimořádné splátky jistiny i jednorázové splátky i u nového úvěru, stejně jako u současného.',
      fromFirstMonth: 'Od prvního měsíce',
      fromFirstMonthHint: 'Za refinancování se nic neplatí a předepsaná splátka je nižší hned od začátku.',
      nothingToRecoup: 'Žádné náklady k vrácení',
      nothingToRecoupHint: 'Za refinancování se nic neplatí a předepsaná splátka není nižší.',
      breakEvenBalanceHint: 'Se započtením vyšší jistiny: náklady na uzavření jsou součástí nového úvěru, takže jde o okamžik, kdy ušetřené splátky převáží to, co u něj dlužíte navíc, a případný poplatek za předčasné splacení. Mimořádné splátky se nepočítají.',
      breakEvenBalanceLongerTerm: 'Při delší nové době splatnosti nabíhá úrok i po datu, kdy by současný úvěr skončil, takže se tady refinancování může vrátit a přesto vyjít celkově dráž: co platí, ukazují celkové částky výše.',
      breakEvenBalanceNever: 'Ušetřené splátky nikdy nepřeváží to, co u nového úvěru dlužíte navíc',
    },
    disclaimer: {
      summary: 'Co výpočet předpokládá a\u00A0co vynechává',
      items: [
        'Výpočty předpokládají měsíční úročení a včasné splátky.',
        'APR se uvádí na stejném základě jako sazba, kterou zadáváte (měsíční sazba × 12), a\u00A0počítá se ze smluvního splátkového kalendáře (bez dobrovolných splátek navíc). Poplatek za sjednání a\u00A0uzavření zahrnuje do efektivních nákladů úvěru.',
        'Jurisdikce se liší v\u00A0tom, které další náklady (povinné pojištění, účty, daně) se musí započítat do jejich oficiálně uváděné sazby APR/RPSN.',
        'Jednorázový náklad lze přičíst do pole poplatku. Náklad placený každý měsíc výpočet nezahrnuje a\u00A0po přičtení jeho součtu za celou dobu jako poplatku vychází APR vyšší, než ve skutečnosti je.',
        'Kanadské hypotéky s\u00A0pevnou sazbou se obvykle uvádějí s\u00A0pololetním úročením (kanadský zákon Interest Act připouští roční nebo pololetní) a\u00A0brazilské a\u00A0některé britské produkty používají jiné zvyklosti úročení. U\u00A0těchto produktů budou zdejší čísla s\u00A0měsíčním úročením mírně nepřesná.',
        'Skutečné úvěry s\u00A0pohyblivou sazbou sledují referenční sazbu plus marži a\u00A0mohou mít stropy sazby, které tato kalkulačka neuplatňuje. Následná sazba, kterou zadáte, je váš vlastní předpoklad pro případ „co kdyby“.',
        'Když se sazba změní, kalkulačka přepočítá splátku tak, aby úvěr i\u00A0tak skončil v\u00A0původní době splatnosti, pokud nezvolíte „Splátka zůstane, změní se doba splatnosti“. Někteří poskytovatelé, často u\u00A0hypoték s\u00A0pohyblivou sazbou v\u00A0Indii, nechávají splátku stejnou a\u00A0místo toho mění počet měsíců, což mění celkový úrok.',
        'Skutečná pohyblivá sazba se také může změnit mnohokrát. Tady je vidět jedna změna.',
        'Výpočet nezahrnuje daň z\u00A0nemovitosti, poplatky za správu domu či společných prostor, pojištění domu ani to, jak se u\u00A0vás daňově posuzují úroky z\u00A0úvěru.',
        'Tato čísla jsou odhady ze zadaných údajů. Rozhodující jsou čísla v\u00A0nabídkovém dokumentu samotného poskytovatele úvěru.',
      ],
    },
    months: {
      na: 'není k dispozici',
      one: '1 měs.',
      some: '{m} měs.',
      year: '1 r.',
      years: '{y} r.',
      yearsAndMonth: '{years} 1 měs.',
      yearsSome: '{years} {m} měs.',
    },
    engine: {
      errors: {
        principal: 'Jistina musí být větší než nula.',
        payment: 'Měsíční splátka musí být větší než nula.',
        belowInterest:
          'Měsíční splátka je příliš nízká na to, aby úvěr kdy splatila; nepokryje ani úrok za první měsíc.',
        notAmortizing: 'Úvěr se během {months} měs. nesplatí. Zvyšte měsíční splátku.',
        term: 'Doba splatnosti musí být alespoň jeden měsíc.',
        amount: 'Zadejte výši úvěru větší než nula.',
        amountUnreadable: 'Výši úvěru se nepodařilo přečíst. Použijte jen číslice, například 250000.',
        paymentUnreadable: 'Měsíční splátku se nepodařilo přečíst. Použijte jen číslice, například 1500.',
        amountMax: 'Tato výše úvěru je pro nástroj příliš velká. Zadejte menší částku.',
        tooSmall: 'Úvěr je na tuto dobu splatnosti příliš malý. Zadejte vyšší částku nebo kratší dobu splatnosti.',
        interestOnly: 'Při této částce, sazbě a\u00a0době splatnosti pokryje měsíční splátka jen úrok, takže se úvěr nikdy nesplatí. Zadejte nižší sazbu, kratší dobu splatnosti nebo vyšší částku.',
        rate: 'Zadejte úrokovou sazbu 0 nebo vyšší.',
        initialFixed: 'Počáteční období fixace je celý počet měsíců, od 1 výše. Opravte ho, nebo v\u00a0části „Struktura sazby“ vyberte „Pevná“.',
        termMin: 'Zadejte dobu splatnosti alespoň jeden měsíc.',
        termMax: 'Doba splatnosti nesmí přesáhnout {months} měs.',
        paymentEnter: 'Zadejte měsíční splátku větší než nula.',
        hybridMode: 'Úvěry s pevnou a pak pohyblivou sazbou potřebují pevnou dobu splatnosti: u volby „Počítat“ vyberte „Měsíční splátka“.',
        refiOriginal: 'Původní úvěr je neplatný; refinancování nelze spočítat.',
        optionalUnreadable: 'Jedno z nepovinných polí se nepodařilo přečíst. Použijte jen číslice, nebo pole vymažte.',
        /** The points cost is larger than the fee it is part of. Never quotes what was typed. */
        pointsAboveFee: 'Cena bodů je vyšší než poplatek výše. Poplatek body zahrnuje, takže nemůže být nižší. Zadejte vyšší poplatek nebo nižší cenu bodů.',
        rateChangeIncomplete: 'Sazba této nabídky je pevná, pak pohyblivá, takže potřebuje počáteční období fixace v\u00a0délce alespoň jednoho měsíce a\u00a0následnou sazbu. Doplňte, co chybí, nebo v\u00a0části „Struktura sazby“ vyberte „Pevná“.',
        lumpMonth: 'U\u00A0každé mimořádné splátky zadejte celý měsíc od 1 do 1 200.',
        termWhole: 'Doba splatnosti je celý počet měsíců, například 360. Opravte ji.',
        penaltyMonth: 'Měsíc, do kterého poplatek platí, je celý měsíc, například 36. Opravte ho, nebo pole vymažte.',
        refiMonth: 'Měsíc refinancování musí být alespoň 1.',
        refiMonthEnd: 'Měsíc refinancování musí být před koncem původního úvěru.',
        refiRate: 'Nová sazba musí být 0 nebo vyšší.',
        refiTerm: 'Nová doba splatnosti musí být alespoň 1 měsíc.',
        refiBalance: 'Původní úvěr nemá v měsíci refinancování žádnou zbývající jistinu.',
        newLoan: 'Nový úvěr není platný.',
      },
      warnings: {
        precision:
          'Interní kontrola přesnosti: součet jistiny {sum} ≠ {expected}. Nahlaste to prosím.',
        subsequentRate:
          'Po počátečním období fixace je následná sazba tak vysoká, že přepočtená splátka sotva pokryje úrok.',
        rateNeverChanges: 'Sazba se během této doby splatnosti nezmění, takže se následná sazba nepoužije.',
        lumpUnused: 'Tento úvěr je splacen v\u00a0měsíci {payoffMonth}, dřív než by přišla jednorázová mimořádná splátka v\u00a0měsíci {month}, takže se nepoužije.',
        lumpsUnused: 'Tento úvěr je splacen v\u00a0měsíci {payoffMonth}, dřív než by přišly jednorázové mimořádné splátky od měsíce {month}, takže se nepoužijí.',
        lumpPartUsed: 'Jednorázová mimořádná splátka v\u00a0měsíci {month} je vyšší než tehdy zbývající jistina, takže se z\u00a0ní použije jen část.',
        lumpsPartUsed: 'Jednorázové mimořádné splátky v\u00a0měsíci {month} jsou vyšší než tehdy zbývající jistina, takže se z\u00a0nich použije jen část.',
        aprNever: 'APR se tu neukazuje: povinná splátka sama tento úvěr nikdy nesplatí, protože není vyšší než úrok za první měsíc. To, co platíte navíc, úvěr splatí, ale APR se počítá jen ze splátek, které vyžaduje smlouva.',
        aprAfterChange: 'APR se tu neukazuje: po změně sazby není povinná splátka vyšší než úrok, takže sama tento úvěr nikdy nesplatí. To, co platíte navíc, úvěr splatí, ale APR se počítá jen ze splátek, které vyžaduje smlouva.',
        aprLimit: 'APR se tu neukazuje: povinné splátky samy tento úvěr nesplatí do 1\u00a0200 měsíců, nejdelší doby, kterou kalkulačka počítá. To, co platíte navíc, úvěr splatí, ale APR se počítá jen ze splátek, které vyžaduje smlouva.',
        lastPayment: 'Poslední splátka, v\u00a0měsíci {month}, je víc než dvojnásobek měsíční splátky. Měsíční splátka i\u00a0úrok za každý měsíc se zaokrouhlují na nejmenší jednotku měny, takže každý měsíc může zůstat nesplacená nepatrná částka. Za dlouhou dobu splatnosti se to nasčítá, i\u00a0s\u00a0případným úrokem, a\u00a0poslední splátka to doplatí. Poskytovatel úvěru může zaokrouhlovat jinak, takže poslední splátka podle smlouvy se může lišit.',
      },
    },
  },
};

/** Marathi. Vocabulary from docs/i18n/mr-glossary.md. */
export const loanComparisonMr: typeof loanComparisonEn = {
  meta: {
    title: 'कर्जांची तुलना करणारा कॅल्क्युलेटर: शेजारी शेजारी, अनेक चलनांत | nidhi',
    description: 'मोफत कॅल्क्युलेटर: कर्जाच्या दोन ते पाच ऑफरची शेजारी शेजारी तुलना करा: मासिक हप्ता, परतफेडीचा काळ, एकूण व्याज, APR आणि एकूण खर्च. अनेक चलनांमध्ये.',
  },
  schema: {
    name: 'nidhi कर्जांची तुलना',
    alternateNames: [
      'nidhi कर्जांची तुलना करणारा कॅल्क्युलेटर',
      'nidhi कर्ज तुलना साधन',
      'nidhi कर्ज कॅल्क्युलेटर',
      'nidhi अनेक चलनांतील कर्ज तुलना साधन',
      'nidhi अनेक चलनांतील कर्ज कॅल्क्युलेटर',
      'nidhi कर्जांची शेजारी शेजारी तुलना',
    ],
    operatingSystem: 'कोणतेही (वेब ब्राउझर)',
    browserRequirements: 'JavaScript आवश्यक. आधुनिक ब्राउझर.',
    featureList: [
      'कर्जाच्या 2 ते 5 ऑफरची शेजारी शेजारी तुलना',
      'प्रत्येक ऑफरसाठी APR (वार्षिक टक्केवारी दर), ज्यात शुल्क एकाच, तुलना करता येणाऱ्या दरात सामावलेले असते',
      'प्रत्येक कर्जासाठी व्याज आणि मुद्दल यांच्या विभागणीचा आलेख, कर्जाच्या संपूर्ण काळात प्रत्येक हप्ता कुठे जातो हे दाखवणारा',
      '38 चलनांची सोय, ज्यात INR, USD, EUR, GBP, CHF, JPY, CNY, CAD, AUD, SGD',
      'ठरावीक मुदतीसाठी मासिक हप्ता काढा, किंवा ठरावीक हप्त्यासाठी परतफेडीचा काळ काढा',
      'कर्जप्रक्रिया शुल्क आणि दरमहा अतिरिक्त मुद्दल यांचे गणित',
      'प्रगत पर्याय: बदलाच्या वेळी हप्त्यांची पुनर्गणना असलेली, आधी ठरावीक मग बदलत्या दराची कर्जे, डिस्काउंट पॉइंट्सचा खर्च वसूल होण्याचा टप्पा, एकरकमी मुदतपूर्व परतफेड, मुदतपूर्व परतफेडीवरील दंड',
      'कालावधीचे विश्लेषण (“N व्या महिन्यात विक्री केली तर”): प्रत्येक ऑफरसाठी फेडलेले मुद्दल, भरलेले व्याज, बाकी कर्ज आणि खर्च झालेली एकूण रक्कम',
      'पुनर्वित्त परिदृश्य: “तसेच ठेवा” विरुद्ध “पुनर्वित्त करा”, व्यवहार खर्च आणि खर्च वसूल होण्याच्या टप्प्यासह',
      'चलनाच्या सर्वात लहान एककापर्यंत अचूक, पूर्णांकांवर आधारित कर्जफेडीचे वेळापत्रक',
      'कोणत्याही तुलनेची शेअर करता येणारी URL, सर्व प्रगत रकान्यांसह',
    ],
  },
  page: {
    useCases: [
      "बँकेची ऑफर आणि डीलरचे फायनान्सिंग यांची एकूण खर्चावरून तुलना करणे, फक्त मासिक हप्त्यावरून नाही.",
      "सध्याचे कर्ज ठेवण्याच्या तुलनेत रीफायनान्स केल्यास किती खर्च किंवा बचत होईल हे पाहणे, क्लोजिंग खर्च आणि मुदतीपूर्वी फेडण्याचा कोणताही दंड धरून.",
      "दर महिन्याला थोडे जास्त फेडल्यास किती बचत होईल, आणि कर्ज किती लवकर संपेल हे पाहणे.",
    ],
    plannerPoints: [
      "तुम्ही निवडलेले कर्ज तुमच्या इतर कर्जांसोबत, तुमच्या मालमत्तेशेजारी असेल.",
      "गृहकर्ज घेऊन घर घेतल्यास तुमच्या बचतीवर आणि निवृत्तीवर काय परिणाम होतो, ते तो दाखवेल.",
    ],
    breadcrumb: {
      home: 'मुख्यपृष्ठ',
      freeTools: 'मोफत साधने',
      this: 'कर्जांची तुलना',
    },
    title: {
      lead: 'कर्जांची तुलना',
      wide: ': कर्जाच्या ऑफरची शेजारी शेजारी तुलना करा',
    },
    lead: {
      before: 'कर्जाच्या दोन ते पाच ऑफर भरा. मासिक हप्ता, परतफेडीचा काळ, भरलेली एकूण रक्कम आणि APR पाहा; APR म्हणजे शुल्क व्याजदरात सामावून घेणारा एकाच आकड्यातील खर्च.',
      wide: 'प्रत्येक हप्ता व्याज आणि मुद्दल यांच्यात कसा विभागला जातो ते पाहा.',
      after: 'सगळे तुमच्या ब्राउझरमध्ये चालते; तुम्ही लिहिलेले काहीही कुठेही पाठवले जात नाही.',
    },
    faq: {
      heading: 'वारंवार विचारले जाणारे प्रश्न',
      groups: [
        {
          title: 'सुरुवात',
          items: [
            {
              q: 'कर्जांच्या तुलनेचे हे साधन कसे काम करते?',
              a: 'दोन ते पाच ऑफरची शेजारी शेजारी तुलना करण्यासाठी प्रत्येक कर्जदात्याची कर्जाची रक्कम, वार्षिक व्याजदर, आणि वर्षे व महिन्यांतील मुदत किंवा मासिक हप्ता यांपैकी एक भरा. कॅल्क्युलेटर प्रत्येक कर्जासाठी कर्जफेडीचे संपूर्ण वेळापत्रक तयार करतो आणि मासिक हप्ता, परतफेडीपर्यंतचे एकूण महिने, एकूण व्याज, APR (जो शुल्क व्याजदरात सामावून घेतो) आणि भरलेली एकूण रक्कम दाखवतो.',
            },
            {
              q: 'कोणत्या प्रकारच्या कर्जांची तुलना करता येते?',
              a: 'नेहमीच्या परतफेड योजनांवरील गहाण कर्जे, वाहन कर्जे, वैयक्तिक कर्जे आणि शैक्षणिक कर्जे. कॅल्क्युलेटर ठरावीक दराची कर्जे आणि आधी ठरावीक, मग बदलत्या दराची कर्जे हाताळतो, ज्यात सुरुवातीच्या ठरावीक दरानंतर वेगळा दर लागू होतो. फक्त व्याज भरण्याचे कालावधी आणि शेवटी एकरकमी मोठा हप्ता (balloon payment) यांचे गणित यात नाही.',
            },
            {
              q: 'एका वेळी किती कर्जांची तुलना करता येते?',
              a: 'दोन ते पाच. सुरुवातीला दोन कार्डे शेजारी शेजारी असतात. “ऑफर जोडा” या टाइलने आणखी ऑफर जोडा. प्रत्येक कार्डवर काढून टाकण्याचे बटण असते.',
            },
            {
              q: 'वेगवेगळ्या मुदती किंवा दरांच्या कर्जांची तुलना करता येते का?',
              a: 'हो. प्रत्येक ऑफरची मुदत, दर, शुल्क आणि मासिक हप्ता वेगवेगळे असू शकतात. प्रत्येक कार्डवर मासिक हप्ता (ठरावीक मुदत) किंवा परतफेडीचा काळ (ठरावीक मासिक हप्ता) काढता येतो.',
            },
            {
              q: 'कोणते रकाने आवश्यक आहेत?',
              a: 'कर्जाची रक्कम, वार्षिक व्याजदर, आणि वर्षे व महिन्यांतील मुदत किंवा मासिक हप्ता (तुम्हाला काय काढायचे आहे त्यानुसार). यांच्यावर लाल तारका असते. “आधी ठरावीक, मग बदलता” निवडल्यास सुरुवातीचा ठरावीक कालावधी आणि नंतरचा दर हेही भरावे लागतात. कार्डवरील इतर प्रत्येक रकाना (कर्जप्रक्रिया शुल्क, अतिरिक्त मुद्दल, पॉइंट्स, एकरकमी रकमा, मुदतपूर्व परतफेडीवरील दंड) ऐच्छिक आहे आणि तो पूर्वनिश्चित मूल्यावर ठेवता येतो.',
            },
            {
              q: 'माझा डेटा कुठे पाठवला जातो का?',
              a: 'नाही. सगळे तुमच्या ब्राउझरमध्ये चालते; कोणतीही माहिती कोणत्याही सर्व्हरकडे पाठवली जात नाही. साधन वापरताना पानाच्या पत्त्यात काहीही जात नाही. तुम्ही शेअर लिंक कॉपी करता तेव्हा तुमची मूल्ये लिंकमध्ये # चिन्हानंतर जातात, पत्त्याचा हा भाग ब्राउझर कधीच सर्व्हरकडे पाठवत नाहीत, आणि वापराचे विश्लेषण सुरू होण्यापूर्वी पान ती पत्त्याच्या पट्टीतून काढून टाकते.',
            },
          ],
        },
        {
          title: 'APR आणि शुल्क',
          items: [
            {
              q: 'APR म्हणजे काय आणि इथे तो कसा काढला जातो?',
              a: 'APR (वार्षिक टक्केवारी दर) सुरुवातीचे शुल्क कर्जाच्या खर्चात एकाच वार्षिक दराच्या रूपात सामावून घेतो, म्हणजे वेगवेगळ्या शुल्कांच्या दोन ऑफरची एकाच आकड्यावर तुलना करता येते. हा कॅल्क्युलेटर शुल्क हे कर्जदाराला दिलेल्या मुद्दलातून सुरुवातीलाच झालेली वजावट मानतो, आणि मग असा मासिक दर काढतो ज्यावर कराराप्रमाणेच्या हप्त्यांचे वर्तमान मूल्य त्या निव्वळ रकमेइतके होते. मग या मासिक दराला 12 ने गुणून वार्षिक आकडा काढला जातो, म्हणजे APR तुम्ही भरलेल्या दराच्याच आधारावर असतो: शुल्क नसेल तर दोन्ही सारखेच असतात. अमेरिकेत आणि भारतात कागदपत्रांत तो असाच दिला जातो, आणि ऑस्ट्रेलिया आपला तुलना दर (comparison rate) असाच सांगतो, जो एका प्रमाणित नमुना कर्जावर काढला जातो. कॅनडा आणि जपानही चक्रवाढ धरत नाहीत, पण स्वतःची सूत्रे वापरतात, त्यामुळे शुल्क असल्यास त्यांचे आकडे या आकड्यापेक्षा वेगळे असू शकतात. युरोपियन युनियनमध्ये (तिथे या आकड्याला APRC म्हणतात), UK मध्ये, स्वित्झर्लंड, ब्राझील, मेक्सिको, तुर्की आणि हाँगकाँगमध्ये कागदपत्रांत मासिक दरावर वर्षभर चक्रवाढ धरली जाते, त्यामुळे त्याच कर्जासाठी त्यांवरचा आकडा जास्त असतो: इथला 6.50% तिथे 6.70% होतो, आणि 20% तिथे 21.94%. इतर देश यांपैकी एक किंवा स्वतःचा नियम वापरू शकतात, त्यामुळे या आकड्याशी तुलना करण्यापूर्वी कर्जदात्याच्या कागदपत्रात कोणती पद्धत आहे ते तपासा.',
            },
            {
              q: 'APR सहसा जाहिरातीतील दरापेक्षा जास्त का असतो?',
              a: 'जाहिरातीतील दर फक्त मुद्दलाचा खर्च धरतो. APR शुल्कही धरतो, जे कर्जदार भरतो पण वापरू शकत नाही, त्यामुळे कर्जदाराला प्रत्यक्ष मिळालेल्या पैशांवर तो भरत असलेला दर जास्त असतो. सारखाच जाहिरातीतील दर असलेल्या दोन कर्जांचे APR खूप वेगळे असू शकतात, आणि कमी जाहिरातीतील दर असलेल्या कर्जाचा APR, जास्त जाहिरातीतील दर असलेल्या पण शुल्क नसलेल्या कर्जापेक्षा जास्त असू शकतो. ज्या कागदपत्रांत मासिक दरावर चक्रवाढ धरली जाते, जसे युरोपियन युनियन आणि UK मध्ये, त्यांत APR शुल्क नसतानाही जाहिरातीतील दरापेक्षा थोडा जास्त असतो; इथे शुल्क नसेल तर दोन्ही सारखेच असतात. सविस्तर माहितीसाठी कर्जाच्या अटी समजून घेण्यावरचा धडा पाहा.',
            },
            {
              q: 'मी दरमहा भरणार असलेले अतिरिक्त मुद्दल APR मध्ये धरले जाते का?',
              a: 'नाही. APR हे कर्जदाता आकारत असलेल्या कराराप्रमाणेच्या खर्चाचे मोजमाप आहे, तुम्ही स्वेच्छेने करत असलेल्या कृतींचे नाही. अतिरिक्त मुद्दल भरणे ऐच्छिक आहे, आणि ते धरल्यास जाहीर APR प्रत्यक्षापेक्षा कमी दिसेल. “प्रत्येक हप्ता कुठे जातो” हा आलेख आणि APR ची ओळ दोन्ही कराराचे वेळापत्रक (अतिरिक्त मुद्दलाशिवाय) वापरतात; मासिक हप्ता, परतफेडीचा काळ आणि भरलेली एकूण रक्कम हे आकडे तुमच्या अतिरिक्त भरण्यांसह असलेल्या वेळापत्रकावर आधारित असतात.',
            },
            {
              q: 'सक्तीचा विमा किंवा सोबत जोडलेली उत्पादने शुल्कात धरावीत का?',
              a: 'एखादा कर्जदाता कर्जासोबत एखादे उत्पादन घेणे बंधनकारक करत असेल (जीवन विमा, खाते, गुंतवणूक उत्पादन), तर त्या उत्पादनाचा खर्च तुमच्या कर्जाच्या खऱ्या खर्चाचा भाग आहे. अशी उत्पादने अधिकृत APR मध्ये धरावीत की नाहीत याचे नियम देशानुसार वेगळे आहेत. सुरुवातीला एकदाच भरला जाणारा खर्च शुल्काच्या रकान्यात जातो. दर महिन्याला भरला जाणारा खर्च, उदाहरणार्थ विम्याचा हप्ता, इथे धरलेला नाही: त्याची संपूर्ण काळातील रक्कम शुल्कात जोडली, तर ती पहिल्याच दिवशी भरल्यासारखी धरली जाते, आणि APR प्रत्यक्षापेक्षा जास्त दिसतो. तो APR वरची मर्यादा समजा; एकूण भरलेल्या रकमेत विम्याचा हप्ता तरीही पूर्ण धरलेला असतो, त्यामुळे एकूण रकमांचीही तुलना करा.',
            },
            {
              q: 'कॅल्क्युलेटर कर्जप्रक्रिया शुल्क आणि व्यवहार खर्च हाताळतो का?',
              a: 'हो. प्रत्येक ऑफरच्या कार्डवर “खर्च आणि शुल्क” खाली “कर्जप्रक्रिया / व्यवहार शुल्क” या रकान्यात ते भरा. प्रत्येक ऑफरची भरलेली एकूण रक्कम आणि APR या दोन्हींत शुल्काचा समावेश असतो.',
            },
          ],
        },
        {
          title: 'मुदतपूर्व परतफेड, पॉइंट्स आणि दंड',
          items: [
            {
              q: 'दरमहा अतिरिक्त मुद्दल भरण्याचे गणित करता येते का?',
              a: 'हो. प्रत्येक ऑफरच्या कार्डवरील मुदतपूर्व परतफेडीच्या गटात “दरमहा अतिरिक्त मुद्दल” खाली रक्कम भरा. कॅल्क्युलेटर ती दर महिन्याला थेट मुद्दलात जमा करतो, त्यामुळे परतफेडीचा काळ कमी होतो आणि एकूण व्याज घटते.',
            },
            {
              q: 'एकरकमी मुदतपूर्व परतफेड कशी भरायची?',
              a: 'प्रत्येक भरणा स्वतंत्र ओळीत भरा. उदाहरणार्थ, पहिल्या वर्षाच्या शेवटी 5,000\u00A0च्या मुदतपूर्व परतफेडीसाठी महिना म्हणून 12 आणि रक्कम म्हणून 5000 भरा. एकाच महिन्यातील भरणे एकत्र जोडले जातात. त्या महिन्याचा नेहमीचा हप्ता भरल्यानंतर एकरकमी भरण्याने बाकी मुद्दल कमी होते. त्यामुळे त्या महिन्याचे व्याज बदलत नाही. कर्ज सहसा कराराच्या मुदतीपेक्षा लवकर फिटते आणि एकूण व्याज त्या प्रमाणात कमी होते.',
            },
            {
              q: 'पॉइंट्सचा खर्च वसूल होण्याचा टप्पा कसा काम करतो?',
              a: 'डिस्काउंट पॉइंट्स म्हणजे कमी व्याजदरासाठी सुरुवातीला भरलेला खर्च. ते फायदेशीर ठरतात की नाही हे तुम्ही कर्ज किती काळ ठेवता यावर अवलंबून असते. पॉइंट्सचा खर्च आणि त्यांनी व्याजदरात केलेली कपात भरा, आणि कॅल्क्युलेटर “पॉइंट्स न भरलेले” असे काल्पनिक मूळ कर्ज (तेच कर्ज, शुल्कातून पॉइंट्सचा खर्च वजा आणि दरात कपातीएवढी वाढ) तयार करून दोन्हींची तुलना करतो. “पॉइंट्सचा खर्च वसूल होण्याचा टप्पा” ही ओळ सुरुवातीचा खर्च भरून निघण्यासाठी कमी हप्त्यांचे किती महिने लागतात ते दाखवते. नवीन मासिक हप्ता प्रत्यक्षात कमी नसेल, तर हा टप्पा “कधीच नाही” असा दाखवला जातो.',
            },
            {
              q: 'मुदतपूर्व परतफेडीवरील दंड कसा काम करतो?',
              a: 'काही कर्जांवर लवकर फेड केल्यास दंड आकारला जातो. दंड बाकी कर्जाची टक्केवारी म्हणून आणि तो लागू असलेला शेवटचा महिना भरा. कर्ज (एकरकमी रकमा, अतिरिक्त मुद्दल किंवा पुनर्वित्तामुळे) त्या महिन्यात किंवा त्याआधी पूर्ण फिटले तरच दंड आकारला जातो. कॅल्क्युलेटर तो दंड त्या ऑफरच्या भरलेल्या एकूण रकमेत जोडतो. काही करारांत कर्जाचा काही भाग लवकर फेडल्यावरही शुल्क लागते, बहुधा वार्षिक सवलतीच्या मर्यादेपलीकडे; ते इथे धरलेले नाही.',
            },
          ],
        },
        {
          title: 'आधी ठरावीक, मग बदलत्या दराची कर्जे',
          items: [
            {
              q: 'ज्या कर्जाचा दर आधी ठरावीक असतो आणि मग बदलतो (अमेरिकेत हायब्रिड किंवा ARM कर्ज), ते कॅल्क्युलेटर कसे हाताळतो?',
              a: '“व्याजदराची रचना” या गटात दराचा प्रकार “आधी ठरावीक, मग बदलता” करा, मग सुरुवातीचा ठरावीक कालावधी (उदा. पाच वर्षे ठरावीक दरासाठी 60 महिने) आणि ठरावीक कालावधीनंतर लागू होणारा दर भरा. कर्जफेडीचे वेळापत्रक बदलाच्या महिन्यापर्यंत सुरुवातीचा दर वापरते. पूर्वनिश्चितपणे, कॅल्क्युलेटर नवा दर आणि बाकी कर्ज वापरून हप्ता पुन्हा काढतो. कर्जाची मुदत तीच राहते. APR हे वेळापत्रक आणि तुम्ही भरलेला दर वापरून काढला जातो. काही कर्जदाते, बहुतेकदा भारतातील बदलत्या दराच्या गृहकर्जांत, हप्ता तोच ठेवतात आणि त्याऐवजी मुदत बदलतात. यामुळे एकूण व्याज बदलते. हे कसे होते ते पाहण्यासाठी “दर बदलल्यावर” खाली “हप्ता तोच राहतो, मुदत बदलते” निवडा. प्रत्यक्ष बदलता दर अनेक वेळा बदलू शकतो; इथे एकच बदल दिसतो.',
            },
            {
              q: 'मी “परतफेडीचे महिने” निवडल्यावर “आधी ठरावीक, मग बदलता” हा पर्याय बंद का होतो?',
              a: 'दर बदलल्यावर हप्ता पुन्हा काढण्यासाठी कॅल्क्युलेटरला कराराची ठरावीक मुदत लागते. “परतफेडीचे महिने” निवडल्यास तुम्ही त्याऐवजी ठरावीक मासिक हप्ता देता. हा पर्याय सुरू करण्यासाठी “काय काढायचे” मध्ये “मासिक हप्ता” निवडा.',
            },
          ],
        },
        {
          title: 'विश्लेषणाचे टॅब',
          items: [
            {
              q: '“प्रत्येक हप्ता कुठे जातो” हा आलेख काय दाखवतो?',
              a: 'तो कर्जाच्या प्रत्येक वर्षातील एक प्रातिनिधिक मासिक हप्ता त्याच्या व्याज आणि मुद्दल या भागांमध्ये विभागून एकाच स्तंभावर रचून दाखवतो. प्रत्येक स्तंभाची एकूण उंची सारखीच असते (तोच मासिक हप्ता), पण विभागणी नाट्यमयरीत्या बदलते: सुरुवातीच्या वर्षांत जवळपास संपूर्ण हप्ता व्याज असतो, तर शेवटच्या वर्षांत जवळपास संपूर्ण हप्ता मुद्दल असतो. या हिशेबात दीर्घ कर्जाच्या सुरुवातीला केलेली मुदतपूर्व परतफेड, नंतर केलेल्या तेवढ्याच परतफेडीपेक्षा जास्त व्याज वाचवते: मुद्दलातून सुरुवातीलाच कमी केलेल्या प्रत्येक युरोवर उरलेल्या मुदतीचे व्याज लागत नाही.',
            },
            {
              q: 'कालावधीचे विश्लेषण (“तुम्ही … महिन्याला विकले किंवा पुनर्वित्त केले तर”) म्हणजे काय?',
              a: 'कर्जे 36 व्या महिन्यात आणि 360 व्या महिन्यात खूप वेगळी दिसतात. “लवकर विकल्यास” हा टॅब विचारतो: तुम्ही निवडलेल्या महिन्यात तुम्ही प्रत्यक्षात किती मुद्दल फेडले आहे, किती व्याज भरले आहे, बाकी कर्ज किती आहे, आणि आत्तापर्यंत एकूण किती पैसे खर्च झाले आहेत (हप्ते आणि कर्जप्रक्रिया शुल्क)? कराराची मुदत संपण्याच्या खूप आधी तुम्ही विक्री करण्याची, स्थलांतराची किंवा पुनर्वित्ताची शक्यता असेल, तर हा दृष्टिकोन उपयोगी पडतो, कारण 360 महिन्यांत सर्वात कमी एकूण खर्च असलेली ऑफर 60 व्या महिन्यात बाहेर पडल्यास सर्वात कमी खर्चाची असेलच असे नाही.',
            },
            {
              q: 'पुनर्वित्त परिदृश्य कसे काम करते?',
              a: 'कोणत्या ऑफरचे कर्ज पुनर्वित्त करायचे, पुनर्वित्त कोणत्या महिन्यात होते, नवीन दर, नवीन मुदत आणि व्यवहार खर्च असल्यास ते निवडा. कॅल्क्युलेटर “मूळ कर्ज शेवटपर्यंत तसेच ठेवा” आणि “पुनर्वित्ताच्या महिन्यापर्यंत मूळ हप्ते भरा, मग बाकी कर्ज स्वतःच्या कराराच्या शेवटापर्यंत चालणाऱ्या नवीन कर्जाने फेडा” या दोन्हींमध्ये खर्च झालेल्या एकूण पैशांची तुलना करतो. मूळ कर्जावर मुदतपूर्व परतफेडीचा दंड असेल आणि तो पुनर्वित्ताच्या महिन्यात अजून लागू असेल, तर तो पुनर्वित्ताच्या बाजूला जोडला जातो. मूळ कर्जासाठी भरलेले अतिरिक्त हप्ते आणि नंतरच्या एकरकमी रकमा नवीन कर्जावरही चालू राहतात, त्यामुळे दोन्ही बाजू एकाच पद्धतीने फेडल्या जातात. तो खर्च वसूल होण्याचा टप्पाही सांगतो: पुनर्वित्ताच्या वेळी भरलेला व्यवहार खर्च आणि असा दंड भरून निघण्यासाठी कमी हप्त्यांचे किती महिने लागतात (व्यवहार खर्च नवीन कर्जात जोडला, तर हा टप्पा वाढलेली बाकीही धरतो: ज्या महिन्यापासून हप्त्यांतील बचत जास्तीच्या बाकीपेक्षा जास्त होते तो महिना). हा टप्पा दोन्ही कर्जांच्या देय हप्त्यांची तुलना करतो, अतिरिक्त भरणा वगळून. त्या हप्त्यांतून हा खर्च कधीच भरून निघत नसेल, तर हा टप्पा “कधीच नाही” असतो.',
            },
          ],
        },
        {
          title: 'शेअर करणे आणि अचूकता',
          items: [
            {
              q: 'शेअर लिंक स्वयंपूर्ण असतात का?',
              a: 'हो. शेअर लिंकमध्ये पाहणाऱ्याला लागणारी प्रत्येक माहिती असते: प्रत्येक ऑफरचा प्रत्येक रकाना (दराचा प्रकार, नंतरचा दर, पॉइंट्स, एकरकमी रकमा, मुदतपूर्व परतफेडीवरील दंड), चलन, उघडा असलेला विश्लेषणाचा टॅब, आणि कालावधी व पुनर्वित्त परिदृश्याची माहिती. तुम्ही पाहत असलेल्या त्याच दृश्यावर पाहणारी व्यक्ती तुमच्या सर्व माहितीसह पोहोचते. URL मध्ये फक्त पूर्वनिश्चित मूल्यांपेक्षा वेगळी मूल्ये असतात, त्यामुळे नवीन तुलनेची लिंकही छोटी राहते.',
            },
            {
              q: 'हिशेब किती अचूक असतात?',
              a: 'दशांश पूर्णांकनाच्या चुका टाळण्यासाठी कर्जफेडीचे सर्व हिशेब चलनाच्या सर्वात लहान एककाच्या (जसे सेंट किंवा पैसा) पूर्णांकांमध्ये होतात. मासिक हप्त्याचे सूत्र सर्वात जवळच्या अशा एककापर्यंत पूर्णांकित केले जाते, आणि प्रत्येक वेळापत्रकातील शेवटचा हप्ता असा जुळवला जातो की मुद्दलाच्या भरण्यांची बेरीज मूळ कर्जाच्या रकमेइतकीच होते. APR त्याच पूर्णांक वेळापत्रकावरील वर्तमान मूल्याच्या समीकरणातून द्विभाजन पद्धतीने काढला जातो, कोणत्याही प्रत्यक्ष कर्जदात्याच्या माहितीपत्रकापेक्षा खूप जास्त अचूकतेने.',
            },
          ],
        },
        {
          title: 'अनेक चलनांची सोय',
          items: [
            {
              q: 'कोणती चलने उपलब्ध आहेत?',
              a: '38 चलने उपलब्ध आहेत, ज्यात भारतीय रुपया (INR), अमेरिकी डॉलर (USD), युरो (EUR), ब्रिटिश पाउंड (GBP), स्विस फ्रँक (CHF), जपानी येन (JPY), चिनी युआन (CNY), कॅनेडियन डॉलर (CAD), ऑस्ट्रेलियन डॉलर (AUD), सिंगापूर डॉलर (SGD), बांगलादेशी टका (BDT), केनियन शिलिंग (KES), पश्चिम आणि मध्य आफ्रिकन CFA फ्रँक (XOF, XAF), आणि नॉर्डिक, मध्य युरोपियन, लॅटिन अमेरिकन, दक्षिण आशियाई, आग्नेय आशियाई आणि आफ्रिकन प्रमुख चलने आहेत. प्रत्येक चलन त्याच्या स्वतःच्या पद्धतीने दाखवले जाते. उदाहरणार्थ, INR भारतीय लाख/कोटी पद्धतीचे गट वापरते (1,23,45,678) आणि JPY मध्ये दशांश नसतात.',
            },
            {
              q: 'इथे “अनेक चलने” याचा अर्थ काय?',
              a: 'याचा अर्थ कॅल्क्युलेटर तुम्ही निवडलेल्या चलनाच्या पद्धतीने माहिती आणि निकाल लिहितो. चिन्ह, दशांश स्थाने आणि अंकांचे गट हे सगळे त्या चलनानुसार बदलतात. गणित मात्र तेच राहते: ठरावीक दराचे, हप्त्यांनी फिटणारे कर्ज एककांना डॉलर, रुपये किंवा येन काहीही म्हटले तरी सारखेच वागते. एका तुलनेतील सर्व कर्जांचे चलन एकच असते, कारण चालू विनिमय दराशिवाय (exchange rate) वेगवेगळ्या चलनांमधील नाममात्र हप्त्यांची तुलना दिशाभूल करणारी ठरेल.',
            },
          ],
        },
      ],
    },
    related: {
      heading: 'कशावरही सही करण्यापूर्वी',
      items: [
        {
          kicker: 'तुलना कशी करायची',
          title: 'कर्जाच्या अटी समजून घेणे',
          desc: 'APR, कर्जफेड, ठरावीक विरुद्ध बदलता दर, मुदतपूर्व परतफेडीवरील दंड: कोणत्या ऑफरचा एकूण खर्च सर्वात कमी आहे हे ठरवणारा बारीक मजकूर.',
        },
        {
          kicker: 'कर्ज घेण्यापूर्वी',
          title: 'आपत्कालीन निधी',
          desc: 'एखाद्या वाईट महिन्यात हप्ता चुकू नये म्हणून कर्ज घेण्यापूर्वी एक राखीव रक्कम उभी करण्याची अनेकांची पद्धत आहे.',
        },
        {
          kicker: 'विचाराचा आराखडा',
          title: 'मूल्यवाढ विरुद्ध घसारा',
          desc: 'घराचे कर्ज फेडत असतानाच घराचे मूल्य वाढू शकते. कारचे मूल्य सहसा कमी होते. तोच मासिक हप्ता म्हणजे तोच सौदा नाही.',
        },
        {
          kicker: 'सही केल्यानंतर',
          title: 'कर्जातून बाहेर कसे पडायचे',
          desc: 'अर्ध्या वाटेत थकून न जाता देणी फेडण्याची एक व्यावहारिक पद्धत.',
        },
        {
          kicker: 'मूलतत्त्वे',
          title: 'देणी म्हणून काय मोजले जाते',
          desc: 'काहीतरी उभे करणारे कर्ज आणि फक्त घराचा पैसा शोषून घेणारे कर्ज यांतील फरक.',
        },
      ],
      footerTag: 'कर्जांविषयी आणखी वाचा',
      footerAll: 'किंवा सर्व धडे पाहा',
    },
  },
  island: {
    export: {
      tool: 'कर्जांची तुलना',
      meaning: 'हा पल्ला दाखवतो की शुल्क आणि दंड धरून ऑफरच्या एकूण खर्चात किती फरक आहे. सगळ्यात कमी एकूण रक्कम म्हणजे नेहमी सगळ्यात कमी मासिक हप्ता नसतो: दीर्घ मुदतीमुळे हप्ता सहसा कमी होतो आणि एकूण रक्कम वाढते. तुमच्यासाठी काय जास्त महत्त्वाचे आहे हे तुमच्या बजेटवर, कर्ज किती काळ ठेवायचे आहे यावर, आणि या तुलनेत न धरलेल्या अटींवर अवलंबून आहे.',
      schedulesNote: 'प्रत्येक ऑफरचे महिन्यानुसार वेळापत्रक स्प्रेडशीटमध्ये आहे.',
      scheduleLabel: 'हप्त्यांचे वेळापत्रक',
      scheduleText: 'प्रत्येक ऑफरसाठी एक शीट, महिन्यानुसार, अतिरिक्त मुद्दल आणि एकरकमी रकमा धरून: आलेख आणि एकूण रकमा याच वेळापत्रकावरून येतात.',
      sheets: { summary: 'सारांश' },
      months: 'महिने',
      aprPct: 'APR, %',
      computed: 'गणना झाली',
      monthlyAtStart: 'सुरुवातीचा मासिक हप्ता',
      monthlyAfterChange: 'दर बदलल्यानंतरचा मासिक हप्ता',
      fromMonth: 'कोणत्या महिन्यापासून',
      paymentNote: 'हप्त्याबद्दल टीप',
      notes: 'टिपा',
      noPaymentChange: 'हप्ता बदलत नाही',
      keptPaid: 'महिना {month} पासून ठरलेला हप्ता तोच राहतो. कर्ज महिना {payoffMonth} मध्ये फिटते.',
      keptNever: 'महिना {month} पासून ठरलेला हप्ता तोच राहतो. कर्ज फिटत नाही.',
      keptLimit: 'महिना {month} पासून ठरलेला हप्ता तोच राहतो. {limit} महिन्यांच्या गणना मर्यादेत कर्ज फिटत नाही.',
      balance: 'बाकी कर्ज',
    },
    currencies: currenciesMr,
    toolbar: {
      aria: 'कर्जांच्या तुलनेच्या क्रिया',
      currencyLabel: 'दाखवायचे चलन',
      currencyHelp: 'चलन बदलल्यावर फक्त सुरुवातीच्या उदाहरणातील रकमा बदलतात. तुम्ही भरलेल्या किंवा लिंकवरून उघडलेल्या रकमा तशाच राहतात.',
      sample: 'नमुना:',
      share: 'या तुलनेची लिंक कॉपी करा',
      shareCopied: 'लिंक कॉपी झाली',
      shareTitle: 'तुमच्या कर्जांचा सर्व तपशील असलेली लिंक कॉपी करा',
      reset: 'रीसेट करा',
      resetSaid: 'आता उदाहरणाच्या ऑफर दिसत आहेत.',
      copiedBar: 'लिंक कॉपी झाली. तिच्यात तुम्ही लिहिलेले आकडे आहेत.',
      shareUrlAria: 'शेअर करता येणाऱ्या लिंकचा URL',
      shareStatus: 'शेअर करण्याची लिंक क्लिपबोर्डवर कॉपी झाली.',
      copyPrompt: 'ही लिंक कॉपी करा:',
    },
    cardsHeading: 'कर्जाच्या ऑफर',
    example: 'उदाहरणाच्या ऑफर. त्यांच्या जागी तुमचे आकडे भरा.',
    link: {
      damagedHeading: 'ही लिंक उघडता येत नाही',
      damaged: 'तुलनेची ही लिंक अपूर्ण आहे किंवा बदलली आहे. पाठवणाऱ्याकडून पूर्ण लिंक मागवा, किंवा नवीन तुलना सुरू करा.',
      startNew: 'नवीन तुलना सुरू करा',
    },
    phoneTabs: {
      groupAria: 'दाखवायची ऑफर',
      tabName: 'ऑफर {label}',
      add: 'जोडा',
      addAria: 'तुलनेसाठी आणखी एक ऑफर जोडा ({max} पैकी {n})',
      addCard: 'ऑफर जोडा',
      addCardHint: '{max} पर्यंत तुलना करा',
    },
    card: {
      badge: 'ऑफर {label}',
      removeAria: 'ऑफर {label} तुलनेतून काढा',
      removeTitle: 'काढा',
      removed: 'ऑफर काढली.',
      name: 'कर्जदात्याचे नाव',
      principal: 'कर्जाची रक्कम',
      rate: 'वार्षिक व्याजदर (%)',
      solveFor: 'काय काढायचे',
      modeTerm: 'मासिक हप्ता',
      modePayment: 'परतफेडीचे महिने',
      term: 'कर्जाची मुदत',
      termInMonths: 'मुदत (महिने)',
      monthly: 'मासिक हप्ता',
      requiredTitle: 'आवश्यक',
      foldSet: 'भरलेले',
      foldNone: 'काही नाही',
      moreOptions: 'आणखी पर्याय',
      moreOptionsContents: "व्याजदराचा प्रकार, शुल्क, जादा हप्ते",
      statusHybrid: 'आधी ठरावीक, मग बदलता',
      statusFixed: 'ठरावीक दर',
      /** The Rate structure row's status when the payment is kept at the rate change. */
      statusHybridKept: 'आधी ठरावीक, मग बदलता. हप्ता तोच राहतो.',
      /** What the lender does when the rate changes: a new payment, or the same payment over a different term. */
      atChange: {
        label: 'दर बदलल्यावर',
        term: 'हप्ता बदलतो, मुदत तीच राहते',
        payment: 'हप्ता तोच राहतो, मुदत बदलते',
        hint: 'हप्ता तोच ठेवल्यास कर्ज लवकर किंवा उशिरा संपू शकते. हप्त्यांतून व्याजही भरले जात नसेल, तर कर्ज कधीच फिटणार नाही, असेही होऊ शकते.',
      },
      rateStructure: {
        title: 'व्याजदराची रचना',
        hint: 'ठरावीक, किंवा आधी ठरावीक आणि नंतर बदलता',
      },
      rateTypeAria: 'दराचा प्रकार',
      fixed: 'ठरावीक',
      hybrid: 'आधी ठरावीक, मग बदलता',
      hybridHint: {
        before: 'आधी ठरावीक, मग बदलत्या दराच्या कर्जांसाठी ठरावीक मुदत लागते. वरील ',
        solveFor: 'काय काढायचे',
        mid: ' हा पर्याय ',
        modeTerm: 'मासिक हप्ता',
        after: ' वर बदला, म्हणजे हे रकाने वापरता येतील.',
      },
      initialFixed: 'सुरुवातीचा ठरावीक कालावधी (महिने)',
      initialFixedHelp: 'हे देशानुसार बदलते: उदाहरणार्थ, UK मध्ये 24 किंवा 60 महिने (2 किंवा 5 वर्षे) नेहमीचे आहेत, आणि अमेरिकेत 60, 84 किंवा 120 महिने (5, 7 किंवा 10 वर्षे).',
      subsequentRate: 'नंतरचा दर (%)',
      subsequentRateHelp: 'ठरावीक कालावधी संपल्यानंतरचा दर. प्रत्यक्ष बदलत्या दराची कर्जे एखाद्या संदर्भ दरानुसार बदलतात; हा तुमचा स्वतःचा अंदाज आहे, भाकीत नाही.',
      costs: {
        title: 'खर्च आणि शुल्क',
        hint: 'कर्जप्रक्रिया, व्यवहार खर्च आणि डिस्काउंट पॉइंट्स',
      },
      fee: 'कर्जप्रक्रिया / व्यवहार शुल्क',
      pointsCost: 'डिस्काउंट पॉइंट्सचा खर्च',
      pointsCostHelp: 'वरील शुल्कात आधीच धरलेला. तो इथे पुन्हा भरल्यावर कॅल्क्युलेटर पॉइंट्सचा खर्च वसूल होण्याचा टप्पा दाखवू शकतो.',
      pointsReduction: 'पॉइंट्समुळे दरात कपात (टक्के बिंदू)',
      pointsReductionHelp: 'उदा. 0.25 म्हणजे पॉइंट्समुळे तुमचा दर 0.25 टक्के बिंदूंनी (percentage point) कमी होतो.',
      prepayments: {
        title: 'मुदतपूर्व परतफेड',
        hint: 'दरमहा किंवा एकरकमी जास्तीची रक्कम भरण्याचा पर्याय',
      },
      extra: 'दरमहा अतिरिक्त मुद्दल',
      lumps: 'एकरकमी मुदतपूर्व परतफेड',
      termYears: 'वर्षे',
      termMonths: 'महिने',
      termHelp: 'वर्षे आणि महिने एकत्र जोडले जातात. 7 वर्षांसाठी, वर्षांच्या चौकटीत 7 किंवा महिन्यांच्या चौकटीत 84 भरा. दुसरी चौकट रिकामी करा.',
      wholeYears: 'पूर्ण वर्षे भरा. वर्षाच्या काही भागासाठी महिन्यांची चौकट वापरा.',
      totalMonths: 'एकूण महिने',
      paymentMonth: 'महिन्याचा क्रमांक',
      paymentAmount: 'भरण्याची रक्कम',
      paymentNumber: 'अतिरिक्त भरणा',
      paymentYear: 'वर्ष',
      paymentMonthError: '1 ते 1,200\u00A0मधील पूर्ण महिना भरा.',
      paymentAmountError: 'शून्यापेक्षा जास्त रक्कम भरा.',
      addPayment: 'भरणा जोडा',
      removePayment: 'भरणा काढून टाका',
      undoPayment: 'काढलेला भरणा परत आणा',
      lumpsHelp: 'कर्जाच्या सुरुवातीपासूनचा महिन्याचा क्रमांक आणि रक्कम भरा. एकाच महिन्यातील भरणे एकत्र जोडले जातात.',
      penalty: {
        title: 'मुदतपूर्व परतफेडीवरील दंड',
        hint: 'काही कर्जांवर लवकर फेड केल्यास शुल्क लागते',
      },
      penaltyPct: 'दंड (बाकी कर्जाचा %)',
      penaltyUntil: 'दंड या महिन्यापर्यंत लागू',
      penaltyUntilHelp: 'दंड नसेल तर 0 ठेवा. कर्ज या महिन्यात किंवा त्याआधी फिटले तरच आकारला जातो, पुनर्वित्त परिदृश्यात त्याचे पुनर्वित्त केल्यावरही.',
    },
    results: {
      monthly: 'मासिक',
      monthlyExtra: '{base} + {extra} अतिरिक्त',
      monthlyFirst: 'महिना 1 ते {lastMonth}',
      monthlyFrom: 'महिना {month} पासून',
      monthlyLast: 'महिना {month}, शेवटचा हप्ता',
      monthlyLaterNote: 'नंतरचा हप्ता तुम्ही भरलेल्या दरावर आधारित आहे, हे भाकीत नाही.',
      monthlyIncludesExtra: 'दरमहा {extra} अतिरिक्त समाविष्ट',
      paidOffBeforeChange: 'दर बदलण्यापूर्वी, महिना {payoffMonth} मध्ये फिटले',
      // The payment is kept at the rate change: when the loan ends, or that it does not. {n}, {term} and {limit} are counts of months as the tool writes them; where those end in a full stop (Spanish, Czech), the sentence does not add its own.
      keptNote: 'दर बदलल्यानंतरही हप्ता तोच राहतो.',
      announceOne: 'मासिक हप्ता {monthly}. एकूण भरलेले {total}.',
      payoff: 'कधी फिटेल',
      payoffMonth: 'महिना {month}',
      payoffLater: 'भरलेल्या {term} मुदतीपेक्षा {n} उशिरा.',
      payoffEarlier: 'भरलेल्या {term} मुदतीपेक्षा {n} आधी.',
      payoffOnTerm: 'भरलेल्या {term} मुदतीइतकेच.',
      notPaidOff: 'फिटत नाही',
      notPaidLess: 'महिना {month} पासून हप्ता महिन्याच्या व्याजापेक्षा कमी आहे. बाकी कर्ज वाढत जाते.',
      notPaidEqual: 'महिना {month} पासून हप्त्यातून फक्त महिन्याचे व्याज भरले जाते. बाकी कर्ज कमी होत नाही.',
      beyondLimit: 'गणनेच्या मर्यादेपलीकडे',
      beyondLimitNote: 'कर्ज {limit} इतक्या काळात फिटत नाही. ते कधी फिटेल आणि एकूण रकमा किती होतील, हे काढलेले नाही.',
      noFiniteTotal: 'मर्यादित एकूण नाही',
      notAvailable: 'उपलब्ध नाही',
      apr: 'APR',
      aprNa: 'लागू नाही',
      /** Under a card's APR: the basis the figure is on. */
      aprBasis: 'तुमच्या दराच्याच आधारावर',
      /** Under the side-by-side table, folded: why a lender's document can show a higher figure. */
      aprDocs: 'युरोपियन युनियन, UK आणि इतर काही देशांतील कर्जाच्या कागदपत्रांत मासिक व्याजावर चक्रवाढ धरली जाते, त्यामुळे त्याच कर्जासाठी त्यांवरचा वार्षिक आकडा (APRC, RPSN, TAE) इथल्या APR पेक्षा जास्त असतो. दर जितका जास्त, तितका फरक मोठा: इथला 6.50% तिथे 6.70% होतो, आणि 20% तिथे 21.94%.',
      aprDocsSummary: 'तुमच्या कर्जाच्या कागदपत्रांवर दर जास्त का दिसू शकतो',
      aprFees: 'शुल्कासह',
      aprNoFees: 'शुल्क नाही',
      aprWithheld: 'फक्त आवश्यक हप्त्यांनी कर्ज फिटत नाही',
      totalPaid: 'एकूण भरलेले',
      showDetails: 'तपशील दाखवा',
      timeToPayoff: 'परतफेडीचा काळ',
      paymentsOne: '1 हप्ता',
      paymentsMany: '{n} हप्ते',
      paymentsFew: '{n} हप्ते',
      totalInterest: 'एकूण व्याज',
      fees: 'शुल्क',
      penalty: 'मुदतपूर्व परतफेडीवरील दंड',
      penaltyHint: 'दंडाच्या कालावधीत कर्ज लवकर फिटल्यामुळे आकारलेला',
      breakEven: 'पॉइंट्सचा खर्च वसूल होण्याचा टप्पा',
      never: 'कधीच नाही',
      breakEvenSaves: 'मुदतीत {amount} वाचतात',
      breakEvenCosts: 'मुदतीत {amount} जास्त लागतात: पॉइंट्सचा खर्च वसूल होण्याआधीच कर्ज संपते',
      breakEvenNever: 'खर्च भरून निघण्याइतका पॉइंट्समुळे मासिक हप्ता कमी होत नाही',
    },
    delta: {
      heading: 'शेजारी शेजारी',
      empty: 'त्यांची तुलना पाहण्यासाठी किमान दोन ऑफरसाठी वैध माहिती भरा.',
      sameBefore: 'सर्व ऑफरचा एकूण खर्च सारखाच येतो: ',
      sameAfter: '.',
      rangeBefore: 'खालील ऑफरमध्ये एकूण खर्च ',
      rangeTo: ' पासून ',
      rangeAcross: ' पर्यंत आहे: फरक ',
      rangeAfter: '.',
      metricAria: 'निकष',
      /** Accessible name of the phone table's key of letters and offer names. */
      keyAria: 'ऑफर',
      monthlyPayment: 'मासिक हप्ता',
      monthsToPayoff: 'परतफेडीचा काळ',
      /** Under the side-by-side table. */
      aprNote: 'या तक्त्यातील APR तुमच्या दराच्याच आधारावर आहे.',
      aprInclFees: 'APR (शुल्कासह)',
      totalInterest: 'एकूण व्याज',
      totalPaid: 'एकूण भरलेले',
      diffRow: 'सर्वात कमी एकूण खर्चाच्या तुलनेत फरक',
      notComparable: 'तुलना करता येत नाही',
      noRange: 'यांपैकी दोनपेक्षा कमी ऑफर फिटतात, त्यामुळे एकूण रकमांची तुलना करायला पल्ला उरत नाही.',
      fix: 'कर्जाच्या ऑफरची तुलना पाहण्यासाठी ठळक केलेले रकाने दुरुस्त करा.',
      baseline: 'आधाररेषा',
      baselineAria: 'आधाररेषा (सर्वात कमी एकूण खर्च)',
    },
    tabs: {
      aria: 'विश्लेषण',
      listAria: 'विश्लेषणाची दृश्ये',
      charts: {
        label: 'आलेख',
        hint: 'काळानुसार बाकी कर्ज आणि प्रत्येक हप्त्याची विभागणी',
      },
      horizon: {
        label: 'लवकर विकल्यास',
        hint: 'लवकर विकले किंवा पुनर्वित्त केले तर तुमची स्थिती काय',
      },
      refi: {
        label: 'पुनर्वित्त',
        hint: 'तसेच ठेवणे विरुद्ध पुनर्वित्त, खर्च वसूल होण्याच्या टप्प्यासह',
      },
      how: {
        label: 'हे कसे काम करते',
        hint: 'सूत्र आणि पद्धत',
      },
    },
    charts: {
      balanceHeading: 'काळानुसार बाकी कर्ज',
      balanceLead: 'प्रत्येक रेषा म्हणजे एका ऑफरचे बाकी कर्ज, महिन्यागणिक. अक्षावरील ठिपका ते कधी फिटते ते दाखवतो.',
      splitHeading: 'प्रत्येक हप्ता कुठे जातो',
      splitLead: 'दर महिन्याला तोच मासिक हप्ता. सुरुवातीला हप्त्याचा जवळपास सगळा भाग व्याज असतो; शेवटी जवळपास सगळा भाग मुद्दल असतो.',
      vendorLabel: 'ऑफर',
      autoOption: 'आपोआप (सर्वात कमी एकूण खर्च)',
      incomplete: ' (अपूर्ण)',
      splitEmpty: 'प्रत्येक हप्ता व्याज आणि मुद्दल यांच्यात कसा विभागला जातो हे पाहण्यासाठी वर वैध माहिती भरा.',
      caption: {
        before: 'दाखवत आहे: ',
        afterName: ' यांचे करारानुसार वेळापत्रक',
        noExtras: ' (ऐच्छिक अतिरिक्त मुद्दलाशिवाय; APR च्या समतुल्य दृश्य)',
        /** Term-free: true of a five-year loan and of a thirty-year one. */
        extra: '. कर्जाच्या सुरुवातीला केलेला अतिरिक्त भरणा त्या रकमेवरचे उरलेल्या सर्व वर्षांचे व्याज थांबवतो; शेवटाजवळ केलेला तोच भरणा फक्त काही महिन्यांचे व्याज वाचवतो.',
      },
    },
    balance: {
      empty: 'परतफेडीचा आलेख पाहण्यासाठी वर वैध माहिती भरा.',
      ariaPrefix: 'काळानुसार बाकी कर्ज. ',
      seriesLine: '{name}: {amount} पासून सुरू; फिटायला लागणारा काळ: {months}.',
      start: 'सुरुवात',
      year: 'वर्ष {y}',
      month: 'महिना {m}',
      yearMonth: 'वर्ष {y}, महिना {m}',
      paidOff: 'फिटले, {interest} व्याज',
      left: '{balance} बाकी, {interest} व्याज',
      legendNote: 'फिटायला लागणारा काळ: {months}',
      legendNotPaid: 'फिटत नाही',
      legendBeyond: 'गणनेच्या मर्यादेपलीकडे',
      seriesLineNotPaid: '{name}: {amount} पासून सुरू; फिटत नाही.',
      seriesLineBeyond: '{name}: {amount} पासून सुरू; परतफेड गणनेच्या मर्यादेपलीकडे.',
      shownThrough: 'बाकी कर्ज महिना {month} पर्यंत दाखवले आहे.',
      swipe: 'संपूर्ण आलेख पाहण्यासाठी सरकवा →',
      /** The slider and the four step buttons under the chart (#950). */
      sliderLabel: 'वर्ष',
      previousYear: 'मागील वर्ष',
      previousMonth: 'मागील महिना',
      nextMonth: 'पुढील महिना',
      nextYear: 'पुढील वर्ष',
      groupAria: 'बाकी कर्जाचा आलेख. प्रत्येक वर्ष वाचण्यासाठी डाव्या आणि उजव्या बाणांच्या कळा वापरा; एकेक महिन्यासाठी Shift दाबून ठेवा.',
      title: 'काळानुसार बाकी कर्ज',
      axisYears: 'वर्षे',
      hint: 'कोणत्याही वर्षातील बाकी कर्ज वाचण्यासाठी आलेखावर पॉइंटर ठेवा, त्यावर टॅप करा, किंवा डाव्या आणि उजव्या बाणांच्या कळा वापरा.',
      tableCaption: 'काळानुसार बाकी कर्ज, महिन्यांनुसार नमुने',
    },
    split: {
      ariaPrefix: '{vendor} साठी प्रत्येक मासिक हप्ता कुठे जातो. ',
      ariaRow: '{when}: व्याज {interest} ({pct}%), मुद्दल {principal}.',
      title: 'प्रत्येक हप्ता कुठे जातो',
      eyebrowInterest: 'व्याज',
      eyebrowPrincipal: 'मुद्दल',
      footnote: 'दर महिन्याला तोच हप्ता, विभागणी बदलते',
      tableCaption: '{vendor} साठी व्याज आणि मुद्दल यांची विभागणी, कर्जाच्या काळातील नमुने',
    },
    words: {
      month: 'महिना',
      payment: 'हप्ता',
      interest: 'व्याज',
      principal: 'मुद्दल',
    },
    how: {
      heading: 'तुलना कशी होते',
      intro: 'प्रत्येक कर्जदात्यासाठी कॅल्क्युलेटर हप्त्यांनी पूर्ण फिटणाऱ्या कर्जाच्या नेहमीच्या सूत्राने कर्जफेडीचे संपूर्ण वेळापत्रक तयार करतो:',
      symbols: {
        p: ' म्हणजे कर्जाचे मुद्दल, ',
        r: ' म्हणजे मासिक व्याजदर (वार्षिक दर ÷ 12), आणि ',
        n: ' म्हणजे मासिक हप्त्यांची संख्या.',
      },
      monthly: 'प्रत्येक महिन्याचे व्याज बाकी कर्जावर मोजले जाते, हप्ता व्याज आणि मुद्दल यांच्यात विभागला जातो, आणि बाकी कर्ज कमी होते. कर्जफेडीचे वेळापत्रक चलनाच्या सर्वात लहान एककापर्यंत काढले जाते, उदा. पैसा किंवा सेंट. अनेक कर्जदाते व्याज दिवसागणिक मोजतात, त्यामुळे स्टेटमेंटवरील व्याज प्रत्येक महिन्याच्या लांबीनुसार थोडे बदलते; हा कॅल्क्युलेटर दर महिन्याला वार्षिक दराचा बारावा भाग आकारतो, त्यामुळे त्याचे आकडे कर्जदात्याच्या आकड्यांपेक्षा थोड्या रकमेने वेगळे असू शकतात.',
      apr: {
        strong: 'APR',
        rest: ' कर्जप्रक्रिया/व्यवहार शुल्क व्याजदरात सामावून घेतो: शुल्क हे तुम्हाला प्रत्यक्ष मिळणाऱ्या रकमेतून सुरुवातीलाच झालेली वजावट मानले जाते, आणि मग असा मासिक दर काढला जातो ज्यावर कराराप्रमाणेच्या हप्त्यांचे वर्तमान मूल्य त्या निव्वळ रकमेइतके होते. इथे दाखवलेला वार्षिक आकडा म्हणजे हाच मासिक दर × 12, तुम्ही भरलेल्या दराच्याच आधारावर; युरोपियन युनियन, UK आणि इतर काही देशांतील कागदपत्रांत त्यावर वर्षभर चक्रवाढ धरली जाते, त्यामुळे त्यांचा आकडा जास्त असतो.',
      },
      hybrid: {
        strong: 'आधी ठरावीक, मग बदलत्या दराची कर्जे',
        rest: ' ठरावीक कालावधीसाठी सुरुवातीचा दर वापरतात, आणि मग बदलाच्या महिन्यात हप्त्यांची पुनर्गणना (recast) करतात, म्हणजे पुढच्या दराने कर्ज मूळ मुदतीतच फिटते.',
      },
      lumps: {
        strong: 'एकरकमी मुदतपूर्व परतफेडीच्या रकमा',
        rest: ' नेहमीच्या मासिक हप्त्यानंतर मुद्दलात जमा केल्या जातात, त्यामुळे त्याच महिन्यात त्यांच्यावर व्याज लागत नाही.',
      },
      penalties: {
        strong: 'मुदतपूर्व परतफेडीवरील दंड',
        rest: ' फक्त दंडाच्या शेवटच्या महिन्यात किंवा त्याआधी कर्ज पूर्ण फिटले तरच लागतो: अतिरिक्त हप्त्यांनी, एकरकमी रकमांनी किंवा पुनर्वित्त परिदृश्यात त्याचे पुनर्वित्त केल्याने.',
      },
      note: 'सगळे तुमच्या ब्राउझरमध्ये चालते, आणि तुम्ही लिहिलेले काहीही कुठेही पाठवले जात नाही. सगळी माहिती दुसऱ्याला देता येईल अशा URL मध्ये भरण्यासाठी “या तुलनेची लिंक कॉपी करा” हे बटण वापरा.',
    },
    horizon: {
      heading: 'तुम्ही … महिन्याला विकले किंवा पुनर्वित्त केले तर',
      lead: 'कर्जे 36 व्या महिन्यात आणि 360 व्या महिन्यात खूप वेगळी दिसतात. प्रत्येक ओळ त्या तारखेला कर्जदाराची प्रत्यक्ष स्थिती दाखवते.',
      label: 'कालावधी: ',
      inputAria: 'महिन्यांतील कालावधी (मजकूर)',
      required: 'कालावधी महिन्यांत भरा, 1 किंवा त्याहून जास्त.',
      empty: 'कालावधीनुसार स्थिती पाहण्यासाठी वैध माहिती भरा.',
      principalRepaid: 'फेडलेले मुद्दल',
      interestPaid: 'भरलेले व्याज',
      balanceRemaining: 'बाकी कर्ज',
      totalCashOut: 'एकूण खर्च झालेले पैसे',
    },
    refi: {
      heading: 'पुनर्वित्त परिदृश्य',
      lead: 'कर्ज तसेच ठेवणे आणि भविष्यातील एखाद्या महिन्यात त्याचे पुनर्वित्त करणे यांची तुलना करा. दर कमी झाल्यावर, किंवा कर्जाचा दर बदलण्यापूर्वीच ते फेडण्याचा विचार करत असाल तेव्हा उपयोगी.',
      whichLoan: 'कोणत्या कर्जाचे पुनर्वित्त?',
      required: 'पुनर्वित्ताचा महिना, नवा दर आणि नवी मुदत भरा.',
      requiredMonth: 'पुनर्वित्ताचा महिना भरा.',
      requiredRate: 'नवा दर भरा.',
      requiredTerm: 'नवी मुदत महिन्यांत भरा.',
      atMonth: 'पुनर्वित्ताचा महिना',
      newRate: 'नवीन दर (%)',
      newTerm: 'नवीन मुदत (महिने)',
      newFee: 'नवीन व्यवहार खर्च',
      rollFee: 'व्यवहार खर्च नवीन मुद्दलात जोडा',
      empty: 'बचत पाहण्यासाठी वैध ऑफर निवडा आणि पुनर्वित्ताचा महिना, दर आणि मुदत भरा.',
      keepTotal: 'सध्याचे कर्ज तसेच ठेवल्यास: एकूण',
      refiTotal: 'पुनर्वित्त केल्यास: एकूण भरलेले (पुनर्वित्तापर्यंत सध्याचे कर्ज, मग नवीन कर्ज)',
      saves: 'पुनर्वित्ताने बचत',
      costsMore: 'पुनर्वित्ताचा खर्च जास्त',
      breakEven: 'पुनर्वित्तानंतर खर्च वसूल होण्याचा टप्पा',
      announceSaves: 'पुनर्वित्ताने होणारी एकूण बचत: {amount}. खर्च वसूल होण्याचा टप्पा: {time}.',
      announceCosts: 'पुनर्वित्ताचा एकूण जास्तीचा खर्च: {amount}. खर्च वसूल होण्याचा टप्पा: {time}.',
      announcePenalty: 'यात मुदतपूर्व परतफेडीचा दंड {amount} धरलेला आहे.',
      breakEvenHint: 'कमी देय हप्त्यांतून पुनर्वित्ताचा रोख खर्च भरून निघायला किती काळ लागतो: पुनर्वित्ताच्या वेळी भरलेला व्यवहार खर्च आणि मुदतपूर्व परतफेडीचा दंड, असल्यास. अतिरिक्त भरणा यात धरलेला नाही.',
      breakEvenLongerTerm: 'नवीन मुदत जास्त असेल तर हप्ता कमी होतो, पण शेवटी आणखी हप्ते वाढतात, त्यामुळे पुनर्वित्ताचा खर्च वसूल होऊनही एकूण खर्च जास्त असू शकतो: इथे काय झाले आहे ते वरील एकूण रकमा दाखवतात.',
      breakEvenNever: 'देय हप्त्यांतून पुनर्वित्ताचा खर्च कधीच भरून निघत नाही',
      penalty: 'सध्याच्या कर्जावरील मुदतपूर्व परतफेडीचा दंड',
      penaltyHint: 'पुनर्वित्तामुळे सध्याचे कर्ज मुदतीआधी फिटते. पुनर्वित्ताच्या एकूण रकमेत हा धरलेला आहे.',
      extrasCarried: 'या तुलनेत भरलेले अतिरिक्त मुद्दल आणि एकरकमी परतफेड नवीन कर्जावरही चालू राहतात, सध्याच्या कर्जाप्रमाणेच.',
      fromFirstMonth: 'पहिल्या महिन्यापासून',
      fromFirstMonthHint: 'पुनर्वित्तासाठी काहीही भरावे लागत नाही, आणि देय हप्ता लगेचच कमी होतो.',
      nothingToRecoup: 'वसूल करण्यासारखा खर्च नाही',
      nothingToRecoupHint: 'पुनर्वित्तासाठी काहीही भरावे लागत नाही, आणि देय हप्ता कमी नाही.',
      breakEvenBalanceHint: 'वाढलेली बाकी धरून: व्यवहार खर्च नवीन कर्जात जोडलेला आहे, त्यामुळे हप्त्यांतील बचत नवीन कर्जावरील जास्तीच्या बाकीपेक्षा आणि मुदतपूर्व परतफेडीच्या दंडापेक्षा (असल्यास) जास्त होते तो हा टप्पा. अतिरिक्त भरणा यात धरलेला नाही.',
      breakEvenBalanceLongerTerm: 'नवीन मुदत जास्त असेल तर सध्याचे कर्ज संपले असते त्यानंतरही व्याज लागत राहते, त्यामुळे इथे पुनर्वित्ताचा खर्च वसूल होऊनही एकूण खर्च जास्त असू शकतो: इथे काय झाले आहे ते वरील एकूण रकमा दाखवतात.',
      breakEvenBalanceNever: 'हप्त्यांतील बचत नवीन कर्जावरील जास्तीच्या बाकीपेक्षा कधीच जास्त होत नाही',
    },
    disclaimer: {
      summary: 'यात काय गृहीत धरले आहे आणि काय वगळले आहे',
      items: [
        'हिशेबात मासिक चक्रवाढ आणि वेळेवर हप्ते गृहीत धरले आहेत.',
        'APR तुम्ही भरलेल्या दराच्याच आधारावर (मासिक दर × 12) सांगितला जातो आणि कराराच्या वेळापत्रकावरून (स्वेच्छेने केलेल्या अतिरिक्त भरण्यांशिवाय) काढला जातो. त्यात कर्जप्रक्रिया/व्यवहार शुल्क कर्ज घेण्याच्या परिणामकारक खर्चात सामावलेले असते.',
        'अधिकृत APR/APRC\u00A0मध्ये इतर कोणते खर्च (सक्तीचा विमा, खात्याशी जोडलेली उत्पादने, कर) धरावेत याचे नियम देश किंवा प्रदेशानुसार वेगळे आहेत.',
        'एकदाच भरला जाणारा खर्च शुल्काच्या रकान्यात जोडता येतो. दर महिन्याला भरला जाणारा खर्च इथे धरलेला नाही, आणि त्याची संपूर्ण काळातील रक्कम शुल्कात जोडल्यास APR प्रत्यक्षापेक्षा जास्त दिसतो.',
        'कॅनडातील ठरावीक दराच्या गहाण कर्जांचा दर सहसा सहामाही चक्रवाढीने सांगितला जातो (कॅनडाचा Interest Act वार्षिक किंवा सहामाही चक्रवाढीला परवानगी देतो), आणि ब्राझीलमधील व काही यूकेमधील उत्पादने चक्रवाढीच्या इतर पद्धती वापरतात. अशा उत्पादनांसाठी इथले मासिक चक्रवाढीचे आकडे थोडे वेगळे येतील.',
        'प्रत्यक्ष बदलत्या दराची कर्जे निर्देशांकाचा दर अधिक वाढीव दर (margin) यानुसार चालतात आणि त्यांच्या दरावर कमाल मर्यादा असू शकतात, ज्या हा कॅल्क्युलेटर लागू करत नाही. तुम्ही भरलेला नंतरचा दर हा तुमचा स्वतःचा जर-तर दर आहे.',
        'दर बदलल्यावर हा कॅल्क्युलेटर हप्ता पुन्हा काढतो, जेणेकरून कर्ज मूळ मुदतीतच संपेल; मात्र तुम्ही “हप्ता तोच राहतो, मुदत बदलते” निवडल्यास असे होत नाही. काही कर्जदाते, बहुतेकदा भारतातील बदलत्या दराच्या गृहकर्जांत, हप्ता तोच ठेवतात आणि त्याऐवजी महिन्यांची संख्या बदलतात, त्यामुळे एकूण व्याज बदलते.',
        'प्रत्यक्ष बदलता दर अनेक वेळा बदलू शकतो. इथे एकच बदल दिसतो.',
        'मालमत्ता कर, इमारत किंवा सोसायटीचे सेवा शुल्क, घराचा विमा, आणि तुमच्या देशात किंवा प्रदेशात कर्जावरील व्याजाची कर आकारणी यांचे गणित यात नाही.',
        'हे आकडे तुम्ही भरलेल्या संख्यांवरून काढलेले अंदाज आहेत. कर्जदात्याच्या स्वतःच्या ऑफर दस्तऐवजातील आकडेच ग्राह्य धरले जातात.',
      ],
    },
    months: {
      na: 'लागू नाही',
      one: '1 महिना',
      some: '{m} महिने',
      year: '1 वर्ष',
      years: '{y} वर्ष',
      yearsAndMonth: '{years} 1 महिना',
      yearsSome: '{years} {m} महिने',
    },
    engine: {
      errors: {
        principal: 'मुद्दल शून्यापेक्षा जास्त असायला हवे.',
        payment: 'मासिक हप्ता शून्यापेक्षा जास्त असायला हवा.',
        belowInterest: 'कर्ज कधीही फिटण्यासाठी मासिक हप्ता खूप कमी आहे; त्यात पहिल्या महिन्याचे व्याजही भागत नाही.',
        notAmortizing: '{months} महिन्यांत कर्ज फिटत नाही. मासिक हप्ता वाढवा.',
        term: 'मुदत किमान एक महिना असायला हवी.',
        amount: 'शून्यापेक्षा जास्त कर्जाची रक्कम भरा.',
        amountUnreadable: 'कर्जाची रक्कम वाचता आली नाही. फक्त अंक भरा, उदा. 250000.',
        paymentUnreadable: 'मासिक हप्ता वाचता आला नाही. फक्त अंक भरा, उदा. 1500.',
        amountMax: 'ही कर्जाची रक्कम या साधनासाठी फार मोठी आहे. लहान रक्कम भरा.',
        tooSmall: 'या मुदतीसाठी कर्ज फार लहान आहे. मोठी रक्कम किंवा कमी मुदत भरा.',
        interestOnly: 'या रकमेवर, व्याजदरावर आणि मुदतीवर मासिक हप्त्यात फक्त व्याज भागते, त्यामुळे कर्ज कधीच फिटत नाही. कमी व्याजदर, कमी मुदत किंवा मोठी रक्कम भरा.',
        rate: '0 किंवा त्यापेक्षा जास्त व्याजदर भरा.',
        initialFixed: 'सुरुवातीचा ठरावीक कालावधी पूर्ण महिन्यांचा असतो, 1 महिना किंवा त्याहून जास्त. तो दुरुस्त करा, किंवा “व्याजदराची रचना” मध्ये “ठरावीक” निवडा.',
        termMin: 'किमान एक महिन्याची मुदत भरा.',
        termMax: 'मुदत {months} महिन्यांपेक्षा जास्त असू शकत नाही.',
        paymentEnter: 'शून्यापेक्षा जास्त मासिक हप्ता भरा.',
        hybridMode: 'आधी ठरावीक, मग बदलत्या दराच्या कर्जाला ठरावीक मुदत लागते: “काय काढायचे” मध्ये “मासिक हप्ता” निवडा.',
        refiOriginal: 'मूळ कर्ज अवैध आहे; पुनर्वित्ताचा हिशेब करता येत नाही.',
        optionalUnreadable: 'पर्यायी चौकटींपैकी एक वाचता आली नाही. फक्त अंक भरा, किंवा चौकट रिकामी करा.',
        /** The points cost is larger than the fee it is part of. Never quotes what was typed. */
        pointsAboveFee: 'पॉइंट्सचा खर्च वरील शुल्कापेक्षा जास्त आहे. शुल्कात पॉइंट्स धरलेले असतात, त्यामुळे ते यापेक्षा कमी असू शकत नाही. जास्त शुल्क किंवा कमी पॉइंट्स खर्च भरा.',
        rateChangeIncomplete: 'या ऑफरचा दर आधी ठरावीक, मग बदलता आहे, त्यामुळे सुरुवातीचा ठरावीक कालावधी (किमान एक महिना) आणि नंतरचा दर, दोन्ही लागतात. जे राहिले आहे ते भरा, किंवा “व्याजदराची रचना” मध्ये “ठरावीक” निवडा.',
        lumpMonth: 'प्रत्येक अतिरिक्त भरण्यासाठी 1 ते 1,200\u00A0मधील पूर्ण महिना भरा.',
        termWhole: 'मुदत पूर्ण महिन्यांची असते, उदा. 360. ती दुरुस्त करा.',
        penaltyMonth: 'दंड ज्या महिन्यापर्यंत लागू असतो, तो पूर्ण महिना असतो, उदा. 36. तो दुरुस्त करा, किंवा चौकट रिकामी करा.',
        refiMonth: 'पुनर्वित्ताचा महिना किमान 1 असायला हवा.',
        refiMonthEnd: 'पुनर्वित्ताचा महिना मूळ कर्ज संपण्यापूर्वीचा असायला हवा.',
        refiRate: 'नवीन दर 0 किंवा त्यापेक्षा जास्त असावा.',
        refiTerm: 'नवीन मुदत किमान 1 महिना असायला हवी.',
        refiBalance: 'पुनर्वित्ताच्या महिन्यात मूळ कर्जावर काहीच बाकी नाही.',
        newLoan: 'नवीन कर्ज वैध नाही.',
      },
      warnings: {
        precision: 'अंतर्गत अचूकता तपासणी: मुद्दलाची बेरीज {sum} ≠ {expected}. कृपया हे कळवा.',
        subsequentRate: 'सुरुवातीच्या ठरावीक कालावधीनंतरचा दर इतका जास्त आहे की पुनर्गणना केलेल्या हप्त्यात व्याजही कसेबसे भागते.',
        rateNeverChanges: 'या मुदतीत दर बदलत नाही, त्यामुळे नंतरचा दर वापरला जात नाही.',
        lumpUnused: 'हे कर्ज महिना {payoffMonth}\u00a0मध्ये फिटते, महिना {month}\u00a0मधील एकरकमी रक्कम भरण्याआधीच, त्यामुळे ती वापरली जात नाही.',
        lumpsUnused: 'हे कर्ज महिना {payoffMonth}\u00a0मध्ये फिटते, महिना {month} पासूनच्या एकरकमी रकमा भरण्याआधीच, त्यामुळे त्या वापरल्या जात नाहीत.',
        lumpPartUsed: 'महिना {month}\u00a0मधील एकरकमी रक्कम त्या वेळच्या बाकी कर्जापेक्षा जास्त आहे, त्यामुळे तिचा काही भागच वापरला जातो.',
        lumpsPartUsed: 'महिना {month}\u00a0मधील एकरकमी रकमा त्या वेळच्या बाकी कर्जापेक्षा जास्त आहेत, त्यामुळे त्यांचा काही भागच वापरला जातो.',
        aprNever: 'येथे APR दाखवला नाही: फक्त आवश्यक हप्त्याने हे कर्ज कधीच फिटत नाही, कारण तो पहिल्या महिन्याच्या व्याजापेक्षा जास्त नाही. तुम्ही त्याच्या वर जे भरता त्याने कर्ज फिटते, पण APR फक्त करारात आवश्यक असलेल्या हप्त्यांवर काढला जातो.',
        aprAfterChange: 'येथे APR दाखवला नाही: व्याजदर बदलल्यानंतर आवश्यक हप्ता व्याजापेक्षा जास्त नाही, त्यामुळे फक्त त्याने हे कर्ज कधीच फिटत नाही. तुम्ही त्याच्या वर जे भरता त्याने कर्ज फिटते, पण APR फक्त करारात आवश्यक असलेल्या हप्त्यांवर काढला जातो.',
        aprLimit: 'येथे APR दाखवला नाही: फक्त आवश्यक हप्त्यांनी हे कर्ज 1,200 महिन्यांत फिटत नाही, जी या कॅल्क्युलेटरची सर्वांत लांब गणना आहे. तुम्ही त्यांच्या वर जे भरता त्याने कर्ज फिटते, पण APR फक्त करारात आवश्यक असलेल्या हप्त्यांवर काढला जातो.',
        lastPayment: 'महिना {month}\u00a0मधील शेवटचा हप्ता मासिक हप्त्याच्या दुपटीपेक्षा जास्त आहे. मासिक हप्ता आणि प्रत्येक महिन्याचे व्याज चलनाच्या सर्वात लहान एककापर्यंत पूर्णांकित केली जातात, त्यामुळे दर महिन्याला थोडी रक्कम बाकी राहू शकते. दीर्घ मुदतीत हे साचत जाते, त्यावर लागणाऱ्या व्याजासह, आणि शेवटचा हप्ता ते फेडतो. कर्जदाता वेगळ्या पद्धतीने पूर्णांकन करू शकतो, त्यामुळे करारातील शेवटचा हप्ता वेगळा असू शकतो.',
      },
    },
  },
};
