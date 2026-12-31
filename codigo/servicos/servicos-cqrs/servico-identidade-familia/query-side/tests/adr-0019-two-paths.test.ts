import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import * as nutrition from '../../../servico-alimentacao/query-side/src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector as nutritionProjector } from '../../../servico-alimentacao/query-side/src/application/projector.ts';
import * as health from '../../../servico-saude/query-side/src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector as healthProjector } from '../../../servico-saude/query-side/src/application/projector.ts';
import * as planner from '../../../servico-tarefas-e-calendario/query-side/src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector as plannerProjector } from '../../../servico-tarefas-e-calendario/query-side/src/application/projector.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

// The command publishes its events on the bus itself and the Pipe delivers them again, later and in the order of the
// commits (ADR-0094). Whatever the first path loses, delays or swaps, what the consumers keep is what the Pipe alone
// would leave.

type Deliver = (event: CloudEvent) => Promise<unknown>;

/** The three services that keep the members of the family from the events alone, with nothing to re-read. */
const DIRECTORIES: Record<string, () => { readonly deliver: Deliver; readonly directory: (familyId: string) => unknown }> = {
  health: () => {
    const views = new health.MemoryReadModel();
    return { deliver: healthProjector(views, new health.MemoryWriteModelSource()), directory: (id) => views.directories.get(id)?.directory };
  },
  planner: () => {
    const views = new planner.MemoryReadModel();
    return { deliver: plannerProjector(views, new planner.MemoryWriteModelSource()), directory: (id) => views.directories.get(id)?.directory };
  },
  nutrition: () => {
    const views = new nutrition.MemoryReadModel();
    return { deliver: nutritionProjector(new nutrition.MemoryWriteModelSource(), views), directory: (id) => views.directories.get(id)?.directory };
  },
};

/** What the rules of the three services take by the first path (`DIRECT_FAMILY_EVENTS` of the infrastructure). */
const isEarlyForDirectories = ({ type }: CloudEvent): boolean => type.startsWith('mfp.family.MemberJoined.');

const seeded = (seed: number) => () => {
  seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
  return seed / 2_147_483_648;
};

/** The Pipe in order, with the first path around it: some copies lost, the others at any point, also after their turn (a retry). */
const twoPaths = (events: readonly CloudEvent[], early: (event: CloudEvent) => boolean, random: () => number): CloudEvent[] => {
  const slots = events.map((): CloudEvent[] => []);
  events.forEach((event) => {
    if (early(event) && random() > 0.2) slots[Math.floor(random() * events.length)]?.push(event);
  });
  return events.flatMap((event, turn) => [...(slots[turn] ?? []), event]);
};

/** Everything that changes who is in a family, each command at its own time. */
const history = async () => {
  const h = await makeHarness();
  const { commands: c } = h;
  const act = async <T = Record<string, unknown>>(...args: Parameters<typeof c.ok>): Promise<T> => {
    c.clock.current = new Date(c.clock.current.getTime() + 1_000);
    return (await c.ok(...args)) as T;
  };
  const { familyId, liaId, marinaId } = await c.familyWithMembers();
  await act(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'admin' });
  const link = () => act<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
  await act(PEOPLE.lia, 'AcceptInvite', { inviteToken: c.tokenOf((await link()).url) });
  await act(PEOPLE.guilherme, 'UnlinkAccountFromMember', { familyId, memberId: liaId });
  await act(PEOPLE.lia, 'AcceptInvite', { inviteToken: c.tokenOf((await link()).url) });
  await act(PEOPLE.guilherme, 'ConvertDependentToAdult', { familyId, memberId: liaId });
  const pedro = await act<{ url: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
  await act(PEOPLE.pedro, 'AcceptInvite', { inviteToken: c.tokenOf(pedro.url) });
  await act(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: pedro.memberId });
  const other = await act<{ familyId: string }>(PEOPLE.outsider, 'CreateFamily', { name: 'Outra' });
  await act(PEOPLE.outsider, 'LeaveFamily', { familyId: other.familyId });
  return { h, familyId, deletedFamilyId: other.familyId, events: [...c.repo.outbox] };
};

const RUNS = 200;

describe('two deliveries of the family events (ADR-0094)', () => {
  it.each(Object.entries(DIRECTORIES))('the members kept by %s end up as the Pipe alone leaves them', async (_name, make) => {
    const { familyId, deletedFamilyId, events } = await history();
    expect(events.map(({ type }) => type)).toEqual(
      expect.arrayContaining(['MemberRoleChanged', 'AccountUnlinkedFromMember', 'DependentConvertedToAdult', 'MemberRemoved', 'FamilyDeleted'].map((name) => `mfp.family.${name}.v1`)),
    );
    const alone = make();
    for (const event of events) await alone.deliver(event);
    expect(alone.directory(familyId)).toBeDefined();

    for (let run = 1; run <= RUNS; run += 1) {
      const both = make();
      for (const event of twoPaths(events, isEarlyForDirectories, seeded(run))) await both.deliver(event);
      expect(both.directory(deletedFamilyId), `run ${run}`).toBeUndefined();
      const membersById = (directory: unknown) => new Map((directory as { members: { memberId: string }[] }).members.map((m) => [m.memberId, m]));
      expect(membersById(both.directory(familyId)), `run ${run}`).toEqual(membersById(alone.directory(familyId)));
    }
  });

  it('the new member of a family is there with the first delivery, before the Pipe', async () => {
    const { familyId, events } = await history();
    for (const make of Object.values(DIRECTORIES)) {
      const { deliver, directory } = make();
      await deliver(events.find((event) => event.familyid === familyId && isEarlyForDirectories(event)) as CloudEvent);
      expect(directory(familyId)).toMatchObject({ members: [{ userId: PEOPLE.guilherme.userId, role: 'admin', status: 'active' }] });
    }
  });

  it('the second delivery of an event changes nothing and is not counted as a wait', async () => {
    const { familyId, events } = await history();
    const joined = events.find((event) => event.familyid === familyId && isEarlyForDirectories(event)) as CloudEvent;
    for (const make of Object.values(DIRECTORIES)) {
      const { deliver, directory } = make();
      expect(await deliver(joined)).toBe('applied');
      const before = structuredClone(directory(familyId));
      expect(await deliver(joined)).toBe('skipped');
      expect(directory(familyId)).toEqual(before);
    }
  });

  it('what is kept is what the table gives back, so a repeated event is recognized: DynamoDB drops the undefined attributes', async () => {
    const { familyId, events } = await history();
    for (const make of Object.values(DIRECTORIES)) {
      const { deliver, directory } = make();
      for (const event of events.filter((e) => e.familyid === familyId)) {
        await deliver(event);
        const kept = directory(familyId);
        if (kept) expect(kept, event.type).toStrictEqual(JSON.parse(JSON.stringify(kept)));
      }
    }
  });

  it('the views of this service, which re-read the family, take every event by both paths', async () => {
    const { h, events } = await history();
    await h.sync(events);
    const state = () => structuredClone({ families: h.views.families, users: h.views.users, previews: h.views.previews });
    const alone = state();
    for (let run = 1; run <= RUNS; run += 1) {
      for (const views of [h.views.families, h.views.users, h.views.previews]) views.clear();
      await h.sync(twoPaths(events, () => true, seeded(run)));
      expect(state(), `run ${run}`).toEqual(alone);
    }
  });
});
