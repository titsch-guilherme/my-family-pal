import type { ViewCard } from '../../../domain/conversation.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { exerciseGuide, measureTrend, todaysWorkout } from './health-views.ts';
import { daySummary, weekMenu } from './nutrition-views.ts';
import { NOT_FOUND, isRefusal, reading } from './reads.ts';
import type { ServiceClient } from './service-client.ts';
import type { Answered, BuildView } from './view-card.ts';

/**
 * Queries whose answer is a card (RF-IA-CONVERSA-016). The model only chooses the query (DEC-090): every number of the
 * card is what the service returned. The others are answered in text (C08).
 */
const VIEWS: Readonly<Record<string, BuildView<never>>> = {
  GetExercise: exerciseGuide,
  GetFoodDiary: daySummary,
  GetProgressHistory: measureTrend,
  GetWeeklyMenu: weekMenu,
  GetWorkoutPlan: todaysWorkout,
};

export const viewOf = async (services: ServiceClient, context: ToolContext, { operation, ...answered }: Answered<unknown> & { readonly operation: string }): Promise<ViewCard | undefined> => {
  const build = VIEWS[operation];
  if (!build) return undefined;
  const view = await reading(services, context, async (read) => (await build(answered as Answered<never>, context, read)) ?? NOT_FOUND);
  return isRefusal(view) ? undefined : view;
};
