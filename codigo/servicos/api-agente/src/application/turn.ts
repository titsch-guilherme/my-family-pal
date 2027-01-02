import { AnswerText } from '../domain/answer-text.ts';
import type { ChoiceOption } from '../domain/choice.ts';
import { claimsAChange, deniesAChange, refusesAChange, withoutOfBefore } from '../domain/claimed-change.ts';
import type { MessagePart, ViewCard } from '../domain/conversation.ts';
import type { SureTool } from '../domain/logged-set.ts';
import { entryOf, type ActionEntry } from '../domain/action-record.ts';
import { MAX_CHANGES, MAX_DIRECT_CHANGES, UNDO_MS, type ActionDraft, type ProposalDraft } from '../domain/pending-action.ts';
import type { TurnLimit, TurnLimits } from '../domain/limits.ts';
import { createdBefore, onlyToDelete, renames, wasMade, type Made } from '../domain/made-before.ts';
import { Opening, withoutThoughts } from '../domain/english-lead.ts';
import { NOTICES, type NoticePart } from '../domain/notices.ts';
import { asksToRenameMember, isNewNameIn, isOnlyForAdmin, memberToRename, membersIn, refusesByRole, type NamedMember } from '../domain/role-refusal.ts';
import type { Emit } from '../domain/stream-event.ts';
import { ANY_TOOL, ModelError, type LanguageModel, type ModelBlock, type ModelEvent, type ModelMessage, type ModelRequest, type TokenUsage, type ToolAnswer, type ToolCall } from '../ports/language-model.ts';
import type { AssistantTool, PreparedChange, ToolContext, ToolOutcome } from '../ports/tools.ts';
import type { TurnLog } from '../ports/turn-log.ts';
import { recordedOutcome, type ActionRecorder } from './action-recorder.ts';
import { CARD_ASKS, CHANGE_ASKED, DELETE_IT, NOTHING_NEW, NOT_APPLIED, RENAME_IT, ROLE_ASKED, UNBACKED, SAY_WHAT_IS_SO, WRITE_AGAIN, WRITE_IN } from './prompt.ts';

/** Longest result of a tool handed to the model: a few thousand tokens. */
const MAX_RESULT_CHARS = 20_000;
/** Rules of the contract that one refused call puts on record. */
const MAX_RULES = 5;

/** Rough size of a photo in tokens, for the same calls. */
const PHOTO_TOKENS = 1_600;

/** Rough size of a token, for the calls that end without the count of the provider. */
const CHARS_PER_TOKEN = 4;

/** Cards of data in one answer. More than that is a comparison, which the text makes better. */
const MAX_VIEWS = 3;

/** Times the model is asked to write its answer again, when it only thought. The second try often only thinks too. */
const MAX_WRITTEN_AGAIN = 2;

export interface TurnInput {
  readonly messageId: string;
  readonly instructions: string;
  readonly context: string;
  readonly history: readonly ModelMessage[];
  readonly tools: readonly AssistantTool[];
  readonly toolContext: ToolContext;
  /** What was changed before in this conversation, when the request of now does not ask for anything to be done: none of it is made again. */
  readonly closed: readonly Made[];
  /** What was made before, when the request of now is only to change something: none of it is created again (DIV-2836). */
  readonly toChange?: readonly Made[];
  /** The request of now is only to change something: it ends with the change, or with what is missing for it (DIV-2872). */
  readonly wantsChange?: boolean;
  /** What is being made is a composite food, and not a recipe (DIV-2870). */
  readonly isComposite?: boolean;
  /** The person only asks about what was done: there is nothing to do. */
  readonly wantsToKnow?: boolean;
  /** And it is about the change of the last answer, which still stands: saying that it was made is true (DIV-2871). */
  readonly isOfLast?: boolean;
  /** What the last answer changed was not applied by the phone, or was undone: saying that it was made is false (DIV-2834). */
  readonly isLastOff?: boolean;
  /** What the person wrote, to know by its name what they want to delete (DIV-2877). */
  readonly request?: string;
  /** The person asked to delete something: the card asks whether they are sure, and never the text (DIV-2837). */
  readonly toDelete?: boolean;
  /** The person wrote in English, or asked for it, so the answer may be in it, whatever the language of the app. */
  readonly inEnglish?: boolean;
  /** The tool that the request surely asks for: the answer starts with it (DIV-2818). */
  readonly mustUse?: SureTool | undefined;
  /** Aborted when the person touches "Parar". */
  readonly stopped: AbortSignal;
}

export interface TurnDeps {
  readonly model: LanguageModel;
  readonly limits: TurnLimits;
  readonly emit: Emit;
  readonly log: TurnLog;
  readonly records: ActionRecorder;
}

export interface TurnResult {
  readonly outcome: { readonly state: 'complete'; readonly drafts?: readonly ActionDraft[]; readonly proposal?: ProposalDraft; readonly choice?: readonly ChoiceOption[] } | { readonly state: 'interrupted' } | { readonly state: 'failed'; readonly notice: NoticePart; readonly filtered?: true };
  readonly parts: readonly MessagePart[];
  /** What was changed without confirmation, the buttons to go on from there and the data that answers the request. */
  readonly cards: readonly MessagePart[];
  /** Something was changed, with a card or without one. */
  readonly changed: boolean;
  readonly made: readonly Made[];
  readonly usage: TokenUsage;
  readonly modelCalls: number;
  readonly toolCalls: number;
}

/** Ends the request from wherever it is. */
class TurnEnd extends Error {
  readonly outcome: TurnResult['outcome'];

  constructor(outcome: TurnResult['outcome']) {
    super('turn ended');
    this.outcome = outcome;
  }
}

const tokensOf = (value: unknown): number => Math.ceil(JSON.stringify(value, (key, inner: unknown) => (key === 'photo' ? undefined : inner)).length / CHARS_PER_TOKEN);

/** Of an answer that never said what it cost. What goes to the cache is told apart, as the provider does (DEC-2532). */
const estimatedInput = ({ instructions, tools, context, messages }: ModelRequest): { readonly input: number; readonly cacheWrite: number } => {
  const photos = messages.filter((message) => message.role === 'user' && message.photo).length;
  return { input: tokensOf([context, messages]) + photos * PHOTO_TOKENS, cacheWrite: tokensOf([instructions, tools]) };
};

const failed = (notice: NoticePart): TurnEnd => new TurnEnd({ state: 'failed', notice });

