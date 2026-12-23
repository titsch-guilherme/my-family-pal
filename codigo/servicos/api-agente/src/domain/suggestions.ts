/** What the person of the chat is in the family: decides which actions the assistant may offer. */
export type ChatRole = 'admin' | 'member' | 'dependent';

/** Ids of the fixed list; the label is the catalog key `assistant.suggestion.<id>`. */
export type SuggestionId = 'weeklyMenu' | 'logMeal' | 'createWorkout' | 'invite' | 'logWeight' | 'todayWorkout';

export const MAX_SUGGESTIONS = 4;

/** Order of the screen. Only actions the role can perform (RN-IA-CONVERSA-007, RN-IDF-MEMBRO-012). */
const BY_ROLE: Readonly<Record<ChatRole, readonly SuggestionId[]>> = {
  admin: ['weeklyMenu', 'logMeal', 'createWorkout', 'invite'],
  member: ['weeklyMenu', 'logMeal', 'createWorkout', 'logWeight'],
  dependent: ['todayWorkout', 'logMeal', 'logWeight'],
};

export const suggestionsFor = (role: ChatRole): readonly SuggestionId[] => BY_ROLE[role].slice(0, MAX_SUGGESTIONS);
