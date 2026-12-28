import { localDate, type ActionDraft, type MemberContext, type PreparedChange, type ToolContext, type ToolOutcome } from '@mfp/api-agente/tools';
import { isOnlyInApp, placeOf, sharePlace } from '../domain/app-places.ts';
import { CONFIRMATION_MS, highest, type Level } from '../domain/confirmation.ts';
import { ToolFailure, confirmationInvalid, invalidArguments, onlyInApp, rateLimited, refused, serviceUnavailable, type AppPlace } from '../domain/failure.ts';
import { pageOf, positionOf } from '../domain/page.ts';
import type { ActionRecord, ActionRecords } from '../ports/action-records.ts';
import type { MemberStore } from '../ports/member-store.ts';
import type { Tool } from '../ports/toolbox.ts';
import { createAdmission, createOnBehalf, type AdmissionDeps, type OnBehalf, type Request } from './admission.ts';
import { fingerprintOf, previewOfChange, previewOfDraft, type Preview } from './preview.ts';

export type Arguments = Readonly<Record<string, unknown>>;

export interface Call extends Request {
  readonly tool: Tool;
  readonly args: Arguments;
}

/** `preview`: nothing changed yet. `done`: the change was made. `result`: the answer of a query. */
export type Answer =
  | { readonly kind: 'result'; readonly data: unknown; readonly nextCursor?: string }
  | { readonly kind: 'preview'; readonly data: Preview & { readonly confirmation_id: string; readonly expiresAt: string } }
  | { readonly kind: 'done'; readonly data: Done };

export interface Done {
  readonly summary: string;
  /** What the app shows of it, and the id of what was created or changed. */
  readonly item?: { readonly title?: unknown; readonly meta?: unknown; readonly id?: string };
  readonly data?: unknown;
  /** What was asked for and could not be met. */
  readonly notMet?: readonly string[];
  /** The rest is of the device, such as sharing an invite: its link never comes here (RN-IA-MCP-005). */
  readonly openInApp?: AppPlace;
}

/** The one of a member, as the contracts have it. What the client sent may be anything. */
const ID = /^[\w-]{1,64}$/;

export type CallTool = (call: Call) => Promise<Answer>;

export interface CallToolDeps extends AdmissionDeps {
  readonly store: MemberStore;
  readonly records: ActionRecords;
  readonly now: () => Date;
  /** In time order: the app lists the actions by it. */
  readonly newId: () => string;
}

/** A change as this channel sees it, whether the assistant would make it at once or show it on a card. */
interface Change {
  readonly preview: Preview;
  readonly level: Level;
  readonly entry: Pick<ActionRecord, 'summary' | 'targetMemberId' | 'targetName'>;
  /** Whose data the preview tells. */
  readonly about: NonNullable<ActionDraft['mentions']>;
  readonly make: (idempotencyKey: string) => Promise<ToolOutcome>;
}

type Refused = Extract<ToolOutcome, { state: 'denied' | 'rejected' | 'not_found' | 'failed' }>;
const isRefused = (outcome: ToolOutcome): outcome is Refused => ['denied', 'rejected', 'not_found', 'failed'].includes(outcome.state);

const entryOf = ({ line, record, target }: Pick<PreparedChange, 'line' | 'record' | 'target'>): Change['entry'] => ({
  summary: record ?? line,
  ...(target ? { targetMemberId: target.memberId, targetName: target.displayName } : {}),
});

const recordedOutcome = ({ state }: ToolOutcome): NonNullable<ActionRecord['outcome']> => (state === 'ok' || state === 'done' ? 'done' : state === 'failed' ? 'failed' : 'declined');

const doneOf = (summary: string, outcome: Extract<ToolOutcome, { state: 'ok' | 'done' }>, appOrigin: string): Done => {
  const { card, notices = [], shown = [] } = outcome;
  const { title, meta, link } = (card ?? {}) as { readonly title?: unknown; readonly meta?: unknown; readonly link?: { readonly entityId?: string } };
  const data = outcome.state === 'done' ? outcome.data : undefined;
  const notMet = notices.flatMap(({ params }) => (params as { readonly detail?: string } | undefined)?.detail ?? []);
  return {
    summary,
    ...(card ? { item: { ...(title ? { title } : {}), ...(meta ? { meta } : {}), ...(link?.entityId ? { id: link.entityId } : {}) } } : {}),
    ...(data === undefined ? {} : { data }),
    ...(notMet.length > 0 ? { notMet } : {}),
    ...(shown.some(({ action }) => action === 'share_invite') ? { openInApp: sharePlace(appOrigin) } : {}),
  };
};