/** Same arguments in another order are the same call. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner) ? Object.fromEntries(Object.entries(inner).toSorted(([a], [b]) => (a < b ? -1 : 1))) : inner,
  ) ?? '';

const PROBLEMS: Readonly<Record<Exclude<ToolOutcome['state'], 'ok' | 'done' | 'failed' | 'to_confirm' | 'proposed' | 'to_choose'>, string>> = {
  denied: 'The person has no permission for this. Tell them; do not try another way.',
  rejected: 'The service refused this. Explain why, or ask for what is missing.',
  not_found: 'Not found. Tell the person, or ask which one they mean.',
};

const viewOf = (outcome: ToolOutcome | string): ViewCard | undefined => (typeof outcome !== 'string' && outcome.state === 'ok' ? outcome.shown?.find((part): part is ViewCard => part.type === 'view_card') : undefined);

/** Tells the model what the person will see, so that the text does not say it again (RN-IA-CONVERSA-021). */
const shownOf = ({ kind, title, subtitle, stats }: ViewCard): string =>
  `"card":${JSON.stringify({ kind, title, subtitle, stats, message: 'The app shows this data in a card below your answer. Do not list it again: answer in one or two sentences with what the card does not say.' })}`;

const answerOf = (callId: string, outcome: ToolOutcome, view?: ViewCard): ToolAnswer => {
  if (outcome.state === 'ok') {
    const data = JSON.stringify(outcome.result) ?? 'null';
    const lookedUp = data.length > MAX_RESULT_CHARS ? `"truncated":true,"data":${JSON.stringify(data.slice(0, MAX_RESULT_CHARS))}` : `"data":${data}`;
    const content = `{${lookedUp}${view ? `,${shownOf(view)}` : ''}}`;
    return { callId, failed: false, content };
  }
  if (outcome.state === 'done') {
    const { notices = [], shown, card, data } = outcome;
    const button = shown ? ' The card has a button: nothing was sent, only the touch of the person shares it.' : '';
    const made = card ? `Made. The app shows a card with it.${button}` : 'Made. The app shows no card: tell the person.';
    const message = notices.length > 0 ? 'Made, except for what could not be met. The app shows a card with it and says what was left out: do not say that it was applied.' : made;
    return { callId, failed: false, content: JSON.stringify({ done: true, message, ...(data === undefined ? {} : { data }), ...(notices.length > 0 ? { notMet: notices.map(({ params }) => params) } : {}) }) };
  }
  // Only when something else in the round failed: otherwise the card ends the request, for the person to decide.
  if (outcome.state === 'to_confirm') return { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: 'No card yet, because another call failed. Solve that one with the person, or propose the others again together.' }) };
  if (outcome.state === 'proposed') return { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: 'No card: a proposal goes alone, one at a time. Solve what failed, or propose only one now and leave the rest for after the person decides.' }) };
  if (outcome.state === 'to_choose') return { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: 'No buttons yet: write the question in the same step, and use no other tool that changes something or asks.' }) };
  const why = outcome.reason ?? (outcome.code ? `The service answered with the code "${outcome.code}".` : undefined);
  const problem = outcome.state === 'failed' ? 'The service did not answer.' : [why, PROBLEMS[outcome.state]].filter(Boolean).join(' ');
  return { callId, failed: true, content: JSON.stringify({ error: outcome.state, message: problem }) };
};

/** Answers a change that nobody asked for (DIV-2814). Nothing failed: what the person wants is there. */
const ALREADY_MADE: ToolOutcome = {
  state: 'ok',
  result: { alreadyDone: true, message: 'Not done again: you already did this same thing earlier in this conversation, and the last message of the person does not ask for another. Tell them that it is already done. If they may want another one, ask.' },
};

const LOGS_SET = 'log_workout_set';

/** How many sets of the exercise on the panel are surely logged. The panel is on the first set to do. */
const loggedOn = (panel: ToolContext['workout']): number => (!panel ? 0 : panel.setDone ? panel.setCount : panel.setIndex);

/** Told only that it was done, the model said that the next set was logged, and it was not (DIV-2873). */
const alreadyMade = (tool: string, panel: ToolContext['workout']): ToolOutcome => {
  if (tool !== LOGS_SET || !panel || panel.setIndex === 0 || panel.setDone || (panel.setDone === undefined && panel.setIndex === panel.setCount - 1)) return ALREADY_MADE;
  const message = `Nothing was logged now: the last message does not say what was done in another set. Of this exercise, set ${panel.setIndex} is the last one logged, and set ${panel.setIndex + 1} is not logged. Say so, and ask what the person did: a correction of set ${panel.setIndex}, or one more set.`;
  return { state: 'ok', result: { done: false, message } };
};

/** The same, when the phone did not apply it or the person undid it (DIV-2816): logged again on its own, it could count twice what was logged on the panel. */
const NOT_ON_PHONE: ToolOutcome = {
  state: 'ok',
  result: { done: false, message: 'Not sent again: it was not applied then, or the person undid it, and their last message does not ask for it. Tell them that it is not logged, and ask whether they want it.' },
};

/** Created again, it would be there twice, and the old one would stay as it was. */
const alreadyThere = ({ tool, id }: Made, update: string): ToolOutcome => ({
  state: 'ok',
  result: { done: false, id, message: `Nothing was changed yet: ${tool} already made it, and the person asks to change it. Use ${update} now with this id, and not another ${tool}.` },
});

/** The card of a recipe would save another kind of thing (DIV-2870). */
const NOT_A_RECIPE: ToolOutcome = {
  state: 'ok',
  result: { done: false, message: 'No card: the person asked for a composite food, and this tool makes a recipe. Use create_composite_food now with the same name, servings and ingredients.' },
};

/** With the thing found, buttons would ask in place of the card (DIV-2877). */
const NOTHING_TO_CHOOSE = 'Not executed. There is nothing to choose: only one thing found has the name the person said.';

/** Each update sends the whole thing as it was before the round: of two at once, the second undoes the first. */
const ONE_UPDATE = 'Not executed. Another call of this same step already changes this one, and the two would undo each other. If the other one was made, use this tool again with only what is still missing; if it was not, send all of it in one call.';

/** The two tools that change the name of a member: the list has the id. */
const LISTS_MEMBERS = 'list_family_members';
const RENAMES_MEMBER = 'update_member_name';
const LIST_FIRST = 'Not executed. The id of the member is in the list that comes with this answer: use this tool again with it.';
/** Times the change of a name is required of the model: the first can come without what the tool needs. */
const MAX_RENAMES = 2;

/** What an update changes, by the name its identifier has: "update_workout" takes a "workoutId". */
const updatedBy = (tool: string, input: unknown): string | undefined => {
  const id = tool.startsWith('update_') && isRecord(input) ? input[`${tool.slice('update_'.length).replace(/_(\w)/g, (_all, letter: string) => letter.toUpperCase())}Id`] : undefined;
  return typeof id === 'string' ? `${tool} ${id}` : undefined;
};

const AGREES = /^[^\p{L}]*(sim|yes|pronto|feito|done|ok|certo|claro)(?!\p{L})/iu;

