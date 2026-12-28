import { CREATION_DEFINITIONS, TOOL_DEFINITIONS, type ToolDefinition } from '@mfp/api-agente/tools';

/** Speaks of a proposal, which this channel does not have. */
const OF_A_PROPOSAL = / ?[^.:]*\bpropose_\w+\./g;

const withoutProposals = (definition: ToolDefinition): ToolDefinition =>
  JSON.parse(JSON.stringify(definition), (key, value: unknown) => (key === 'description' && typeof value === 'string' ? value.replace(OF_A_PROPOSAL, '') : value)) as ToolDefinition;

/** There is no code reader on this side: the number has to come. */
const withBarcode = (definition: ToolDefinition): ToolDefinition => {
  if (definition.operation !== 'LookupFoodByBarcode') return definition;
  const { inputSchema } = definition;
  const { barcode } = inputSchema.properties as { readonly barcode: object };
  return { ...definition, inputSchema: { ...inputSchema, properties: { ...inputSchema.properties, barcode: { ...barcode, description: 'Number under the code.' } }, required: ['barcode'] } };
};

/**
 * The tools of the assistant (RN-IA-MCP-005), without the ones that only propose: the client puts the content together and
 * uses the ones that create.
 */
export const DEFINITIONS: readonly ToolDefinition[] = [...TOOL_DEFINITIONS.filter(({ kind }) => kind !== 'proposal'), ...CREATION_DEFINITIONS]
  .map((definition) => withBarcode(withoutProposals(definition)))
  .toSorted((a, b) => (a.name < b.name ? -1 : 1));
