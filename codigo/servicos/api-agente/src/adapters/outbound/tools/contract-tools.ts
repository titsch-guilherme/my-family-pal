import { randomUUID } from 'node:crypto';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type { ServiceSlug } from '@mfp/contracts';
import type { ListMyActions } from '../../../application/list-my-actions.ts';
import { localDate } from '../../../domain/local-date.ts';
import { notApplied } from '../../../domain/notices.ts';
import type { ChatRole } from '../../../domain/suggestions.ts';
import type { Clock } from '../../../ports/conversation-repository.ts';
import type { AssistantTool, CommandSender, ToolCatalog, ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { askToChoose } from './ask-to-choose.ts';
import { CATALOG_VERSION, TOOL_DEFINITIONS } from './catalog.generated.ts';
import { briefOf } from './brief.ts';
import { CONFIRMATIONS, leaveFamily } from './confirmations.ts';
import { DEVICE_QUERIES, shareInviteButton } from './device-actions.ts';
import { fitted, textOf } from './labels.ts';
import { listMyAssistantActions } from './list-my-actions.ts';
import { mondayOf } from './menu.ts';
import { pickPhoto } from './pick-photo.ts';
import { PROPOSALS } from './proposals.ts';
import { isRefusal, outcomeOf, reading } from './reads.ts';
import { RESULTS, resultCard, unmetIn } from './results.ts';
import type { ServiceClient } from './service-client.ts';
import { shoppingAnswer } from './shopping.ts';
import { viewOf } from './view-cards.ts';
import { WORKOUT_COMMANDS, WORKOUT_TOOLS } from './workout-session.ts';

/** One query or command exposed to the assistant (`x-assistant`), as written by `scripts/generate-tools.ts`. */
export interface ToolDefinition {
  readonly name: string;
  readonly service: ServiceSlug;
  /** `proposal`: only shows what the command would save, for the person to review (ADR-0054). */
  readonly kind: 'query' | 'command' | 'proposal';
  readonly operation: string;
  readonly description: string;
  /** Level of the contract; `conditional`: its card decides. A command without it is made right away. */
  readonly confirmation?: 'simple' | 'reinforced' | 'conditional';
  readonly adultsOnly: boolean;
  readonly adminsOnly?: boolean;
  /** Parameters filled by the system, that the model does not see. */
  readonly systemParams: readonly string[];
  /** Parameters that the tool itself decides: one command can be two tools. */
  readonly fixedParams?: Readonly<Record<string, string>>;
  /** The person of the chat is the target when the model says nobody (RN-IA-FERRAMENTAS-005). */
  readonly defaultsToSelf?: boolean;
  /** Parameters that only find what the command is about, for its card: the command does not have them. */
  readonly lookupParams?: readonly string[];
  /** Id the contract asks the client for: one for each proposal, so that the same touch never records twice. */
  readonly newIdParam?: string;
  readonly inputSchema: { readonly type: string; readonly additionalProperties: boolean; readonly properties: object; readonly required: readonly string[] };
}

/** Limit of the contract for a value of a notice. */
const MAX_PARAM = 120;

const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
addFormats.default(ajv);

const problemsOf = ({ errors }: ValidateFunction): string[] => (errors ?? []).map(({ instancePath, message }) => `${instancePath || '/'} ${message ?? 'is invalid'}.`);

const withNotices = (outcome: ToolOutcome, requests: readonly string[] = []): ToolOutcome => {
  if (outcome.state !== 'ok') return outcome;
  const unmet = unmetIn((outcome.result as { readonly result?: unknown }).result);
  const notices = requests.filter((_, index) => unmet.has(index)).map((request) => notApplied(request.slice(0, MAX_PARAM)));
  return notices.length > 0 ? { ...outcome, notices } : outcome;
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

/**
 * What the service would refuse in a question with only one possible meaning. The menu is asked for by the Monday of its
 * week, and the model often gives another day of it, or none for "this week". A refused query is not tried again in the
 * same request (RN-IA-LIMITES-018), so the person read that the service refused the date (DIV-2777).
 */
const ASKED: Readonly<Record<string, (args: Readonly<Record<string, unknown>>, context: ToolContext) => Readonly<Record<string, unknown>>>> = {
  // With both, the service goes by the week; the day stays, because it is what says that one day was asked about.
  GetWeeklyMenu: (args, { today }) => (args.weekStart === undefined && args.date !== undefined ? args : { ...args, weekStart: mondayOf(String(args.weekStart ?? today)) }),
};

const query =
  (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] =>
  async (context, given) => {
    const { caller, conversationId, locale } = context;
    const { service, operation } = definition;
    const args = ASKED[operation]?.(given, context) ?? given;
    const params = { ...targeted(definition, context, args), ...paramsFor(definition, context) };
    const ask = async () => outcomeOf(await services.ask(caller, service, operation, { params, conversationId, locale }));
    if (context.withoutCards) return await ask();
    const onDevice = DEVICE_QUERIES[operation];
    if (onDevice) return await onDevice(context, args, ask);
    if (operation === 'GetShoppingList') return await shoppingAnswer(services, context, ask);
    const outcome = await ask();
    if (outcome.state !== 'ok') return outcome;
    const view = await viewOf(services, context, { operation, params, result: outcome.result });
    return { ...outcome, result: briefOf(operation, outcome.result), ...(view ? { shown: [view] } : {}) };
  };

/** Never sends the command: describes it, for the person to decide with a touch (RN-IA-LIMITES-005). */
const proposal = (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] => {
  const { name, service, operation, confirmation = 'simple' } = definition;
  const describe = CONFIRMATIONS[operation];
  if (!describe) throw new Error(`${operation} has no confirmation card.`);
  return async (context, args) => {
    const chosen = { ...targeted(definition, context, args), ...definition.fixedParams };
    const described = await describe(services, context, chosen);
    if (!('summary' in described)) return outcomeOf(described);
    const { summary, line, record, accepted, requests, mentions } = described;
    // The highest, when a card does not say it.
    const level = confirmation === 'conditional' ? (described.level ?? 'reinforced') : confirmation;
    const body = { ...bodyOf(definition, context, chosen), ...(definition.newIdParam ? { [definition.newIdParam]: randomUUID() } : {}), ...accepted };
    return { state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body, ...(requests ? { requests } : {}) }, line, level, ...(record ? { record } : {}), ...(summary.target ? { target: summary.target } : {}) }, summary: { level, ...summary }, ...(mentions ? { mentions } : {}) } };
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
    if (isRefusal(command) || 'toConfirm' in command) return command;
    const { title, value, record, target } = command;
    return { command, body: { ...(command.body ?? bodyOf(definition, context, args)), ...(definition.newIdParam ? { [definition.newIdParam]: randomUUID() } : {}), ...command.added }, step: { line: fitted(`${textOf(title, context.locale)}: ${value}`), ...(record ? { record } : {}), ...(target ? { target } : {}) } };
  };
  const propose = CONFIRMATIONS[operation] ? proposal(definition, services) : undefined;
  return {
    prepare: async (context, args) => {
      const found = await described(context, args);
      if ('toConfirm' in found) return propose ? propose(context, args) : { state: 'failed' };
      if (isRefusal(found)) return outcomeOf(found);
      const { command, body, step } = found;
      return {
        ...step,
        make: async (idempotencyKey) => {
          const { caller, conversationId } = context;
          const outcome = withNotices(outcomeOf(await services.send(caller, service, operation, { body, conversationId, idempotencyKey })), command.requests);
          if (outcome.state !== 'ok') return outcome;
          const made = outcome.result as { readonly result?: unknown; readonly aggregateId: string };
          const undo = command.undo?.(made.result);
          const { meta, shown } = command.completed?.(made.result) ?? {};
          const card = resultCard(service, meta ? { ...command, result: { ...command.result, meta } } : command, made);
          return { state: 'done', card, ...(command.data === undefined ? {} : { data: command.data }), ...(undo ? { undo } : {}), ...(shown ? { shown } : {}), ...(outcome.notices ? { notices: outcome.notices } : {}) };
        },
      };
    },
    run:
      propose ??
      (async (context, args) => {
        const found = await described(context, args);
        if ('toConfirm' in found) return { state: 'failed' };
        if (isRefusal(found)) return outcomeOf(found);
        const { command, body, step } = found;
        const summary = { level: 'simple', titleKey: command.title, details: [{ labelKey: 'assistant.confirm.label.change', value: fitted(command.value) }], confirmLabelKey: 'assistant.confirm.confirm' } as const;
        return { state: 'to_confirm', draft: { step: { tool: name, command: { service, name: operation, body }, level: 'simple', ...step }, summary } };
      }),
  };
};

