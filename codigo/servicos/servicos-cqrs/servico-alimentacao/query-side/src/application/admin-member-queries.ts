// QRY-AdminGetMemberMacroTargets, -GetDietaryRestrictions and -GetFoodDiary (RF-BKO-API-005): the family's queries on a
// member's data, for the operators. All of it is sensitive: without an open reveal, only that it is hidden (RN-BKO-VISAO-005).

import { NUTRITION_READ_SCOPES, type NutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { teamMayRead, teamMayReadMember } from '../domain/access.ts';
import { hiddenFrom, isOpen, type Viewer } from '../domain/reveal.ts';
import type { BaseCatalogSource, ReadModel } from '../ports/read-model.ts';
import { createMemberQueries, type Clock, type MemberQuery } from './member-queries.ts';
import { assertCaughtUp } from './read-your-writes.ts';

export const createAdminMemberQueries = (views: ReadModel, base: BaseCatalogSource, clock: Clock) => {
  const members = createMemberQueries(views, base, clock, teamMayReadMember);
  const revealed =
    <Q extends MemberQuery, R>(scope: NutritionReadScope, read: (q: Q) => Promise<R>) =>
    async (q: Q, viewer: Viewer) => {
      const { memberId } = await teamMayReadMember(views, q.actor, q.familyId, q.memberId);
      // What is hidden is not even read.
      if (!isOpen(await views.getReveal(q.familyId, memberId, viewer.operatorId), viewer, clock.now())) return hiddenFrom(viewer, memberId);
      await assertCaughtUp(views, scope, q, teamMayRead);
      return read(q);
    };
  return {
    getMemberMacroTargets: revealed(NUTRITION_READ_SCOPES.GetMemberMacroTargets, members.getMemberMacroTargets),
    getDietaryRestrictions: revealed(NUTRITION_READ_SCOPES.GetDietaryRestrictions, members.getDietaryRestrictions),
    getFoodDiary: revealed(NUTRITION_READ_SCOPES.GetFoodDiary, members.getFoodDiary),
  };
};

export type AdminMemberQueries = ReturnType<typeof createAdminMemberQueries>;
