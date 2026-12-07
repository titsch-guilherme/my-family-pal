import { commandPath, queryPath, type CommandAccepted, type ServiceSlug } from '@mfp/contracts';
import type { HttpClient, QueryParams } from './http-client.ts';
import { newIdempotencyKey } from './ids.ts';

export interface CommandCall<TBody> {
  readonly service: ServiceSlug;
  /** Major do contrato. Padrão 1. */
  readonly major?: number;
  /** Nome do command, ex.: `CreateInvite`. */
  readonly name: string;
  readonly body: TBody;
  /**
   * Uma chave por tentativa de ação do usuário (clique em "Salvar"), reutilizada nas retentativas
   * automáticas. Se omitida, uma nova chave é gerada para esta chamada.
   */
  readonly idempotencyKey?: string;
  readonly signal?: AbortSignal;
}

export interface QueryCall {
  readonly service: ServiceSlug;
  readonly major?: number;
  /** Nome da query, ex.: `ListFamilyMembers`. */
  readonly name: string;
  readonly params?: QueryParams;
  readonly signal?: AbortSignal;
}

/** `POST /api/<servico>/v<major>/commands/<Nome>` com `Idempotency-Key`. */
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
    ...(call.signal ? { signal: call.signal } : {}),
  });
  return response.data;
}
