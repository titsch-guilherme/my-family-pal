import type { Session } from '@mfp/admin-kit/core';
import { EXPORT_DAYS, EXPORT_SERVICES, type ExportFiles } from '@mfp/service-kit/data-export';
import { NotFoundError } from '@mfp/service-kit/errors';
import type { Clock } from './queries.ts';

/** After the retries of the queue, a part that is still missing does not come by itself. */
const PART_MINUTES = 30;

const goneAt = (exportedAt: string): Date => new Date(Date.parse(exportedAt) + EXPORT_DAYS * 24 * 60 * 60 * 1000);

/** RN-BKO-ACAO-005: the file is available for 7 days. */
export const isExportGone = (exportedAt: string, now: Date): boolean => goneAt(exportedAt) <= now;

/** QRY-AdminGetUserDataExport: only the operator who made the export reaches it (RN-BKO-ACAO-005). */
export const createAdminDataExport =
  (files: ExportFiles, clock: Clock) =>
  async ({ exportId }: { readonly exportId: string }, { operator }: Session) => {
    const found = await files.find(exportId);
    if (found?.requestedBy !== operator.operatorId) throw new NotFoundError('Export not found.', 'export-not-found');
    const now = clock.now();
    if (isExportGone(found.requestedAt, now)) return { exportId, status: 'expired' as const, parts: [], download: null };
    const late = now.getTime() - Date.parse(found.requestedAt) > PART_MINUTES * 60 * 1000;
    const parts = EXPORT_SERVICES.map((service) => ({ service, status: found.ready.includes(service) ? ('ready' as const) : late ? ('failed' as const) : ('pending' as const) }));
    if (parts.some(({ status }) => status !== 'ready')) return { exportId, status: late ? ('failed' as const) : ('preparing' as const), parts, download: null };
    return { exportId, status: 'ready' as const, parts, download: { ...(await files.link(exportId)), expiresAt: goneAt(found.requestedAt).toISOString() } };
  };

export type AdminDataExport = ReturnType<typeof createAdminDataExport>;
