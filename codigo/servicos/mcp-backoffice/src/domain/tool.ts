import type { AdminContract, Confirmation, JsonSchema, ObjectSchema, OperatorRole } from './contract.ts';

/** One route of the management API. */
export interface Operation {
  /** `family/AdminGetUser`. */
  readonly id: string;
  readonly method: 'GET' | 'POST';
  readonly path: string;
  readonly headerParams: readonly string[];
  readonly confirmation: Confirmation;
  readonly reasonRequired: boolean;
}

export interface Tool {
  readonly name: string;
  readonly description: string;
  readonly roles: readonly OperatorRole[];
  readonly inputSchema: ObjectSchema;
  /** Schema of the contract's answer; `undefined` when the command only says that it was done. */
  readonly resultSchema: JsonSchema | undefined;
  readonly annotations: { readonly readOnlyHint: boolean; readonly destructiveHint: boolean };
  /** Parameter that picks the operation, in a tool that covers more than one (`get_member_data` and its `module`). */
  readonly selector: string | undefined;
  /** By the value of the selector; the only one is under `''` when there is no selector. */
  readonly operations: Readonly<Record<string, Operation>>;
}

const TOOL_NAME = /^([a-z][a-z0-9_]*)(?: \((\w+) = ([\w-]+)\))?$/;

/**
 * Conditions across fields at the root. Clients refuse them in the input of a tool, so the API checks them and answers
 * which field is wrong.
 */
const ROOT_CONDITIONS = new Set(['if', 'then', 'else', 'oneOf', 'anyOf', 'allOf', 'not']);

const operationOf = (contract: AdminContract): Operation => {
  const [method, path] = contract['x-contract'].route.split(' ');
  if ((method !== 'GET' && method !== 'POST') || !path) throw new Error(`${contract.title}: invalid route.`);
  return {
    id: `${contract['x-contract'].service}/${contract.title}`,
    method,
    path,
    headerParams: contract['x-contract'].headerParams?.params ?? [],
    confirmation: contract['x-admin'].confirmation,
    reasonRequired: contract['x-admin'].reason === 'required',
  };
};

/** Parameters of the query, or the body of the command without `dryRun`: the server decides the step, not the model. */
const inputOf = (contract: AdminContract, method: 'GET' | 'POST'): ObjectSchema => {
  const source = method === 'GET' ? (contract.properties.params as ObjectSchema) : contract;
  const { dryRun: _dryRun, ...properties } = source.properties;
  const kept = method === 'GET' ? Object.fromEntries(Object.entries(source).filter(([key]) => !ROOT_CONDITIONS.has(key))) : {};
  return { ...kept, type: 'object', additionalProperties: false, properties, required: source.required ?? [] };
};

const describe = (contract: AdminContract, input: ObjectSchema): string => {
  const { confirmation, reason, recentPasskey } = contract['x-admin'];
  return [
    contract.description,
    ...(reason === 'required' ? ['Exige o motivo do acesso: pergunte ao operador, não invente.'] : []),
    ...(confirmation === 'two-step'
      ? [
          'Funciona em duas etapas. Sem `confirmationId`, nada muda: a resposta é a prévia do efeito, com um `confirmationId` de uso único que vale 5 minutos.',
          'Mostre a prévia ao operador e, só com o ok dele, chame de novo com os mesmos parâmetros e o `confirmationId`.',
        ]
      : []),
    ...(confirmation === 'batch-preview' ? ['Mostre ao operador a prévia do lote (`get_catalog_batch`) antes de aplicar.'] : []),
    ...(recentPasskey ? ['Só é executada depois que o operador aprova esta ação com a passkey, numa página do painel. A confirmação devolve o link: mostre-o ao operador e, com o ok dele, confirme de novo com o mesmo `confirmationId`.'] : []),
    ...('cursor' in input.properties ? ['Devolve uma página; para a próxima, passe em `cursor` o `nextCursor` recebido.'] : []),
  ].join(' ');
};

const merge = (tool: Tool, other: Tool): Tool => {
  const { selector } = tool;
  if (!selector || other.selector !== selector) throw new Error(`${tool.name}: two contracts for one tool need a selector.`);
  const values = [...Object.keys(tool.operations), ...Object.keys(other.operations)];
  if (new Set(values).size !== values.length) throw new Error(`${tool.name}: repeated ${selector}.`);
  const required = (tool.inputSchema.required ?? []).filter((name) => other.inputSchema.required?.includes(name));
  return {
    ...tool,
    description: `${tool.description} | ${other.description}`,
    roles: [...new Set([...tool.roles, ...other.roles])],
    inputSchema: {
      ...tool.inputSchema,
      properties: { ...tool.inputSchema.properties, ...other.inputSchema.properties, [selector]: { type: 'string', enum: values } },
      required,
    },
    resultSchema: { anyOf: [tool.resultSchema ?? {}, other.resultSchema ?? {}] },
    operations: { ...tool.operations, ...other.operations },
  };
};

const toolOf = (contract: AdminContract, toolName: string): Tool => {
  const [, name, selector, value = ''] = TOOL_NAME.exec(toolName) ?? [];
  if (!name) throw new Error(`${contract.title}: invalid tool name.`);
  const operation = operationOf(contract);
  const input = inputOf(contract, operation.method);
  return {
    name,
    description: describe(contract, input),
    roles: contract['x-admin'].roles,
    inputSchema: selector
      ? { ...input, properties: { ...input.properties, [selector]: { type: 'string', enum: [value] } }, required: [...(input.required ?? []), selector] }
      : input,
    resultSchema: operation.method === 'GET' ? contract.properties.result : contract['x-result'],
    annotations: contract['x-mcp'].annotations,
    selector,
    operations: { [value]: operation },
  };
};

/** One tool per operation that is not of the dashboard only, with the name, the input and the answer of its contract (RN-BKO-MCP-002). */
export const toolsFrom = (contracts: readonly AdminContract[], isAvailable: (operationId: string) => boolean = () => true): Tool[] => {
  const tools = new Map<string, Tool>();
  for (const contract of contracts) {
    const { tool: toolName } = contract['x-mcp'];
    if (toolName === null || !isAvailable(`${contract['x-contract'].service}/${contract.title}`)) continue;
    const tool = toolOf(contract, toolName);
    const known = tools.get(tool.name);
    tools.set(tool.name, known ? merge(known, tool) : tool);
  }
  return [...tools.values()].toSorted((a, b) => (a.name < b.name ? -1 : 1));
};

export const isForRoles = (tool: Tool, roles: readonly OperatorRole[]): boolean => tool.roles.some((role) => roles.includes(role));
