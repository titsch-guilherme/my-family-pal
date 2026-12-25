import { commandPath, queryPath, type CommandAccepted, type ServiceSlug } from '@mfp/contracts';
import type { HttpClient, QueryParams } from './http-client.ts';
import { newIdempotencyKey } from './ids.ts';

export interface CommandCall<TBody> {
  readonly service: ServiceSlug;
  /** Major version of the contract. Default 1. */
  readonly major?: number;
  /** Command name, e.g. `CreateInvite`. */
  readonly name: string;
  readonly body: TBody;
  /**
   * One key per user action attempt (click on "Save"), reused in the automatic
   * retries. If omitted, a new key is generated for this call.
   */
  readonly idempotencyKey?: string;
  readonly signal?: AbortSignal;
}

export interface QueryCall {
  readonly service: ServiceSlug;
  readonly major?: number;
  /** Query name, e.g. `ListFamilyMembers`. */
  readonly name: string;
  readonly params?: QueryParams;
  /**
   * Parameters the contract lists in `headerParams` (a search term, a reason): they go in `X-Mfp-Admin-Params`, because a
   * URL ends up in access logs and in the telemetry. Only the management API reads it (ADR-0061).
   */
  readonly sensitiveParams?: Readonly<Record<string, unknown>>;
  /** IANA zone of who asks (`X-Time-Zone`), for a query that depends on what "today" is. */
  readonly timeZone?: string;
  readonly signal?: AbortSignal;
}

export const ADMIN_PARAMS_HEADER = 'x-mfp-admin-params';

/** JSON in base64url. Goes through UTF-8, because `btoa` refuses anything beyond Latin-1. */
export const encodeAdminParams = (params: Readonly<Record<string, unknown>>): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(params))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** `POST /api/<service>/v<major>/commands/<Name>` with `Idempotency-Key`. */
export async function command<TResult = unknown, TBody = unknown>(
  client: HttpClient,
  call: CommandCall<TBody>,
): Promise<CommandAccepted<TResult>> {
  const response = await client.request<CommandAccepted<TResult>>({
    method: 'POST',
    path: commandPath(call.service, call.major ?? 1, call.name),
    body: call.body,
    idempotencyKey: call.idempotencyKey ?? newIdempotencyKey(),
    ...(call.signal ? { signal: call.signal } : {}),
  });
  return response.data;
}

/** `GET /api/<servico>/v<major>/queries/<Nome>?<params>`. */
export async function query<TResult>(client: HttpClient, call: QueryCall): Promise<TResult> {
  const response = await client.request<TResult>({
    method: 'GET',
    path: queryPath(call.service, call.major ?? 1, call.name),
    ...(call.params ? { query: call.params } : {}),
    headers: {
      ...(call.sensitiveParams ? { [ADMIN_PARAMS_HEADER]: encodeAdminParams(call.sensitiveParams) } : {}),
      ...(call.timeZone ? { 'x-time-zone': call.timeZone } : {}),
    },
    ...(call.signal ? { signal: call.signal } : {}),
  });
  return response.data;
}
