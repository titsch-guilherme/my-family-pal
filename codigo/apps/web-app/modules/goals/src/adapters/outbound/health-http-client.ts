// Every call to the health service (`/api/health`) carries `X-Time-Zone` with the device's IANA time zone (DEC-081);
// calls to other services go out unchanged.

import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { deviceTimeZone } from './local-date.ts';

export const TIME_ZONE_HEADER = 'X-Time-Zone';

const HEALTH_PATH = '/api/health/';

export function withTimeZone(http: HttpClient, timeZone: () => string = deviceTimeZone): HttpClient {
  return {
    request<T>(request: HttpRequest) {
      return http.request<T>(request.path.startsWith(HEALTH_PATH) ? { ...request, headers: { ...request.headers, [TIME_ZONE_HEADER]: timeZone() } } : request);
    },
  };
}
