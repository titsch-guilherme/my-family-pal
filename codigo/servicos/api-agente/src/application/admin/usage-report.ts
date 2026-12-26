import type { Clock } from '@mfp/admin-kit/core';
import { ValidationError } from '@mfp/service-kit/errors';
import { monthOf } from '../../domain/limits.ts';
import { isMonth, rankingOf, summaryOf, type FamilyUsageRow, type MonthSummary } from '../../domain/usage-report.ts';
import type { SettingsStore } from '../../ports/admin/settings-store.ts';
import type { ControlsStore } from '../../ports/admin/controls-store.ts';
import type { UsageLedger } from '../../ports/admin/usage-ledger.ts';
import { exceptionsInForce } from './team-controls.ts';

const PAGE = 100;

export interface UsageReportDeps {
  readonly settings: Pick<SettingsStore, 'inForce'>;
  readonly usage: Pick<UsageLedger, 'families'>;
  readonly controls: Pick<ControlsStore, 'exceptions'>;
  readonly clock: Clock;
}

export interface GetUsage {
  readonly familyId?: string;
  readonly month?: string;
  /** Id of the last family of the page before. */
  readonly cursor?: string;
}

export interface UsagePage {
  readonly month: string;
  readonly summary: MonthSummary;
  readonly families: readonly FamilyUsageRow[];
  readonly nextCursor: string | null;
}

/** QRY-AdminGetAssistantUsage (RF-BKO-USOIA-005): the month of all families, or of one. */
export const getUsage =
  ({ settings, usage, controls, clock }: UsageReportDeps) =>
  async ({ familyId, month = monthOf(clock.now()), cursor }: GetUsage): Promise<UsagePage> => {
    if (!isMonth(month)) throw new ValidationError('Mês inválido.', [{ pointer: '/month', detail: 'YYYY-MM' }]);
    const [families, { settings: inForce }, exceptions] = await Promise.all([usage.families(month, familyId), settings.inForce(), exceptionsInForce({ controls, clock })]);
    const ranking = rankingOf(families, month, inForce.monthlyCapUsd, new Map(exceptions.map((exception) => [exception.familyId, exception.monthlyCapUsd])));
    const start = cursor === undefined ? 0 : ranking.findIndex((family) => family.familyId === cursor) + 1;
    const page = ranking.slice(start, start + PAGE);
    return { month, summary: summaryOf(ranking), families: page, nextCursor: start + PAGE < ranking.length ? (page.at(-1)?.familyId ?? null) : null };
  };
