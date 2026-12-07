import type { RequestIdGenerator } from './http-client.ts';

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const randomHex = (byteLength: number): string => {
  const bytes = new Uint8Array(byteLength);
  // W3C Trace Context proíbe IDs só com zeros; a chance é desprezível, mas garantimos.
  do {
    globalThis.crypto.getRandomValues(bytes);
  } while (bytes.every((b) => b === 0));
  return toHex(bytes);
};

/** `traceparent` W3C (versão 00, flag sampled), ex.: `00-<32 hex>-<16 hex>-01`. */
export const createTraceparent = (): string => `00-${randomHex(16)}-${randomHex(8)}-01`;

export const createCorrelationId = (): string => globalThis.crypto.randomUUID();

/** Uma chave por tentativa de ação do usuário; reutilize-a nas retentativas da mesma ação. */
export const newIdempotencyKey = (): string => globalThis.crypto.randomUUID();

export const defaultRequestIds: RequestIdGenerator = {
  correlationId: createCorrelationId,
  traceparent: createTraceparent,
  idempotencyKey: newIdempotencyKey,
};

export const TRACEPARENT_PATTERN = /^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/;
