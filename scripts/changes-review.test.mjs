import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { parse } from 'yaml';

const workflow = parse(readFileSync(new URL('../.github/workflows/changes-review.yml', import.meta.url), 'utf8'));

it('schedules just a reminder on the first of each month', () => {
  assert.deepEqual(workflow.on, { schedule: [{ cron: '23 6 1 * *' }] });
  assert.deepEqual(workflow.permissions, { issues: 'write' });
  assert.deepEqual(Object.keys(workflow.jobs), ['remind']);
  assert.equal(workflow.jobs.remind.steps.length, 1);
});

// Run the actual workflow commands with a fixed UTC month and a fake GitHub
// client. No token, checkout, or network access is needed.
function reminder(month, titles = '', fail = '') {
  const mocks = `
    date() {
      if [[ "$*" == "-u +%Y-%m" ]]; then echo "$MONTH"; else command date "$@"; fi
    }
    gh() {
      if [[ "$1" == api && "$*" == *"state=all"* && "$*" == *"--paginate"* ]]; then
        if [[ -n "$FAIL_LIST" ]]; then return 1; fi
        echo "$TITLES"
      elif [[ "$1 $2" == "issue create" ]]; then
        echo "$*"
      else
        exit 2
      fi
    }
  `;
  return execFileSync('bash', ['-c', mocks + workflow.jobs.remind.steps[0].run], {
    encoding: 'utf8',
    env: { GH_REPO: 'example/site', MONTH: month, TITLES: titles, FAIL_LIST: fail },
  });
}

it('opens a fresh reminder across New Year, skips a rerun even after closure, and stops if lookup fails', () => {
  const december = "Review What's changed for 2026-12";
  assert.ok(reminder('2026-12').includes(december));
  assert.equal(reminder('2026-12', december), '');
  const january = reminder('2027-01', december);
  assert.match(january, /Review What's changed for 2027-01/);
  assert.match(january, /before 2026-11-01/);
  assert.throws(() => reminder('2027-01', '', 'network error'));
});
