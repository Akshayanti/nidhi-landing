import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { en } from '../../i18n/strings/en.ts';
import { toolList } from './startingPoints.ts';

describe('free tools in llms.txt', () => {
  it('lists every tool in order', () => {
    assert.deepEqual(toolList().map((t) => t.key), ['netWorth', 'loanComparison', 'investOrPayOff', 'inflation', 'monteCarlo']);
  });

  it('has a name for every tool in the catalog', () => {
    for (const { key } of toolList()) {
      assert.ok(en.home.toolCards[key].name, key);
    }
  });
});
