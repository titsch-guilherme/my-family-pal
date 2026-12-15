import { describe, expect, it } from 'vitest';
import { lazyIndex } from '../src/adapters/outbound/search/packaged-index.ts';
import type { BaseSearchIndex } from '../src/adapters/outbound/search/base-index.ts';

describe('packaged base catalog index', () => {
  it('is opened on the first search only, so the projector Lambda (no index in its bundle) starts', () => {
    let opened = 0;
    const fake = { search: () => ({ ids: ['a'], total: 1 }) } as unknown as BaseSearchIndex;
    const index = lazyIndex(() => { opened += 1; return fake; });
    expect(opened).toBe(0);
    expect(index.search({ text: 'x', limit: 1, offset: 0 } as never)).toEqual({ ids: ['a'], total: 1 });
    index.search({ text: 'y', limit: 1, offset: 0 } as never);
    expect(opened).toBe(1);
  });
});
