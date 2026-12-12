// HTTP adapter of LibraryGateway (owned by the library/plan capability).

import type { HttpClient } from '@mfp/web-networking';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import type { HttpHousehold } from './http-household.ts';

export function createHttpLibraryGateway(_http: HttpClient, _household: HttpHousehold): LibraryGateway {
  return {} as LibraryGateway; // filled by the library/plan capability
}
