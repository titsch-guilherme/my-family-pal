import type { Availability } from './availability.ts';
import type { MessagePart } from './conversation.ts';

export type NoticePart = MessagePart & { readonly type: 'notice'; readonly kind: string; readonly messageKey: string };

/** Notices are of the system: keys of the text catalog, never text of the model (ADR-0056 §3). */
export const NOTICES = {
  failed: { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true },
  attempts: { type: 'notice', kind: 'attempts', messageKey: 'assistant.attempts.title', retry: true },
  proposalAttempts: { type: 'notice', kind: 'attempts', messageKey: 'assistant.attempts.proposal', retry: true },
  permission: { type: 'notice', kind: 'error', messageKey: 'assistant.error.permission' },
  unavailable: { type: 'notice', kind: 'unavailable', messageKey: 'assistant.unavailable.title', retry: true },
  photo: { type: 'notice', kind: 'error', messageKey: 'assistant.photo.unreadable' },
  rate: { type: 'notice', kind: 'limit', messageKey: 'assistant.error.rate' },
  recipeNotSaved: { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed' },
  planNotSaved: { type: 'notice', kind: 'error', messageKey: 'assistant.proposal.saveFailedPlan' },
  mealNotLogged: { type: 'notice', kind: 'error', messageKey: 'assistant.proposal.logFailed' },
} as const satisfies Record<string, NoticePart>;

/** One change of a confirmed list that was not made. */
export const notSaved = (item: string): NoticePart => ({ type: 'notice', kind: 'error', messageKey: 'assistant.error.partial', params: { item } });

/** One request of a command that was made, which the service could not meet. */
export const notApplied = (detail: string): NoticePart => ({ type: 'notice', kind: 'error', messageKey: 'assistant.menu.notApplied', params: { detail } });

/** Why a request is refused before reaching the model, or `undefined` when it can go on. */
export const refusalNotice = (availability: Availability): NoticePart | undefined => {
  switch (availability.state) {
    case 'available':
      return undefined;
    case 'limit_reached':
      return { type: 'notice', kind: 'limit', messageKey: 'assistant.limit.title', params: { date: availability.resetsOn } };
    case 'paused':
      return { type: 'notice', kind: 'unavailable', messageKey: 'assistant.paused.title', ...(availability.until ? { params: { date: availability.until } } : {}) };
    case 'unavailable':
      return NOTICES.unavailable;
  }
};
