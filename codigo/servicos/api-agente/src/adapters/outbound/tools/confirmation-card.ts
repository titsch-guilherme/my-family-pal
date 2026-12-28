import type { ActionDraft, ConfirmationSummary } from '../../../domain/pending-action.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { fitted, textOf, type Params, type TextKey } from './labels.ts';
import { isRefusal, reading, type Read, type Refusal } from './reads.ts';
import type { ServiceClient } from './service-client.ts';

export type Args = Readonly<Record<string, unknown>>;
type Detail = 'who' | 'effect' | 'data' | 'change';

/** What a confirmation says, by keys of the text catalog. */
export interface Card {
  readonly title: TextKey;
  readonly params?: Params;
  /** A key can have several lines: `item` picks one. */
  readonly details: ReadonlyArray<readonly [label: Detail, content: { readonly text: TextKey; readonly item?: number; readonly params?: Params } | string]>;
  readonly confirm?: string;
  readonly irreversible?: boolean;
  readonly target?: ConfirmationSummary['target'];
  /** What the title alone does not say, for the line of a list. */
  readonly note?: string;
  /** The same for the record of actions: no health value (RN-IA-LIMITES-015), and the day in full, as it is read for 90 days. */
  readonly recorded?: { readonly params?: Params; readonly note?: string };
  /** Only of a command whose level depends on what it changes. */
  readonly level?: ConfirmationSummary['level'];
  /** What the touch adds to the command. */
  readonly accepted?: Args;
  /** What was asked for in the command, one by one, in words. */
  readonly requests?: readonly string[];
  readonly mentions?: ActionDraft['mentions'];
}

/** Of a command whose level depends on what is there: this time, it is only made after a touch on its card. */
export const TO_CONFIRM = { toConfirm: true } as const;

export interface Described {
  readonly summary: Omit<ConfirmationSummary, 'level'>;
  /** The whole change in one line, for a list of them. */
  readonly line: string;
  readonly record?: string;
  readonly level?: ConfirmationSummary['level'];
  readonly accepted?: Args;
  readonly requests?: readonly string[];
  readonly mentions?: ActionDraft['mentions'];
}

/** What the card says about an action, read from the services: the model only chose the ids. */
export type Describe = (services: ServiceClient, context: ToolContext, args: Args) => Promise<Described | Refusal>;

/** The titles are questions in the dialogs of the screens. */
const lineOf = (title: TextKey, params: Params | undefined, note: string | undefined, locale: Locale): string =>
  fitted([textOf(title, locale, params).replace(/\?$/, ''), ...(note ? [note] : [])].join(': '));

const cardOf = ({ title, params, details, confirm, irreversible, target, note, recorded, level, accepted, requests, mentions }: Card, locale: Locale): Described => ({
  summary: {
    titleKey: title,
    ...(params ? { titleParams: params } : {}),
    details: details.map(([label, content]) => ({
      labelKey: `assistant.confirm.label.${label}`,
      value: typeof content === 'string' ? fitted(content) : textOf(content.text, locale, content.params ?? params, content.item),
    })),
    ...(irreversible ? { consequenceKey: 'assistant.confirm.irreversible' } : {}),
    confirmLabelKey: confirm ?? 'assistant.confirm.confirm',
    ...(target ? { target } : {}),
  },
  line: lineOf(title, params, note, locale),
  ...(recorded ? { record: lineOf(title, recorded.params ?? params, recorded.note ?? note, locale) } : {}),
  ...(level ? { level } : {}),
  ...(accepted ? { accepted } : {}),
  ...(requests ? { requests } : {}),
  ...(mentions?.length ? { mentions } : {}),
});

export const card =
  (build: (read: Read, args: Args, context: ToolContext) => Promise<Card | Refusal>): Describe =>
  async (services, context, args) => {
    const built = await reading(services, context, (read) => build(read, args, context));
    return isRefusal(built) ? built : cardOf(built, context.locale);
  };

/** The card says whose it is when it is not of the person of the chat. */
export const cardOfSomeone = ({ target }: { readonly target?: Card['target'] }, ...details: Card['details']): Pick<Card, 'details' | 'target' | 'note'> =>
  target ? { details: [['who', target.displayName], ...details], target, note: target.displayName } : { details };
