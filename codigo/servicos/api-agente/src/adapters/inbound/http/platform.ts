import { ValidationError } from '@mfp/service-kit';
import type { Platform } from '../../../ports/caller.ts';

const PLATFORMS: ReadonlySet<string> = new Set<Platform>(['web', 'android', 'ios']);

const isPlatform = (value: string): value is Platform => PLATFORMS.has(value);

/** Without the header, the web-app: the one with no resource of the device to offer (DEC-1550). */
export const platformOf = (header: string | string[] | undefined): Platform => {
  const value = (Array.isArray(header) ? header[0] : header)?.trim();
  if (!value) return 'web';
  if (!isPlatform(value)) throw new ValidationError('X-Client-Platform must be web, android or ios.', [{ pointer: 'header:x-client-platform', detail: 'unknown platform' }]);
  return value;
};
