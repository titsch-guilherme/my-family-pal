// Commands on each member's data: macro targets (CMD-SetMemberMacroTargets, -DeleteMemberMacroTargets), daily foods
// (CMD-SetDailyFood) and diet and allergies (CMD-SetDietaryRestrictions). Same access as the diary: self, any adult, a dependent only himself.

import type { CommandOutput } from '@mfp/service-kit';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { DAILY_FOODS_MAX, dailyFoodOf, withDailyFood, type MemberDailyFoods } from '../domain/daily-foods.ts';
import { event } from '../domain/events.ts';
import { checkRestrictions, checkTargets, type MemberRestrictions, type MemberTargets, type TargetsInput, type TargetsVersion } from '../domain/member-data.ts';
import { localDateOf } from '../domain/local-date.ts';
import { recalculateDraft, samePlan } from '../domain/menu.ts';
import { weekEnded } from '../domain/shopping.ts';
import type { Put } from '../ports/write-store.ts';
import { listMenus } from './menu-records.ts';
import { loadMembers, putMenu } from './menu-commands.ts';
import type { RecipeDeps } from './recipe-commands.ts';
import { memberAccess, run, type CommandEnvelope } from './run.ts';
import { foodLoader } from './shopping-commands.ts';

export interface SetMemberMacroTargetsBody {
  readonly familyId: string;
  readonly memberId: string;
  readonly targets: TargetsInput;
}

export interface MemberRef {
  readonly familyId: string;
  readonly memberId: string;
}

export interface SetDailyFoodBody extends MemberRef {
  readonly foodId: string;
  /** `null` takes the food off the list. */
  readonly amount: { readonly measureId: string; readonly quantity: number } | null;
}

export interface SetDietaryRestrictionsBody extends MemberRef {
  readonly diet?: string | null;
  readonly restrictions: ReadonlyArray<string>;
}

