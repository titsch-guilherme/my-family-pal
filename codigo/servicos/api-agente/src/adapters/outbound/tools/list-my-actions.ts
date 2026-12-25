import { localDate, localTime } from '../../../domain/local-date.ts';
import type { ListMyActions } from '../../../application/list-my-actions.ts';
import type { AssistantTool } from '../../../ports/tools.ts';

/** The most the query gives at once. */
const MAX_ACTIONS = 50;

/**
 * "O que você fez por mim hoje?" (RN-IA-LIMITES-010, RF-IA-LIMITES-013): the only query of the agent itself, with the
 * same answer as the screen "Ações do assistente", and the button that opens it.
 */
export const listMyAssistantActions = (listMyActions: ListMyActions): Omit<AssistantTool, 'validate'> => ({
  name: 'list_my_assistant_actions',
  description:
    'What the assistant did, tried or had refused for the person, and about the dependents they are responsible for, newest first, in the last 90 days. The app shows below the answer the button that opens the whole list. Without values of health: they are on the screens.',
  inputSchema: {
    type: 'object',
    additionalProperties: false,
    properties: { since: { type: 'string', format: 'date', description: 'First day (YYYY-MM-DD) of the actions. For "today", the date of today. Leave out for the latest ones.' } },
    required: [],
  },
  run: async ({ caller }, { since }) => {
    // Like any service that does not answer: thrown, it would end the request while a change of the same round goes out.
    const page = await listMyActions(caller, { limit: MAX_ACTIONS }).catch(() => undefined);
    if (!page) return { state: 'failed' };
    const { items, nextCursor } = page;
    const dayOf = (occurredAt: string): string => localDate(new Date(occurredAt), caller.timeZone);
    const asked = typeof since === 'string' ? items.filter(({ occurredAt }) => dayOf(occurredAt) >= since) : items;
    return {
      state: 'ok',
      result: {
        actions: asked.map(({ occurredAt, tool, summary, outcome, undone, target, requestedBy }) => ({
          at: `${dayOf(occurredAt)} ${localTime(new Date(occurredAt), caller.timeZone)}`,
          what: summary ?? tool,
          // Without it, nobody knows whether the change was made.
          outcome: outcome ?? 'unknown',
          ...(undone ? { undone } : {}),
          ...(target ? { about: target.displayName } : {}),
          ...(requestedBy ? { requestedBy } : {}),
        })),
        // The older ones are on the screen.
        ...(nextCursor && asked.length === items.length ? { more: true } : {}),
      },
      shown: [{ type: 'device_action', action: 'open_screen', labelKey: 'assistant.card.viewAllActions', link: { destination: 'assistant.actions' }, state: 'available' }],
    };
  },
});
