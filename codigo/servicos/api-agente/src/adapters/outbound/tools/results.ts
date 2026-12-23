import type { ServiceSlug } from '@mfp/contracts';
import type { MessagePart } from '../../../domain/conversation.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { textOf, type TextKey } from './confirmations.ts';

/** What the person sees of a command that needs no confirmation, written by the system (RN-IA-CONVERSA-006). */
export interface DirectCommand {
  /** For a list that has to be confirmed. */
  readonly title: TextKey;
  readonly value: string;
  /** Card shown after it is made. */
  readonly result: { readonly title: string; readonly meta?: string; readonly link: { readonly destination: string } };
}

type DescribeDirect = (args: Readonly<Record<string, unknown>>, context: ToolContext) => DirectCommand;

/** By command. One without its entry cannot be offered: the catalog refuses to load. */
export const RESULTS: Readonly<Record<string, DescribeDirect>> = {
  AddDependent: ({ displayName }, { locale }) => ({
    title: 'family.addDependent',
    value: String(displayName),
    result: { title: String(displayName), meta: textOf('badge.dependent', locale), link: { destination: 'family' } },
  }),
  UpdateMemberProfile: ({ displayName }) => ({
    title: 'adult.editName',
    value: String(displayName),
    result: { title: String(displayName), link: { destination: 'family' } },
  }),
};

export const resultCard = (domain: ServiceSlug, result: DirectCommand['result']): MessagePart => ({ type: 'result_card', domain, ...result });
