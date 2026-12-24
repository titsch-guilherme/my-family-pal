import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ServiceSlug } from '@mfp/contracts';
import { localDate } from '../../../domain/local-date.ts';
import { maySendPhotos } from '../../../domain/photo.ts';
import type { ChatRole } from '../../../domain/suggestions.ts';
import type { AssistantTool, CommandSender, ToolCatalog, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { CATALOG_VERSION, TOOL_DEFINITIONS } from './catalog.generated.ts';
import { CONFIRMATIONS, leaveFamily } from './confirmations.ts';
import { DEVICE_QUERIES, shareInviteButton } from './device-actions.ts';
import { textOf } from './labels.ts';
import { pickPhoto } from './pick-photo.ts';
import { isRefusal, reading, type Refusal } from './reads.ts';
import { RESULTS, resultCard } from './results.ts';
import type { ServiceClient, ServiceOutcome } from './service-client.ts';

/** One query or command exposed to the assistant (`x-assistant`), as written by `scripts/generate-tools.ts`. */
export interface ToolDefinition {
  readonly name: string;
  readonly service: ServiceSlug;
  readonly kind: 'query' | 'command';
  readonly operation: string;
  readonly description: string;
  /** Level fixed by the contract. A command without it is made right away. */
  readonly confirmation?: 'simple' | 'reinforced';
  readonly adultsOnly: boolean;
  /** Parameters filled by the system, that the model does not see. */
  readonly systemParams: readonly string[];
  /** Parameters that the tool itself decides: one command can be two tools. */
  readonly fixedParams?: Readonly<Record<string, string>>;
  /** The person of the chat is the target when the model says nobody (RN-IA-FERRAMENTAS-005). */
  readonly defaultsToSelf?: boolean;
  /** Parameters that only find what the command is about, for its card: the command does not have them. */
  readonly lookupParams?: readonly string[];
  readonly inputSchema: { readonly type: string; readonly additionalProperties: boolean; readonly properties: object; readonly required: readonly string[] };
}

const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
addFormats.default(ajv);

const problemsOf = ({ errors }: ValidateFunction): string[] => (errors ?? []).map(({ instancePath, message }) => `${instancePath || '/'} ${message ?? 'is invalid'}.`);

const outcomeOf = (answer: ServiceOutcome | Refusal): ToolOutcome => {
  if (answer.state === 'ok') return { state: 'ok', result: answer.body };
  if (answer.state === 'failed') return { state: 'failed' };
  if (answer.status === 401 || answer.status === 403) return { state: 'denied' };
  if (answer.status === 404) return { state: 'not_found' };
  return { state: 'rejected', ...('reason' in answer && answer.reason ? { reason: answer.reason } : {}) };
};

const paramsFor = ({ systemParams }: ToolDefinition, { member, locale }: ToolContext) => ({
  ...(systemParams.includes('familyId') ? { familyId: member.familyId } : {}),
  ...(systemParams.includes('locale') ? { locale } : {}),
});

const targeted = ({ defaultsToSelf }: ToolDefinition, { member }: ToolContext, args: Readonly<Record<string, unknown>>) => ({ ...(defaultsToSelf ? { memberId: member.memberId } : {}), ...args });

/** The command as the contract has it, from the arguments of the tool. */
const bodyOf = (definition: ToolDefinition, context: ToolContext, args: Readonly<Record<string, unknown>>) => ({
  ...Object.fromEntries(Object.entries(args).filter(([name]) => !definition.lookupParams?.includes(name))),
  ...paramsFor(definition, context),
});

const query =
  (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] =>
  async (context, args) => {
    const params = { ...targeted(definition, context, args), ...paramsFor(definition, context) };
    const ask = async () => outcomeOf(await services.ask(context.caller, definition.service, definition.operation, { params, conversationId: context.conversationId }));
    const onDevice = DEVICE_QUERIES[definition.operation];
    return onDevice ? onDevice(context, args, ask) : ask();
  };

/** Never sends the command: describes it, for the person to decide with a touch (RN-IA-LIMITES-005). */
const proposal = (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] => {
  const { name, service, operation, confirmation: level = 'simple' } = definition;
  const describe = CONFIRMATIONS[operation];
  if (!describe) throw new Error(`${operation} has no confirmation card.`);
  return async (context, args) => {
    const chosen = { ...targeted(definition, context, args), ...definition.fixedParams };
    const described = await describe(services, context, chosen);
    if (!('summary' in described)) return outcomeOf(described);
    const body = bodyOf(definition, context, chosen);
    return { state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body }, line: described.line, level, ...(described.record ? { record: described.record } : {}), ...(described.summary.target ? { target: described.summary.target } : {}) }, summary: { level, ...described.summary } } };
  };
};

