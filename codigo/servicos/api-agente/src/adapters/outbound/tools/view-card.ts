import type { ViewCard } from '../../../domain/conversation.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { isRefusal, targetOf, type Read, type Refusal } from './reads.ts';

/** What a query answered, and what it was asked. */
export interface Answered<T> {
  readonly result: T;
  readonly params: Readonly<Record<string, unknown>>;
}

/** The card of an answer, or nothing when the text says it better. The refusal of a read also leaves only the text. */
export type BuildView<T> = (answered: Answered<T>, context: ToolContext, read: Read) => Promise<ViewCard | Refusal | undefined>;

/** Limits of the contract. */
export const MAX_DETAIL = 200;
export const MAX_ROWS = 14;

export const clipped = (text: string, max: number): string => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export const capitalized = (text: string, locale: Locale): string => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

/** A calendar day in the language of the person: it has no time zone. */
export const formattedDay = (date: string, locale: Locale, options: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** The card with whose data it is, when it is not of the person of the chat (C06). */
export const ofMember = async (card: ViewCard, memberId: string, context: ToolContext, read: Read): Promise<ViewCard | Refusal> => {
  const found = await targetOf(read, context, memberId);
  return isRefusal(found) ? found : { ...card, ...found };
};
