import type { Clock } from '@mfp/admin-kit/core';
import { ALERT_RULES, alertsOf } from '../../domain/alerts.ts';
import { isPauseInForce } from '../../domain/team-controls.ts';
import type { ControlsStore } from '../../ports/admin/controls-store.ts';
import type { UsageLedger } from '../../ports/admin/usage-ledger.ts';
import { pageOf } from './paging.ts';

/** The team looks at them every week (RN-BKO-USOIA-009). */
const ALERT_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1_000;

export interface ControlsReportDeps {
  readonly controls: Pick<ControlsStore, 'pauses'>;
  readonly usage: Pick<UsageLedger, 'signalsSince'>;
  readonly clock: Clock;
}

/** QRY-AdminListAssistantControls (RF-BKO-USOIA-007). The confirmation overrides stay empty until they have a service. */
export const listControls =
  ({ controls, usage, clock }: ControlsReportDeps) =>
  async ({ familyId, cursor }: { readonly familyId?: string; readonly cursor?: string }) => {
    const now = clock.now();
    const isAsked = (each: { readonly familyId: string }): boolean => familyId === undefined || each.familyId === familyId;
    const [pauses, signals] = await Promise.all([controls.pauses(), usage.signalsSince(new Date(now.getTime() - ALERT_DAYS * DAY_MS).toISOString())]);
    const inForce = pauses.filter((pause) => isAsked(pause) && isPauseInForce(pause, now)).toSorted((a, b) => b.setAt.localeCompare(a.setAt));
    // One list for the cursor: the alerts start where the pauses end.
    const { items, nextCursor } = pageOf([...inForce.map((pause) => ({ pause })), ...alertsOf(signals).filter(isAsked).map((alert) => ({ alert }))], cursor);
    return {
      pauses: items.flatMap((item) => ('pause' in item ? [item.pause] : [])),
      alerts: items.flatMap((item) => ('alert' in item ? [item.alert] : [])),
      alertRules: ALERT_RULES,
      confirmationOverrides: [],
      tools: [],
      nextCursor,
    };
  };
