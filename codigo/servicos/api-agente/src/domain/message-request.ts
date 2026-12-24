import type { Chosen } from './choice.ts';
import type { SuggestionId } from './suggestions.ts';
import type { WorkoutContext } from './workout.ts';

export type Locale = 'pt-BR' | 'en-US';

/** Input of CMD-SendMessage. */
export interface MessageRequest {
  readonly conversationId?: string;
  readonly clientMessageId: string;
  readonly text?: string;
  readonly suggestionId?: string;
  /** A touch on one of the buttons of a question. */
  readonly choice?: Chosen;
  /** Photo sent before to the address of CMD-CreateAttachmentUpload. */
  readonly attachmentId?: string;
  readonly locale: Locale;
  readonly inputMode?: 'text' | 'voice';
  /** Only with a workout in progress on the screen of the person (ADR-0065). */
  readonly sessionContext?: WorkoutContext;
}

/** Same texts as the catalog keys `assistant.suggestion.<id>` (checked by a test): what the button said is what was asked. */
export const SUGGESTION_TEXTS: Readonly<Record<SuggestionId, Readonly<Record<Locale, string>>>> = {
  weeklyMenu: { 'pt-BR': 'Montar o cardápio da semana', 'en-US': "Plan this week's menu" },
  logMeal: { 'pt-BR': 'Registrar o que comi', 'en-US': 'Log what I ate' },
  createWorkout: { 'pt-BR': 'Criar um treino', 'en-US': 'Create a workout' },
  invite: { 'pt-BR': 'Convidar alguém', 'en-US': 'Invite someone' },
  logWeight: { 'pt-BR': 'Registrar meu peso', 'en-US': 'Log my weight' },
  todayWorkout: { 'pt-BR': 'Ver meu treino de hoje', 'en-US': "See today's workout" },
};

/** What was asked, or `undefined` when there is nothing this version can answer. */
export const requestText = ({ text, suggestionId, locale }: MessageRequest): string | undefined => {
  const written = text?.trim();
  if (written) return written;
  return suggestionId && Object.hasOwn(SUGGESTION_TEXTS, suggestionId) ? SUGGESTION_TEXTS[suggestionId as SuggestionId][locale] : undefined;
};
