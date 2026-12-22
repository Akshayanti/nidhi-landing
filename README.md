# nidhi

The website for [nidhi.today](https://nidhi.today/?utm_source=github).

## What's here

- **Lessons**: personal finance lessons in four levels (discovery, building, psychology, optimizing), plus the Inclusive Finances series. Written in English (`src/content/blog/`).
- **How-to guides**: short step-by-step guides for one money task each (`src/content/guides/`).
- **Free tools**: calculators that run in the browser (`src/pages/free/`).
- **Five languages**: the site's own pages and tools are published in English, Hindi, Spanish, Czech and Marathi (`src/i18n/`); lessons and guides stay in English.
- **The newsletter and the reel pipeline**: `scripts/` and `remotion/`. [scripts/README.md](scripts/README.md) lists the tools that are run by hand.
- **The Apps Script projects** behind the sign-up forms and the newsletter: deployed by hand. [docs/operations.md](docs/operations.md) says how, and how to check that production runs what `main` holds.

## Local development

```bash
npm install
npm run dev          # start the dev server
npm run build        # production build
npm test             # run the test suite
npm run lint         # lint the project
npm run typecheck    # type-check every .ts and .tsx file
```

The newsletter script is Python and has its own tests, which `npm test` does not run:

```bash
python -m pip install --require-hashes -r scripts/requirements-pip.txt
python -m pip install --require-hashes -r scripts/requirements.txt
python -m unittest scripts/test_send_newsletter.py scripts/test_newsletter_sender.py scripts/test_qr_svg.py
```

Requires **Node.js 24 or later**; CI and deploys run the exact version in `.nvmrc` (`nvm use` picks it up). CI runs the Python steps on the exact version in `.python-version` (pyenv picks it up).

### Working with Claude Code or Codex

Start a fresh session in this checkout with `claude` or `codex -m gpt-6.3-astra`. In a trusted checkout, `codex` alone uses the [project default](.codex/config.toml). Keep Git symlinks enabled so [AGENTS.md](AGENTS.md) resolves to [CLAUDE.md](CLAUDE.md). Both tools use the same project rules, reviewer prompts and notes.

- Ask either tool to “Have Jan check the figures in this lesson” or “Ask Stephanie to review this frontend diff for sign-off.”
- To switch mid-task, ask “Write a handoff for this task”, then stop the first session. Open the other tool in the same worktree and say “Resume from `.claude/handoff.md`.” The note stays local. Uncommitted files and chat history do not travel between clones.

### Version pins

`package-lock.json` decides what is installed: CI and deploys run `npm ci`, which installs exactly what the lockfile names and fails if `package.json` disagrees with it. So most ranges in `package.json` are carets, and a new version arrives only in a pull request that changes the lockfile. Three things are exact on top of that, because for them even the range is the control: `tsx` (it runs the tests) and `typescript` (a compiler minor can add errors), in the root and in `remotion/`, and the one approved install script below. `src/utils/dependencies.test.ts` holds a snapshot of all of it, so a dependency change, Dependabot's included, fails `npm test` until the snapshot is edited in the same pull request. GitHub Actions are pinned to commit SHAs, Python to the version in `.python-version`, pip to the version in `scripts/requirements-pip.txt` and the Python packages to exact versions in `scripts/requirements.txt`, each file by its hashes.

### Install scripts

Some dependencies run code of their own when they are installed. npm only runs it for packages listed in `allowScripts` in `package.json` (npm 12 blocks the rest; npm 11 runs them with a warning). Each project lists every such dependency it has:

| Project | Package | Entry | Why |
|---|---|---|---|
| root | `puppeteer` | approved, by name | Its script downloads the Chrome that the build's figure renders use. Without it, `npm run build` fails on a fresh machine. |
| root, `remotion/` | `fsevents` | denied | macOS only. Its script would recompile a file watcher that already ships compiled; file watching was checked working with the script blocked. |
| root, `remotion/` | `esbuild` | denied | Comes with `tsx`, which runs the tests and the reel renders. Its script only checks and speeds up a binary that installs anyway; with it blocked, the tests pass, `tsc` passes and a reel renders byte for byte the same. |

CI is strict: every workflow sets `NPM_CONFIG_STRICT_ALLOW_SCRIPTS=true`, so `npm ci` fails when a dependency has an install script that `allowScripts` does not cover. It is not set in `.npmrc`, because there it would stop Dependabot from opening those updates at all.

Puppeteer is approved by name, for whichever version the lockfile installs (owner and council, Dec 2 2026). npm takes an exact version or a name in `allowScripts`, never a range, and an approval pinned to one version failed every Dependabot bump of puppeteer until someone moved the pin by hand. The lockfile still fixes the version and its integrity hash, a new version arrives only as a pull request, and the jobs that install it run its code in the build anyway. A new dependency with an install script still fails CI: review it, then approve or deny it, and update the list in `src/utils/dependencies.test.ts`.

The same test lets a minor or patch bump of a declared dependency through and fails on an added or removed package, a new major (for a 0.x package, a new minor) or a changed pin style, so Dependabot's grouped minor-and-patch pull requests pass without a hand edit and majors still wait for one.

To run the same check locally: `NPM_CONFIG_STRICT_ALLOW_SCRIPTS=true npm ci`.

## License

This source is public so people can read it. It is not open source, and all rights are reserved: see [LICENSE](LICENSE). Third-party material keeps its own terms: see [the notices](public/third-party-notices.txt).
