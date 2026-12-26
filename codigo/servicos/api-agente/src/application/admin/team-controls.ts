import type { AuditTarget, Clock, Effect, IdGenerator, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, DomainError, ValidationError } from '@mfp/service-kit/errors';
import { isExceptionInForce, isPauseInForce, type CapException, type Pause } from '../../domain/team-controls.ts';
import type { ControlsStore } from '../../ports/admin/controls-store.ts';
import type { SettingChange, SettingsStore } from '../../ports/admin/settings-store.ts';
import { dollars } from './money.ts';

export interface ControlsDeps {
  readonly controls: ControlsStore;
  readonly settings: Pick<SettingsStore, 'inForce'>;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

const changedMeanwhile = (): ConflictError => new ConflictError('Outra pessoa mudou isto agora há pouco. Confira e tente de novo.', 'control_changed');

const brazilian = (day: string): string => day.split('-').toReversed().join('/');
const term = (until: string | null | undefined): string => (until ? `até ${brazilian(until)}` : 'sem data final');

const decisionOf = ({ category, text }: Reason, { operator }: Session, now: Date) => ({ reasonCategory: category, reasonText: text, setBy: operator.name, setAt: now.toISOString() });

const refusePast = (inForce: boolean): void => {
  if (!inForce) throw new ValidationError('A data final já passou.', [{ pointer: '/until', detail: 'future' }]);
};

const familyTarget = ({ familyId, familyName }: { readonly familyId: string; readonly familyName?: string | undefined }): AuditTarget => ({ type: 'family', id: familyId, ...(familyName ? { label: familyName } : {}) });

/** The line of the change in the history of the settings (RN-BKO-USOIA-005). */
const entryOf = (before: CapException | undefined, current: number | null, familyId: string, reason: Reason, { operator, channel }: Session, now: Date): SettingChange => ({
  at: now.toISOString(),
  by: operator.name,
  setting: 'familyException',
  field: null,
  familyId,
  previous: before?.monthlyCapUsd ?? null,
  current,
  channel,
  reason: reason.text,
});

/** The exceptions in force, for `QRY-AdminGetAssistantUsageSettings`. */
export const exceptionsInForce = async ({ controls, clock }: { readonly controls: Pick<ControlsStore, 'exceptions'>; readonly clock: Clock }): Promise<readonly CapException[]> => {
  const now = clock.now();
  return (await controls.exceptions()).filter((exception) => isExceptionInForce(exception, now));
};

export interface SetCapException {
  readonly familyId: string;
  /** What the screen shows; without it, the lists show the id. */
  readonly familyName?: string;
  readonly monthlyCapUsd: number;
  readonly until?: string;
  readonly reason: Reason;
}

/** CMD-AdminSetFamilyAssistantCapException (RF-BKO-USOIA-003). One per family: a new one takes the place of the other. */
export const setCapException = ({ controls, settings, clock, ids }: ControlsDeps) =>
  ({
    async preview({ familyId, familyName, monthlyCapUsd, until }): Promise<Effect> {
      refusePast(isExceptionInForce({ until: until ?? null }, clock.now()));
      const [{ settings: inForce }, current] = await Promise.all([settings.inForce(), controls.exceptionOf(familyId)]);
      const from = current && isExceptionInForce(current, clock.now()) ? current.monthlyCapUsd : inForce.monthlyCapUsd;
      return { effect: `O teto desta família passa de ${dollars(from)} para ${dollars(monthlyCapUsd)} por mês, ${term(until)}, e vale a partir de agora.`, target: familyTarget({ familyId, familyName }) };
    },
    async execute({ familyId, familyName, monthlyCapUsd, until, reason }, session, { idempotency }) {
      const now = clock.now();
      refusePast(isExceptionInForce({ until: until ?? null }, now));
      const previous = await controls.exceptionOf(familyId);
      // One that is over counts as none, in the history and in the trail.
      const before = previous && isExceptionInForce(previous, now) ? previous : undefined;
      const exception: CapException = { familyId, familyName: familyName ?? previous?.familyName ?? familyId, monthlyCapUsd, until: until ?? null, ...decisionOf(reason, session, now) };
      const result = { exception };
      const entry = entryOf(before, monthlyCapUsd, familyId, reason, session, now);
      if (!(await controls.setException(exception, { previous, idempotency: idempotency.recordFor({ result }), changeId: ids.next(), entry }))) throw changedMeanwhile();
      return {
        result,
        changes: [
          { field: 'monthlyCapUsd', before: before?.monthlyCapUsd ?? null, after: monthlyCapUsd },
          { field: 'until', before: before?.until ?? null, after: exception.until },
        ],
      };
    },
  }) satisfies TwoStepCommand<SetCapException>;

export interface RemoveCapException {
  readonly familyId: string;
  readonly reason: Reason;
}

/** CMD-AdminRemoveFamilyAssistantCapException: the default cap of the moment is worth again (RN-BKO-USOIA-006). */
export const removeCapException = ({ controls, settings, clock, ids }: ControlsDeps) => {
  const current = async (familyId: string): Promise<CapException> => {
    const exception = await controls.exceptionOf(familyId);
    if (!exception || !isExceptionInForce(exception, clock.now())) throw new DomainError('no_cap_exception', 'Esta família não tem exceção de teto.');
    return exception;
  };
  return {
    async preview({ familyId }): Promise<Effect> {
      const [exception, { settings: inForce }] = await Promise.all([current(familyId), settings.inForce()]);
      return { effect: `O teto desta família volta de ${dollars(exception.monthlyCapUsd)} para o padrão, ${dollars(inForce.monthlyCapUsd)} por mês, a partir de agora.`, target: familyTarget(exception) };
    },
    async execute({ familyId, reason }, session, { idempotency }) {
      const previous = await current(familyId);
      const entry = entryOf(previous, null, familyId, reason, session, clock.now());
      if (!(await controls.removeException({ previous, idempotency: idempotency.recordFor({ result: null }), changeId: ids.next(), entry }))) throw changedMeanwhile();
      return { result: null, changes: [{ field: 'monthlyCapUsd', before: previous.monthlyCapUsd, after: null }] };
    },
  } satisfies TwoStepCommand<RemoveCapException>;
};

interface PauseTarget {
  readonly scope: 'user' | 'family';
  readonly familyId: string;
  readonly userId?: string;
}

export interface Suspend extends PauseTarget {
  readonly familyName?: string;
  readonly userName?: string;
  readonly until?: string;
  readonly reason: Reason;
}

export interface Resume extends PauseTarget {
  readonly reason: Reason;
}

const targetOf = ({ scope, familyId, userId }: PauseTarget): Pick<Pause, 'scope' | 'familyId' | 'userId'> => {
  if (scope === 'family') return { scope, familyId, userId: null };
  if (userId === undefined) throw new ValidationError('Falta a pessoa.', [{ pointer: '/userId', detail: 'required' }]);
  return { scope, familyId, userId };
};

const auditTargetOf = ({ scope, familyId, familyName, userId, userName }: Pick<Pause, 'scope' | 'familyId' | 'userId'> & { readonly familyName?: string | undefined; readonly userName?: string | null | undefined }): AuditTarget =>
  scope === 'user' && userId !== null ? { type: 'user', id: userId, ...(userName ? { label: userName } : {}) } : familyTarget({ familyId, familyName });

/** CMD-AdminSuspendAssistant (RF-BKO-USOIA-007). A new pause takes the place of the one in force. */
export const suspendAssistant = ({ controls, clock }: ControlsDeps) =>
  ({
    async preview(body): Promise<Effect> {
      refusePast(isPauseInForce({ until: body.until ?? null }, clock.now()));
      const target = targetOf(body);
      const who = target.scope === 'family' ? 'Toda a família fica' : 'Esta pessoa fica';
      return { effect: `${who} sem o assistente ${term(body.until)}. As telas do app continuam funcionando.`, target: auditTargetOf({ ...target, familyName: body.familyName, userName: body.userName }) };
    },
    async execute(body, session, { idempotency }) {
      const now = clock.now();
      const until = body.until ?? null;
      refusePast(isPauseInForce({ until }, now));
      const target = targetOf(body);
      const previous = await controls.pauseOf(target);
      const pause: Pause = {
        ...target,
        familyName: body.familyName ?? previous?.familyName ?? body.familyId,
        userName: target.userId === null ? null : (body.userName ?? previous?.userName ?? target.userId),
        until,
        ...decisionOf(body.reason, session, now),
      };
      const result = { pause };
      if (!(await controls.setPause(pause, { previous, idempotency: idempotency.recordFor({ result }) }))) throw changedMeanwhile();
      const before = previous !== undefined && isPauseInForce(previous, now);
      return { result, changes: [{ field: 'paused', before, after: true }, { field: 'until', before: before ? previous.until : null, after: until }] };
    },
  }) satisfies TwoStepCommand<Suspend>;

/** CMD-AdminResumeAssistant. */
export const resumeAssistant = ({ controls, clock }: ControlsDeps) => {
  const current = async (body: Resume): Promise<Pause> => {
    const pause = await controls.pauseOf(targetOf(body));
    if (!pause || !isPauseInForce(pause, clock.now())) throw new DomainError('not_paused', 'O assistente não está pausado.');
    return pause;
  };
  return {
    async preview(body): Promise<Effect> {
      const pause = await current(body);
      return { effect: `O assistente volta na hora para ${pause.scope === 'family' ? 'toda a família' : 'esta pessoa'}. A pausa estava ${term(pause.until)}.`, target: auditTargetOf(pause) };
    },
    async execute(body, _session, { idempotency }) {
      const previous = await current(body);
      if (!(await controls.removePause({ previous, idempotency: idempotency.recordFor({ result: null }) }))) throw changedMeanwhile();
      return { result: null, changes: [{ field: 'paused', before: true, after: false }] };
    },
  } satisfies TwoStepCommand<Resume>;
};
