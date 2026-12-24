import type { Clock } from '@mfp/admin-kit/core';
import { ALERT_RULES, alertsOf } from '../../domain/alerts.ts';
import { isPauseInForce } from '../../domain/team-controls.ts';
import type { ControlsStore } from '../../ports/admin/controls-store.ts';
import type { UsageLedger } from '../../ports/admin/usage-ledger.ts';

/** The team looks at them every week (RN-BKO-USOIA-009). */
const ALERT_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1_000;
/** Limits of the contract. */
const [MAX_PAUSES, MAX_ALERTS] = [1_000, 200];

export interface ControlsReportDeps {
  readonly controls: Pick<ControlsStore, 'pauses'>;
  readonly usage: Pick<UsageLedger, 'signalsSince'>;
  readonly clock: Clock;
}

/** QRY-AdminListAssistantControls (RF-BKO-USOIA-007). The confirmations come with RF-BKO-USOIA-008. */
export const listControls =
  ({ controls, usage, clock }: ControlsReportDeps) =>
  async ({ familyId }: { readonly familyId?: string }) => {
    const now = clock.now();
    const isAsked = (each: { readonly familyId: string }): boolean => familyId === undefined || each.familyId === familyId;
    const [pauses, signals] = await Promise.all([controls.pauses(), usage.signalsSince(new Date(now.getTime() - ALERT_DAYS * DAY_MS).toISOString())]);
    return {
      pauses: pauses
        .filter((pause) => isAsked(pause) && isPauseInForce(pause, now))
        .toSorted((a, b) => b.setAt.localeCompare(a.setAt))
        .slice(0, MAX_PAUSES),
      alerts: alertsOf(signals).filter(isAsked).slice(0, MAX_ALERTS),
      alertRules: ALERT_RULES,
      confirmationOverrides: [],
      tools: [],
      nextCursor: null,
    };
  };
