// A draft keeps the warnings of when it was made: the ones about someone who left the family since then are not shown,
// because only their id is known (DIV-2121).
import { describe, expect, it } from 'vitest';
import { warningViews } from '../src/adapters/inbound/ui/format.ts';

const GONE = '01JH8Q5D3VQ4X7M2N9R6T1WZKC';
const members = [{ memberId: 'marina', displayName: 'Marina', kind: 'adult' as const }];

describe('DIV-2121 Aviso do cardápio sobre quem saiu da família', () => {
  it('não aparece; os outros continuam', () => {
    const about = (id: string) => [`targets-changed:${id}`, `coverage:${id}:2026-12-14:protein:62`];
    const views = warningViews([...about(GONE), ...about('marina'), 'repeated-recipes'], members, 'marina');
    expect(JSON.stringify(views)).not.toContain(GONE);
    expect(views.map((v) => v.key)).toEqual(['targets-changed:marina', 'coverage:marina:protein', 'repeated']);
  });
});
