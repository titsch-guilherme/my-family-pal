import type { AuditChange, Clock, Effect, IdGenerator, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, DomainError } from '@mfp/service-kit/errors';
import { MICRO_USD, monthOf } from '../../domain/limits.ts';
import { capEffectOf, type CutCounts } from '../../domain/usage-report.ts';
import { LIMIT_NAMES, SETTING_RANGES, type LimitName, type RequestLimits, type SettingName, type UsageSettings } from '../../domain/usage-settings.ts';
import type { LastChange, SettingChange, SettingsStore } from '../../ports/admin/settings-store.ts';
import type { UsageLedger } from '../../ports/admin/usage-ledger.ts';
import type { ControlsStore } from '../../ports/admin/controls-store.ts';
import { dollars } from './money.ts';
import { pageOf } from './paging.ts';
import { exceptionsInForce } from './team-controls.ts';

const DAY_MS = 24 * 60 * 60 * 1_000;
/** RF-BKO-USOIA-004 C01: the preview counts the requests of the last 7 days, today included. */
const PREVIEW_DAYS = 7;
const CHANGES_PAGE = 50;

export interface SettingsDeps {
  readonly settings: SettingsStore;
  readonly usage: UsageLedger;
  readonly controls: Pick<ControlsStore, 'exceptions'>;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** What the screen shows of the effect, besides the sentence (`x-preview-counts` of the contract). */
export interface CountedEffect extends Effect {
  readonly counts: Readonly<Record<string, number>>;
}

/** QRY-AdminGetAssistantUsageSettings (RF-BKO-USOIA-001). */
export const getUsageSettings =
  ({ settings: store, controls, clock }: Pick<SettingsDeps, 'settings' | 'controls' | 'clock'>) =>
  async ({ cursor }: { readonly cursor?: string } = {}) => {
    const [{ settings, lastChanges }, exceptions] = await Promise.all([store.inForce(), exceptionsInForce({ controls, clock })]);
    const names: readonly SettingName[] = ['monthlyCap', ...LIMIT_NAMES];
    const page = pageOf(exceptions, cursor);
    return {
      ...settings,
      exceptions: page.items,
      nextCursor: page.nextCursor,
      lastChanges: Object.fromEntries(names.map((name) => [name, lastChanges[name] ?? null])) as Record<SettingName, LastChange | null>,
    };
  };

/** QRY-AdminListAssistantSettingChanges (RF-BKO-USOIA-006). */
export const listSettingChanges =
  ({ settings }: Pick<SettingsDeps, 'settings'>) =>
  ({ cursor }: { readonly cursor?: string }) =>
    settings.changes(CHANGES_PAGE, cursor);

type NewValues = Partial<Readonly<Record<SettingName, number>>>;

const valueOf = ({ monthlyCapUsd, requestLimits }: UsageSettings, name: SettingName): number => (name === 'monthlyCap' ? monthlyCapUsd : requestLimits[name]);

const LIMIT_LABELS: Readonly<Record<LimitName, string>> = {
  toolCalls: 'chamadas de ferramenta',
  modelCalls: 'chamadas ao modelo',
  durationSeconds: 'duração em segundos',
  inputTokens: 'tokens de entrada',
  transientRetries: 'repetições em erro temporário',
  corrections: 'correções de proposta',
};

/** Only what is different from the values in force. */
const changedIn = (inForce: UsageSettings, wanted: NewValues): ReadonlyArray<readonly [SettingName, number]> => {
  const changed = (Object.entries(wanted) as Array<[SettingName, number]>).filter(([name, value]) => value !== valueOf(inForce, name));
  for (const [name, value] of changed) {
    const [min, max] = SETTING_RANGES[name];
    if (value < min || value > max) throw new DomainError('setting_out_of_range', `O valor precisa ficar entre ${min} e ${max}.`, 400);
  }
  if (changed.length === 0) throw new DomainError('setting_unchanged', 'Os valores informados já são os que estão em vigor.');
  return changed;
};

interface Applied {
  readonly before: UsageSettings;
  readonly after: UsageSettings;
}

/** Writes the new values, the history and the answer together. */
const applyChange = async <TResult>(
  { settings: store, clock, ids }: SettingsDeps,
  wanted: NewValues,
  reason: Reason,
  { operator, channel }: Session,
  { recordFor }: { recordFor(output: { readonly result: unknown }): Parameters<SettingsStore['update']>[0]['idempotency'] },
  resultOf: (applied: Applied) => TResult | Promise<TResult>,
): Promise<{ readonly result: TResult; readonly changes: readonly AuditChange[] }> => {
  const { settings: before, lastChanges, version } = await store.inForce();
  const changed = changedIn(before, wanted);
  const values = Object.fromEntries(changed) as NewValues;
  const { monthlyCap = before.monthlyCapUsd, ...limits } = values;
  const after: UsageSettings = { monthlyCapUsd: monthlyCap, requestLimits: { ...before.requestLimits, ...limits } };
  const last: LastChange = { at: clock.now().toISOString(), by: operator.name };
  const changes = changed.map(
    ([name, current]): SettingChange => ({
      ...last,
      ...(name === 'monthlyCap' ? { setting: 'monthlyCap', field: null } : { setting: 'requestLimit', field: name }),
      familyId: null,
      previous: valueOf(before, name),
      current,
      channel,
      reason: reason.text,
    }),
  );
  const result = await resultOf({ before, after });
  const written = await store.update({
    settings: after,
    lastChanges: { ...lastChanges, ...Object.fromEntries(changed.map(([name]) => [name, last])) },
    version,
    changeId: ids.next(),
    changes,
    idempotency: recordFor({ result }),
  });
  if (!written) throw new ConflictError('Outra pessoa mudou os parâmetros agora há pouco. Confira os valores e tente de novo.', 'settings_changed');
  return { result, changes: changes.map(({ setting, field, previous, current }) => ({ field: field ?? setting, before: previous, after: current })) };
};

export interface SetMonthlyCap {
  readonly monthlyCapUsd: number;
  readonly reason: Reason;
}

/** CMD-AdminSetAssistantMonthlyCap (RF-BKO-USOIA-002). */
export const setMonthlyCap = (deps: SettingsDeps) => {
  const { settings, usage, controls, clock } = deps;
  /** The default is of the families without an exception. */
  const onDefault = async () => {
    const [families, exceptions] = await Promise.all([usage.families(monthOf(clock.now())), exceptionsInForce({ controls, clock })]);
    const own = new Set(exceptions.map(({ familyId }) => familyId));
    return families.filter(({ familyId }) => !own.has(familyId));
  };
  return {
    async preview({ monthlyCapUsd }): Promise<CountedEffect> {
      const inForce = (await settings.inForce()).settings;
      changedIn(inForce, { monthlyCap: monthlyCapUsd });
      const effect = capEffectOf(await onDefault(), inForce.monthlyCapUsd, monthlyCapUsd, clock.now());
      const { familiesLosing: losing, familiesReturning: returning } = effect;
      const people =
        monthlyCapUsd < inForce.monthlyCapUsd
          ? `famílias que ficam sem o assistente até o primeiro dia do mês seguinte: ${losing}`
          : `famílias que estavam no limite e voltam a usar o assistente: ${returning}`;
      return {
        effect: `O teto padrão passa de ${dollars(inForce.monthlyCapUsd)} para ${dollars(monthlyCapUsd)} e vale a partir de agora para todas as famílias sem exceção; ${people}.`,
        target: { type: 'setting', id: 'monthlyCap', label: 'Teto mensal por família' },
        counts: { ...effect },
      };
    },
    execute: ({ monthlyCapUsd, reason }, session, { idempotency }) =>
      applyChange(deps, { monthlyCap: monthlyCapUsd }, reason, session, idempotency, async ({ before, after }) => {
        const families = await onDefault();
        return {
          previous: before.monthlyCapUsd,
          current: after.monthlyCapUsd,
          familiesOverCap: families.filter(({ microUsd }) => microUsd >= after.monthlyCapUsd * MICRO_USD).length,
        };
      }),
  } satisfies TwoStepCommand<SetMonthlyCap>;
};

export interface SetRequestLimits {
  readonly limits: Partial<RequestLimits>;
  readonly reason: Reason;
}

/** The limits that stop a request; the retries and the corrections stop none. */
const cutsOf = (counts: CutCounts, name: SettingName): number | undefined => {
  if (name === 'durationSeconds') return counts.duration ?? 0;
  return name === 'toolCalls' || name === 'modelCalls' || name === 'inputTokens' ? (counts[name] ?? 0) : undefined;
};

/** CMD-AdminSetAssistantRequestLimits (RF-BKO-USOIA-004). */
export const setRequestLimits = (deps: SettingsDeps) => {
  const { settings, usage, clock } = deps;
  return {
    async preview({ limits }): Promise<CountedEffect> {
      const inForce = (await settings.inForce()).settings;
      const changed = changedIn(inForce, limits);
      const since = new Date(clock.now().getTime() - (PREVIEW_DAYS - 1) * DAY_MS).toISOString().slice(0, 10);
      const cuts = await usage.cutsSince(since);
      const lines = changed.map(([name, value]) => {
        const stopped = cutsOf(cuts, name);
        const count = stopped === undefined ? '' : ` (pedidos que pararam nesse limite nos últimos 7 dias: ${stopped})`;
        return `${LIMIT_LABELS[name as LimitName]}: de ${valueOf(inForce, name)} para ${value}${count}`;
      });
      return {
        effect: `Vale para os próximos pedidos. ${lines.join('; ')}.`,
        target: { type: 'setting', id: 'requestLimits', label: 'Limites por pedido' },
        counts: Object.fromEntries(changed.flatMap(([name]) => {
          const stopped = cutsOf(cuts, name);
          return stopped === undefined ? [] : [[name, stopped]];
        })),
      };
    },
    execute: ({ limits, reason }, session, { idempotency }) =>
      applyChange(deps, limits, reason, session, idempotency, ({ before, after }) => ({ previous: before.requestLimits, current: after.requestLimits })),
  } satisfies TwoStepCommand<SetRequestLimits>;
};
