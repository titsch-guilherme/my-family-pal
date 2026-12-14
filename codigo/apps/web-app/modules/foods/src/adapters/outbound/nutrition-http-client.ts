// Every call to the nutrition service (`/api/nutrition`) carries `X-Time-Zone` with the device's IANA time zone
// (DEC-333, as DEC-120 for the health service): the service computes "today" for the diary and the menu in it. Calls to
// other services go out unchanged.

import type { HttpClient, HttpRequest } from '@mfp/web-networking';

export const TIME_ZONE_HEADER = 'X-Time-Zone';

const NUTRITION_PATH = '/api/nutrition/';

/** IANA time zone of the device (e.g. `America/Sao_Paulo`). */
export const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function withTimeZone(http: HttpClient, timeZone: () => string = deviceTimeZone): HttpClient {
  return {
    request<T>(request: HttpRequest) {
      return http.request<T>(request.path.startsWith(NUTRITION_PATH) ? { ...request, headers: { ...request.headers, [TIME_ZONE_HEADER]: timeZone() } } : request);
    },
  };
}
