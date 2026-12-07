import type { TelemetryAttributes, TelemetryValue } from './telemetry.ts';

/** Chaves que nunca saem do dispositivo, mesmo que alguém as passe por engano. */
const FORBIDDEN_KEY = /(name|nome|email|e-mail|phone|telefone|cpf|token|password|senha|address|endereco|birth|nascimento|weight|peso|height|altura|health|saude|message|mensagem|texto|body|prompt)/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const JWT = /^ey[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./;
const MAX_STRING = 120;

/**
 * Remove atributos com chave sensível ou valor com cara de e-mail/JWT e trunca strings longas.
 * Chaves seguras explícitas (ex.: `status`, `moduleId`, `route`) passam.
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
 * Remove query e hash e troca segmentos com cara de identificador/token por `:id`.
 * Use quando não houver template de rota (ex.: URL de recurso que falhou).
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

/** Só metadados do erro; a mensagem pode conter dados pessoais e não é enviada. */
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
