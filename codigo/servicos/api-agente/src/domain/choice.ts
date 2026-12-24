import type { Message } from './conversation.ts';

/** Buttons of one question (RN-IA-CONVERSA-005). */
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 4;

export interface ChoiceOption {
  /** Of the member, of the food: what the tools take. */
  readonly optionId: string;
  readonly label: string;
}

/** Which button the person touched, kept in the message that the touch became. */
export interface Chosen {
  readonly choiceId: string;
  readonly optionId: string;
}

/** The buttons as they are now: a touch is a message that comes after them. */
export const withChosen = (messages: readonly Message[]): Message[] => {
  const chosen = new Map(messages.flatMap(({ choice }) => (choice ? [[choice.choiceId, choice.optionId] as const] : [])));
  return messages.map((message) => ({
    ...message,
    parts: message.parts.map((part) => (part.type === 'choice' && chosen.has(String(part.choiceId)) ? { ...part, selectedOptionId: chosen.get(String(part.choiceId)) } : part)),
  }));
};

/** What the button says. Only of the question the conversation stopped at: another request already left an older one behind. */
export const openOption = (messages: readonly Message[], { choiceId, optionId }: Chosen): ChoiceOption | undefined => {
  const question = messages.at(-1)?.parts.find((part) => part.type === 'choice' && part.choiceId === choiceId);
  return (question?.options as readonly ChoiceOption[] | undefined)?.find((option) => option.optionId === optionId);
};
