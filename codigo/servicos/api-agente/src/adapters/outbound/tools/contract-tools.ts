import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ServiceSlug } from '@mfp/contracts';
import type { ChatRole } from '../../../domain/suggestions.ts';
import type { AssistantTool, ToolCatalog, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { CATALOG_VERSION, TOOL_DEFINITIONS } from './catalog.generated.ts';
import type { QueryOutcome, ServiceClient } from './service-client.ts';

/** One query exposed to the assistant (`x-assistant`), as written by `scripts/generate-tools.ts`. */
export interface ToolDefinition {
  readonly name: string;
  readonly service: ServiceSlug;
  readonly query: string;
  readonly description: string;
  readonly adultsOnly: boolean;
  /** Parameters filled by the system, that the model does not see. */
  readonly systemParams: readonly string[];
  readonly inputSchema: { readonly type: string; readonly additionalProperties: boolean; readonly properties: object; readonly required: readonly string[] };
}

const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
addFormats.default(ajv);

const problemsOf = ({ errors }: ValidateFunction): string[] => (errors ?? []).map(({ instancePath, message }) => `${instancePath || '/'} ${message ?? 'is invalid'}.`);

const outcomeOf = (answer: QueryOutcome): ToolOutcome => {
  if (answer.state === 'ok') return { state: 'ok', result: answer.body };
  if (answer.state === 'failed') return { state: 'failed' };
  if (answer.status === 401 || answer.status === 403) return { state: 'denied' };
  return { state: answer.status === 404 ? 'not_found' : 'rejected' };
};

const toolOf = (definition: ToolDefinition, services: ServiceClient): AssistantTool => {
  const { name, description, inputSchema, service, query, systemParams } = definition;
  const validate = ajv.compile(inputSchema);
  const paramsFor = ({ member, locale }: ToolContext, args: Readonly<Record<string, unknown>>) => ({
    ...('memberId' in inputSchema.properties ? { memberId: member.memberId } : {}),
    ...args,
    ...(systemParams.includes('familyId') ? { familyId: member.familyId } : {}),
    ...(systemParams.includes('locale') ? { locale } : {}),
  });
  return {
    name,
    description,
    inputSchema,
    validate: (args) => (validate(args) ? [] : problemsOf(validate)),
    run: async (context, args) =>
      outcomeOf(await services.ask(context.caller, service, query, { params: paramsFor(context, args), conversationId: context.conversationId })),
  };
};

export const createToolCatalog = (services: ServiceClient, definitions: readonly ToolDefinition[] = TOOL_DEFINITIONS): ToolCatalog => {
  const all = definitions.map((definition) => ({ adultsOnly: definition.adultsOnly, tool: toolOf(definition, services) }));
  const everyone = all.map(({ tool }) => tool);
  const dependents = all.filter(({ adultsOnly }) => !adultsOnly).map(({ tool }) => tool);
  return { version: CATALOG_VERSION, offeredTo: (role: ChatRole) => (role === 'dependent' ? dependents : everyone) };
};
