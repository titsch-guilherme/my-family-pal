// The two steps of a command of the management API (RN-BKO-MCP-004): the preview, then the execution with its id.
import { command, HttpError, type HttpClient } from '@mfp/web-networking';
import { CatalogRefusal, type CatalogRefusalReason } from '../../domain/base-catalog.ts';

/** `code` of the problems the screens explain. */
const REFUSAL: Readonly<Record<string, CatalogRefusalReason>> = {
  version_conflict: 'version-conflict',
  concurrent_update: 'version-conflict',
  role_not_allowed: 'role-not-allowed',
  duplicate_barcode: 'duplicate-barcode',
  'macros-over-100': 'invalid-values',
};

const reasonOf = (error: unknown, otherwise: CatalogRefusalReason): CatalogRefusalReason => {
  if (!(error instanceof HttpError)) return otherwise;
  const known = error.problem?.code ? REFUSAL[error.problem.code] : undefined;
  return known ?? (error.isClientError ? 'not-done' : otherwise);
};

export async function refusing<T>(run: () => Promise<T>, otherwise: CatalogRefusalReason = 'not-done'): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new CatalogRefusal(reasonOf(error, otherwise), { cause: error });
  }
}

export const prepared = (http: HttpClient, name: string, body: object): Promise<string> =>
  refusing(async () => {
    const { result } = await command<{ readonly confirmationId: string }>(http, { service: 'nutrition', name, body: { ...body, dryRun: true } });
    if (!result) throw new Error('preview without result');
    return result.confirmationId;
  });

/** One key per confirmation: a repeated request never makes the change twice. */
export const confirmed = <T>(http: HttpClient, name: string, body: object, confirmationId: string): Promise<T> =>
  refusing(async () => {
    const { result } = await command<T>(http, { service: 'nutrition', name, body: { ...body, confirmationId }, idempotencyKey: confirmationId });
    if (!result) throw new Error('command without result');
    return result;
  }, 'outcome-unknown');