/** Checked with the services before the person sees it; the touch saves exactly what is on the card (ADR-0054). */
const proposed = (definition: ToolDefinition, services: ServiceClient): AssistantTool['run'] => {
  const { name, service, operation } = definition;
  const describe = PROPOSALS[operation];
  if (!describe) throw new Error(`${operation} has no proposal card.`);
  return async (context, given) => {
    const found = await reading(services, context, (read) => describe(targeted(definition, context, given), context, read));
    if (isRefusal(found)) return outcomeOf(found);
    const { content, commands, link } = found;
    const { target } = content;
    const toSend = ({ name: command, body, fills }: Pick<(typeof commands)[number], 'name' | 'body' | 'fills'>) => ({ service, name: command, body: { ...body, ...paramsFor(definition, context) }, ...(fills ? { fills } : {}) });
    const steps = commands.map(({ line, undo, ...command }) => ({ tool: name, command: toSend(command), line, level: 'simple' as const, ...(target ? { target } : {}), ...(undo ? { undo: toSend(undo) } : {}) }));
    return { state: 'proposed', proposal: { steps, content, link, asked: given } };
  };
};

const behaviorOf = (definition: ToolDefinition, services: ServiceClient): Pick<AssistantTool, 'run' | 'prepare' | 'change'> => {
  const ofWorkout = WORKOUT_TOOLS[definition.operation];
  if (ofWorkout) return ofWorkout(services);
  if (definition.kind === 'query') return { run: query(definition, services) };
  if (definition.kind === 'proposal') return { change: 'proposal', run: proposed(definition, services) };
  // `conditional` with a result card: what is there decides whether it needs the touch.
  const mayBeDirect = definition.confirmation === 'conditional' && definition.operation in RESULTS;
  return definition.confirmation && !mayBeDirect ? { change: 'confirmed', run: proposal(definition, services) } : { change: 'direct', ...direct(definition, services) };
};

