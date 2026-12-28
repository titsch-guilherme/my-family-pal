// Local composition of the CQRS services (ADR-0067): what only `server.ts` (pnpm local:up) and the tests may use.
// Nothing here may be imported by a Lambda entry point (`main/*lambda.ts`, `main/container.ts`); the service build
// (`scripts/lambda-build.ts`) and `verificar-sem-mock` fail if any of it reaches a bundle of dev or prod.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import type { Actor, ActorType, FamilyRole, LocalIdentity } from '../context.ts';
import { EXPORT_SERVICES, type ExportFile, type ExportFiles, type ExportParts, type ExportRequest, type ExportService, type StoredExport } from '../data-export/index.ts';
import { CipherError, type CipherContext, type FieldCipher } from '../field-cipher.ts';
import type { IdempotencyRecord, IdempotencyStore } from '../idempotency.ts';
import { ROLES, buildActor } from '../plugins/auth-context.ts';

/** Environments where the local composition may run. */
export const isLocalEnv = (env: string): boolean => env === 'local' || env === 'test';

/** Refuses the local composition outside `local`/`test` (defense in depth: the AWS bundles do not even carry it). */
export const assertLocalEnv = (env: string): void => {
  if (!isLocalEnv(env)) throw new Error(`The local composition only runs in local/test (env=${env}).`);
};

/** In-memory implementation (tests and local runs). */
export class InMemoryIdempotencyStore implements IdempotencyStore {
  readonly mode = 'after-response' as const;
  readonly #records = new Map<string, IdempotencyRecord>();
  readonly #now: () => number;

  constructor(now: () => number = () => Date.now()) {
    this.#now = now;
  }

  find(scope: string, key: string): Promise<IdempotencyRecord | undefined> {
    const id = `${scope}#${key}`;
    const record = this.#records.get(id);
    if (record && record.expiresAt * 1000 <= this.#now()) {
      this.#records.delete(id);
      return Promise.resolve(undefined);
    }
    return Promise.resolve(record);
  }

  save(record: IdempotencyRecord): Promise<void> {
    const id = `${record.scope}#${record.key}`;
    if (!this.#records.has(id)) this.#records.set(id, record);
    return Promise.resolve();
  }
}

/** Header (JSON) the local edge (`codigo/ambiente-local`) and the tests use to say who is acting. */
export const DEV_ACTOR_HEADER = 'x-dev-actor';

const ACTOR_TYPES: ReadonlySet<string> = new Set<ActorType>(['user', 'assistant', 'admin', 'system']);

const devHeader = (request: FastifyRequest): Record<string, unknown> | undefined => {
  const raw = request.headers[DEV_ACTOR_HEADER];
  if (typeof raw !== 'string' || raw.length === 0) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Identity from the `x-dev-actor` header (`{"userId","memberships":{"<familyId>":"admin"},"type"}` plus the profile
 * claims `email`, `name`, `picture`, `authTime`, and `mcpClient`: the AI client, when it is as the MCP server of the members).
 */
export const devHeaderIdentity: LocalIdentity = {
  actor(request, requestedFamilyId): Actor | undefined {
    const parsed = devHeader(request);
    if (!parsed || typeof parsed.userId !== 'string' || parsed.userId.length === 0) return undefined;
    const memberships: Record<string, FamilyRole> = {};
    if (parsed.memberships && typeof parsed.memberships === 'object') {
      for (const [id, role] of Object.entries(parsed.memberships)) {
        if (typeof role === 'string' && ROLES.has(role)) memberships[id] = role as FamilyRole;
      }
    }
    const type = typeof parsed.type === 'string' && ACTOR_TYPES.has(parsed.type) ? (parsed.type as ActorType) : 'user';
    const actor = buildActor(parsed.userId, memberships, requestedFamilyId, type);
    return typeof parsed.mcpClient === 'string' ? { ...actor, origin: { via: 'mcp', client: parsed.mcpClient } } : actor;
  },
  profileClaims: (request) => devHeader(request),
};

const LOCAL_PREFIX = 'local.v1.';

/** Canonical form of the context (sorted keys) used as GCM additional data. */
const aad = (context: CipherContext): Buffer =>
  Buffer.from(JSON.stringify(Object.keys(context).sort().map((k) => [k, context[k]])), 'utf8');

/** AES-256-GCM with a 32-byte key (base64). Only for `local` and `test`. */
export function createLocalFieldCipher(keyBase64: string): FieldCipher {
  const key = Buffer.from(keyBase64, 'base64');
  if (key.length !== 32) throw new CipherError('The local key must be 32 bytes (base64).');
  return {
    async encrypt(plaintext, context) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, iv);
      cipher.setAAD(aad(context));
      const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
      return LOCAL_PREFIX + [iv, cipher.getAuthTag(), body].map((b) => b.toString('base64url')).join('.');
    },
    async decrypt(ciphertext, context) {
      if (!ciphertext.startsWith(LOCAL_PREFIX)) throw new CipherError('Formato de cifra desconhecido.');
      const [iv, tag, body] = ciphertext.slice(LOCAL_PREFIX.length).split('.').map((p) => Buffer.from(p, 'base64url'));
      if (!iv || !tag || !body) throw new CipherError('Cifra incompleta.');
      try {
        const decipher = createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAAD(aad(context));
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8');
      } catch {
        throw new CipherError('Could not decrypt (different key or context).');
      }
    },
  };
}

/** Fixed development key of the local cipher: protects nothing real (the local stack has no real invites). */
export const LOCAL_DEVELOPMENT_KEY = Buffer.alloc(32, 7).toString('base64');


/** Exports of personal data kept in memory: the parts as each service wrote them (RF-BKO-ACAO-007). */
export class InMemoryExports implements ExportParts, ExportFiles {
  readonly exports = new Map<string, Partial<Record<ExportService, unknown>>>();
  readonly requests = new Map<string, ExportRequest>();

  async put(exportId: string, service: ExportService, data: unknown, request?: ExportRequest): Promise<void> {
    this.exports.set(exportId, { ...this.exports.get(exportId), [service]: structuredClone(data) });
    if (request) this.requests.set(exportId, request);
  }

  async find(exportId: string): Promise<StoredExport | undefined> {
    const request = this.requests.get(exportId);
    return request && { ...request, ready: EXPORT_SERVICES.filter((service) => service in (this.exports.get(exportId) ?? {})) };
  }

  async link(exportId: string): Promise<ExportFile> {
    return { url: `https://exports.local/${exportId}`, fileName: `my-family-pal-${exportId}.json`, sizeBytes: JSON.stringify(this.exports.get(exportId)).length };
  }
}
