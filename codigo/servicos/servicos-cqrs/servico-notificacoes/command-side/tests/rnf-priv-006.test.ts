import { createFamilyErasure } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { memberErasure } from '../src/application/member-erasure.ts';
import { FAMILY, setup } from './helpers.ts';

const AT = '2026-12-24T18:00:00.000Z';
const LATER = '2026-12-24T18:15:00.000Z';
const TOMORROW = '2026-12-25T18:00:00.000Z';
const turnOf = (memberId: string, date = '2026-12-24') => `S1~${date}~${memberId}`;

const family = async () => {
  const t = await setup();
  const erase = createFamilyErasure(t.table, { tables: ['memory'], directoryTable: 'memory', ...memberErasure(t.reminders, t.now) });
  return {
    ...t,
    leave: (memberId: string) => t.tell('family.MemberRemoved', { memberId }),
    erase: (memberId: string, type = 'MemberRemoved') => erase({ type: `mfp.family.${type}.v1`, familyid: FAMILY, data: { memberId } }),
    keys: () => [...t.table.items.values()].map(({ SK }) => String(SK)).filter((SK) => /^(REMINDER|SENT)#/.test(SK)).sort(),
  };
};

describe('[RNF-PRIV-006] the reminders of who is no longer in the family (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010)', () => {
  it('the ones of their turn go, also cancelled, and the ones of others stay', async () => {
    const t = await family();
    await t.remind(turnOf('maya'), TOMORROW, ['guilherme']);
    await t.remind(turnOf('jessica'), TOMORROW, ['jessica']);
    await t.cancel(turnOf('maya'));
    await t.leave('maya');
    await t.erase('maya');
    expect(t.keys()).toEqual([`REMINDER#${turnOf('jessica')}`]);
    await t.erase('maya');
    expect(t.keys()).toEqual([`REMINDER#${turnOf('jessica')}`]);
  });

  it('what was sent of their turn goes, and so does one already over that had them among the people', async () => {
    const t = await family();
    await t.device('guilherme', 'phone-0001');
    await t.remind(turnOf('jessica'), AT, ['jessica', 'guilherme']);
    await t.remind('E1~60', AT, ['jessica', 'guilherme'], { category: 'event' });
    await t.remind('E2~60', TOMORROW, ['jessica', 'guilherme'], { category: 'event' });
    await t.at(LATER);
    expect(t.keys().filter((SK) => SK.startsWith('SENT#'))).toHaveLength(2);
    await t.leave('jessica');
    await t.erase('jessica', 'MemberLeft');
    expect(t.keys()).toEqual(['REMINDER#E2~60', expect.stringMatching(/^SENT#E1~60#/)]);
  });

  it('a turn of theirs given to who stays still calls them, and goes once it is over', async () => {
    const t = await family();
    await t.device('guilherme', 'phone-0001');
    await t.remind(turnOf('jessica'), TOMORROW, ['guilherme']);
    await t.leave('jessica');
    await t.erase('jessica');
    await t.at(TOMORROW);
    expect(t.got()).toEqual(['phone-0001']);
    await t.erase('jessica');
    expect(t.keys()).toEqual([]);
  });

  it('who left stays marked as out, without an account', async () => {
    const t = await family();
    await t.leave('jessica');
    await t.erase('jessica');
    expect(await t.reminders.members(FAMILY)).toContainEqual({ memberId: 'jessica', userId: null, active: false });
  });

  it('nothing goes while the member is still in the family', async () => {
    const t = await family();
    await t.remind(turnOf('jessica'), TOMORROW, ['jessica']);
    await expect(t.erase('jessica')).rejects.toThrow('still active');
    expect(t.keys()).toHaveLength(1);
  });
});
