import { HttpMemberContextReader, ServiceClient, createCommandSender, createToolCatalog, type Caller, type Fetch, type ToolDefinition } from '@mfp/api-agente/tools';
import { isOnlyInApp } from '../../../domain/app-places.ts';
import type { ServiceRefusal } from '../../../domain/failure.ts';
import type { Tool, Toolbox } from '../../../ports/toolbox.ts';
import { DEFINITIONS } from './tool-definitions.ts';

const refusalFrom = (status: number, problem: unknown): ServiceRefusal => {
  const { code, detail } = (problem ?? {}) as { readonly code?: unknown; readonly detail?: unknown };
  return { status, ...(typeof code === 'string' ? { code } : {}), ...(typeof detail === 'string' ? { detail } : {}) };
};

/** A list whose contract already has pages takes its own cursor. */
const hasPages = ({ inputSchema }: ToolDefinition): boolean => 'cursor' in inputSchema.properties || 'nextToken' in inputSchema.properties;

/** The code of the tools is the one of the assistant (DEC-2451): only what is of the conversation stays there. */
export const createAssistantToolbox = ({ apiBaseUrl, fetcher, now }: { readonly apiBaseUrl: string; readonly fetcher?: Fetch | undefined; readonly now: () => Date }): Toolbox => {
  /** A caller lives as long as its call. */
  const refusals = new WeakMap<Caller, ServiceRefusal>();
  const services = new ServiceClient(apiBaseUrl, fetcher, undefined, (caller, { status, problem }) => refusals.set(caller, refusalFrom(status, problem)));
  const members = new HttpMemberContextReader(services);
  const sender = createCommandSender(services, { now });
  // The list of what the assistant did is of the conversation, and so is choosing on a card: neither has a contract.
  const catalog = createToolCatalog(services, () => Promise.reject(new Error('Not a tool of this server.')), DEFINITIONS);
  const made = new Map(catalog.offeredTo('admin').map((tool) => [tool.name, tool]));

  const tools = DEFINITIONS.map((definition): Tool => {
    const { name, description, inputSchema, service, confirmation = 'none', adminsOnly = false, kind } = definition;
    const tool = made.get(name);
    if (!tool) throw new Error(`${name}: no tool in the catalog.`);
    // In an object, the methods keep their own closures: nothing here depends on `this`.
    return { ...tool, name, description, inputSchema, service, level: confirmation, adminsOnly, isPagedHere: kind === 'query' && !hasPages(definition) && !isOnlyInApp(name) };
  });

  return {
    tools,
    memberOf: (caller) => members.read(caller),
    send: (command, options) => sender.send(command, { ...options, conversationId: '' }),
    refusalOf: (caller) => refusals.get(caller),
  };
};
