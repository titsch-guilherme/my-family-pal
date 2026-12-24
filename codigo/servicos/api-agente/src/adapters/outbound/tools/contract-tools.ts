import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ServiceSlug } from '@mfp/contracts';
import type { ChatRole } from '../../../domain/suggestions.ts';
import type { AssistantTool, CommandSender, ToolCatalog, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { CATALOG_VERSION, TOOL_DEFINITIONS } from './catalog.generated.ts';
import { CONFIRMATIONS, leaveFamily, textOf, type Refusal } from './confirmations.ts';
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

const query = (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] => {
  const defaultsToSelf = 'memberId' in definition.inputSchema.properties;
  return async (context, args) => {
    const params = { ...(defaultsToSelf ? { memberId: context.member.memberId } : {}), ...args, ...paramsFor(definition, context) };
    return outcomeOf(await services.ask(context.caller, definition.service, definition.operation, { params, conversationId: context.conversationId }));
  };
};

/** Never sends the command: describes it, for the person to decide with a touch (RN-IA-LIMITES-005). */
const proposal = (definition: ToolDefinition, services: ServiceClient): NonNullable<AssistantTool['propose']> => {
  const { name, service, operation, confirmation: level = 'simple' } = definition;
  const describe = CONFIRMATIONS[operation];
  if (!describe) throw new Error(`${operation} has no confirmation card.`);
  return async (context, args) => {
    const chosen = { ...args, ...definition.fixedParams };
    const described = await describe(services, context, chosen);
    if (!('summary' in described)) return outcomeOf(described);
    const body = { ...chosen, ...paramsFor(definition, context) };
    return { state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body }, line: described.line, level, ...(described.summary.target ? { target: described.summary.target } : {}) }, summary: { level, ...described.summary } } };
  };
};

/** Made right away, with a card of what changed (RN-IA-LIMITES-005, level "none"). */
const direct = (definition: ToolDefinition, services: ServiceClient): Pick<AssistantTool, 'run' | 'propose' | 'describe'> => {
  const { name, service, operation } = definition;
  const describe = RESULTS[operation];
  if (!describe) throw new Error(`${operation} has no result card.`);
  const stepOf = (context: ToolContext, args: Readonly<Record<string, unknown>>) => {
    const { title, value, target } = describe(args, context);
    return { line: `${textOf(title, context.locale)}: ${value}`, ...(target ? { target } : {}) };
  };
  return {
    describe: stepOf,
    run: async (context, args, idempotencyKey) => {
      const { caller, conversationId } = context;
      const outcome = outcomeOf(await services.send(caller, service, operation, { body: { ...args, ...paramsFor(definition, context) }, conversationId, idempotencyKey }));
      return outcome.state === 'ok' ? { state: 'done', card: resultCard(service, describe(args, context).result) } : outcome;
    },
    propose: CONFIRMATIONS[operation] ? proposal(definition, services) : (context, args) => {
      const { title, value } = describe(args, context);
      const body = { ...args, ...paramsFor(definition, context) };
      const summary = { level: 'simple', titleKey: title, details: [{ labelKey: 'assistant.confirm.label.change', value }], confirmLabelKey: 'assistant.confirm.confirm' } as const;
      return Promise.resolve({ state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body }, level: 'simple', ...stepOf(context, args) }, summary } });
    },
  };
};

const behaviorOf = (definition: ToolDefinition, services: ServiceClient): Pick<AssistantTool, 'run' | 'propose' | 'describe' | 'change'> => {
  if (definition.kind === 'query') return { run: query(definition, services) };
  return definition.confirmation ? { change: 'confirmed', run: proposal(definition, services) } : { change: 'direct', ...direct(definition, services) };
};

const toolOf = (definition: ToolDefinition, services: ServiceClient): AssistantTool => {
  const { name, description, inputSchema } = definition;
  const validate = ajv.compile(inputSchema);
  return {
    name,
    description,
    inputSchema,
    validate: (args) => (validate(args) ? [] : problemsOf(validate)),
    ...behaviorOf(definition, services),
  };
};

export const createCommandSender = (services: ServiceClient): CommandSender => ({
  send: async ({ service, name, body }, { caller, member, conversationId, idempotencyKey }) => {
    // The same command deletes the family when nobody else is left, which the card did not say (RN-IA-LIMITES-006).
    if (name === 'LeaveFamily') {
      const now = await leaveFamily(services, { caller, member, locale: 'en-US', conversationId }, body);
      if (!('summary' in now)) return outcomeOf(now);
    }
    return outcomeOf(await services.send(caller, service as ServiceSlug, name, { body, conversationId, idempotencyKey }));
  },
});

export const createToolCatalog = (services: ServiceClient, definitions: readonly ToolDefinition[] = TOOL_DEFINITIONS): ToolCatalog => {
  const all = definitions.map((definition) => ({ adultsOnly: definition.adultsOnly, tool: toolOf(definition, services) }));
  const everyone = all.map(({ tool }) => tool);
  const dependents = all.filter(({ adultsOnly }) => !adultsOnly).map(({ tool }) => tool);
  return { version: CATALOG_VERSION, offeredTo: (role: ChatRole) => (role === 'dependent' ? dependents : everyone) };
};