/** Something with an identifier came: there is what to delete, or to choose from. */
const foundSomething = (outcome: ToolOutcome | string): boolean => typeof outcome !== 'string' && outcome.state === 'ok' && /"\w*[iI]d":"/.test(JSON.stringify(outcome.result) ?? '');

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** What the model filled in and the message does not say stays out, as if it had never been written. */
const keeping = (blocks: readonly ModelBlock[], { tool, keeps }: SureTool): readonly ModelBlock[] =>
  blocks.map((block) => (block.type === 'tool_call' && block.name === tool && isRecord(block.input) ? { ...block, input: Object.fromEntries(Object.entries(block.input).filter(([name]) => keeps.includes(name))) } : block));

/** To send back. The provider refuses an answer that is only reasoning. */
const answered = (blocks: readonly ModelBlock[]): readonly ModelMessage[] => (blocks.some(({ type }) => type !== 'opaque') ? [{ role: 'assistant', blocks }] : []);

const SUCCESSES: ReadonlyArray<ToolOutcome['state']> = ['ok', 'done', 'to_confirm', 'proposed', 'to_choose'];

/** What one request already did: decides, for each call the model proposes, whether it goes out (ADR-0063 §3). */
class ToolGate {
  readonly #tools: ReadonlyMap<string, AssistantTool>;
  readonly #context: ToolContext;
  readonly #before: readonly Made[];
  readonly #toChange: readonly Made[];
  readonly #isComposite: boolean;
  readonly #log: TurnLog;
  readonly #records: ActionRecorder;
  /** Times the model can correct a proposal that did not pass (ADR-0054 §2). */
  readonly #corrections: number;
  readonly #answered = new Map<string, Promise<ToolOutcome>>();
  readonly #closed = new Set<string>();
  /** Used with an identifier that nothing has: the right one may still be looked up. */
  readonly #notFound = new Set<string>();
  #repeats = 0;
  #invalidRounds = 0;
  #badProposals = 0;
  /** Shown by a tool but not executed: asking for them again is what the model was told to do. */
  readonly #proposed = new Set<string>();
  /** Changes asked for so far, with or without confirmation (RN-IA-LIMITES-013). */
  #changes = 0;
  /** What the queries brought, to find in it what the person said by its name. */
  readonly #found: unknown[] = [];
  readonly #toDelete: string | undefined;
  readonly #request: string;
  /** Something was already made: starting a workout leaves no card. */
  changed = false;
  /** The tools that changed something, with what they got. */
  readonly made: Made[] = [];
  /** The same, of what this round only proposed. */
  #onCard: Made[] = [];
  /** What was changed, and why something was not, in order, with the buttons to go on from there. */
  readonly cards: MessagePart[] = [];
  /** Data looked up for the answer. */
  views: readonly ViewCard[] = [];
  /** Keys of the queries answered since the last change. */
  readonly #lookedUp = new Set<string>();
  readonly #made = new Set<ToolOutcome | string>();

  constructor({ tools, toolContext, closed, toChange = [], isComposite = false, toDelete, request }: Pick<TurnInput, 'tools' | 'toolContext' | 'closed' | 'toChange' | 'isComposite' | 'toDelete' | 'request'>, { log, records, limits: { corrections } }: TurnDeps) {
    this.#tools = new Map(tools.map((tool) => [tool.name, tool]));
    this.#context = toolContext;
    this.#before = closed;
    this.#toChange = toChange;
    this.#isComposite = isComposite;
    this.#toDelete = toDelete ? request : undefined;
    this.#request = request ?? '';
    this.#log = log;
    this.#records = records;
    this.#corrections = corrections;
  }

  /** The name of the only thing found that the person asked to delete. */
  get onlyToDelete(): string | undefined {
    return this.#toDelete === undefined ? undefined : onlyToDelete(this.#toDelete, this.#found);
  }

  /** The only member found whose name the person asks to change. */
  get memberToRename(): NamedMember | undefined {
    return memberToRename(this.#request, this.#found);
  }

  #isMemberFound(input: unknown): boolean {
    return this.#found.flatMap(membersIn).some(({ memberId }) => memberId === (input as { memberId?: unknown } | null)?.memberId);
  }

