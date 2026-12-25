import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import {
  LIMITS,
  SettingsRefusal,
  type AssistantSettings,
  type CapEffect,
  type Channel,
  type EditPart,
  type LimitCuts,
  type LimitName,
  type SettingChange,
  type SettingName,
  type SettingsEdit,
  type SettingsRefusalReason,
} from '../../domain/settings.ts';

interface LastChangeDto {
  readonly at: string;
  readonly by: string;
}
interface AdminGetAssistantUsageSettingsDto {
  readonly monthlyCapUsd: number;
  readonly requestLimits: Readonly<Record<LimitName, number>>;
  readonly exceptions: readonly {
    readonly familyId: string;
    readonly familyName: string;
    readonly monthlyCapUsd: number;
    readonly until: string | null;
    readonly reasonText: string;
    readonly setBy: string;
  }[];
  readonly lastChanges: Readonly<Record<SettingName, LastChangeDto | null>>;
}
interface ChangeDto {
  readonly at: string;
  readonly setting: 'monthlyCap' | 'familyException' | 'requestLimit';
  readonly familyId?: string | null;
  readonly field?: string | null;
  readonly previous: number | string | null;
  readonly current: number | string | null;
  readonly by: string;
  readonly channel?: Channel | null;
  readonly reason?: string | null;
}
interface AdminListAssistantSettingChangesDto {
  readonly items: readonly ChangeDto[];
  readonly nextCursor: string | null;
}
interface PreviewDto {
  readonly counts?: Readonly<Record<string, number>>;
  readonly confirmationId: string;
  readonly expiresAt: string;
  readonly recentPasskeyRequired: boolean;
}

const COMMAND = { cap: 'AdminSetAssistantMonthlyCap', limits: 'AdminSetAssistantRequestLimits' } as const satisfies Record<EditPart, string>;

/** `code` of the problems the screen explains. */
const REFUSAL: Readonly<Record<string, SettingsRefusalReason>> = { role_not_allowed: 'role-not-allowed', reauth_required: 'sign-in-needed' };

const numberOf = (value: number | string | null): number | null => (value === null || value === '' || Number.isNaN(Number(value)) ? null : Number(value));

/** `null`: a setting this version of the dashboard does not know. */
const changeOf = (dto: ChangeDto): SettingChange | null => {
  const limit = LIMITS.find((name) => name === dto.field);
  const about = dto.setting === 'monthlyCap' ? { setting: dto.setting } : dto.setting === 'requestLimit' ? limit && { setting: limit } : dto.familyId ? { familyId: dto.familyId } : undefined;
  if (!about) return null;
  return { at: new Date(dto.at), about, previous: numberOf(dto.previous), current: numberOf(dto.current), by: dto.by, channel: dto.channel ?? null, reason: dto.reason ?? null };
};

const bodyOf = ({ values, reason }: SettingsEdit, part: EditPart) => {
  const { monthlyCap, ...limits } = values;
  return { ...(part === 'cap' ? { monthlyCapUsd: monthlyCap } : { limits }), reason: { category: reason.kind, text: reason.text } };
};

const effectOf = (part: EditPart, counts: Readonly<Record<string, number>>): { readonly cap: CapEffect } | { readonly cuts: LimitCuts } =>
  part === 'cap'
    ? {
        cap: {
          familiesLosing: counts['familiesLosing'] ?? 0,
          familiesReturning: counts['familiesReturning'] ?? 0,
          costBeforeUsd: counts['estimatedCostBeforeUsd'] ?? 0,
          costAfterUsd: counts['estimatedCostAfterUsd'] ?? 0,
        },
      }
    : { cuts: Object.fromEntries(LIMITS.filter((name) => counts[name] !== undefined).map((name) => [name, counts[name]])) };

const refusalOf = (error: unknown, otherwise: SettingsRefusalReason): SettingsRefusal => {
  if (!(error instanceof HttpError)) return new SettingsRefusal(otherwise, { cause: error });
  const known = error.problem?.code ? REFUSAL[error.problem.code] : undefined;
  return new SettingsRefusal(known ?? (error.isClientError ? 'not-done' : otherwise), { cause: error });
};

export function createHttpAssistantSettings(http: HttpClient): AssistantSettings {
  return {
    async current({ signal } = {}) {
      const dto = await query<AdminGetAssistantUsageSettingsDto>(http, { service: 'agent', name: 'AdminGetAssistantUsageSettings', ...(signal ? { signal } : {}) });
      return {
        values: { monthlyCap: dto.monthlyCapUsd, ...dto.requestLimits },
        lastChanges: Object.fromEntries(
          Object.entries(dto.lastChanges).map(([name, change]) => [name, change && { at: new Date(change.at), by: change.by }]),
        ) as Record<SettingName, { at: Date; by: string } | null>,
        exceptions: dto.exceptions.map((e) => ({ familyId: e.familyId, familyName: e.familyName, capUsd: e.monthlyCapUsd, until: e.until, reason: e.reasonText, by: e.setBy })),
      };
    },
    async changes({ cursor, signal } = {}) {
      const page = await query<AdminListAssistantSettingChangesDto>(http, {
        service: 'agent',
        name: 'AdminListAssistantSettingChanges',
        ...(cursor ? { params: { cursor } } : {}),
        ...(signal ? { signal } : {}),
      });
      return { items: page.items.map(changeOf).filter((change) => change !== null), nextCursor: page.nextCursor };
    },
    async prepare(edit, part) {
      try {
        const { result } = await command<PreviewDto>(http, { service: 'agent', name: COMMAND[part], body: { ...bodyOf(edit, part), dryRun: true } });
        if (!result) throw new Error('preview without result');
        return {
          part,
          confirmationId: result.confirmationId,
          expiresAt: new Date(result.expiresAt),
          signInNeeded: result.recentPasskeyRequired,
          effect: effectOf(part, result.counts ?? {}),
        };
      } catch (error) {
        throw refusalOf(error, 'not-done');
      }
    },
    async execute(edit, part, confirmationId) {
      try {
        // One key per confirmation: a repeated request never makes the change twice.
        await command(http, { service: 'agent', name: COMMAND[part], body: { ...bodyOf(edit, part), confirmationId }, idempotencyKey: confirmationId });
      } catch (error) {
        throw refusalOf(error, 'outcome-unknown');
      }
    },
  };
}
