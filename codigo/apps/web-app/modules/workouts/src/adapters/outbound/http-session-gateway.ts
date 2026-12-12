// HTTP adapter of SessionGateway (owned by the execucao-de-treino capability).

import type { HttpClient } from '@mfp/web-networking';
import type { SessionGateway } from '../../domain/session-gateway.ts';
import type { HttpHousehold } from './http-household.ts';

export function createHttpSessionGateway(_http: HttpClient, _household: HttpHousehold): SessionGateway {
  return {};
}
