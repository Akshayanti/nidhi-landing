# Project Directives

Claude Code and Codex share this file. `AGENTS.md` is a relative symlink to `CLAUDE.md`. Edit the target once for both. If the last section, "Decisions Go Through the Three-Model Council", is missing or cut short, read the rest of `CLAUDE.md` from disk before starting work.

## Privacy Policy is the Source of Truth

Every change that affects privacy must come with an entry in the privacy policy changelog, the `writtenChangelog` array in `src/utils/privacyChangelogEntries.ts`. The notice (`src/components/pages/PrivacyPage.astro`, rendered by the thin routes `src/pages/privacy.astro` and `src/pages/[locale]/privacy.astro`) shows the latest three entries; the complete record is at `/privacy/changelog/`, a page per year (`src/components/pages/PrivacyChangelogPage.astro`). Do not wait for a reminder: this is mandatory. Changes that do not affect privacy get no entry, so the log stays a record of what the site collects and promises, not of everything that ships.

**Rules:**
1. Before implementing any change, review the privacy notice (`src/components/pages/PrivacyPage.astro`, with its prose in the `privacy` namespace of the catalogs) to understand current commitments.
2. **Decide whether the change needs an entry.** Ask one question: does it change what a visitor's browser stores, sends or reveals, or what the privacy notice says?
   - **Entry, `material: true`**, with detailed bullet points following the existing style:
     - New or changed analytics: events, event properties, new or renamed data-attr labels, capture settings, consent behaviour.
     - New or changed browser storage (localStorage, sessionStorage, cookies), or a new use of an existing key.
     - New third-party requests (scripts, fonts, APIs, embeds), or a change to what an existing one sends.
     - New forms or server-side events. Changes to retention, deletion, vendors or hosting.
     - A new tool or page that collects or sends anything.
   - **Entry, `material: false`**: edits to the privacy notice's own text (clarifications, corrections, restructuring).
   - **No entry**: publishing or scheduling lessons, editorial and figure changes, layout, styling, accessibility, SEO metadata, sitemap, robots.txt and llms.txt, copy elsewhere on the site, refactors, tests and docs. Also a wording fix in a translated edition of the notice that leaves the English text and what it promises unchanged (a synonym swapped to match a glossary change, say). Also removing a data-attr label, with or without its element: fewer events are sent, nothing new is stored, sent or revealed, and the notice text is unchanged. This does not cover consent controls: removing or changing one is a consent-behaviour change and takes an entry.
   - **Unsure? Ask** before adding an entry or leaving one out.
   - **The surface is pinned.** `src/utils/privacySurface.test.ts` holds a snapshot of every click label, analytics event and its property names, browser storage key, outside host and request the code makes. A change to any of them fails `npm test` until the snapshot is edited: add the changelog entry first (or confirm none is needed), then update the snapshot in the same change.
3. If a proposed change conflicts with what the privacy policy states, **pause and ask** whether to proceed. Do not silently implement something that contradicts the policy. This applies to every change, whether or not it needs an entry.
4. Existing entries stay as written, even ones this rule would not require today: the changelog is a record of what the notice said and when.
5. **One entry per date.** The changelog has at most one entry for any given date. If an entry for that date already exists, add your bullet points to its `details`, broaden its `summary` to cover everything that changed that day, and set `material: true` if any part of the day's changes is material. Never add a second entry with the same `iso` date. The build fails if two hand-written entries share a date.

## Free Tools Keep Inputs Out of URLs

Every page sends an anonymous pageview and page-leave event, and every PostHog event carries the page address. Anything a free tool puts in the address reaches analytics. The privacy policy promises that the values people type are never sent, so every tool under `/free/`, in every language (`/free/...`, `/hi/free/...`, `/es/free/...`, `/cs/free/...` and `/mr/free/...` today; all of them render one page component in `src/components/pages/`), must meet all of these. Today that is the loan comparison, the net worth calculator, the Monte Carlo simulator and the inflation calculator:

