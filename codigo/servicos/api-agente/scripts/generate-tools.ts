// Tool registry of the assistant, generated from `x-assistant` in codigo/contratos (ADR-0052 §3): no tool is written by
// hand. Usage: `pnpm generate:tools`; tests/tool-catalog.test.ts fails when the committed file is out of date.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CONTRACTS = new URL('../../../contratos/', import.meta.url);
export const OUTPUT = new URL('../src/adapters/outbound/tools/catalog.generated.ts', import.meta.url);

const SERVICES = ['family', 'health', 'nutrition'] as const;

/**
 * Commands the assistant can use. Each one needs its card in `confirmations.ts` or `results.ts`, with approved texts of
 * the catalog: the others wait for theirs.
 */
const COMMANDS = new Set([
  'AddDependent',
  'ChangeMemberRole',
  'ConvertDependentToAdult',
  'CreateAccountLinkInvite',
  'CreateInvite',
  'DeleteDiaryEntry',
  'DeleteFood',
  'DeleteProgressEntry',
  'DeleteRecipe',
  'DeleteWorkout',
  'LeaveFamily',
  'LogPlannedMeal',
  'RecordProgress',
  'RemoveMember',
  'RenameFamily',
  'RenewInvite',
  'RevokeInvite',
  'UnlinkAccountFromMember',
  'UpdateDiaryEntry',
  'UpdateMemberProfile',
  'UpdateMyPreferences',
  'UpdateProgressEntry',
]);

/** Contracts that name two tools for one command, and what each of them decides. */
const FIXED_PARAMS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  promote_member_to_admin: { role: 'admin' },
  revoke_admin_role: { role: 'member' },
};

const ENTRY_DATE = { type: 'string', format: 'date', description: 'Date the entry has now, as the lookup returned it.' };
const MEMBER = { type: 'string', minLength: 1, maxLength: 64, description: 'Whose entry it is.' };
const PROGRESS_LOOKUP = {
  memberId: MEMBER,
  measureId: { type: 'string', minLength: 1, maxLength: 64, description: 'Measure of the entry. Required, unless it is a performance.' },
  performanceName: { type: 'string', minLength: 1, maxLength: 60, description: 'Name of the performance, for an entry without measureId.' },
  entryDate: ENTRY_DATE,
};
const DIARY_LOOKUP = { memberId: MEMBER, entryDate: ENTRY_DATE };

/** Commands that only take the id of an entry: how the tool finds it, for the card to say what it is. They are not sent. */
const LOOKUP_PARAMS: Readonly<Record<string, Readonly<Record<string, object>>>> = {
  DeleteDiaryEntry: DIARY_LOOKUP,
  DeleteProgressEntry: PROGRESS_LOOKUP,
  UpdateDiaryEntry: DIARY_LOOKUP,
  UpdateProgressEntry: PROGRESS_LOOKUP,
};

const oneOf = (values: readonly string[], description: string) => ({ type: 'string', enum: values, description });

/**
 * Parameters written for the model where the contract has another shape, or where leaving one out means something. The
 * order of the navigation and the shortcuts of the home are only changed on the screen (UA-APP-NAV, UA-INI-ATALHO).
 */
const OWN_PARAMS: Readonly<Record<string, Readonly<Record<string, object>>>> = {
  UpdateMyPreferences: {
    language: oneOf(['en-US', 'pt-BR', 'system'], 'Language of the app. `system`: the one of the device. Only when the person asks to change the app, not just the language of the answer.'),
    bodyWeight: oneOf(['kg', 'lb'], 'Body weight. Only the units the person named; for a whole system, the four of them in the same call.'),
    bodyMeasures: oneOf(['cm', 'in'], 'Body measurements and height.'),
    trainingLoad: oneOf(['kg', 'lb'], 'Load of the workouts.'),
    food: oneOf(['metric', 'us'], 'Foods. `metric`: g and ml; `us`: oz and fl oz.'),
  },
};

const OPTIONAL_PARAMS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  LookupFoodByBarcode: { barcode: 'Number of the code. Leave out when the person wants to scan a package: the app offers its reader, where there is one.' },
};

/** `replacement`: what was eaten instead goes in the diary as any other food, chosen by the person on a card (ADR-0054). */
const HIDDEN_PARAMS = new Set(['replacement']);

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
    const lookup = LOOKUP_PARAMS[contract.title] ?? {};
    const optional = OPTIONAL_PARAMS[contract.title] ?? {};
    const properties: Record<string, object> = {
      ...Object.fromEntries(Object.entries(OWN_PARAMS[contract.title] ?? params.properties).filter(([name]) => !SYSTEM_PARAMS.has(name) && !HIDDEN_PARAMS.has(name) && !(fixedParams && name in fixedParams))),
      ...lookup,
    };
    for (const [name, description] of Object.entries(optional)) properties[name] = { ...properties[name], description };
    // Who a command of the family is about is never a guess; everywhere else, it is the person of the chat (RN-IA-FERRAMENTAS-005).
    const defaultsToSelf = 'memberId' in properties && (kind === 'query' || service !== 'family');
    if (defaultsToSelf) properties.memberId = { ...properties.memberId, description: 'Target member. Leave out for the person of the chat.' };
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
      ...(defaultsToSelf ? { defaultsToSelf } : {}),
      ...(contract.title in LOOKUP_PARAMS ? { lookupParams: Object.keys(lookup) } : {}),
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        properties,
        required: [...(params.required ?? []), ...('entryDate' in lookup ? ['entryDate'] : [])].filter((name) => name in properties && !(name in optional) && !(defaultsToSelf && name === 'memberId')),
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
      .filter((contract) => isReady(contract))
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