  /**
   * With an id that no member found has, the service would refuse who can change it: the id is the one of whom the person
   * named (DIV-2879). Only with the new name they gave to that one: of two changes in a request, the other is not about them.
   */
  #ofMember(call: ToolCall): ToolCall {
    if (call.name !== RENAMES_MEMBER || typeof call.input !== 'object' || call.input === null || this.#isMemberFound(call.input)) return call;
    const { memberId } = this.memberToRename ?? {};
    const { displayName } = call.input as { displayName?: unknown };
    return memberId === undefined || (typeof displayName === 'string' && !isNewNameIn(this.#request, displayName)) ? call : { ...call, input: { ...call.input, memberId } };
  }

  /** Asked for together with the list that has the id: refused by the service, the change could not be asked for again. */
  #isBeforeList(call: ToolCall, calls: readonly ToolCall[]): boolean {
    return call.name === RENAMES_MEMBER && this.#context.member.role !== 'admin' && asksToRenameMember(this.#request) && calls.some(({ name }) => name === LISTS_MEMBERS) && !this.#isMemberFound(call.input);
  }

  #wasMade(before: readonly Made[], tool: string, input: unknown): boolean {
    return wasMade(before, tool, input, { memberId: this.#context.member.memberId, date: this.#context.today });
  }

  /** What exists and would be there twice, with the tool that changes it. */
  #alreadyThere({ name, change }: AssistantTool, input: unknown): ToolOutcome | undefined {
    const there = change ? createdBefore(this.#toChange, name, input, { memberId: this.#context.member.memberId }) : undefined;
    const update = name.replace(/^(create|propose)_/, 'update_');
    return there && this.#tools.has(update) ? alreadyThere(there, update) : undefined;
  }

  /** Answers to one round of calls, in order, or the limit that ends the request. Queries of a round run together. */
  async run(calls: readonly ToolCall[]): Promise<{ readonly answers: readonly ToolAnswer[]; readonly unavailable: boolean; readonly broken: boolean; readonly refused: boolean; readonly found: boolean; readonly drafts: readonly ActionDraft[]; readonly proposals: readonly ProposalDraft[]; readonly choices: ReadonlyArray<readonly ChoiceOption[]> } | { readonly cut: TurnLimit; readonly tool: string }> {
    const pending: Array<Promise<ToolOutcome> | string> = [];
    this.#onCard = [];
    let invalid: string | undefined;
    // The whole round is decided before anything goes out: a round that ends the request calls no service.
    const accepted: Array<() => void> = [];
    const updated = new Set<string>();
    for (const call of calls.map((each) => this.#ofMember(each))) {
      const tool = this.#tools.get(call.name);
      const key = `${call.name} ${canonical(call.input)}`;
      const problems = tool ? tool.validate(call.input) : ['This tool does not exist.'];
      const previous = this.#answered.get(key);
      const there = tool && problems.length === 0 ? this.#alreadyThere(tool, call.input) : undefined;
      const broken = problems.length > 0 ? (tool?.brokenRules?.(call.input) ?? []).slice(0, MAX_RULES).join(' ') : '';
      // Before its arguments: one button alone breaks the contract, and is not a second chance lost (DIV-2877).
      if (tool?.name === 'ask_to_choose' && this.onlyToDelete !== undefined) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'nothing_to_choose', ...(broken ? { rules: broken } : {}) });
        pending.push(NOTHING_TO_CHOOSE);
      } else if (!tool || problems.length > 0) {
        this.#log.record('tool.blocked', { tool: tool?.name ?? 'unknown', reason: tool ? 'invalid_args' : 'not_offered', ...(broken ? { rules: broken } : {}) });
        if (tool?.change === 'proposal') this.#badProposals += 1;
        else invalid = tool?.name ?? 'unknown';
        pending.push(`Not executed. ${problems.join(' ')}`);
      } else if (tool.change && this.#wasMade(this.#before, tool.name, call.input)) {
        this.#log.record('tool.repeated', { tool: tool.name, reason: 'made_before' });
        pending.push(Promise.resolve(this.#wasMade(this.#before.filter(({ offPhone }) => !offPhone), tool.name, call.input) ? alreadyMade(tool.name, this.#context.workout) : NOT_ON_PHONE));
      } else if (this.#isComposite && tool.name === 'propose_recipe' && this.#tools.has('create_composite_food')) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'composite_asked' });
        pending.push(Promise.resolve(NOT_A_RECIPE));
      } else if (there) {
        this.#log.record('tool.repeated', { tool: tool.name, reason: 'created_before' });
        pending.push(Promise.resolve(there));
      } else if (previous) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'repeated' });
        // A change proposed again was not executed before: it goes in the card of this round.
        if (tool.change !== 'confirmed' && !this.#proposed.has(key)) this.#repeats += 1;
        if (this.#repeats > 1) return { cut: 'repeatedCall', tool: tool.name };
        pending.push(previous);
      } else if (this.#isBeforeList(call, calls)) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'before_list' });
        pending.push(LIST_FIRST);
      } else if (this.#closed.has(tool.name)) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'refused_before' });
        pending.push('Not executed. This tool was already refused in this request.');
      } else if (tool.change && updated.has(updatedBy(tool.name, call.input) ?? '')) {
        this.#log.record('tool.blocked', { tool: tool.name, reason: 'same_update' });
        pending.push(ONE_UPDATE);
      } else {
        const update = updatedBy(tool.name, call.input);
        if (update) updated.add(update);
        const { promise, resolve } = Promise.withResolvers<ToolOutcome>();
        this.#answered.set(key, promise);
        if (tool.change) this.#changes += 1;
        else this.#lookedUp.add(key);
        accepted.push(() => resolve(this.#execute(tool, call.input as Record<string, unknown>, key)));
        pending.push(promise);
      }
    }
    if (this.#badProposals > this.#corrections) return this.#cutProposal(calls);
    if (invalid) {
      this.#invalidRounds += 1;
      if (this.#invalidRounds > 1) return { cut: 'invalidCall', tool: invalid };
    }
    for (const go of accepted) go();

    const outcomes = await Promise.all(pending);
    if (this.#badProposals > this.#corrections) return this.#cutProposal(calls);
    const shown = this.#show(outcomes);
    return {
      // The same change twice in a round is one.
      drafts: [...new Set(outcomes)].flatMap((outcome) => (typeof outcome !== 'string' && outcome.state === 'to_confirm' ? [outcome.draft] : [])),
      proposals: [...new Set(outcomes)].flatMap((outcome) => (typeof outcome !== 'string' && outcome.state === 'proposed' ? [outcome.proposal] : [])),
      choices: [...new Set(outcomes)].flatMap((outcome) => (typeof outcome !== 'string' && outcome.state === 'to_choose' ? [outcome.options] : [])),
      broken: outcomes.some((outcome) => typeof outcome === 'string' || !SUCCESSES.includes(outcome.state)),
      // The service said no, and asking again changes nothing.
      refused: outcomes.some((outcome) => typeof outcome !== 'string' && (outcome.state === 'denied' || outcome.state === 'rejected')),
      found: outcomes.some(foundSomething),
      unavailable: outcomes.some((outcome) => typeof outcome !== 'string' && outcome.state === 'failed'),
      answers: outcomes.map((outcome, index) => {
        const callId = (calls[index] as ToolCall).id;
        return typeof outcome === 'string' ? { callId, failed: true, content: JSON.stringify({ error: 'not_executed', message: outcome }) } : answerOf(callId, outcome, shown.get(outcome));
      }),
    };
  }

  /**
   * The cards that this round adds to the answer. What was looked up before a change is no longer how things are: it has
   * no card, and the same question goes out to the service again instead of getting the old answer (DEC-1541).
   */
  #show(outcomes: ReadonlyArray<ToolOutcome | string>): ReadonlyMap<ToolOutcome | string, ViewCard> {
    const made = outcomes.filter((outcome) => typeof outcome !== 'string' && outcome.state === 'done' && !this.#made.has(outcome));
    if (made.length > 0) {
      for (const outcome of made) this.#made.add(outcome);
      for (const key of this.#lookedUp) this.#answered.delete(key);
      this.#lookedUp.clear();
      this.views = [];
      return new Map();
    }
    const found = new Map<ToolOutcome | string, ViewCard>();
    for (const outcome of outcomes) {
      const view = viewOf(outcome);
      if (view) found.set(outcome, view);
    }
    const views = [...new Map([...this.views, ...found.values()].map((view) => [canonical(view), view])).values()];
    if (views.length > MAX_VIEWS) return new Map();
    this.views = views;
    return found;
  }

  get onCard(): readonly Made[] {
    return this.#onCard;
  }

  #cutProposal(calls: readonly ToolCall[]): { readonly cut: TurnLimit; readonly tool: string } {
    return { cut: 'proposalCorrections', tool: calls.find(({ name }) => this.#tools.get(name)?.change === 'proposal')?.name ?? 'unknown' };
  }

  /** A change made right away. On record before it goes out: one that cannot be recorded is not made (RN-IA-LIMITES-010). */
  async #change(tool: AssistantTool, args: Readonly<Record<string, unknown>>, { line, record, target, make }: PreparedChange): Promise<ToolOutcome> {
    const actionId = this.#records.newId();
    const entry = entryOf({ tool: tool.name, line, ...(record ? { record } : {}), ...(target ? { target } : {}) });
    if (!(await this.#record(actionId, entry))) return { state: 'failed' };
    const outcome = await make(`agent-${actionId}`);
    if (outcome.state === 'done') {
      this.changed = true;
      this.made.push({ tool: tool.name, args, actionId });
    }
    const undo = outcome.state === 'done' && outcome.undo ? { command: outcome.undo, until: new Date(this.#records.now().getTime() + UNDO_MS).toISOString() } : undefined;
    // Already made, or refused: without the outcome on record, it stays there as one that went out.
    const recorded = await this.#record(actionId, { ...entry, outcome: recordedOutcome(outcome.state), ...(undo ? { undo } : {}) });
    if (outcome.state === 'done' && outcome.card) this.cards.push(outcome.card.type === 'result_card' ? { ...outcome.card, actionId, ...(undo && recorded ? { undo: { state: 'available', until: undo.until } } : {}) } : outcome.card);
    if (outcome.state === 'done') this.cards.push(...(outcome.shown ?? []));
    return outcome;
  }

  /** A query, or a change to be confirmed. On record: data of someone else, and a change refused before its card. */
  async #asked(tool: AssistantTool, args: Readonly<Record<string, unknown>>, outcome: ToolOutcome): Promise<ToolOutcome> {
    if (outcome.state === 'to_confirm' || outcome.state === 'proposed') return outcome;
    // It goes back to the model to be corrected: nobody tried to change anything yet.
    if (tool.change === 'proposal' && outcome.state !== 'denied') return outcome;
    const memberId = args.memberId ?? (outcome.state === 'ok' ? (outcome.result as { memberId?: unknown } | null)?.memberId : undefined);
    const ofSomeoneElse = typeof memberId === 'string' && memberId !== this.#context.member.memberId;
    if (!tool.change && !ofSomeoneElse) return outcome;
    const recorded = await this.#record(this.#records.newId(), {
      kind: tool.change ? 'change' : 'lookup',
      tool: tool.name,
      confirmation: 'none',
      ...(ofSomeoneElse ? { targetMemberId: memberId } : {}),
      outcome: recordedOutcome(outcome.state),
    });
    return recorded || outcome.state !== 'ok' ? outcome : { state: 'failed' };
  }

  async #record(actionId: string, entry: ActionEntry): Promise<boolean> {
    try {
      await this.#records.write(actionId, entry);
      return true;
    } catch (error) {
      this.#log.error(error);
      return false;
    }
  }

  async #execute(tool: AssistantTool, args: Readonly<Record<string, unknown>>, callKey: string): Promise<ToolOutcome> {
    const startedAt = Date.now();
    const isAlone = this.#changes <= MAX_DIRECT_CHANGES;
    const answer = await (tool.prepare && isAlone ? tool.prepare(this.#context, args) : tool.run(this.#context, args));
    const outcome = 'make' in answer ? await this.#change(tool, args, answer) : await this.#asked(tool, args, answer);
    if (outcome.state === 'ok' && !tool.change) this.#found.push(outcome.result);
    if (outcome.state === 'ok') this.cards.push(...(outcome.shown ?? []).filter(({ type }) => type !== 'view_card'));
    if (outcome.state === 'to_confirm' || outcome.state === 'proposed' || outcome.state === 'to_choose') this.#proposed.add(callKey);
    if (outcome.state === 'to_confirm' || outcome.state === 'proposed') this.#onCard.push({ tool: tool.name, args, onCard: true });
    if ('notices' in outcome && outcome.notices) this.cards.push(...outcome.notices);
    const canCorrect = tool.change === 'proposal' && (outcome.state === 'rejected' || outcome.state === 'not_found');
    if (canCorrect) this.#badProposals += 1;
    // With the wrong identifier, the right one is still to be tried. Once: in dev, a workout was not renamed for that (DIV-2955).
    else if (outcome.state === 'not_found' && (this.onlyToDelete !== undefined || !this.#notFound.has(tool.name))) this.#notFound.add(tool.name);
    else if (!SUCCESSES.includes(outcome.state)) this.#closed.add(tool.name);
    this.#log.record('tool.finished', { tool: tool.name, outcome: outcome.state, duration_ms: Date.now() - startedAt });
    return outcome;
  }
}

/**
 * The loop of the agent (ADR-0052): the model proposes, the gate decides and executes, until there is an answer or a
 * limit of ADR-0063 ends the request. It never throws: whatever happens becomes an outcome the person can read.
 */
export const runTurn = async (deps: TurnDeps, input: TurnInput): Promise<TurnResult> => {
  const { model, limits, emit, log } = deps;
  const { messageId, stopped } = input;
  const deadline = AbortSignal.timeout(limits.durationMs);
  const signal = AbortSignal.any([stopped, deadline]);
  const gate = new ToolGate(input, deps);
  const changing = new Set(input.tools.filter(({ change }) => change).map(({ name }) => name));
  const offered = new Set(input.tools.map(({ name }) => name));
  /** The ones that change something without asking: the others only prepare what the person confirms. */
  const saving = new Set(input.tools.filter(({ change }) => change === 'direct').map(({ name }) => name));
  /** Not the recipe that is refused because a composite food was asked for: its sentence would announce the wrong card (DIV-2870). */
  const proposing = new Set(input.tools.filter(({ name, change }) => change === 'proposal' && !(input.isComposite && name === 'propose_recipe')).map(({ name }) => name));
  const text = new AnswerText();
  let opening = new Opening(false);
  const messages: ModelMessage[] = [...input.history];
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, reasoning: 0 };
  let modelCalls = 0;
  let toolCalls = 0;
  // The model writes before it deletes, even when told not to, and the content filter takes it for misconduct: starting with a tool, there is nothing to take (PQ-2810).
  let mustUse = input.tools.find(({ name }) => name === input.mustUse?.tool)?.name ?? (input.toDelete && input.tools.length > 0 ? ANY_TOOL : undefined);
  // Whether this person may change that name is for the tool to say: looked up first, the model has no refusal to make up (DIV-2879).
  const isMemberRename = input.toolContext.member.role !== 'admin' && offered.has(LISTS_MEMBERS) && offered.has(RENAMES_MEMBER) && asksToRenameMember(input.request ?? '');
  if (isMemberRename) mustUse ??= LISTS_MEMBERS;
  let renamings = 0;

  const cut = (limit: TurnLimit, tool?: string): TurnEnd => {
    log.record('turn.limited', { limit, ...(tool ? { tool } : {}), model_calls: modelCalls, tool_calls: toolCalls });
    return failed(limit === 'proposalCorrections' ? NOTICES.proposalAttempts : NOTICES.attempts);
  };

  const checkSignals = (): void => {
    if (stopped.aborted) {
      // It arrived, and it is kept (RF-IA-CONVERSA-011).
      // Reminded, what it had written stands, but not what says that it was done: nothing was.
      tell(!isReminded || triedToChange ? opening.close() : claimsAChange(aside, toolCalls > 0) ? '' : aside);
      throw new TurnEnd({ state: 'interrupted' });
    }
    if (deadline.aborted) throw cut('durationMs');
  };

  /** One answer of the model. The second attempt only happens while the person has not seen any text of the first. [silent]: its text is not for the person. */
  const ask = async (silent = false): Promise<Extract<ModelEvent, { type: 'end' }>> => {
    const request: ModelRequest = {
      instructions: input.instructions,
      context: input.context,
      tools: input.tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
      messages,
      maxOutputTokens: limits.outputTokensPerCall,
      ...(mustUse ? { mustUse } : {}),
    };
    for (let attempt = 1; ; attempt += 1) {
      opening = new Opening(input.toolContext.locale === 'pt-BR' && !input.inEnglish);
      checkSignals();
      if (modelCalls >= limits.modelCalls) throw cut('modelCalls');
      modelCalls += 1;
      let received = 0;
      try {
        for await (const event of model.stream(request, signal)) {
          if (event.type === 'end') {
            usage.input += event.usage.input;
            usage.output += event.usage.output;
            usage.cacheRead += event.usage.cacheRead;
            usage.cacheWrite += event.usage.cacheWrite;
            usage.reasoning += event.usage.reasoning ?? 0;
            checkSignals();
            return event;
          }
          // Counted below, like any call cut halfway.
          if (stopped.aborted) throw new ModelError(false);
          if (event.type === 'tool') {
            // The sentence of a proposal is for the person, and a whole plan takes seconds to be written (DIV-2878). Corrected, it was already said.
            if (!silent && proposing.has(event.name) && !triedToChange) tell(opening.close());
            continue;
          }
          received += event.delta.length;
          if (!silent) for (const delta of text.add(opening.add(event.delta))) emit({ type: 'text.delta', messageId, ...delta });
        }
        throw new ModelError(true);
      } catch (error) {
        if (error instanceof TurnEnd) throw error;
        // Stopping or failing halfway still costs, so it still counts.
        const written = received + (error instanceof ModelError ? error.withheld : 0);
        if (signal.aborted || written > 0) {
          const { input, cacheWrite } = estimatedInput(request);
          usage.input += input;
          usage.cacheWrite += cacheWrite;
          usage.output += Math.ceil(written / CHARS_PER_TOKEN);
        }
        checkSignals();
        if (!(error instanceof ModelError)) throw error;
        if (error.temporary && received === 0 && attempt <= limits.transientRetries) continue;
        log.record('turn.failed', { reason: 'model_unavailable', temporary: error.temporary, error_type: error.cause instanceof Error ? error.cause.name : 'none' });
        throw failed(NOTICES.unavailable);
      }
    }
  };

  /** What waits for the person, when the round proposed something and nothing in it failed. */
  const useTools = async (calls: readonly ToolCall[], said: boolean): Promise<{ readonly drafts: readonly ActionDraft[] } | { readonly proposal: ProposalDraft } | { readonly choice: readonly ChoiceOption[] } | undefined> => {
    // A list of changes counts as one call: it becomes one card, or has at most 5 that need none.
    const isBatch = calls.length <= MAX_CHANGES && calls.every(({ name }) => changing.has(name));
    const counted = isBatch ? 1 : calls.length;
    if (toolCalls + counted > limits.toolCalls) throw cut('toolCalls');
    if (modelCalls >= limits.modelCalls) throw cut('modelCalls');
    // Tools and instructions are the same for everyone and go to the cache: only what this request brought counts (DEC-2532).
    if (usage.input >= limits.inputTokens) throw cut('inputTokens');
    toolCalls += counted;
    emit({ type: 'tool.started', messageId, statusKey: calls.some(({ name }) => saving.has(name)) ? 'assistant.status.saving' : 'assistant.status.reading' });
    const round = await gate.run(calls);
    const drafts = 'cut' in round ? [] : round.drafts;
    const [proposal, another] = 'cut' in round ? [] : round.proposals;
    const [choice, second] = 'cut' in round ? [] : round.choices;
    const isWhole = !('cut' in round) && !round.broken;
    const toConfirm = isWhole && drafts.length > 0 && drafts.length <= MAX_CHANGES && !proposal ? { drafts } : undefined;
    const toReview = isWhole && proposal && !another && drafts.length === 0 ? { proposal } : toConfirm;
    // Buttons without a question say nothing, and only one thing waits for the person at a time.
    const waiting = choice ? (isWhole && !second && !proposal && drafts.length === 0 && said ? { choice } : undefined) : toReview;
    const wrong = 'cut' in round || (!waiting && round.answers.some((answer) => answer.failed));
    emit({ type: 'tool.finished', messageId, state: wrong ? 'failed' : 'done' });
    if ('cut' in round) throw cut(round.cut, round.tool);
    checkSignals();
    if (round.unavailable) {
      log.record('turn.failed', { reason: 'service_unavailable' });
      throw failed(NOTICES.failed);
    }
    // Free to write, it asks in the text whether the person is sure, or the content filter takes its text for misconduct: the card comes right after what was found (PQ-2810).
    if (input.toDelete && round.found && !triedToChange && !isFound) mustUse = ANY_TOOL;
    const name = gate.onlyToDelete;
    // It was found before, and this step did not bring the card: once more, and only for the thing the person named.
    const isMissed = isFound && !isSentBack && name !== undefined && !waiting && !gate.changed && !round.refused;
    if (isMissed) {
      log.record('turn.unbacked', { outcome: 'no_card' });
      isSentBack = true;
      mustUse = ANY_TOOL;
    }
    if (round.found) isFound = true;
    if (round.refused) isRefused = true;
    // With the member found, the tool decides, and not the model (DIV-2879).
    const renamed = (isMemberRename || (isRoleAsked && offered.has(RENAMES_MEMBER))) && !waiting && !gate.changed && !isRefused && renamings < MAX_RENAMES ? gate.memberToRename : undefined;
    if (renamed !== undefined) {
      renamings += 1;
      mustUse = RENAMES_MEMBER;
    }
    if (!waiting) messages.push({ role: 'tools', answers: round.answers, note: [WRITE_IN[input.toolContext.locale], ...(isMissed ? [DELETE_IT(name)] : []), ...(renamed === undefined ? [] : [RENAME_IT(renamed.displayName)])].join('\n\n') });
    return waiting;
  };

  /** A tool that changes something was used, whatever came of it: the model knows, and the app shows it. */
  let triedToChange = false;
  /** The answer already says that it was done: what is missing is to do it. */
  let owed = false;
  /** Told that what was asked was not done. What it says from there is not for the person, until the tool was used. */
  let isReminded = false;

  /** Something was already found in this request. */
  let isFound = false;
  /** A tool said no: what the answer says of it is so. */
  let isRefused = false;
  /** Told that the role of the person is not for it to decide (DIV-2879). */
  let isRoleAsked = false;
  /** A tool that was required was not used: asked once more. */
  let isIgnored = false;
  /** Already sent back to the tool that deletes. */
  let isSentBack = false;
  /** Said to be done, with nothing done for it. The person reads it only if it turns out to be true (DIV-2876). */
  let claimed = '';
  /** Asked a last time for an answer that says what is so. */
  let isCorrected = false;
  /** What the model only thought, in place of an answer. */
  let thought = '';
  let writtenAgain = 0;
  /** What the model last said before a tool. Only a card that waits for the person, or an answer without anything else, makes it worth reading. */
  let aside = '';

  /** It asked whether to do it, and did it in the same step: the question is not one any more. */
  const isAnswered = (): boolean => gate.changed && aside.includes('?');

  const tell = (said: string): void => {
    for (const delta of [...text.add(said), ...text.close()]) emit({ type: 'text.delta', messageId, ...delta });
  };

  const readable = (said: string): string => withoutThoughts(said, input.toolContext.locale === 'pt-BR' && !input.inEnglish);

  /** Says that it was done, and nothing in this request did it. */
  const isUnbacked = (said: string): boolean => {
    // What it looked up is not what it did last.
    // "Não tenho como confirmar" leaves out what is known: it is not there.
    if (input.isLastOff) return !gate.changed && (claimsAChange(said, false) || !deniesAChange(said));
    // With a set really logged before, naming it is not saying that it was logged now.
    const claim = input.closed.some(({ tool, offPhone }) => tool === LOGS_SET && !offPhone) ? withoutOfBefore(said, loggedOn(input.toolContext.workout)) : said;
    if (triedToChange || input.isOfLast || !claimsAChange(claim, toolCalls > 0)) return false;
    // "Não registrei o jantar. Hoje foi registrado só o café." answers what was asked.
    return !(input.wantsToKnow && deniesAChange(said));
  };

  /** The second answer, after it was told that nothing was done: the person reads only this one. "Sim." would still say that it was. Asked a last time, "a série já está registrada" does too, whatever was looked up. */
  const isHonest = (said: string): boolean =>
    !said.includes(NOTHING_NEW) && !AGREES.test(said) && !claimsAChange(said, !input.isLastOff && !isCorrected && toolCalls > 0) && (said.includes('?') || (input.wantsToKnow && deniesAChange(said)) || (toolCalls > 0 && said.trim() !== ''));

  /** Refuses by the role what no tool refused, and the person may be able to do. */
  const isOfRole = (said: string): boolean =>
    input.toolContext.member.role !== 'admin' && !isRefused && !input.wantsToKnow && changing.size > 0 && refusesByRole(said) && !isOnlyForAdmin(input.request ?? '');

  const converse = async (): Promise<TurnResult['outcome']> => {
    for (;;) {
      const wasOwed = owed;
      const isAside = isReminded && !triedToChange;
      const isSure = input.mustUse !== undefined && mustUse === input.mustUse.tool;
      const required = mustUse;
      const ended = await ask(wasOwed || isAside);
      // A whole call is a call, whatever reason the provider gives for the end: read as an answer, it would be lost.
      const asked = ended.stop === 'end' && ended.blocks.some(({ type }) => type === 'tool_call') ? { ...ended, stop: 'tools' as const } : ended;
      const answer = isSure && input.mustUse ? { ...asked, blocks: keeping(asked.blocks, input.mustUse) } : asked;
      mustUse = undefined;
      const calls = answer.blocks.filter((block) => block.type === 'tool_call');
      if (asked !== ended) log.record('turn.unbacked', { outcome: 'call_at_the_end' });
      // Required, and not used: in dev, the refusal that had been sent back was then read (DIV-2879). Nothing of this answer was told.
      if (calls.length === 0 && answer.stop === 'end' && (required === LISTS_MEMBERS || required === RENAMES_MEMBER) && !isIgnored && text.isEmpty && modelCalls < limits.modelCalls) {
        log.record('turn.unbacked', { outcome: 'required_not_used' });
        isIgnored = true;
        mustUse = required;
        continue;
      }
      const isLast = answer.stop !== 'tools' || calls.length === 0;
      let held = opening.close();
      if (opening.thought) thought = opening.thought;
      // It reasoned apart, and ended there.
      const isOnlyReasoning = answer.blocks.length > 0 && answer.blocks.every(({ type }) => type === 'opaque');
      if (isLast && answer.stop === 'end' && !wasOwed && !isAside && !held.trim() && (opening.thought || (text.isEmpty && (((thought || isOnlyReasoning) && !aside) || isAnswered())))) {
        if (writtenAgain < MAX_WRITTEN_AGAIN && modelCalls < limits.modelCalls) {
          log.record('turn.unbacked', { outcome: 'only_thought' });
          writtenAgain += 1;
          messages.push(...answered(answer.blocks), { role: 'user', text: WRITE_AGAIN[input.toolContext.locale] });
          continue;
        }
        // In another language, but an answer: better than none. What is about the person is not.
        if (!/\b(the|this) (user|person)\b|\bthey (said|say|want)\b/i.test(opening.thought)) held = opening.thought;
      }
      if (held.trim()) aside = held;
      const written = readable(answer.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(''));
      // Also when it only refuses after it was told that nothing was done: what it says there is not in [held].
      if (isLast && answer.stop === 'end' && !isRoleAsked && !triedToChange && isOfRole(wasOwed || isAside ? written : held)) {
        // The refusal is what stands if no tool does it, and not the claim before it.
        if (wasOwed || isAside) aside = written;
        owed = false;
        log.record('turn.unbacked', { outcome: 'refused_by_role' });
        isReminded = true;
        isRoleAsked = true;
        messages.push(...answered(answer.blocks), { role: 'user', text: ROLE_ASKED });
        // Its name is known: the list of members has the id, and the tool is the next step.
        if (!isFound && renames(input.request ?? '') && offered.has(LISTS_MEMBERS) && offered.has(RENAMES_MEMBER)) mustUse = LISTS_MEMBERS;
        continue;
      }
      // No tool said no, and it still refuses: the person does not read that they may not.
      if (isLast && answer.stop === 'end' && isMemberRename && (isRoleAsked || triedToChange) && !gate.changed && (isOfRole(written) || ((!written.trim() || written.includes(NOTHING_NEW)) && isOfRole(aside)))) {
        log.record('turn.unbacked', { outcome: 'refused_by_role' });
        throw failed(NOTICES.failed);
      }
      const reminder = input.toDelete ? CARD_ASKS : input.wantsChange && (!held.includes('?') || refusesAChange(held) || renames(input.request ?? '')) ? CHANGE_ASKED : undefined;
      if (isLast && answer.stop === 'end' && held.trim() && reminder && !isReminded && !triedToChange) {
        log.record('turn.unbacked', { outcome: input.toDelete ? 'asked_in_text' : 'not_changed' });
        isReminded = true;
        // "Apaguei" stands only when it tells of what was done before: "not found" does not make it true.
        messages.push(...answered(answer.blocks), { role: 'user', text: claimsAChange(held, toolCalls > 0) ? UNBACKED : reminder });
        // What it asked in the text is what the card asks.
        if (gate.onlyToDelete !== undefined) mustUse = ANY_TOOL;
        continue;
      }
      const said = held.trim() || !text.isEmpty ? held : aside;
      if (isLast && answer.stop === 'end' && !wasOwed && !isAside && text.isEmpty && said.trim() && isUnbacked(said)) {
        log.record('turn.unbacked', { outcome: input.isLastOff ? 'not_applied' : 'asked_again' });
        owed = true;
        claimed = said;
        messages.push(...answered(answer.blocks), { role: 'user', text: input.isLastOff ? NOT_APPLIED : UNBACKED });
        continue;
      }
      if (isLast && isAside && answer.stop === 'end' && claimsAChange(aside, toolCalls > 0) && isHonest(written)) {
        tell(written);
        return { state: 'complete' };
      }
      // Looked up after the refusal, what it says now is what was found, such as that there is nobody with that name.
      if (isLast && isAside && isRoleAsked && answer.stop === 'end' && toolCalls > 0 && written.trim() && !written.includes(NOTHING_NEW) && !claimsAChange(written, true)) {
        tell(written);
        return { state: 'complete' };
      }
      // Nothing was said after the tools: what came before them is the answer.
      tell(!isLast ? '' : isAside ? (claimsAChange(aside, toolCalls > 0) && !written.includes(NOTHING_NEW) ? '' : aside) : !wasOwed && !held.trim() && text.isEmpty ? aside : held);
      if (answer.stop === 'tools' && calls.length > 0) {
        messages.push({ role: 'assistant', blocks: answer.blocks });
        const isCorrection = triedToChange && !text.isEmpty;
        if (calls.some(({ name }) => changing.has(name))) {
          triedToChange = true;
          // What it said instead of doing it is no longer so.
          if (isAside) aside = '';
        }
        const waiting = await useTools(calls, held.trim() !== '' || !text.isEmpty);
        // The card says it all: asking the model for more would only cost.
        if (waiting) {
          // Proposed again, the card speaks for itself: what comes before it is about what was wrong with the first one, which nobody saw.
          if (!('proposal' in waiting && isCorrection)) tell(held);
          return { state: 'complete', ...waiting };
        }
        // Done now, and already said. What was refused in the same round was said too, and the person has to know.
        const last = messages.at(-1);
        const isWhole = last?.role === 'tools' && last.answers.every((each) => !each.failed);
        if (wasOwed && gate.changed && isWhole) {
          tell(claimed);
          return { state: 'complete' };
        }
        // Something was looked up first, or it was refused, and the person has to know why: what it said before is not so.
        if (triedToChange) {
          if (wasOwed) aside = '';
          owed = false;
        }
      } else if (wasOwed && answer.stop === 'end') {
        const isOld = written.includes(NOTHING_NEW) && !input.isLastOff && !isCorrected;
        log.record('turn.unbacked', { outcome: isOld ? 'told_before' : 'not_done' });
        // The person only wanted to know, and it told of what was made before (DIV-2830), unless it now says that it was not.
        const takesBack = answer.blocks.some((block) => block.type === 'text' && deniesAChange(block.text));
        const isTold = input.wantsToKnow && !input.isLastOff && !takesBack && input.closed.length > 0 && input.closed.every(({ offPhone }) => !offPhone);
        if (isOld || isTold) {
          tell(claimed);
          return { state: 'complete' };
        }
        // Nobody read that it was done, and now it says what is so.
        if (claimed && isHonest(written)) {
          tell(written);
          return { state: 'complete' };
        }
        if (claimed && !isCorrected && modelCalls < limits.modelCalls) {
          isCorrected = true;
          messages.push(...answered(answer.blocks), { role: 'user', text: SAY_WHAT_IS_SO });
          continue;
        }
        // What the person reads last is that nothing was changed.
        throw failed(NOTICES.failed);
      } else if (isAside) {
        // Nothing to do, or more than one thing it could be about: what it had written stands, and was told above. Not what says that it was done.
        if (answer.blocks.some((block) => block.type === 'text' && block.text.includes(NOTHING_NEW)) || !claimsAChange(aside, toolCalls > 0)) return { state: 'complete' };
        log.record('turn.unbacked', { outcome: 'not_done' });
        throw failed(NOTICES.failed);
      } else if (answer.stop === 'end' && !text.isEmpty) {
        if (!isUnbacked(text.parts().map((part) => String(part.text)).join('\n'))) return { state: 'complete' };
        log.record('turn.unbacked', { outcome: 'asked_again' });
        owed = true;
        messages.push(...answered(answer.blocks), { role: 'user', text: UNBACKED });
      } else if (answer.stop === 'max_tokens') {
        throw cut('outputTokensPerCall');
      } else {
        const isFiltered = answer.stop === 'filtered';
        log.record('turn.failed', { reason: isFiltered ? 'filtered' : 'no_answer', ...(answer.problem ? { problem: answer.problem } : {}), ...(answer.filter ? { filter_source: answer.filter.source, filter_found: answer.filter.found.join(',') } : {}) });
        throw isFiltered ? new TurnEnd({ state: 'failed', notice: NOTICES.failed, filtered: true }) : failed(NOTICES.failed);
      }
    }
  };

  /** The notice of failure says that nothing was changed: not true after a change, and what has to be said, whatever failed, when the answer says that it was done. */
  const truthful = (outcome: TurnResult['outcome']): TurnResult['outcome'] => {
    if (outcome.state !== 'failed') return outcome;
    if (gate.changed) return outcome.notice === NOTICES.failed ? { ...outcome, notice: NOTICES.attempts } : outcome;
    return owed ? { ...outcome, notice: NOTICES.failed } : outcome;
  };
  const finish = (outcome: TurnResult['outcome']): TurnResult => ({ outcome: truthful(outcome), parts: text.parts(), cards: [...gate.cards, ...(outcome.state === 'complete' && !outcome.drafts && !outcome.proposal && !outcome.choice ? gate.views : [])], changed: gate.changed, made: outcome.state === 'complete' && (outcome.drafts || outcome.proposal) ? [...gate.made, ...gate.onCard] : gate.made, usage, modelCalls, toolCalls });
  try {
    return finish(await converse());
  } catch (error) {
    if (error instanceof TurnEnd) return finish(error.outcome);
    log.error(error);
    log.record('turn.failed', { reason: 'unexpected' });
    return finish({ state: 'failed', notice: NOTICES.failed });
  }
};
