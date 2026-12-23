import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ServiceSlug } from '@mfp/contracts';
import type { ChatRole } from '../../../domain/suggestions.ts';
import type { AssistantTool, CommandSender, ToolCatalog, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { CATALOG_VERSION, TOOL_DEFINITIONS } from './catalog.generated.ts';
import { CONFIRMATIONS } from './confirmations.ts';
import type { ServiceClient, ServiceOutcome } from './service-client.ts';

/** One query or command exposed to the assistant (`x-assistant`), as written by `scripts/generate-tools.ts`. */
export interface ToolDefinition {
  readonly name: string;
  readonly service: ServiceSlug;
  readonly kind: 'query' | 'command';
  readonly operation: string;
  readonly description: string;
  /** Level fixed by the contract: only commands have it. */
  readonly confirmation?: 'simple' | 'reinforced';
  readonly adultsOnly: boolean;
  /** Parameters filled by the system, that the model does not see. */
  readonly systemParams: readonly string[];
  readonly inputSchema: { readonly type: string; readonly additionalProperties: boolean; readonly properties: object; readonly required: readonly string[] };
}

const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
addFormats.default(ajv);

const problemsOf = ({ errors }: ValidateFunction): string[] => (errors ?? []).map(({ instancePath, message }) => `${instancePath || '/'} ${message ?? 'is invalid'}.`);

const outcomeOf = (answer: ServiceOutcome): ToolOutcome => {
  if (answer.state === 'ok') return { state: 'ok', result: answer.body };
  if (answer.state === 'failed') return { state: 'failed' };
  if (answer.status === 401 || answer.status === 403) return { state: 'denied' };
  return { state: answer.status === 404 ? 'not_found' : 'rejected' };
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
const proposal = (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] => {
  const { name, service, operation, confirmation: level } = definition;
  const describe = CONFIRMATIONS[operation];
  if (!describe || !level) throw new Error(`${operation} has no confirmation card.`);
  return async (context, args) => {
    const described = await describe(services, context, args);
    if (!('summary' in described)) return outcomeOf(described);
    const body = { ...args, ...paramsFor(definition, context) };
    return { state: 'to_confirm', draft: { tool: name, command: { service, name: operation, body }, summary: { level, ...described.summary } } };
  };
};

const toolOf = (definition: ToolDefinition, services: ServiceClient): AssistantTool => {
  const { name, description, inputSchema, kind } = definition;
  const validate = ajv.compile(inputSchema);
  return {
    name,
    description,
    inputSchema,
    validate: (args) => (validate(args) ? [] : problemsOf(validate)),
    run: (kind === 'command' ? proposal : query)(definition, services),
  };
};

export const createCommandSender = (services: ServiceClient): CommandSender => ({
  send: async ({ service, name, body }, { caller, conversationId, idempotencyKey }) =>
    outcomeOf(await services.send(caller, service as ServiceSlug, name, { body, conversationId, idempotencyKey })),
});

export const createToolCatalog = (services: ServiceClient, definitions: readonly ToolDefinition[] = TOOL_DEFINITIONS): ToolCatalog => {
  const all = definitions.map((definition) => ({ adultsOnly: definition.adultsOnly, tool: toolOf(definition, services) }));
  const everyone = all.map(({ tool }) => tool);
  const dependents = all.filter(({ adultsOnly }) => !adultsOnly).map(({ tool }) => tool);
  return { version: CATALOG_VERSION, offeredTo: (role: ChatRole) => (role === 'dependent' ? dependents : everyone) };
};
