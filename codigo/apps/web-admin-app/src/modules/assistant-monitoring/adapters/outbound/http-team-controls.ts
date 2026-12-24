import { query, type HttpClient } from '@mfp/web-networking';
import { alertId, type Alert, type AlertKind, type Pause, type Target, type TeamControls } from '../../domain/controls.ts';

interface AdminListAssistantControlsDto {
  readonly pauses: readonly (Target & { readonly until: string | null; readonly reasonText: string; readonly setBy: string; readonly setAt: string })[];
  readonly alerts: readonly (Target & { readonly kind: AlertKind; readonly detectedAt: string; readonly counts: Alert['counts'] })[];
  readonly alertRules: readonly { readonly kind: AlertKind; readonly threshold: number }[];
  readonly nextCursor: string | null;
}

const targetOf = ({ familyId, familyName, userId, userName }: Target): Target => ({ familyId, familyName, userId, userName });

export function createHttpTeamControls(http: HttpClient): TeamControls {
  return {
    async current({ familyId, signal } = {}) {
      const pauses: Pause[] = [];
      const alerts: Alert[] = [];
      const thresholds: Partial<Record<AlertKind, number>> = {};
      let cursor: string | null = null;
      // Every page: a pause left out of the weekly review would be forgotten.
      do {
        const page: AdminListAssistantControlsDto = await query<AdminListAssistantControlsDto>(http, {
          service: 'agent',
          name: 'AdminListAssistantControls',
          params: { ...(familyId ? { familyId } : {}), ...(cursor ? { cursor } : {}) },
          ...(signal ? { signal } : {}),
        });
        pauses.push(...page.pauses.map((pause) => ({ ...targetOf(pause), until: pause.until, reason: pause.reasonText, by: pause.setBy, since: new Date(pause.setAt) })));
        alerts.push(...page.alerts.map(({ kind, detectedAt, counts, ...about }) => ({ ...targetOf(about), id: alertId(kind, about), kind, detectedAt: new Date(detectedAt), counts })));
        for (const { kind, threshold } of page.alertRules) thresholds[kind] = threshold;
        cursor = page.nextCursor;
      } while (cursor);
      return { pauses, alerts, thresholds };
    },
  };
}
