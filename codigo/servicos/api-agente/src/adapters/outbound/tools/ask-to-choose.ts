import { MAX_OPTIONS, MIN_OPTIONS, type ChoiceOption } from '../../../domain/choice.ts';
import type { AssistantTool } from '../../../ports/tools.ts';
import { fitted, joined, textOf, type TextKey } from './labels.ts';
import { invalid, isRefusal, NOT_FOUND, reading, type Member } from './reads.ts';
import type { ServiceClient } from './service-client.ts';

interface Args {
  readonly of: 'members' | 'items';
  readonly options: ReadonlyArray<{ readonly id: string; readonly label: string }>;
}

/** Limit of the contract for what a button says. */
const MAX_LABEL = 80;

const roleOf = ({ kind, role }: Member): TextKey => {
  if (kind === 'dependent') return 'badge.dependent';
  return role === 'admin' ? 'role.admin' : 'role.member';
};

/** The question with buttons (RF-IA-CONVERSA-004). It has no contract: it reaches no service but the one that knows who is who. */
export const askToChoose = (services: ServiceClient): Omit<AssistantTool, 'validate'> => ({
  name: 'ask_to_choose',
  description:
    'Shows one button for each option, when what the person said matches more than one member of the family or more than one item, such as a food or a workout. The options are all of the one thing you ask about: rice and beans never go in the same question. With several in doubt, ask about one at a time. Write the question in the same step. It ends the request: the touch arrives as the next message.',
  inputSchema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      of: { type: 'string', enum: ['members', 'items'], description: '`members`: the app writes the name and the role of each one by itself.' },
      options: {
        type: 'array',
        minItems: MIN_OPTIONS,
        maxItems: MAX_OPTIONS,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            id: { type: 'string', minLength: 1, maxLength: 64, description: 'Id that came from another tool.' },
            label: { type: 'string', minLength: 1, maxLength: 200, description: 'Short: the name as it came from the tool, and only what tells it apart from the others. The app cuts it at 80 characters.' },
          },
          required: ['id', 'label'],
        },
      },
    },
    required: ['of', 'options'],
  },
  run: async (context, args) => {
    const { of, options } = args as unknown as Args;
    const named = await reading(services, context, async (read): Promise<{ readonly options: readonly ChoiceOption[] } | ReturnType<typeof invalid>> => {
      if (of === 'items') return { options: options.map(({ id, label }) => ({ optionId: id, label: fitted(label, MAX_LABEL) })) };
      const { items } = await read<{ items: readonly Member[] }>('family', 'ListFamilyMembers');
      const found = options.map(({ id }) => items.find(({ memberId, status }) => memberId === id && status !== 'removed'));
      if (!found.every((member) => member !== undefined)) return NOT_FOUND;
      return { options: found.map((member) => ({ optionId: member.memberId, label: joined(member.displayName, textOf(roleOf(member), context.locale)) })) };
    });
    if (isRefusal(named)) return named.state === 'failed' ? { state: 'failed' } : { state: 'not_found' };
    const isClear = [named.options.map(({ optionId }) => optionId), named.options.map(({ label }) => label)].every((values) => new Set(values).size === values.length);
    return isClear ? { state: 'to_choose', options: named.options } : { state: 'rejected', reason: 'Two of the buttons would look the same: ask in the text what tells them apart, without this tool.' };
  },
});
