// Export of the data of a person at their request (RF-BKO-ACAO-007, RN-BKO-ACAO-005): each service writes its own part as
// JSON, in the same place, and the file is put together once all of them are there.
import type { CloudEvent } from '@mfp/contracts';

export const DATA_EXPORT_REQUESTED = 'mfp.family.UserDataExportRequested.v1';

export const EXPORT_SERVICES = ['family', 'nutrition', 'health', 'planner', 'notifications', 'agent'] as const;
export type ExportService = (typeof EXPORT_SERVICES)[number];

/** RN-BKO-ACAO-005: how long the file can be downloaded. */
export const EXPORT_DAYS = 7;

/** Who asked for the export and when: it goes with the first part. */
export interface ExportRequest {
  readonly requestedBy: string;
  readonly requestedAt: string;
}

export interface ExportParts {
  /** The same part again replaces what was there. `request`: only with the first one, of the service that takes the request. */
  put(exportId: string, service: ExportService, data: unknown, request?: ExportRequest): Promise<void>;
}

export interface ExportFile {
  readonly url: string;
  readonly fileName: string;
  readonly sizeBytes: number;
}

export interface StoredExport extends ExportRequest {
  readonly ready: ReadonlyArray<ExportService>;
}

export interface ExportFiles {
  /** `undefined` when there is no such export, or no longer. */
  find(exportId: string): Promise<StoredExport | undefined>;
  /** Puts the parts together in one file, the first time, and gives a short-lived link to it. */
  link(exportId: string): Promise<ExportFile>;
}

export interface ExportSubject {
  readonly userId: string;
  /** `undefined` when the person has no family. */
  readonly familyId: string | undefined;
}

/** What a service keeps about the person; `null` when it keeps nothing. */
export type CollectPersonData = (subject: ExportSubject) => Promise<unknown>;

const NO_FAMILY = 'none';

/** Reaction of a service to a request: writes its part, even when it has nothing, so that the file does not wait for it. */
export const createDataExport =
  (service: ExportService, collect: CollectPersonData, parts: ExportParts) =>
  async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
    if (event.type !== DATA_EXPORT_REQUESTED) return 'ignored';
    const { exportId, userId } = (event.data ?? {}) as { readonly exportId?: unknown; readonly userId?: unknown };
    if (typeof exportId !== 'string' || !exportId || typeof userId !== 'string' || !userId) throw new Error('UserDataExportRequested without exportId or userId.');
    const familyId = event.familyid && event.familyid !== NO_FAMILY ? event.familyid : undefined;
    await parts.put(exportId, service, await collect({ userId, familyId }));
    return 'applied';
  };

type Json = Readonly<Record<string, unknown>>;

/**
 * What a record of a family says about one member, without what it says about the others: a record of someone else is out,
 * and one of the whole family (a menu, a recipe) counts when it mentions the member, less the entries of the others.
 */
export const aboutMember = (record: Json, memberId: string, others: ReadonlySet<string>): Json | undefined => {
  if (typeof record['memberId'] === 'string' ? record['memberId'] !== memberId : !JSON.stringify(record).includes(memberId)) return undefined;
  const mentionsOther = (text: string): boolean => [...others].some((id) => text.includes(id));
  const isOfOther = (value: unknown): boolean =>
    typeof value === 'string' ? mentionsOther(value) : typeof value === 'object' && value !== null && others.has((value as { readonly memberId?: string }).memberId ?? '');
  const own = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.filter((item) => !isOfOther(item)).map(own);
    if (typeof value !== 'object' || value === null) return value;
    return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => (mentionsOther(key) ? [] : [[key, own(item)]])));
  };
  return own(record) as Json;
};