1. **Never write inputs into the address while someone types.** No `history.replaceState`/`pushState` with form state, no query-string sync for reload or bookmarking.
2. **Share links carry state after the `#`**, never in the query string: `/free/<tool>/?utm_source=share&...#<state>`. Browsers never send the fragment to a server.
3. **The page uses `ToolStateGuard`** (`src/components/ToolStateGuard.astro`) in its head slot, with the tool's `SHARED_STATE_GLOBAL` and `STATE_KEY_PATTERN` exported from its `url.ts`. It moves shared state (and older `?`-style state) out of the address into a window property before analytics load, keeping `utm_*` parameters and plain `#anchors`. The tool reads its state from that window property on mount, never from `window.location`, and keeps its current state there with `publishToolState` (`src/utils/shared/toolState.ts`), which is what the language switch carries after the `#`.
4. **Keep the analytics backstops.** Do not remove or narrow either of them.
   - **Addresses:** `before_send` in `src/components/Analytics.astro` keeps only the `utm_*` parameters of any URL property that points at a `/free/` page, with or without a locale prefix, and drops its `#` part.
   - **Clicks:** autocapture, rage clicks and dead clicks describe the clicked element and every ancestor up to `<body>`, with all their attributes; `mask_all_text` hides text only. So PostHog is given `element_attribute_ignorelist` (accessibility labels, titles, values, styles, links, ids, chart geometry), and `before_send` rebuilds every element description through `src/utils/shared/cleanElements.js`: a tag from a fixed list, the `data-attr` label only if the label registry (`src/utils/analyticsLabels.ts`, read from the source at build time) knows it, and the element's position, nothing else. A description it cannot read is sent empty. A new `data-attr` must be written so the registry can resolve it (a literal, a fixed prefix in a template, or a `dataAttr`/`attr`/`*Attr` value written in the source); `npm test` fails otherwise.
   - **Both are tested, and so is the guard.** The address rules live in `src/utils/shared/cleanUrls.js`, the guard in `toolStateGuard.js` and the language switch in `langSwitch.js`, each a classic script the component inlines and a test runs. `src/utils/shared/toolPrivacy.test.ts` checks rules 1, 3, 4 and 5 against the source (and `toolPrivacy.keys.test.ts` runs each tool's encoder against its guard's key pattern): a new tool page without the guard, a state key its pattern misses, a write to the address or an event property that is not a known kind of choice fails `npm test`.
   - Neither backstop is a licence to put state in an attribute: no link's `href` may ever hold tool state, which is why the language switch in `Header.astro` adds the state only at click time, and no `aria-label`, `title` or other attribute should carry a typed value where a fixed label would do.
5. **Tracked events carry choices, never values**: which currency, which tab, how many rows, never an amount, rate, name or the encoded state.
6. **Verify in a browser before merging**, on a phone-sized and a laptop-sized viewport, in every language the tool is published in, and **both without and with cookie consent** (set `nidhi-cookie-consent` to `accepted` before the page loads): type distinctive amounts and a distinctive name (a loan offer, an asset), click inputs, buttons (including a remove button on a named row), result cards and charts, click a chart three times quickly (a rage click) and once where nothing responds (a dead click), use every export the tool has, leave the page, open a `#` share link and an old `?` link, switch language from a share link, and confirm no PostHog payload contains the amounts, the names, a file name, a `blob:` or `data:` address, or any element attribute other than `data-attr` and positions (decode the gzip bodies, and the base64 bodies PostHog sends with `sendBeacon` as a page unloads; headless Chrome needs a normal user agent and `--disable-blink-features=AutomationControlled`, or PostHog drops its events as bot traffic).
   - **The check is a script.** `npm run verify:tool-privacy` builds with `PUBLIC_ANALYTICS_TEST=1` and runs `scripts/verify-tool-privacy.mjs`: every tool, language, window size and consent state, with everything below already built in (the local settings answer, the abort, the host rule, `about:blank` before closing, a window rather than headless). It fails on a typed value, a file name, a `blob:` or `data:` address, tool state in an address, an element attribute other than `data-attr` and positions, or missing events. `--plant-leak` proves it can fail. It runs on every pull request, as the required check "No typed value reaches analytics" in PR Checks, and the Tool privacy check workflow runs it nightly. A new tool is added to `TOOLS` in the script (a unit test fails until it is); run it by hand for anything the script does not reach, such as a new kind of control.
   - **A clean payload counts only if the events were there.** The consent run must show `$autocapture` events in the payloads, and clicks on the charts must show `$rageclick` or `$dead_click`. Zero click events means click capture never started, not that clicks are clean: in Oct 2026 every test aborted PostHog's settings request, so autocapture stayed off in every consent run, and a click that sent a typed loan offer's name was never seen.
   - **Answer PostHog's settings request locally**, never from PostHog: intercept `https://eu-assets.i.posthog.com/array/<key>/config` (and `config.js`) and fulfil it in the test with the live project's settings that change what is sent, at least `"elementsChainAsString": true` (the live project sends element data as a string) and `"autocapture_opt_out": false`. The live settings can be read from the same address with the public key.
   - Run the check against a build made with `PUBLIC_ANALYTICS_TEST=1`, never one carrying the real key: analytics start only on nidhi.today, and that flag lets them run on localhost with a dummy key PostHog rejects, so nothing a test sends can reach the real numbers. Let only the SDK's static scripts load from PostHog (`/static/*.js`, including versioned extensions such as `/static/<version>/dead-clicks-autocapture.js`, or dead clicks are never tested), fulfil the settings request as above, and abort every other PostHog request. Start Chrome with `--host-resolver-rules="MAP eu.i.posthog.com ~NOTFOUND"` so an event that escapes the abort cannot connect, and move each page to `about:blank` before closing it, so its last events go out while the abort still applies.

A new tool that cannot meet these is a privacy-policy conflict: pause and ask (rule 3 above).

## Copy Changes Reach Every Language

