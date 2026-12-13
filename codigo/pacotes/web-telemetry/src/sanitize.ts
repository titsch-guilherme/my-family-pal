import type { TelemetryAttributes, TelemetryValue } from './telemetry.ts';

/** Keys that never leave the device, even if someone passes them by mistake. */
const FORBIDDEN_KEY = /(name|nome|email|e-mail|phone|telefone|cpf|token|password|senha|address|endereco|birth|nascimento|weight|peso|height|altura|health|saude|message|mensagem|texto|body|prompt)/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const JWT = /^ey[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./;
const MAX_STRING = 120;

/**
 * Removes attributes with a sensitive key or a value that looks like an e-mail/JWT and truncates long strings.
 * Explicit safe keys (e.g. `status`, `moduleId`, `route`) pass.
 */
export function sanitizeAttributes(attributes: TelemetryAttributes | undefined): Record<string, TelemetryValue> {
  const out: Record<string, TelemetryValue> = {};
  for (const [key, value] of Object.entries(attributes ?? {})) {
    if (FORBIDDEN_KEY.test(key)) continue;
    if (typeof value === 'string') {
      if (EMAIL.test(value) || JWT.test(value)) continue;
      out[key] = value.length > MAX_STRING ? value.slice(0, MAX_STRING) : value;
    } else {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Removes query and hash and replaces segments that look like an identifier/token with `:id`.
 * Use when there is no route template (e.g. URL of a resource that failed).
 */
export function sanitizeUrl(url: string): string {
  let path = url;
  try {
    const parsed = new URL(url, 'https://placeholder.invalid');
    path = url.startsWith('http') ? `${parsed.origin}${parsed.pathname}` : parsed.pathname;
  } catch {
    path = url.split(/[?#]/)[0] ?? '';
  }
  return path
    .split('/')
    .map((segment) => (/^[A-Za-z0-9_-]{16,}$/.test(segment) || /^\d+$/.test(segment) || /^[0-9a-f-]{36}$/i.test(segment) ? ':id' : segment))
    .join('/');
}

export interface ErrorDescription {
  readonly name: string;
  readonly kind?: string;
  readonly status?: number;
  readonly code?: string;
}

/** Error metadata only; the message may hold personal data and is not sent. */
export function describeError(error: unknown): ErrorDescription {
  if (typeof error !== 'object' || error === null) return { name: typeof error };
  const e = error as { name?: unknown; kind?: unknown; status?: unknown; code?: unknown; problem?: { code?: unknown } };
  const code = typeof e.code === 'string' ? e.code : typeof e.problem?.code === 'string' ? e.problem.code : undefined;
  return {
    name: typeof e.name === 'string' ? e.name : 'Error',
    ...(typeof e.kind === 'string' ? { kind: e.kind } : {}),
    ...(typeof e.status === 'number' ? { status: e.status } : {}),
    ...(code ? { code } : {}),
  };
}
