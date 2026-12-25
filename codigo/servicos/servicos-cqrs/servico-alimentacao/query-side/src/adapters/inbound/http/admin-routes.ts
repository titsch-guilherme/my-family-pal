import type { AdminApi, AuditSubject } from '@mfp/admin-kit';
import type { Session } from '@mfp/admin-kit/core';
import AdminGetDietaryRestrictions from '@mfp/contracts/nutrition/admin/queries/AdminGetDietaryRestrictions.v1.json' with { type: 'json' };
import AdminGetFood from '@mfp/contracts/nutrition/admin/queries/AdminGetFood.v1.json' with { type: 'json' };
import AdminGetFoodDiary from '@mfp/contracts/nutrition/admin/queries/AdminGetFoodDiary.v1.json' with { type: 'json' };
import AdminGetMemberData from '@mfp/contracts/nutrition/admin/queries/AdminGetMemberData.v1.json' with { type: 'json' };
import AdminGetMemberMacroTargets from '@mfp/contracts/nutrition/admin/queries/AdminGetMemberMacroTargets.v1.json' with { type: 'json' };
import AdminGetRecipe from '@mfp/contracts/nutrition/admin/queries/AdminGetRecipe.v1.json' with { type: 'json' };
import AdminGetWeeklyMenu from '@mfp/contracts/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json' with { type: 'json' };
import AdminSearchFoods from '@mfp/contracts/nutrition/admin/queries/AdminSearchFoods.v1.json' with { type: 'json' };
import AdminSearchRecipes from '@mfp/contracts/nutrition/admin/queries/AdminSearchRecipes.v1.json' with { type: 'json' };
import type { Actor } from '@mfp/service-kit';
import { UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import type { AdminFoodQueries } from '../../../application/admin-food-queries.ts';
import type { AdminMemberQueries } from '../../../application/admin-member-queries.ts';
import type { AdminMenuQueries } from '../../../application/admin-menu-queries.ts';
import type { AdminRecipeQueries } from '../../../application/admin-recipe-queries.ts';
import type { MemberData, MemberDataQuery } from '../../../application/member-data.ts';
import type { DiaryQuery, MemberQuery, TargetsQuery } from '../../../application/member-queries.ts';
import type { WeeklyMenuQuery } from '../../../application/menu-queries.ts';
import type { FoodQuery, SearchFoodsQuery } from '../../../application/queries.ts';
import type { RecipeQuery, SearchRecipesQuery } from '../../../application/recipe-queries.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';
import type { Viewer } from '../../../domain/reveal.ts';

export type AdminQueryHandlers = AdminRecipeQueries & AdminMenuQueries & AdminFoodQueries & AdminMemberQueries & { readonly memberData: MemberData };

/** Roles that may see sensitive data (matrix in the README of the module 05). */
const REVEALS: ReadonlySet<string> = new Set(['platform-admin', 'support']);

const viewerOf = ({ operator }: Session): Viewer => ({ operatorId: operator.operatorId, mayReveal: operator.roles.some((role) => REVEALS.has(role)) });

const actorOf = ({ actor }: FastifyRequest): Actor => {
  if (!actor) throw new UnauthorizedError();
  return actor;
};

/** What the family shares: the trail files it under the family. */
const ofFamily = ({ familyId }: { readonly familyId: string }): AuditSubject => ({ target: { type: 'family', id: familyId }, familyId });

/** What is of one member: filed under that member. */
const ofMember = ({ familyId, memberId }: { readonly familyId: string; readonly memberId: string }): AuditSubject => ({ target: { type: 'member', id: memberId }, familyId });

/** The management queries of the service (ADR-0061). The third argument is what the trail says each one was about. */
export const registerAdminQueries = (admin: AdminApi, handlers: AdminQueryHandlers): void => {
  admin.query(AdminSearchRecipes, (query: Omit<SearchRecipesQuery, 'actor'>, _session, request) => handlers.searchRecipes({ ...query, actor: actorOf(request) }), ofFamily);
  admin.query(
    AdminGetRecipe,
    (query: Omit<RecipeQuery, 'actor' | 'timeZone'>, _session, request) => handlers.getRecipe({ ...query, actor: actorOf(request), timeZone: timeZoneOf(request.headers['x-time-zone']) }),
    ofFamily,
  );
  admin.query(AdminGetWeeklyMenu, (query: Omit<WeeklyMenuQuery, 'actor'>, _session, request) => handlers.getWeeklyMenu({ ...query, actor: actorOf(request) }), ofFamily);
  admin.query(AdminSearchFoods, (query: Omit<SearchFoodsQuery, 'actor'>, _session, request) => handlers.searchFoods({ ...query, actor: actorOf(request) }), ofFamily);
  admin.query(AdminGetFood, (query: Omit<FoodQuery, 'actor'>, _session, request) => handlers.getFood({ ...query, actor: actorOf(request) }), ofFamily);
  admin.query(
    AdminGetMemberData,
    (query: Omit<MemberDataQuery, 'viewer' | 'timeZone'>, session, request) => handlers.memberData({ ...query, viewer: viewerOf(session), timeZone: timeZoneOf(request.headers['x-time-zone']) }),
    ofMember,
  );
  admin.query(AdminGetMemberMacroTargets, (query: Omit<TargetsQuery, 'actor'>, session, request) => handlers.getMemberMacroTargets({ ...query, actor: actorOf(request) }, viewerOf(session)), ofMember);
  admin.query(AdminGetDietaryRestrictions, (query: Omit<MemberQuery, 'actor'>, session, request) => handlers.getDietaryRestrictions({ ...query, actor: actorOf(request) }, viewerOf(session)), ofMember);
  admin.query(
    AdminGetFoodDiary,
    (query: Omit<DiaryQuery, 'actor' | 'timeZone'>, session, request) =>
      handlers.getFoodDiary({ ...query, actor: actorOf(request), timeZone: timeZoneOf(request.headers['x-time-zone']) }, viewerOf(session)),
    ofMember,
  );
};