The site serves more than one language, so a copy change is not finished when English reads well: it is finished when every language the site supports at that moment carries it. The site's words live in the catalogs under `src/i18n/strings/` (`en.ts`, `hi.ts`, `es.ts`, `cs.ts`, `mr.ts`, `learn.ts`, `tools/*.ts`), and they change together. This is mandatory, in the same way the privacy changelog is, and it applies to new strings, reworded strings and deleted strings alike.

**Rules:**
1. **Add or edit the key in every catalog in the same change.** A new English string gets its Hindi, Spanish, Czech and Marathi values before the commit, not in a follow-up. Each language follows its glossary in `docs/i18n/` (`hi-glossary.md`, `es-glossary.md`, `cs-glossary.md`, `mr-glossary.md`). A reworded string is reworded in every language. A fix to one language's own wording that leaves the English as it is (a volunteer's correction, say) changes only that catalog, unless reworking the English makes more sense: then the English is reworded and every language with it. A key that is no longer used is deleted from every catalog at once.
2. **The catalogs are one shape.** `Dict` is `typeof en`, and `src/i18n/strings/catalog.test.ts` fails on a key present in one catalog only, on a blank value, and on a value left identical to its English source. Those checks are the floor, not the goal: passing them with a stiff literal translation is still an unfinished change.
3. **Translation happens once per change, not per language later.** A language whose catalog drifts behind is a half-translated site, which is the failure this rule exists to prevent: the reader sees one page in their language and the next one in English.
4. **A locale added later starts complete.** Its catalog is written before its routes are published, because the parity test will not let a partial catalog through.
5. **If a change cannot be translated yet, pause and ask** rather than shipping English copy into a catalog that is otherwise translated. Say which string and why.
6. **Copy in the catalogs means the site's own words**: chrome, page prose, tool labels, headings, meta descriptions, structured data that a reader can see. Two things are deliberately outside it, and neither is an exception to this rule:
   - **Lessons are content, not copy.** They are written in English and are not translated yet; translating them is separate work, started when the owner decides. A page in another language lists the English lessons, links to them at their one address, and says in its own language that the lessons are English (`LessonsInEnglish.astro`).
   - **Names stay in their own script**: a language's own name (`LOCALE_META`), the brand, company and product names, and a person's name. Those are the same string in every language and do not belong in a catalog at all.
7. **The privacy changelog is the one deliberate exception**, and the reason is recorded there: it is kept in English in every edition, so Hindi, Spanish, Czech, Marathi and English readers are all reading the same record of what changed.

## What's Changed Grows With Every Visible Change

The site has a "What's changed" page (`/changes/` in every language). It is how readers see that the site is looked after, so it stays current without anyone having to remember a separate chore: the change carries its own item. Items are grouped by day, like the privacy changelog, so the page stays readable as the site grows.