export function memberCommands(deps: RecipeDeps) {
  const now = () => deps.clock.now();
  const nextId = () => deps.ids.next();
  const loadFood = foodLoader(deps);

  /** The items whose food still exists: the member no longer sees the others, so they do not count against the limit. */
  const withFood = async (familyId: string, items: MemberDailyFoods['items']): Promise<MemberDailyFoods['items']> => {
    const foods = await Promise.all(items.map((i) => loadFood(familyId, i.foodId)));
    return items.filter((_, i) => foods[i]);
  };

  /** A version of the history (RN-ALI-MACRO-010), written in the same transaction as the change. */
  const version = (data: TargetsVersion, eventId: string) => ({
    record: { familyId: data.familyId, kind: 'targetsversion' as const, id: `${data.memberId}#${data.changedAt}#${eventId}`, version: 1, data },
    expectedVersion: 0,
  });

  /** The drafts of the weeks not over yet, with the coverage of the new target, in the same transaction (RN-ALI-MACRO-009). */
  const drafts = async (env: CommandEnvelope, { familyId, memberId, targets }: MemberTargets): Promise<Put[]> => {
    const today = localDateOf(now(), env.timeZone);
    const open = (await listMenus(deps.store, familyId)).filter(({ data }) => data.status === 'draft' && !weekEnded(data.weekStart, today));
    if (open.length === 0) return [];
    const members = (await loadMembers(deps, familyId)).map((m) => (m.memberId === memberId ? { ...m, targets } : m));
    return open.map(({ data, version }) => putMenu(recalculateDraft(data, members, memberId, now()), version));
  };

  return {
    /** CMD-SetMemberMacroTargets (RF-ALI-MACRO-001, -002, -004, -009, -011). */
    setMemberMacroTargets: (env: CommandEnvelope, body: SetMemberMacroTargetsBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        const targets = checkTargets(body.targets);
        const current = await deps.store.get<MemberTargets>(body.familyId, 'targets', target.memberId);
        const at = now().toISOString();
        const eventId = nextId();
        const data: MemberTargets = { familyId: body.familyId, memberId: target.memberId, targets, changedBy: actor.memberId, changedAt: at, version: (current?.version ?? 0) + 1 };
        return {
          puts: [
            { record: { familyId: body.familyId, kind: 'targets', id: target.memberId, version: data.version, data }, expectedVersion: current?.version ?? 0 },
            version({ familyId: body.familyId, memberId: target.memberId, targets, changedBy: actor.memberId, changedAt: at }, eventId),
            // Saving the same target again changes nothing in the drafts, even when its origin does (suggested, then edited).
            ...(samePlan(current?.data.targets, targets) ? [] : await drafts(env, data)),
          ],
          events: [event('MacroTargetsSet', { eventId, kind: 'targets', aggregateId: target.memberId, familyId: body.familyId, now: now(), data: { memberId: target.memberId, origin: targets.origin } })],
          aggregateId: target.memberId,
        };
      }),

    /** CMD-DeleteMemberMacroTargets (RF-ALI-MACRO-005): the member leaves the portion math and the diary ranges. */
    deleteMemberMacroTargets: (env: CommandEnvelope, body: MemberRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        const current = await deps.store.get<MemberTargets>(body.familyId, 'targets', target.memberId);
        if (!current?.data.targets) throw new NotFoundError('The member has no target.', 'targets-not-found');
        const eventId = nextId();
        const at = now().toISOString();
        const data: MemberTargets = { ...current.data, targets: null, changedBy: actor.memberId, changedAt: at, version: current.version + 1 };
        return {
          puts: [
            { record: { familyId: body.familyId, kind: 'targets', id: target.memberId, version: data.version, data }, expectedVersion: current.version },
            version({ familyId: body.familyId, memberId: target.memberId, targets: null, changedBy: actor.memberId, changedAt: at }, eventId),
            ...(await drafts(env, data)),
          ],
          events: [event('MacroTargetsDeleted', { eventId, kind: 'targets', aggregateId: target.memberId, familyId: body.familyId, now: now(), data: { memberId: target.memberId } })],
          aggregateId: target.memberId,
        };
      }),

    /** CMD-SetDailyFood (RF-ALI-MACRO-013). Only a member with a target adds; taking off what is not there changes nothing. */
    setDailyFood: (env: CommandEnvelope, body: SetDailyFoodBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        const [current, targets, food] = await Promise.all([
          deps.store.get<MemberDailyFoods>(body.familyId, 'dailyfoods', target.memberId),
          deps.store.get<MemberTargets>(body.familyId, 'targets', target.memberId),
          body.amount ? loadFood(body.familyId, body.foodId) : undefined,
        ]);
        const before = current?.data.items ?? [];
        if (!body.amount && !before.some((i) => i.foodId === body.foodId)) return { events: [], aggregateId: target.memberId };
        if (body.amount && !targets?.data.targets) throw new DomainError('targets-required', 'Daily foods need a target.');
        if (body.amount && !food) throw new NotFoundError('Food not found.', 'food-not-found');
        const kept = body.amount && before.length >= DAILY_FOODS_MAX ? await withFood(body.familyId, before) : before;
        const items = withDailyFood(kept, body.foodId, body.amount && dailyFoodOf(body.foodId, food!, body.amount));
        const version = (current?.version ?? 0) + 1;
        const data: MemberDailyFoods = { familyId: body.familyId, memberId: target.memberId, items, changedBy: actor.memberId, changedAt: now().toISOString(), version };
        return {
          puts: [{ record: { familyId: body.familyId, kind: 'dailyfoods', id: target.memberId, version, data }, expectedVersion: current?.version ?? 0 }],
          events: [event('DailyFoodSet', { eventId: nextId(), kind: 'dailyfoods', aggregateId: target.memberId, familyId: body.familyId, now: now(), data: { memberId: target.memberId } })],
          aggregateId: target.memberId,
        };
      }),

    /** CMD-SetDietaryRestrictions (RF-ALI-RESTRICAO-001, -002, -003): replaces the set. */
    setDietaryRestrictions: (env: CommandEnvelope, body: SetDietaryRestrictionsBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        const checked = checkRestrictions(body.diet, body.restrictions);
        const current = await deps.store.get<MemberRestrictions>(body.familyId, 'restrictions', target.memberId);
        const data: MemberRestrictions = {
          familyId: body.familyId,
          memberId: target.memberId,
          ...checked,
          changedBy: actor.memberId,
          changedAt: now().toISOString(),
          version: (current?.version ?? 0) + 1,
        };
        return {
          puts: [{ record: { familyId: body.familyId, kind: 'restrictions', id: target.memberId, version: data.version, data }, expectedVersion: current?.version ?? 0 }],
          events: [event('DietaryRestrictionsSet', { eventId: nextId(), kind: 'restrictions', aggregateId: target.memberId, familyId: body.familyId, now: now(), data: { memberId: target.memberId } })],
          aggregateId: target.memberId,
        };
      }),
  };
}

export type MemberCommands = ReturnType<typeof memberCommands>;
