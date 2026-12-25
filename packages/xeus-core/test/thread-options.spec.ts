// Copyright (c) JupyterLite Contributors
// Distributed under the terms of the Modified BSD License.

import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import { getThreadOptions } from '../src/thread-options.ts';

describe('getThreadOptions', () => {
  it('sets nothing by default', () => {
    assert.deepEqual(getThreadOptions({}, '?path=a.ipynb'), {});
  });

  it('reads the settings', () => {
    const settings = { pthreadPoolSize: 8, numLogicalCores: 6 };
    assert.deepEqual(getThreadOptions(settings, ''), settings);
  });

  it('prefers the query parameters', () => {
    assert.deepEqual(
      getThreadOptions(
        { pthreadPoolSize: 8, numLogicalCores: 6 },
        '?pthreadPoolSize=10&numLogicalCores=3'
      ),
      { pthreadPoolSize: 10, numLogicalCores: 3 }
    );
  });

  it('limits the pool, and the cores to the pool', () => {
    assert.deepEqual(
      getThreadOptions({}, '?pthreadPoolSize=1000000&numLogicalCores=1000000'),
      { pthreadPoolSize: 32, numLogicalCores: 32 }
    );
    assert.deepEqual(
      getThreadOptions({ numLogicalCores: 6 }, '?pthreadPoolSize=2'),
      { pthreadPoolSize: 2, numLogicalCores: 2 }
    );
    // the default pool
    assert.deepEqual(getThreadOptions({}, '?numLogicalCores=6'), {
      numLogicalCores: 4
    });
  });

  for (const bad of ['', '0', '-1', '1.5', '1e3', '0x10', 'abc', '8;x']) {
    it(`ignores '${bad}'`, () => {
      const search = `?pthreadPoolSize=${encodeURIComponent(bad)}`;
      assert.deepEqual(getThreadOptions({}, search), {});
      assert.deepEqual(getThreadOptions({ pthreadPoolSize: 8 }, search), {
        pthreadPoolSize: 8
      });
      assert.deepEqual(getThreadOptions({ pthreadPoolSize: bad }, ''), {});
    });
  }
});
