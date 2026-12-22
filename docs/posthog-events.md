# PostHog Events

> Checked against the codebase on 2026-10-07; keeping a copy and the click filter added 2026-10-28. Update when events are added, renamed, or removed. Ready-made dashboard setup: `docs/posthog-dashboards-prompt.md`.

All events use `https://eu.i.posthog.com` as the API host. Client-side events go through the PostHog JS SDK (`window.posthog.capture`). Server-side events go through the PostHog HTTP API (`POST /capture/`) from two Google Apps Scripts: `scripts/newsletter.gs` and `scripts/waitlist.gs`.

**Project and start date.** Analytics moved to a new PostHog Cloud EU project on 2026-10-08; the previous project and all its data were deleted. Nothing is sent before 00:00 UTC on 2026-10-08: `Analytics.astro` skips `posthog.init` before then (the page gets no-op `capture`/`identify`), and both Apps Scripts return early from `trackPosthog_` (`POSTHOG_START_MS_`). The key lives in the `PUBLIC_POSTHOG_KEY` GitHub secret and in each script's `POSTHOG_API_KEY` property, never in the repo.

**Internal visitors.** Opening any page with `?internal=1` marks that browser (`localStorage` `nidhi-internal`), and a marked browser never starts PostHog, so the team's own visits send nothing. `?internal=0` clears it. Server-side events from the Apps Scripts (newsletter, waitlist) are not affected: a team member who subscribes or joins the waitlist still produces those.

---

## SDK Auto-events (every page)

Configured in `src/components/Analytics.astro`.

| Event | Config flag | Notes |
|---|---|---|
| `$pageview` | `capture_pageview: true` | Fires on every page load, regardless of consent |
| `$pageleave` | `capture_pageleave: true` | Fires on page leave, regardless of consent |
| `$autocapture` | `autocapture: <consent>` | Click/input capture on `data-attr` elements; **gated on cookie consent** |

**URL scrubbing on free tools.** `before_send` in `Analytics.astro` runs on every event. Any URL property (`$current_url`, `$referrer`, session entry URLs, `$set`/`$set_once` values) that points at a `/free/` page on this site keeps only its `utm_*` parameters and loses its `#` part. It is a backstop: the tools never put inputs in the address, and `ToolStateGuard` moves shared-link state out of it before analytics load. See CLAUDE.md, "Free tools keep inputs out of URLs".

---

## Client-side explicit events

### Global — `src/components/BaseHead.astro`

| Event | Properties | Trigger |
|---|---|---|
| `$ai_referrer` | `ai_referrer_domain: string` — referring hostname<br>`ai_referrer_full: string` — full referrer URL | Document referrer matches a known AI crawler domain |

### Newsletter subscription — `src/components/SubscribeSection.astro`

| Event | Properties | Trigger |
|---|---|---|
| `blog_subscribe_submit` | `source: string` (page path), `variant: "full"` | User submits the subscribe form |
| `blog_subscribe_sent` | `variant: string` | Server accepts the request, including an address already subscribed |
| `blog_subscribe_dismissed` | `action: "already_subscribed" \| "not_now"`<br>`variant: string` | User dismisses the subscribe prompt |
| `blog_subscribe_dismiss_undo` | `variant: string` | User clicks undo after dismissing |
| `blog_subscribe_retry_clicked` | `variant: string` | Reader chooses to try another address from the success message |

The Learning path and lessons use the same form. Its variant is `full` in all five events. Earlier Learning path events used `compact`. The submit event includes no part of the address. With consent and a successful hash, the browser also calls `window.posthog.identify(sha256(email))` to link its events to the subscriber’s server events.

### Product waitlist — `src/components/WaitlistSection.astro`

| Event | Properties | Trigger |
|---|---|---|
| `waitlist_submit` | `email_domain: string` — domain part of email<br>`source: string` — `window.location.pathname` | User submits the waitlist form |
| `waitlist_sent` | — | Server responds OK (signup recorded) |

No `posthog.identify()` call, so these client events stay anonymous. The server sends `waitlist_signup` under a hashed-email `distinct_id` (see Server-side events), so it does not stitch to these two.