**Rules:**
1. **One item per change a reader experiences, grouped by day.** A pull request that changes what a reader can do, find, understand or rely on updates `src/i18n/strings/changes.ts` in the same pull request, in all five languages. Items describe what readers experience, not pull requests: if that day already has an item for the same outcome, edit it instead of adding one, and on a later day add an item only when a reader would notice something new. There is at most one day per date (YYYY-MM-DD, UTC), newest first. Each item has a short, permanent `id`: its anchor on the page, never changed and never reused. When items are merged, the surviving item keeps the merged ids as `aliases`, so old links still land. Each item starts with a `lead`, a few words that name the change, shown in bold (owner, Dec 17, 2026). The page shows the latest month open and folds older ones. A GitHub issue on the first of each month prompts a manual review of entries older than the current and previous two UTC calendar months. The reminder makes no changes to the site or existing issues. The council reviews every new or edited item in all five languages.
2. **Write it for a reader, not a developer**: what is different for them ("The loan comparison now has the planner waitlist too"), never a file, a component or a pull request title.
3. **In the founder's voice**, plain and warm, as "I" where a person is speaking. The founder is never given a gender: Hindi and Marathi use dative, ergative or impersonal sentences; Czech uses the present tense or a participle that agrees with something else; Spanish avoids gendered adjectives about the founder.
4. **What counts**: copy, pages, tools, layout, behaviour, and anything the privacy changelog records, once readers can see it. **What does not**: refactors, tests, docs, CI, tooling, dependency updates, SEO metadata, performance with no visible change, spacing, alignment and contrast polish, typo fixes that do not change meaning, fixes to something shipped earlier the same day, and lessons published on schedule (the learning path lists those). A correction inside a lesson has its own record (the lesson's `corrections` field), so it gets no item here either. A pull request with nothing that counts adds nothing.
5. `src/i18n/strings/changes.test.ts` checks the mechanical rules (one day per date, newest first, no empty day, unique ids and aliases, every language present, typography); it is the floor, as the catalog tests are.

## Third-Party Notices Stay Current

`LICENSE` reserves all rights in nidhi's own material and points to `public/third-party-notices.txt` for everything that belongs to someone else. The file covers what is copied into the repository or sent to visitors' browsers. Nothing updates it automatically, so a change that alters that list updates the file in the same pull request:

1. **Add an entry** for a new font, image, icon, music track, video, dataset or copied code, and for an npm package whose code reaches the browser (a new client import or a new transitive dependency of one). Use the licence text and copyright line from the upstream source, verbatim. A font's own metadata names its copyright line.
2. **Remove the entry** when the material leaves the repository and the browser bundle.
3. **Check the terms first.** If the licence does not allow the use or asks for something the site does not do, pause and ask. Do not add material whose licence you have not read.
4. **Not listed:** packages used only to build, test or render, which npm installs with their own licences and which are not copied into the repository, and sources a lesson only cites or links to. A routine version bump needs no change unless the package's licence or copyright line changed.

## Two Projects: the Site and the Planner

nidhi is two projects in two repositories. This one is the public site (nidhi.today): lessons, free tools, the waitlist and the `/beta/` page. The **planner**, the product the waitlist leads to, is built in a separate, private repository, checked out beside this one as `../bijness`.

1. **Separate.** Each project has its own `CLAUDE.md`, agents, agent memory, issues and sessions. This file's rules apply here and the planner's apply there; neither side's patterns are carried into the other.
2. **Read-only across the line.** A session or agent working here may read the planner to answer a question, and cites the file it read. It never edits the planner, and nothing learnt there is saved outside this project's memory. The same holds in the other direction.
3. **Each knows the other exists.** Read the planner when a question touches it: site copy that says what the planner does, the handover from waitlist or beta sign-up into it, or a concept, word, number format or colour that should mean the same on both sides. A disagreement between the two is a finding; the owner decides which side changes.
4. **They talk through sessions.** When work here needs something from the planner (a fact, a change on its side, a question for its agents), the main session sends it to a planner session and brings the answer back. An agent puts such a request in its report under "For the planner"; it does not act on the planner itself. A request arriving from the planner is answered from this project's files and rules.
5. **Shared on purpose:** the brand. `docs/color-palette.md` here is the one colour guide for both (its "In the planner" section covers the planner), and `docs/brand-identity.md` sets audience and tone. A change to either changes the planner too, so say so in the pull request.
6. **Private stays private.** The planner repository is private and this one is public. Its internal details (data model, unreleased features, strategy documents, findings about it) do not go into site copy, commits, issues or pull requests here beyond what the site already says publicly. Security and privacy weaknesses of the site stay out of the public issue tracker, in `docs/curr_bugs.md`, which is ignored by git.

## Agents Live in the Repository

The reviewers' instructions live in `.claude/agents/` and their public notes in `.claude/agent-memory/`. Claude Code uses the Markdown files directly. The Codex agents in `.codex/agents/` read those same prompts and notes and inherit the Codex session model. Keep the role and review method in the Markdown body. The YAML front matter configures Claude Code.

- **Jan** (`jan-financial-advisor` in Claude, `jan` in Codex) checks whether what the site publishes is financially sound: a lesson's claims and figures, a tool's maths, defaults and caveats.
- **Stephanie** (`Stephanie, THE UX Pro` in Claude, `stephanie` in Codex) reviews pages, tools and forms for usability, accessibility and inclusivity, across languages, themes and screen widths.

1. **This file is the source of the rules.** An agent prompt says who the agent is and how it works, and points here for anything every session must follow. A rule that matters is written here, not only in a prompt.
2. **A change to an agent goes through a pull request**, like any other file. An agent's name is not changed without moving its memory folder, since memory is kept under the name.
3. **Agent memory is public with the repository.** Nothing private goes in it: no personal data, no secrets, no planner internals.
4. **Stephanie signs off every frontend change** (owner, Nov 21, 2026). A pull request that changes what a reader sees or uses (a page, component, layout, style, chart, form, tool's interface, the cookie or consent controls, the type scale or colours) is reviewed by Stephanie, and is not merged, nor set to auto-merge, until she answers SIGN OFF. This is on top of the council, not instead of it. The pull request names her verdict. When another agent built the pull request, the main session runs her review before calling it done. Her blocking findings are fixed in the same pull request; the rest are filed like any other finding.
5. **Use the shared notes.** Each reviewer reads their `MEMORY.md` and the relevant linked notes before reviewing. In Codex the main session applies verified, durable corrections returned by the reviewer to that same folder and keeps the index current. If a required reviewer is unavailable, report the review as pending.

## Switching Between Claude Code and Codex

The tools share files in a worktree. Each has its own chat history. Keep one session editing a task at a time.

- When asked to hand off a task, leave the work in place and write `.claude/handoff.md` (local and ignored by git). Record the goal, constraints, branch and HEAD, files changed, decisions, checks run and their results, outstanding reviews and the next step. Distinguish the owner's edits from the session's. Keep secrets, personal data and private findings out of the note.
- When asked to resume, read the note, check `git status --short --branch`, HEAD, staged and unstaged diffs and relevant untracked files. Reconcile any differences before editing. Treat the note as context only. Verify which revision any sign-off covered and repeat affected checks after changes.

## Automated Visits Use the Internal Address

Whenever the live site is opened automatically (a headless browser, the Chrome extension, a script or any other tool), start from this address: **https://nidhi.today/?internal=1**. It marks that browser as internal (the `nidhi-internal` key the privacy notice describes), so it runs no analytics and never counts as a reader. A fresh browser profile starts unmarked, so open this address first in every new browser or session before visiting any other page. Local test builds follow the rules above for analytics testing instead.

## What Waits for the Owner Is an Issue

A choice left to the owner is easy to lose in a chat message or at the bottom of a merged pull request (owner, Nov 18, 2026). Anything that needs the owner's attention, input or a later decision is filed where it can be found again.

1. **One issue per item, when it comes up.** A decision the council or a review leaves to the owner, copy nobody else can judge (a read of Hindi or Marathi, say), or a date that will come due each becomes its own GitHub issue, in the same turn it arises. The title says what is asked ("Owner decision: ...") and the body gives the choices.
2. **Labelled `needs owner decision`**, with its area and tool labels like any other issue. The open issues under that label are the list of what waits for the owner: there is no separate document and no collecting issue.
3. **Read an issue before labelling it.** An existing issue gets the label only after its comments are read: the owner may have answered already, in another session.
4. **An answer removes the label.** When the owner answers, the answer is recorded on the issue and the label comes off. The issue stays open while work remains, and is worked under its own labels.
5. **The pull request names them.** A pull request that leaves something to the owner lists those issues by number instead of describing the choices only in its text.
6. **Security and privacy weaknesses are the exception**: they go in `docs/curr_bugs.md`, never in the public tracker (see "Private stays private" above).

## Merged Branches Are Deleted Locally

Once a pull request is merged, its branch is deleted from the local checkout, so only `main` and branches with an open pull request stay local.

1. **Check it is merged first.** Pull requests are squash-merged, so `git branch -d` and "is it in `main`" checks report a merged branch as unmerged. Confirm instead that the branch's last commit is an ancestor of the merged pull request's head commit (`gh pr list --state merged --json headRefName,headRefOid`), then delete it with `git branch -D`.
2. **Remove its worktree too.** If the branch is checked out in another worktree, check that worktree for uncommitted work, then `git worktree remove` it and delete any folder left behind.
3. **Switch off the branch first** if it is the one checked out, and run `git fetch --prune` so stale remote branches disappear. GitHub deletes the remote branch on merge.
4. **Unmerged work is never deleted** without asking: a branch whose commits are not in a merged pull request stays until the owner decides.
5. **Clean up `/tmp` too** (owner, Nov 23, 2026). Once the pull request is properly merged, delete the unused temporary files and folders this session created for its branch under `/tmp`, including scratch files and temporary browser profiles. This needs no asking. Never delete the owner's files, another session's files, or anything still in use, including by a running check or an open pull request. If ownership or use is uncertain, leave it alone.

## Issues Are Worked by Label, and What Is Found Is Filed

Work on issues is thorough the first time, so one problem does not come back as a row of issues, one per size or per screen (owner, Nov 17, 2026).

1. **A label is worked whole.** Picking up a label (`tool: invest-or-pay-off`, say) means working every open issue under it, including any opened while the work is under way.
2. **What is found is filed, in the right place.**
   - **Security and privacy weaknesses** go in `docs/curr_bugs.md`, which git ignores, and never in the public tracker (see "Private stays private" above). The file is local: if it is missing on a machine, create it.
   - **Everything else** becomes a GitHub issue, labelled like the others: its area (`area: ...`), its tool (`tool: ...`), its severity where one applies.
   - A finding that falls under the label being worked is worked in the same change, not left filed.
3. **Related issues share one pull request.** Issues with one cause or one label are combined, and the pull request carries the same labels as the issues it closes and names each one (`Closes #...`).
4. **The checks cover the whole range at once.** A fix for one text size, one screen or one language is checked at all of them before the issue is closed (next section).

## Layout Is Checked at Every Size at Once

A layout fix checked at one size leaves the next size broken: the same tools were fixed at 100%, then 200%, then 300% text, an issue at a time (#661 to #667). A change to a page's layout, or to anything a tool shows, is checked across the whole range in one run, by default and without being asked.

1. **The range**: screen widths from 320 to 1280 px, the reader's text size from 100% to 400% (the browser's default font size, not zoom), every language the page is published in, and every state of the page (as loaded, every fold open, every tab, the choices that reveal a field, long amounts typed in).
2. **The check is a script.** `npm run audit:text-size` (`scripts/audit-text-size.mjs`, against a dev or preview server) runs the free tools through that range and fails on a page that scrolls sideways, text that runs past or is cut by its box, text on top of other text, a word or number broken where it would have fitted, and an amount that is not whole on one line. `--path` runs it on other pages, `--no-fonts` on the fallback fonts (what a reader sees while the fonts load), and `--show` opens a Chrome window to watch. A new tool is added to `TOOLS` in the script.
3. **What it does not reach is said**: Safari, Firefox, a phone's own text-size setting, dialogs, printed reports and the insides of charts. Name them under "Not checked" rather than leaving them out.
4. **An amount is one unit** (council, Nov 17, 2026). A tool's results draw every amount through `Amounts.tsx`: sign, currency, digits and percent sign never break apart. Where an amount is wider than its line, the layout gives it room first (its own line, stacked cards), and only then is that one amount drawn smaller, by just enough to fit; nothing is shortened or scrolled. The audit fails on an amount in a tool's results that is not drawn this way.
   - **Accepted trade-off** (owner, Nov 17, 2026): at the far end of the range (400% text on a 320 px phone) a very long amount is drawn smaller than the label beside it, so the label can look like the main thing. The amount is still whole and well above the normal reading size. This is the cost of never breaking, shortening or scrolling an amount, and it is not filed as an issue or reported as a finding again. It is reopened only if an amount is drawn below 16 px, which the audit fails on.

## The Mutation Cache Stays Narrow

Mutation testing of the free tools is a required check, about 19,000 mutants in 33 shards (`stryker.shards.json`), as many at a time as there are free runners. When a pull request changes a mutation input, each shard tries to restore compatible results from an earlier run of the pull request or of main. With them it tests again only what the marking and safety rules below require; without them it starts fresh. A changed shared fingerprint rules out results saved under another one: the shard starts fresh unless it restores usable results under the fingerprint it asks for. A change only to files the suite does not read (`docs/`, `.claude/`, `.codex/`, `README.md`, `CLAUDE.md`, `AGENTS.md`, the other workflows) skips the shards. The nightly run and a run started by hand test everything, whatever was restored.

That reuse was broken three ways until Nov 26, 2026 (#903, #904): pass 2 ran again what pass 1 had just run, one changed file outside `src/` started every shard with nothing, and a one-line edit to one tool's strings tested nine tenths of everything again. These rules keep it working. The code is in `scripts/lib/checks/`, each file with its reasons at the top; the rules below say what must stay true, not how it works.

Three fingerprints decide what is reused. A **shared fingerprint** is in every shard's cache key: results saved under another one are not restored. Each **test file** and each **mutated file** has a fingerprint of everything it reaches by an import or a read, whole files at a time: a test file whose fingerprint changed is marked, and every mutant it killed or covers is tested again. A test file with a read the analysis cannot work out is tied to every tracked file a mutation run can read.

**Rules:**

1. **The shared fingerprint stays limited to the machinery.** It is what `isFingerprinted` in `mutation-fingerprint.mjs` says: the tracked files at the root (all but `README.md`, `CLAUDE.md` and `AGENTS.md`; the few that are not machinery, such as `LICENSE`, hardly ever change), `test/`, `scripts/lib/checks/`, `scripts/mutation-*.mjs`, `scripts/check-mutation-deps.mjs`, the workflows `tool-mutation.yml`, `tool-suite.yml` and `pr-checks.yml`, and any `package.json` or `tsconfig*.json` among the mutation inputs outside the separate projects (`SEPARATE_PROJECTS`: `remotion/`, `tools/`). Do not add a content folder (`public/`, `emails/`, `remotion/`, the other scripts) to close a dependency gap: a test that reads such a file has it in its own fingerprint, so fix the analysis or let it widen. `mutation-fingerprint.test.mjs` holds the list.
2. **A tool's tests reach that tool's strings only.** In a test file, and in a helper or re-export it goes through, import `loanComparisonEn` from `src/i18n/strings/tools/loanComparison.ts` (and the other languages' objects where the test uses them), never `dict`, `DICTS`, `src/i18n/strings/tools/index.ts` or a whole-language catalog: those hold every tool's strings, so an edit to any tool would mark the test. For a type, write an `import type` declaration: the analysis leaves it out. A type named inside an ordinary import (`import { type X }`) is not left out. The few test files that must reach a module holding every tool's strings are named, each with its reason, in `mutation-catalog-reach.test.mjs`; a new one is added there with its reason, or the test fails.
3. **A test that runs a tool's code makes its reads easy to follow.** Write each path out (`readFileSync(new URL('../../components/LoanCompare.tsx', import.meta.url))`). The analysis also follows a constant and a path joined from known parts. A path whose start it cannot work out (a name taken from a list, a function's argument), or a file function handed on as a value, ties the whole test file to every tracked file a run can read; a path with a known start and an unknown end ties it to every file under that start. After changing how a test finds or reads files, look at what it now depends on and run the trace (below). Never narrow a dependency the analysis cannot work out just to get more reuse.
4. **Checks that read the source as text live apart from tests that run mutated code.** A check that walks folders or reads the whole source (a rule checked against every `.astro` file, say) goes in a test file of its own, beside the file whose assertions run the code: `toolPrivacy.test.ts` reads the source, `toolPrivacy.keys.test.ts` runs the encoders. `mutation-wide-tests.test.mjs` checks the dependency graph against two lists in `mutation-wide-tests.mjs`: the test files that depend on everything and reach no mutated code (`READ_THE_SOURCE`), and the ones that still reach it, each with why (`STILL_COSTLY`: none since #907 untied the last three). A new test file that depends on everything fails until it is named in one of the two, with a reason and a review. The guard sees the graph, not what runs: the floors job's count (below) is the check on that.
5. **The assumptions behind the fingerprints stay true.** No test reads a path the suite's input rules leave out (`check-inputs.mjs`) without those rules and their tests changing with it. No test imports or reads another test file: what two tests share goes in a module of its own. No test loads code from `remotion/` or `tools/` while their package files are left out of the shared fingerprint. A file that git does not track is in no fingerprint, so a test's result must not depend on one.
6. **Never trade soundness for speed.** A reused result must never count for more than a fresh one would. Keep, as they are: saved timeouts, errors and unknown statuses are taken out and tested again; the fingerprints of test files and of mutated files, saved and restored together with the results they belong to; marking through recorded coverage; the testing again of static and uncovered mutants in a file whose dependencies changed; the recheck of kills covered by new or changed tests, including kills whose coverage cannot be traced to a test file when any test changed, where only this run's own valid plan, bound to the exact report, may leave out a kill pass 1 has just run, and a missing or invalid plan leaves out none. Missing or unreadable evidence always means more testing, never more trust. Raise `SCHEMA` (`mutation-fingerprint.mjs`) or `DEPS_SCHEMA` (`mutation-deps.mjs`) when a change alters what a saved result may be trusted for. A slow run is a cost; a wrong score is a broken gate. A change to how results are chosen, marked, rechecked, traced or scored goes through the council.
7. **Lost reuse is looked into, and the fallback is left alone.** A shard that logs "No incremental result file found" is right when no compatible results exist: the shared fingerprint has changed, on the pull request or on main, and no run has saved results under it yet; or the saved results are gone or were turned away as unreadable. Before calling it a fault, read the cache step and the preparation step in the log, the shared fingerprint the run asked for and the key it restored, if any. If the fingerprint differs from main's and nothing in rule 1's list was meant to change, find the file that changed it; if compatible results were there for this run, find out why restoring or preparing them left no usable report. A full run is always the safe fallback; never remove a reason to fall back to it.

**Checking it on a pull request:**

- In a shard's log: "Cache restored from key: stryker-incremental-...", then "N test file(s) whose dependencies changed are tested again", then Stryker's "X of Y mutant result(s) are reused".
- In the floors job: "Test files that depend on everything cover N of M mutants". When a change alters these test files' fingerprints, which any change to a tracked mutation input does, what they cover is tested again; that fell from 1,967 mutants (11.0%) to 418 (2.3%) in #908. When the restored dependency fingerprints match the tree, for the test files and the mutated files alike, none of them is marked. The line is a report and fails nothing, so read it: a count against a `READ_THE_SOURCE` file is a finding.
- The trace (`node scripts/check-mutation-deps.mjs`, the job "Mutation: what each test reaches") compares the analysis with what the tests really open. It runs nightly, by hand, and on a pull request that changes the analysis, and must exit successfully, with no file missed and no test file failed. The guards in rules 1 to 4 run in `npm test`. It sees only the paths a run takes, which is why the analysis stays cautious.
- **The proof of a change to these rules is a comparison, not a fast run.** Compare a restored run with a forced-fresh run of the same tested tree in the same test environment. A run by hand (`gh workflow run pr-checks.yml --ref <branch>`) reuses nothing. Check that the two trees are the same: a pull request tests its merge with main, so the branch must hold the main commit that merge used. Compare the two runs' `mutation-<shard>` reports, every shard, mutant by mutant: file, place, mutator, replacement, status, and the error reason where it changes the score (a memory-guard stop does not count as caught; another runtime error does). Every difference is looked into, a mutant in one run and not the other included, and no mutant may count for more in the restored run. Agreement with main's saved results proves nothing: a wrongly reused result agrees with where it came from.

**Measured on Nov 26, 2026** (examples, each against a forced-fresh run of the same tree with no status differing, #904; not a promise for every change of the kind):

| The pull request changed | Test files marked | Mutants tested again |
|---|---|---|
| Remotion's own packages only | 33 | 3.5% |
| one line of one tool's strings | 52 | 28.8% (was 91%) |
| a file in the shared fingerprint, with no compatible results to restore | not applicable | 100% |

A tool's own code, or code every tool shares (`parseLocaleNumber.ts`, the export labels), still tests a large share again, and rightly: whole files are the unit, and a tool's page tests cover the shared components too.

## Local Runs Are Capped

A test that never settles can take the whole machine with it. On Nov 27, 2026 a line of `LoanCompare.tsx` was broken by hand to see whether a test caught it; a failing comparison in the DOM test then allocated about 12 GB of memory and 10 GB of swap in under three minutes, and the kernel's kill took the editor, its terminal and the session with it, three times. Each time the broken line stayed in the working tree.

1. **Every local run has a memory cap and a time limit.** A test file, `npm test`, Stryker, a build, an audit or a script is started in its own scope: `systemd-run --user --scope -q -p MemoryMax=4G -p MemorySwapMax=0 timeout 60 npx tsx --test <file>`. A larger cap and a longer limit suit `npm test`, a build or Stryker (6 to 8 GB), but there is always a cap, and the limit is close to what a healthy run takes: the time limits of 170 and 300 seconds used that night were too long to help.
2. **Mutants are Stryker's, never hand-made.** No source line is broken with `sed` or an edit to see whether a test fails. Stryker limits each mutant's time and leaves nothing in the working tree.
3. **After an interrupted run, the working tree is checked** for anything a run left behind, before work goes on. Work in progress is committed often, so an interruption loses little.
4. **A test never hands a page element to `assert.equal`, `strictEqual`, `deepEqual`, `deepStrictEqual` or their opposites.** That was the cause: when such a comparison fails, Node writes the element out to build its message, an element leads to the whole document, and the write-out never ends. Compare with `assert.ok(a === b)`.
5. **An agent's brief says this.** Every brief that lets an agent run tests carries rules 1 and 2.

## Style Rules

- Never use em dashes (`&mdash;` or `—`) or double dashes (`--`) anywhere in the site. Use colons, commas, or reword instead.

## Editorial Voice: Teach, Don't Prescribe

Many readers are new to finance and will read a confident sentence as a recommendation. Lessons educate; they do not tell a reader what to do with their money. Every concept, rule of thumb or common practice follows this order:

1. **Here's the concept.**
2. **Here's why people use it.**
3. **Here's the evidence** (cited, with its limits: US-only data, period, survivorship).
4. **Here's where it breaks.**
5. **Here's what depends on your situation** (country, income stability, horizon, debts, tax).

The introduction-to-financial-independence lesson is the model: it presents the 4% rule, then its US-data basis, horizon assumptions, geographic limits and more conservative alternatives, and calls it a starting point rather than an answer.

- Describe common practice ("a common starting point is...", "many people begin with...") instead of instructing ("start with...", "you should...", "covers the basics for most people").
- No superlatives the evidence cannot carry ("the single most", "always", "never").
- Numbers come with their source and scope. Figures must agree across lessons.
- Imperatives are fine for neutral, low-stakes actions (list your accounts, check your statement), not for allocation, product, debt or tax decisions.

## Decisions Go Through the Three-Model Council

Every decision is approved by all three members of the council before it is accepted:

- **Claude** (Fable). From Codex, use `claude -p --model fable --tools "" --strict-mcp-config --no-session-persistence < "$round/brief.md" > "$round/claude-response.md"`.
- **DeepSeek** via Ollama: `ollama run deepseek-v4.1-flash:1214-cloud --hidethinking < "$round/brief.md" > "$round/deepseek-response.md"` (strip ANSI codes from the output).
- **Codex**, with the model most relevant to the decision (the project default is GPT-6.3 Astra). From Claude, use `codex exec --sandbox read-only --skip-git-repo-check -o "$round/codex-response.md" - < "$round/brief.md"`. Always redirect stdin so the command finishes reading the brief.

The main session takes its own seat once and calls the other two members. Before each round, create a temporary directory with `round=$(mktemp -d)` and write the shared brief to `$round/brief.md`. Include all evidence needed for a tool-free review. Tell each invited member to answer only for its seat and never convene a nested council. Apply the local run limits above. A missing response leaves the decision pending.

**Rules:**
1. **A decision is accepted only when all three agree.** A 2-to-1 is not agreement, and a change of position without a reason does not count.
2. **Agreement is reached by argument.** Write a shared brief, give each member every other member's position in each round, and end with a sign-off round where each member answers SIGN OFF or OBJECT, with a new argument for any objection.
3. **When the council does not agree, the council decides the way forward**: another round with new evidence, splitting the decision into parts that can be agreed separately, a smaller or reversible step, or taking the open question to the user. No single member settles it alone.
4. **Keep both runs alive.** Run the other two members in the background and check on them every 20 to 30 seconds; a stalled run is restarted, not waited out.
5. The council does not override the rest of this file: a decision that conflicts with the privacy policy, or that is the user's to make, still goes to the user.
6. **No member leads.** Every member's vote is equal, and every member votes on everything. The member running the session writes briefs and compiles answers mechanically (who proposed what, who voted how); it does not draft the design or the answer for the others to critique. Every member checks the compile in the sign-off round.
7. **Design questions go through three stages** (a page, a section, a format, a layout, a visual):
   1. **Each member presents 2 to 3 designs on its own**, genuinely different in concept, without seeing anyone else's. The main session writes its designs before reading the others'.
   2. **Every member sees all the designs**, picks the best items from each, and proposes 2 to 3 overall designs that combine them.
   3. **The overall designs are finalised into one** by votes on each item, then a sign-off round on the whole. Only the final design goes to the owner, with any choices that are the owner's to make.
8. **Newer models are looked for on the planner's side** (owner, Dec 16, 2026). The planner session checks regularly whether a better model exists for a council seat or an expert; this project does not run a check of its own. The main session asks it for the result (see "Two Projects" above). Apply owner-approved changes by pull request to the relevant council command, Claude agent front matter or `.codex/config.toml`.
