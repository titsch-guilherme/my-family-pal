import type { RequestIdGenerator } from './http-client.ts';

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const randomHex = (byteLength: number): string => {
  const bytes = new Uint8Array(byteLength);
  // W3C Trace Context forbids all-zero IDs; the chance is negligible, but we make sure.
  do {
    globalThis.crypto.getRandomValues(bytes);
  } while (bytes.every((b) => b === 0));
  return toHex(bytes);
};

/** W3C `traceparent` (version 00, sampled flag), e.g. `00-<32 hex>-<16 hex>-01`. */
export const createTraceparent = (): string => `00-${randomHex(16)}-${randomHex(8)}-01`;

export const createCorrelationId = (): string => globalThis.crypto.randomUUID();

/** One key per user action attempt; reuse it in the retries of the same action. */
export const newIdempotencyKey = (): string => globalThis.crypto.randomUUID();

export const defaultRequestIds: RequestIdGenerator = {
  correlationId: createCorrelationId,
  traceparent: createTraceparent,
  idempotencyKey: newIdempotencyKey,
};

export const TRACEPARENT_PATTERN = /^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/;