/**
 * Runs one tool for the person. The rules of the data are of the services, with the permissions of the person; what is
 * decided here is of the channel: who gets in, how many times, and what waits for a preview or stays in the app.
 */
export const createCallTool = (deps: CallToolDeps): CallTool => {
  const { toolbox, store, records, appOrigin, now, newId } = deps;
  const admit = createAdmission(deps);
  const onBehalf = createOnBehalf(deps);

  const recorderFor = ({ connection, tool }: Call, member: MemberContext) =>
    (actionId: string, entry: Partial<ActionRecord> & Pick<ActionRecord, 'kind' | 'confirmation'>): Promise<void> =>
      records.write({
        ...entry,
        actionId,
        occurredAt: now().toISOString(),
        userId: connection.personId,
        requestedBy: member.displayName,
        familyId: member.familyId,
        client: { name: connection.clientName },
        tool: tool.name,
      });

  const failureOf = (outcome: Refused, { caller }: Pick<OnBehalf, 'caller'>, sent: boolean): ToolFailure =>
    outcome.state === 'failed' ? serviceUnavailable(sent) : refused(outcome.state, toolbox.refusalOf(caller), outcome.reason);

  const lookUp = async (call: Call, context: ToolContext, args: Arguments, position: number): Promise<Answer> => {
    const { tool } = call;
    const { member } = context;
    const outcome = await tool.run(context, args);
    const memberId = args.memberId ?? (outcome.state === 'ok' ? (outcome.result as { readonly memberId?: unknown } | null)?.memberId : undefined);
    // Data of someone else is on record, whether it was given or refused; without the record, it is not given.
    if (typeof memberId === 'string' && memberId !== member.memberId) await recorderFor(call, member)(newId(), { kind: 'lookup', confirmation: 'none', targetMemberId: memberId, outcome: recordedOutcome(outcome) });
    if (isRefused(outcome)) throw failureOf(outcome, context, false);
    if (outcome.state !== 'ok') throw new Error(`${tool.name}: a query answered ${outcome.state}.`);
    return { kind: 'result', ...(tool.isPagedHere ? pageOf(outcome.result, position) : { data: outcome.result }) };
  };

  const changeOf = async ({ tool }: Call, context: ToolContext, args: Arguments): Promise<Change | Refused> => {
    const found = await (tool.prepare ? tool.prepare(context, args) : tool.run(context, args));
    if ('make' in found) return { preview: previewOfChange(found), level: 'none', entry: entryOf(found), about: found.target ? [found.target] : [], make: found.make };
    if (isRefused(found)) return found;
    if (found.state !== 'to_confirm') throw new Error(`${tool.name}: a change answered ${found.state}.`);
    const { step, mentions = [] } = found.draft;
    return { preview: previewOfDraft(found.draft), level: step.level, entry: entryOf(step), about: [...(step.target ? [step.target] : []), ...mentions], make: (idempotencyKey) => toolbox.send(step.command, { ...context, idempotencyKey }) };
  };

  /** On record before it goes out, and again with what came of it. */
  const make = async (call: Call, context: ToolContext, { preview, entry, make: send }: Change, confirmation: ActionRecord['confirmation'], actionId: string): Promise<Answer> => {
    const record = recorderFor(call, context.member);
    await record(actionId, { ...entry, kind: 'change', confirmation }).catch(() => {
      throw serviceUnavailable(false);
    });
    const outcome = await send(`mcp-${actionId}`);
    // Already made, or refused: without the outcome on record, it stays there as one that went out.
    await record(actionId, { ...entry, kind: 'change', confirmation, outcome: recordedOutcome(outcome) }).catch(() => undefined);
    if (isRefused(outcome)) throw failureOf(outcome, context, true);
    if (outcome.state !== 'ok' && outcome.state !== 'done') throw new Error(`${call.tool.name}: the change answered ${outcome.state}.`);
    return { kind: 'done', data: doneOf(preview.effect, outcome, appOrigin) };
  };

  return async (call) => {
    const { connection, tool } = call;
    const { personId, connectionId } = connection;
    const admitted = await admit(connection);
    const { controls, timeZone } = admitted;
    const wait = await store.takeCall(personId, now());
    if (wait !== undefined) throw rateLimited(wait);

    const required = controls.levels[tool.name];
    /** A change that did not go out is on record as refused (RN-IA-MCP-008): the record says of whom, and not what was sent. */
    const refuse = async (failure: ToolFailure, member: MemberContext, entry: Partial<ActionRecord> = {}): Promise<never> => {
      const { memberId } = call.args;
      const target = typeof memberId === 'string' && ID.test(memberId) && memberId !== member.memberId ? { targetMemberId: memberId } : {};
      await recorderFor(call, member)(newId(), { kind: 'change', confirmation: 'none', outcome: 'declined', ...target, ...entry });
      throw failure;
    };
    const inApp = (): ToolFailure => onlyInApp(placeOf(tool.name, appOrigin));
    if (isOnlyInApp(tool.name) || tool.level === 'reinforced' || (tool.change && required === 'reinforced')) {
      if (!tool.change) throw inApp();
      const { member } = await onBehalf(call, admitted);
      return await refuse(inApp(), member);
    }

    const { confirmation_id: confirmationId, cursor, ...rest } = call.args;
    const args = tool.isPagedHere || cursor === undefined ? rest : { ...rest, cursor };
    const position = tool.isPagedHere ? positionOf(cursor) : 0;
    const problems = [
      ...tool.validate(args),
      ...(position === undefined ? ['/cursor is not one of this tool: use the `nextCursor` of the last answer.'] : []),
      ...(confirmationId === undefined || (tool.change && typeof confirmationId === 'string') ? [] : ['/confirmation_id is the one of a preview of this tool.']),
    ];
    if (problems.length > 0) throw invalidArguments(problems);

    // Until the person confirms, a tool that is known to need it cannot write even by mistake.
    const mayWrite = confirmationId !== undefined || (tool.change === 'direct' && highest('none', required) === 'none');
    const { caller, member } = await onBehalf(call, admitted, mayWrite ? tool.service : undefined);
    const at = now();
    // Without a conversation, the services do not take it for the assistant.
    const context: ToolContext = { caller, member, locale: member.language ?? 'en-US', conversationId: '', now: at, today: localDate(at, timeZone), withoutCards: true };
    if (!tool.change) return await lookUp(call, context, args, position ?? 0);

    const change = await changeOf(call, context, args);
    if ('state' in change) return await refuse(failureOf(change, context, false), member, { outcome: recordedOutcome(change) });
    const level = highest(change.level, required);
    if (level === 'reinforced') return await refuse(inApp(), member, change.entry);

    const fingerprint = fingerprintOf(tool.name, args, change.preview);
    if (typeof confirmationId === 'string') {
      if (!(await store.use({ id: confirmationId, personId, connectionId, fingerprint }, now()))) return await refuse(confirmationInvalid(), member, change.entry);
      await store.countChange(personId, now());
      return await make(call, context, change, 'confirmed', confirmationId);
    }
    if (level === 'none' && (await store.takeFreeChange(personId, now()))) return await make(call, context, change, 'none', newId());

    // The preview tells of other people, even if nobody confirms it: on record as what was looked up, or it is not given.
    for (const { memberId, displayName } of change.about.filter((each) => each.memberId !== member.memberId)) await recorderFor(call, member)(newId(), { kind: 'lookup', confirmation: 'none', targetMemberId: memberId, targetName: displayName, outcome: 'done' });
    const id = newId();
    const expiresAt = new Date(now().getTime() + CONFIRMATION_MS);
    await store.keep({ id, personId, connectionId, fingerprint }, expiresAt);
    return { kind: 'preview', data: { ...change.preview, confirmation_id: id, expiresAt: expiresAt.toISOString() } };
  };
};