### Subscription confirmation — `src/pages/confirm.astro`

| Event | Properties | Trigger |
|---|---|---|
| `blog_subscribe_confirm_clicked` | — | User clicks the confirm-subscription button |

### Unsubscribe — `src/pages/unsubscribe.astro`

| Event | Properties | Trigger |
|---|---|---|
| `blog_unsubscribe_clicked` | — | User clicks the unsubscribe button |

### Loan Comparison tool — `src/components/LoanCompare.tsx`

All events prefixed `free_loan_comparison_`. Uses a `track()` wrapper (top of the file) that silently no-ops if `window.posthog` is absent.

| Event | Properties | Trigger |
|---|---|---|
| `free_loan_comparison_shared_view_opened` | `vendors: number` — vendor count from URL<br>`utm_source: string \| null` | Page opened from a share link carrying tool state (after the #, or an older ?-style link), read via ToolStateGuard |
| `free_loan_comparison_vendor_added` | `count: number` — new total after add | User adds a vendor row |
| `free_loan_comparison_vendor_removed` | `vendor: string` — slot label A-E that was removed | User removes a vendor row |
| `free_loan_comparison_validation_error` | `count: number` — errored field count<br>`firstReason: string` — category of first error<br>`firstVendor: string` — slot label of first error | Validation fails (debounced 600ms) |
| `free_loan_comparison_share_modal_opened` | — | User opens the share modal |
| `free_loan_comparison_share_copied` | — | User copies the share link to clipboard |
| `free_loan_comparison_currency_changed` | `currency: string` — new currency code | User changes the display currency |
| `free_loan_comparison_reset` | — | User clicks "Reset to defaults" |
| `free_loan_comparison_mode_changed` | `vendor: string` — slot label<br>`mode: "term" \| "payment"` | User toggles monthly-payment vs payoff-months |
| `free_loan_comparison_rate_kind_changed` | `vendor: string` — slot label<br>`rateKind: "fixed" \| "hybrid"` | User toggles fixed vs hybrid rate type |
| `free_loan_comparison_details_toggled` | `vendor: string` — slot label | User expands a result details `<details>` |
| `free_loan_comparison_tab_changed` | `tab: string` — analysis tab id<br>`via: "click" \| "keyboard"` | User switches analysis tab |
| `free_loan_comparison_split_vendor_changed` | `vendor: string` — slot label of selected vendor | User picks a vendor in the split-comparison view |
| `free_loan_comparison_horizon_changed` | none (the chosen number of months is not sent) | User changes the time horizon slider (debounced 600ms) |
| `free_loan_comparison_refi_changed` | `field: string` — changed input field name | User changes a refinance input (debounced 600ms) |

### Multi-Currency Net Worth tool — `src/components/MultiCurrencyNetWorth.tsx`

All events prefixed `free_multi_currency_net_worth_`. Uses the same `track()` wrapper pattern.

| Event | Properties | Trigger |
|---|---|---|
| `free_multi_currency_net_worth_shared_view_opened` | `mode: string` — share mode from URL<br>`positions: number` — shared position count<br>`utm_source: string \| null` | Page opened from a share link carrying tool state (after the #, or an older ?-style link), read via ToolStateGuard |
| `free_multi_currency_net_worth_rates_error` | `functionalCurrency: string`<br>`reason`: one of `network`, `http_4xx`, `http_5xx`, `http_other`, `parse`, `unknown_currency`, `other` (never the error's own text) | Exchange rate API fetch fails |
| `free_multi_currency_net_worth_asset_added` | `count: number` — new total after add | User clicks "Add asset" |
| `free_multi_currency_net_worth_asset_removed` | `count: number` — new total after remove | User removes an asset row |
| `free_multi_currency_net_worth_csv_parse_errors` | `errorCount: number`<br>`validRowCount: number`<br>`firstReason: string` | CSV upload has parse errors |
| `free_multi_currency_net_worth_csv_uploaded` | `count: number` — rows applied | CSV rows successfully applied to the table |
| `free_multi_currency_net_worth_csv_overwrite_confirmed` | `count: number` — incoming row count | User confirms overwriting existing data with CSV |
| `free_multi_currency_net_worth_csv_overwrite_cancelled` | — | User cancels the CSV overwrite confirmation |
| `free_multi_currency_net_worth_share_modal_opened` | — | User opens the share modal |
| `free_multi_currency_net_worth_share_copied` | `mode: string` — share mode at time of copy | User copies the share link to clipboard |
| `free_multi_currency_net_worth_reset` | — | User clicks "Reset" |
| `free_multi_currency_net_worth_func_currency_changed` | `currency: string` — new currency code | User changes the functional currency |
| `free_multi_currency_net_worth_rates_retry` | — | User clicks "Retry" on failed rate fetch |
| `free_multi_currency_net_worth_csv_downloaded` | `count: number` — rows in the download | User downloads CSV |

### Monte Carlo simulator: `src/components/MonteCarloSimulator.tsx`

All events prefixed `free_monte_carlo_`. Same `track()` wrapper pattern. No event carries the amounts, years or mix the user typed.

| Event | Properties | Trigger |
|---|---|---|
| `free_monte_carlo_shared_view_opened` | `utm_source: string \| null` | Page opened from a link carrying tool state |
| `free_monte_carlo_currency_changed` | `currency: string`: new currency code | User changes the currency |
| `free_monte_carlo_withdrawal_toggled` | `on: boolean` | User switches the withdrawal phase on or off |
| `free_monte_carlo_returns_changed` | `setting: 'cautious' \| 'historical' \| 'optimistic'` | User picks a return setting |
| `free_monte_carlo_runs_changed` | `runs: number`: 100, 1000, 10000 or 100000 | User picks a number of simulated paths |
| `free_monte_carlo_table_opened` | none | User expands "Show the numbers as a table" |
| `free_monte_carlo_share_copied` | none | User presses "Copy a link to this plan" |
| `free_monte_carlo_reset` | none | User clicks "Reset" |

---

### Keeping a copy, every free tool: `src/components/ToolExport.tsx`

Each tool has a "Save or share these results" block under its result: its share button (same label as before), "Download as a spreadsheet (Excel, Google Sheets)" and "Make a PDF report". The last opens the print dialog with the tool's printed report (`ToolReport`), which is on the page but hidden on screen and holds no label, so it is never clicked or captured. Each tool sends one event when one of the two file buttons is used. The only property is which of the two; never an amount, a name, the file name or anything in the file. `pdf` means the print dialog was opened, not that a PDF was saved (the page cannot know).

| Event | Properties | Trigger |
|---|---|---|
| `free_loan_comparison_exported` | `format: 'xlsx' \| 'pdf'` | Spreadsheet downloaded or print dialog opened |
| `free_multi_currency_net_worth_exported` | `format: 'xlsx' \| 'pdf'` | Same; the rows CSV keeps `free_multi_currency_net_worth_csv_downloaded` |
| `free_monte_carlo_exported` | `format: 'xlsx' \| 'pdf'` | Same |
| `free_inflation_exported` | `format: 'xlsx' \| 'pdf'` | Same |

## Server-side explicit events — `scripts/newsletter.gs` and `scripts/waitlist.gs`

Sent via `POST https://eu.i.posthog.com/capture/` (function `trackPosthog_` in each script). The `distinct_id` is `SHA-256(lowercase(trim(email)))`, hex-encoded — identical to the browser's `posthog.identify(hash)` call, so PostHog stitches client + server events into a single user timeline.

### Subscription lifecycle

| Event | distinct_id | Properties | Trigger |
|---|---|---|---|
| `blog_subscribe_pending` | hashed email | `source: string` — page path from subscribe form | New subscriber, confirmation email sent |
| `blog_subscribe_confirmed` | hashed email | — | User clicks email confirmation link; welcome email sent |
| `blog_subscribe_duplicate` | hashed email | `source: string` | Already-confirmed email tries to re-subscribe |
| `blog_welcome_failed` | hashed email | `email_domain: string`<br>`reason`: one of `quota`, `rate_limited`, `invalid_recipient`, `auth`, `unavailable`, `other` (never the mail service's own text) | Welcome email send fails |
| `blog_unsubscribe` | hashed email | `method: string` — unsubscribe trigger | User unsubscribes (email link or manual) |
| `blog_pending_reminded` | hashed email | `days_since_signup: number` — days since original signup | Pending subscriber older than 3 days gets a reminder email |
| `blog_pending_expired` | hashed email | `days_since_signup: number` — days since original signup | Pending subscriber older than 7 days is removed from the sheet |
| `blog_subscriber_bounced` | hashed email | `email_domain: string`<br>`via: "mailer_daemon_scan"` | Mailer-daemon bounce scanner marks a subscriber as bounced |

### Waitlist: `scripts/waitlist.gs`

| Event | distinct_id | Properties | Trigger |
|---|---|---|---|
| `waitlist_signup` | hashed email | `source: string` — page path of the form<br>`email_domain: string` | Signup recorded in the waitlist sheet |

### Newsletter send operations

These use `cfg.fromEmail` as the `distinct_id` (operational events, not tied to a subscriber).

| Event | distinct_id | Properties | Trigger |
|---|---|---|---|
| `blog_newsletter_sent` | `cfg.fromEmail` | `guid: string` — post GUID<br>`sent: number` — successful sends<br>`failed: number` — failed sends<br>`skipped_already_sent: number` — recipients skipped because an earlier, interrupted run of the same send already reached them<br>`url: string` — the lesson the newsletter links to | Newsletter batch send completes |
| `blog_newsletter_send_failed` | `cfg.fromEmail` | `guid: string` — post GUID<br>`email_domain: string` — recipient domain<br>`reason`: `missing_unsub_token`, or one of `quota`, `rate_limited`, `invalid_recipient`, `auth`, `unavailable`, `other` (never the mail service's own text) | Individual send fails (also for missing `unsub_token`) |
| `blog_newsletter_quota_warning` | `cfg.fromEmail` | `subscriber_count: number`<br>`cap: number` — daily Workspace recipient cap | Confirmed subscriber count crosses 80% of daily cap |

---

## Funnels

### Blog subscription (with pending reminder)

This funnel stitches across client and server via a shared `distinct_id`:

```
blog_subscribe_submit          (client — SubscribeSection.astro)
    │
    ▼
blog_subscribe_pending         (server — newsletter.gs)
    │
    ├── 3+ days, no confirm ── blog_pending_reminded  (server — newsletter.gs)
    │         │
    │         ▼
    │   blog_subscribe_confirm_clicked?  (client — confirm.astro)
    │         │
    │         ▼
    │   blog_subscribe_confirmed   (server — newsletter.gs)
    │
    └── 7+ days, no confirm ── blog_pending_expired   (server — newsletter.gs)
```

Pending subscribers get one reminder email after 3 days (between 9 AM–12 PM Prague time). If they haven't confirmed after 7 days, the row is deleted. Both events carry `days_since_signup`.

### Product waitlist

```
waitlist_submit   (client — WaitlistSection.astro)
    │
    ▼
waitlist_sent     (client — WaitlistSection.astro)

waitlist_signup   (server — waitlist.gs, hashed-email distinct_id)
```

The client steps are anonymous and the server step uses a hashed email, so they do not join into one funnel: chart `waitlist_signup` as its own trend (breakdown by `source`).

### How the subscription funnel stitches

Both the browser (`SubscribeSection.astro`, before `blog_subscribe_submit`) and the server (`distinctIdForEmail_` in `newsletter.gs`) compute `SHA-256(lowercase(trim(email)))` the same way. The browser calls `posthog.identify(hash)` to alias its anonymous `distinct_id`, and the server sends server-side events under that same hash as `distinct_id`.

---

## Autocapture: `data-attr` elements

PostHog autocapture records clicks on elements with a `data-attr` attribute. These are gated on cookie consent (`closeConsent` in `CookieConsent.astro` enables `autocapture` + `enable_heatmaps` only after accept).

**What a click carries.** PostHog describes the clicked element and its ancestors up to `<body>` (`$elements_chain`; this project sends it as a string). Two layers keep typed text and tool results out of it. `Analytics.astro` passes `element_attribute_ignorelist` (accessibility labels, titles, values, styles, links, ids, SVG geometry) to autocapture and dead clicks, and `before_send` rebuilds every element description through `src/utils/shared/cleanElements.js`: a tag name from a fixed list, `attr__data-attr` only when the value is in the label registry, `nth-child` and `nth-of-type` from 1 to 999, and nothing else. `$el_text`, `$external_click_url`, `$element_selectors` and `$selected_content` are removed. A chain that cannot be read is sent empty. The registry is read from the source at build time (`src/utils/analyticsLabels.ts`); a `data-attr` written in a form it cannot resolve fails `npm test`. So filters on `data-attr`, tag and position keep working; filters on classes, ids, `href` or text match nothing.

### Navigation (`src/components/Header.astro`)

| `data-attr` value | Element |
|---|---|
| `nav-logo` | Home logo link |
| `nav-free-tools` | Free tools dropdown trigger |
| `nav-tool-multi-currency-net-worth` | Dropdown link to net worth tool |
| `nav-tool-loan-comparison` | Dropdown link to loan comparison tool |
| `nav-tool-monte-carlo-simulator` | Dropdown link to Monte Carlo simulator (once released) |
| `nav-blog` | "Learn" link (learning path, /blog/) |

### Theme toggle (`src/components/ThemeToggle.astro`)

| `data-attr` value | Element |
|---|---|
| `theme-light` | Light theme button |
| `theme-system` | System theme button |
| `theme-dark` | Dark theme button |

### Footer (`src/components/Footer.astro`)

| `data-attr` value | Element |
|---|---|
| `footer-blog` | "Learning path" link (/blog/) |
| `footer-multi-currency-net-worth` | Net worth tool link |
| `footer-loan-comparison` | Loan comparison tool link |
| `footer-beliefs` | Beliefs page link |
| `footer-changes` | "What's changed" page link |
| `footer-privacy` | Privacy page link |
| `footer-email` | Email contact link |
| `footer-instagram` | Instagram link |

### Cookie consent (`src/components/CookieConsent.astro`)

| `data-attr` value | Element |
|---|---|
| `cookie-privacy-link` | Privacy policy link in consent banner |
| `cookie-decline` | "No" button |
| `cookie-accept` | "Yes" button |

### Home page (`src/pages/index.astro`)

| `data-attr` value | Element |
|---|---|
| `home-hero-start-learning` | Hero "Start learning" button (learning path) |
| `home-hero-tools` | Hero "Try a free tool" button |
| `home-hero-first-lesson` | Hero "Not sure where to begin?" first-lesson link |
| `home-hero-continue` | Hero "Pick up where you left off" link (shown only with reading progress) |
| `home-start-<situation>-<n>` | Lesson links in "Start wherever you are" (`basics`, `no-plan`, `habits`, `complex`; `n` is 1-based) |
| `home-start-complex-more` | "How nidhi keeps up" link to the grows section |
| `home-pair-lesson-<tool>` | Lesson link in a lesson and tool pair |
| `home-cta-multi-currency-net-worth` | Net worth tool card |
| `home-cta-loan-comparison` | Loan comparison tool card |
| `home-cta-monte-carlo-simulator` | Monte Carlo tool card (once released) |
| `home-tools-all` | "All free tools" link |
| `home-grows-<topic>-<n>` | Lesson links in "nidhi grows with your financial life" |
| `home-mc-convert` | "Add it up in euros at today's rates" button |
| `home-mc-tool` | "Try it with your own numbers" link |
| `home-cta-blog` | "See the whole learning path" link |
| `home-inclusive-finances` | "Explore all guides" link in the Inclusive Finances card of "Start wherever you are" (once a guide is live) |
| `home-editorial-policy` | Editorial policy link in the trust section |
| `home-privacy` | Privacy policy link in the trust section |
| `home-cta-beliefs` | Beliefs page link |
| `home-faq-<n>` | FAQ item (1-based) |

### Learning path (`src/components/LearningPath.tsx`)

| `data-attr` value | Element |
|---|---|
| `blog-index-inclusive-hub` | Inclusive Finances card beside the numbered levels (links to the hub) |

### Beliefs page (`src/pages/beliefs.astro`)

| `data-attr` value | Element |
|---|---|
| `beliefs-cta-email` | Email CTA link |
| `beliefs-cta-instagram` | Instagram CTA link |

### Blog post layout (`src/layouts/BlogPost.astro`)

| `data-attr` value | Element |
|---|---|
| `post-nav-prev` | Previous post link |
| `post-nav-next` | Next post link |

### Loan comparison page (`src/pages/free/loan-comparison.astro`)

| `data-attr` value | Element |
|---|---|
| `related-tag-debt` | "More on debt" related posts link |
| `related-all` | "All posts" link |

### Multi-currency net worth page (`src/pages/free/multi-currency-net-worth.astro`)

| `data-attr` value | Element |
|---|---|
| `related-tag-currency` | "More on currency" related posts link |
| `related-all` | "All posts" link |

### Loan comparison tool (`src/components/LoanCompare.tsx`)

| `data-attr` value | Element |
|---|---|
| `lc-share-copy` | Share/copy button |
| `lc-export-xlsx`, `lc-export-pdf` | "Download as a spreadsheet (Excel, Google Sheets)" and "Make a PDF report" |
| `lc-reset` | Reset to defaults button |
| `lc-vendor-add` | Add vendor button |
| `lc-vendor-remove` | Remove vendor button |
| `lc-vendor-undo`, `lc-reset-undo` | "Undo" after an offer is removed, and after a reset |
| `lc-tab-{id}` | Analysis tab buttons |

### Multi-currency net worth tool (`src/components/MultiCurrencyNetWorth.tsx`)

| `data-attr` value | Element |
|---|---|
| `mcnw-share-open` | Share button |
| `mcnw-reset` | Reset button |
| `mcnw-rates-retry` | Retry rates button |
| `mcnw-asset-add` | Add asset button |
| `mcnw-csv-upload` | CSV upload button |
| `mcnw-csv-download` | "Save rows as CSV (to upload later)" button |
| `mcnw-export-xlsx`, `mcnw-export-pdf` | "Download as a spreadsheet (Excel, Google Sheets)" and "Make a PDF report" |
| `mcnw-asset-remove` | Remove asset button |
| `mcnw-asset-undo`, `mcnw-reset-undo` | "Undo" after a row is removed, and after a reset |
| `mcnw-share-cancel` | Share modal cancel button |
| `mcnw-share-copy` | Share modal copy button |
| `mcnw-csv-overwrite-confirm` | CSV overwrite confirm button |
| `mcnw-csv-overwrite-cancel` | CSV overwrite cancel button |

### Monte Carlo simulator page and tool (`src/pages/free/monte-carlo-simulator/[...path].astro`, `src/components/MonteCarloSimulator.tsx`)

| `data-attr` value | Element |
|---|---|
| `free-monte-carlo-share` | "Copy a link to this plan" button |
| `free-monte-carlo-export-xlsx`, `free-monte-carlo-export-pdf` | "Download as a spreadsheet (Excel, Google Sheets)" and "Make a PDF report" |
| `free-monte-carlo-reset` | Reset button |
| `free-monte-carlo-reset-undo` | "Undo" after a reset |
| `free-monte-carlo-net-worth-link` | Link to the multi-currency net worth calculator under the inputs |
| `related-financial-projections`, `related-what-if-scenarios`, `related-income-replacement-ratio`, `related-understanding-risk`, `related-diversification` | Related reading cards |
| `free-cta-monte-carlo-simulator` | Card on `/free/` |
| `footer-monte-carlo-simulator` | Footer link |

### Inflation calculator (`src/components/InflationCalculator.tsx`)

| `data-attr` value | Element |
|---|---|
| `free-inflation-reset-undo` | "Undo" after a reset |
| `free-inflation-export-xlsx`, `free-inflation-export-pdf` | "Download as a spreadsheet (Excel, Google Sheets)" and "Make a PDF report" |
