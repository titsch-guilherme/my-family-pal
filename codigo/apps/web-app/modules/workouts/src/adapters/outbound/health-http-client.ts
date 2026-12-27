// Every call to the health service (`/api/health`) carries `X-Time-Zone` with the device's IANA time zone (DEC-120) and
// `Accept-Language` with the language of the app: the service names the exercises in it, and the browser would send its
// own, which may not be the one the person chose (RF-SAU-EXERCICIO-001 C03). Calls to other services go out unchanged.

import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { uiLocale } from '@mfp/web-navigation';
import { deviceTimeZone } from './local-date.ts';

export const TIME_ZONE_HEADER = 'X-Time-Zone';

const HEALTH_PATH = '/api/health/';

export function withDevice(http: HttpClient, timeZone: () => string = deviceTimeZone): HttpClient {
  return {
    request<T>(request: HttpRequest) {
      return http.request<T>(request.path.startsWith(HEALTH_PATH) ? { ...request, headers: { ...request.headers, [TIME_ZONE_HEADER]: timeZone(), 'Accept-Language': uiLocale() } } : request);
    },
  };
}
