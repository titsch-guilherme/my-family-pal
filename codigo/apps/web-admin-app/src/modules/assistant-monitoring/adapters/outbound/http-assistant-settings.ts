import { command, query, type HttpClient } from '@mfp/web-networking';
import {
  LIMITS,
  type AssistantSettings,
  type CapEffect,
  type Channel,
  type EditPart,
  type LimitCuts,
  type LimitName,
  type SettingChange,
  type SettingName,
  type SettingsEdit,
} from '../../domain/settings.ts';
import { refusalOf } from './refusal.ts';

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
  readonly nextCursor?: string | null;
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

export function createHttpAssistantSettings(http: HttpClient): AssistantSettings {
  return {
    async current({ signal } = {}) {
      const page = (cursor?: string) =>
        query<AdminGetAssistantUsageSettingsDto>(http, {
          service: 'agent',
          name: 'AdminGetAssistantUsageSettings',
          ...(cursor ? { params: { cursor } } : {}),
          ...(signal ? { signal } : {}),
        });
      const dto = await page();
      const exceptions = [...dto.exceptions];
      // Every page: the tab counts the exceptions and searches among all of them.
      for (let cursor = dto.nextCursor; cursor; ) {
        const next = await page(cursor);
        exceptions.push(...next.exceptions);
        cursor = next.nextCursor;
      }
      return {
        values: { monthlyCap: dto.monthlyCapUsd, ...dto.requestLimits },
        lastChanges: Object.fromEntries(
          Object.entries(dto.lastChanges).map(([name, change]) => [name, change && { at: new Date(change.at), by: change.by }]),
        ) as Record<SettingName, { at: Date; by: string } | null>,
        exceptions: exceptions.map((e) => ({ familyId: e.familyId, familyName: e.familyName, capUsd: e.monthlyCapUsd, until: e.until, reason: e.reasonText, by: e.setBy })),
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
