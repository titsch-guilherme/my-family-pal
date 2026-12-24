// Tool registry of the assistant, generated from `x-assistant` in codigo/contratos (ADR-0052 §3): no tool is written by
// hand. Usage: `pnpm generate:tools`; tests/tool-catalog.test.ts fails when the committed file is out of date.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CONTRACTS = new URL('../../../contratos/', import.meta.url);
export const OUTPUT = new URL('../src/adapters/outbound/tools/catalog.generated.ts', import.meta.url);

const SERVICES = ['family', 'health', 'nutrition'] as const;

/** The result is a link the person shares by a button (RN-IA-CONVERSA-011): it never goes through the model. */
const NOT_FOR_THE_MODEL = new Set(['GetInviteShareLink']);

/**
 * Commands the assistant can use. Each one needs its card in `confirmations.ts` or `results.ts`, with approved texts of
 * the catalog: the others wait for theirs.
 */
const COMMANDS = new Set([
  'AddDependent',
  'ChangeMemberRole',
  'ConvertDependentToAdult',
  'DeleteFood',
  'DeleteRecipe',
  'DeleteWorkout',
  'LeaveFamily',
  'RemoveMember',
  'RenameFamily',
  'RevokeInvite',
  'UnlinkAccountFromMember',
  'UpdateMemberProfile',
]);

/** Contracts that name two tools for one command, and what each of them decides. */
const FIXED_PARAMS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  promote_member_to_admin: { role: 'admin' },
  revoke_admin_role: { role: 'member' },
};

/** The context comes from the system, never from the model (ADR-0052 §2); `versions` is a detail of the clients. */
const SYSTEM_PARAMS = new Set(['familyId', 'locale', 'versions', 'minVersion']);

interface Schema {
  readonly properties: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly required?: readonly string[];
}

interface Contract {
  readonly title: string;
  readonly 'x-contract': { readonly authorization: string; readonly status?: string };
  readonly 'x-assistant'?: { readonly exposed: boolean; readonly tool: string; readonly confirmation: string; readonly description: string };
  readonly properties: { readonly params: Schema };
}

type CommandContract = Omit<Contract, 'properties'> & Schema;

/** Members with a dependent account are named in the authorization of what they can use. Extra layer: the service decides. */
const adultsOnly = (authorization: string): boolean => !/^self$|dependent com conta|qualquer membro|^membro da família/.test(authorization);

const toolsOf = (service: string, kind: 'query' | 'command', contract: Omit<Contract, 'properties'>, params: Schema) => {
  const { tool, confirmation, description } = contract['x-assistant'] as NonNullable<Contract['x-assistant']>;
  if (kind === 'query' && confirmation !== 'none') throw new Error(`${contract.title}: a query never asks for confirmation.`);
  if (confirmation === 'conditional') throw new Error(`${contract.title}: only commands with a fixed level are ready.`);
  const names = Object.keys(params.properties);
  return tool.split(' | ').map((toolName) => {
    const fixedParams = FIXED_PARAMS[toolName];
    const properties = Object.fromEntries(Object.entries(params.properties).filter(([name]) => !SYSTEM_PARAMS.has(name) && !(fixedParams && name in fixedParams)));
    if (kind === 'query' && properties.memberId) properties.memberId = { ...properties.memberId, description: 'Target member. Leave out for the person of the chat.' };
    return {
      name: toolName,
      service,
      kind,
      operation: contract.title,
      description,
      ...(confirmation === 'none' ? {} : { confirmation }),
      adultsOnly: adultsOnly(contract['x-contract'].authorization),
      systemParams: names.filter((name) => name === 'familyId' || name === 'locale'),
      ...(fixedParams ? { fixedParams } : {}),
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties,
        required: (params.required ?? []).filter((name) => name in properties && (kind === 'command' || name !== 'memberId')),
      },
    };
  });
};

/** A contract still in review (`x-contract.status: "proposed"`) has no route yet: its tool would always fail. */
const isReady = (contract: Pick<Contract, 'x-assistant' | 'x-contract'>): boolean =>
  contract['x-assistant']?.exposed === true && contract['x-contract'].status !== 'proposed';

const contractsIn = <T>(folder: string): T[] =>
  readdirSync(new URL(folder, CONTRACTS))
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(new URL(`${folder}${file}`, CONTRACTS), 'utf8')) as T);

export const generate = (): string => {
  const tools = SERVICES.flatMap((service) => [
    ...contractsIn<Contract>(`${service}/queries/`)
      .filter((contract) => isReady(contract) && !NOT_FOR_THE_MODEL.has(contract.title))
      .flatMap((contract) => toolsOf(service, 'query', contract, contract.properties.params)),
    ...contractsIn<CommandContract>(`${service}/commands/`)
      .filter((contract) => isReady(contract) && COMMANDS.has(contract.title))
      .flatMap((contract) => toolsOf(service, 'command', contract, contract)),
  ]).toSorted((a, b) => (a.name < b.name ? -1 : 1));
  const body = JSON.stringify(tools, null, 2);
  const version = createHash('sha256').update(body).digest('hex').slice(0, 12);
  return [
    '// Generated by scripts/generate-tools.ts from codigo/contratos. Do not edit.',
    "import type { ToolDefinition } from './contract-tools.ts';",
    '',
    `export const CATALOG_VERSION = '${version}';`,
    '',
    `export const TOOL_DEFINITIONS: readonly ToolDefinition[] = ${body};`,
    '',
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(OUTPUT, generate());