/** Made right away, with a card of what changed (RN-IA-LIMITES-005, level "none"). */
const direct = (definition: ToolDefinition, services: ServiceClient): Pick<AssistantTool, 'run' | 'prepare'> => {
  const { name, service, operation } = definition;
  const describe = RESULTS[operation];
  if (!describe) throw new Error(`${operation} has no result card.`);
  const described = async (context: ToolContext, given: Readonly<Record<string, unknown>>) => {
    const args = targeted(definition, context, given);
    const command = await reading(services, context, (read) => describe(args, context, read));
    if (isRefusal(command)) return command;
    const { title, value, record, target } = command;
    return { command, body: command.body ?? bodyOf(definition, context, args), step: { line: `${textOf(title, context.locale)}: ${value}`, ...(record ? { record } : {}), ...(target ? { target } : {}) } };
  };
  return {
    prepare: async (context, args) => {
      const found = await described(context, args);
      if (isRefusal(found)) return outcomeOf(found);
      const { command, body, step } = found;
      return {
        ...step,
        make: async (idempotencyKey) => {
          const { caller, conversationId } = context;
          const outcome = outcomeOf(await services.send(caller, service, operation, { body, conversationId, idempotencyKey }));
          if (outcome.state !== 'ok') return outcome;
          const made = (outcome.result as { result: unknown }).result;
          const undo = command.undo?.(made);
          const { meta, shown } = command.completed?.(made) ?? {};
          const card = resultCard(service, meta ? { ...command, result: { ...command.result, meta } } : command);
          return { state: 'done', card, ...(undo ? { undo } : {}), ...(shown ? { shown } : {}) };
        },
      };
    },
    run: CONFIRMATIONS[operation]
      ? proposal(definition, services)
      : async (context, args) => {
          const found = await described(context, args);
          if (isRefusal(found)) return outcomeOf(found);
          const { command, body, step } = found;
          const summary = { level: 'simple', titleKey: command.title, details: [{ labelKey: 'assistant.confirm.label.change', value: command.value }], confirmLabelKey: 'assistant.confirm.confirm' } as const;
          return { state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body }, level: 'simple', ...step }, summary } };
        },
  };
};

const behaviorOf = (definition: ToolDefinition, services: ServiceClient): Pick<AssistantTool, 'run' | 'prepare' | 'change'> => {
  if (definition.kind === 'query') return { run: query(definition, services) };
  return definition.confirmation ? { change: 'confirmed', run: proposal(definition, services) } : { change: 'direct', ...direct(definition, services) };
};

const checked = (tool: Omit<AssistantTool, 'validate'>): AssistantTool => {
  const validate = ajv.compile(tool.inputSchema);
  return { ...tool, validate: (args) => (validate(args) ? [] : problemsOf(validate)) };
};

const toolOf = (definition: ToolDefinition, services: ServiceClient): AssistantTool => {
  const { name, description, inputSchema } = definition;
  return checked({ name, description, inputSchema, ...behaviorOf(definition, services) });
};

/** Commands that create a link to share. */
const INVITES = new Set(['CreateInvite', 'RenewInvite', 'CreateAccountLinkInvite']);

export const createCommandSender = (services: ServiceClient): CommandSender => ({
  send: async ({ service, name, body }, { caller, member, conversationId, idempotencyKey }) => {
    // The same command deletes the family when nobody else is left, which the card did not say (RN-IA-LIMITES-006).
    if (name === 'LeaveFamily') {
      const now = await leaveFamily(services, { caller, member, locale: 'en-US', conversationId, today: localDate(new Date(), caller.timeZone) }, body);
      if (!('summary' in now)) return outcomeOf(now);
    }
    const outcome = outcomeOf(await services.send(caller, service as ServiceSlug, name, { body, conversationId, idempotencyKey }));
    if (outcome.state !== 'ok' || !INVITES.has(name)) return outcome;
    return { ...outcome, shown: [shareInviteButton((outcome.result as { result: { inviteId: string } }).result.inviteId)] };
  },
});

export const createToolCatalog = (services: ServiceClient, definitions: readonly ToolDefinition[] = TOOL_DEFINITIONS): ToolCatalog => {
  const all = definitions.map((definition) => ({ adultsOnly: definition.adultsOnly, tool: toolOf(definition, services) }));
  const everyone = all.map(({ tool }) => tool);
  const dependents = all.filter(({ adultsOnly }) => !adultsOnly).map(({ tool }) => tool);
  const photo = checked(pickPhoto);
  return {
    version: CATALOG_VERSION,
    offeredTo: (role: ChatRole, hasPhotos = false) => [...(role === 'dependent' ? dependents : everyone), ...(hasPhotos && maySendPhotos(role) ? [photo] : [])],
  };
};