const checked = (tool: Omit<AssistantTool, 'validate'>): AssistantTool => {
  const validate = ajv.compile(tool.inputSchema);
  return { ...tool, validate: (args) => (validate(args) ? [] : problemsOf(validate)), brokenRules: (args) => (validate(args) ? [] : [...new Set((validate.errors ?? []).map(({ schemaPath }) => schemaPath))]) };
};

const toolOf = (definition: ToolDefinition, services: ServiceClient): AssistantTool => {
  const { name, description, inputSchema } = definition;
  return checked({ name, description, inputSchema, ...behaviorOf(definition, services) });
};

/** Commands that create a link to share. */
const INVITES = new Set(['CreateInvite', 'RenewInvite', 'CreateAccountLinkInvite']);

export const createCommandSender = (services: ServiceClient, clock: Clock): CommandSender => ({
  send: async ({ service, name, body, requests }, { caller, member, conversationId, idempotencyKey }) => {
    const now = clock.now();
    const ofWorkout = WORKOUT_COMMANDS[name];
    if (ofWorkout) return ofWorkout(services, { caller, member, conversationId, idempotencyKey, now }, body);
    // The same command deletes the family when nobody else is left, which the card did not say (RN-IA-LIMITES-006).
    if (name === 'LeaveFamily') {
      const card = await leaveFamily(services, { caller, member, locale: 'en-US', conversationId, now, today: localDate(now, caller.timeZone) }, body);
      if (!('summary' in card)) return outcomeOf(card);
    }
    const outcome = withNotices(outcomeOf(await services.send(caller, service as ServiceSlug, name, { body, conversationId, idempotencyKey })), requests);
    if (outcome.state !== 'ok' || !INVITES.has(name)) return outcome;
    return { ...outcome, shown: [shareInviteButton((outcome.result as { result: { inviteId: string } }).result.inviteId)] };
  },
});

export const createToolCatalog = (services: ServiceClient, listMyActions: ListMyActions, definitions: readonly ToolDefinition[] = TOOL_DEFINITIONS): ToolCatalog => {
  const all = definitions.map((definition) => ({ definition, tool: toolOf(definition, services) }));
  /** Without a published contract of a service: for every role. */
  const own = [checked(askToChoose(services)), checked(listMyAssistantActions(listMyActions))];
  const toolsFor = (can: (definition: ToolDefinition) => boolean) => [...all.filter(({ definition }) => can(definition)).map(({ tool }) => tool), ...own];
  const byRole: Readonly<Record<ChatRole, readonly AssistantTool[]>> = {
    admin: toolsFor(() => true),
    member: toolsFor(({ adminsOnly }) => !adminsOnly),
    dependent: toolsFor(({ adultsOnly }) => !adultsOnly),
  };
  const photo = checked(pickPhoto);
  return { version: CATALOG_VERSION, offeredTo: (role: ChatRole, sendsPhotos = false) => (sendsPhotos ? [...byRole[role], photo] : byRole[role]) };
};
