import ConfirmWaitlistEmail from '@mfp/contracts/waitlist/commands/ConfirmWaitlistEmail.v1.json' with { type: 'json' };
import JoinWaitlist from '@mfp/contracts/waitlist/commands/JoinWaitlist.v1.json' with { type: 'json' };
import LeaveWaitlist from '@mfp/contracts/waitlist/commands/LeaveWaitlist.v1.json' with { type: 'json' };
import { Headers, type CommandAccepted } from '@mfp/contracts';
import { commandRoutePath, ulid, ValidationError, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ConfirmOutcome, JoinOutcome, JoinWaitlist as JoinCommand, LeaveOutcome } from '../../../application/commands.ts';
import type { Locale } from '../../../domain/waitlist-entry.ts';
import type { EventMetadata } from '../../../ports/waitlist.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

export interface HttpHandlers {
  readonly join: (cmd: JoinCommand) => Promise<JoinOutcome>;
  readonly confirm: (cmd: { token: string; meta: EventMetadata }) => Promise<ConfirmOutcome>;
  readonly leave: (cmd: { token: string; meta: EventMetadata }) => Promise<LeaveOutcome>;
  /** Counts the request of the caller address and throws a 429 past the ceiling (ADR-0037 §6). */
  readonly admit: (address: string | undefined) => Promise<void>;
}

interface LambdaBinding {
  readonly event?: { readonly requestContext?: { readonly http?: { readonly sourceIp?: string } } };
}

/**
 * Address of the caller. Through the landing, the request arrives from the Amplify CDN, which appends the viewer address
 * as the last `X-Forwarded-For` hop; hops equal to the API Gateway source (the CDN itself) are skipped. A direct caller
 * can forge the header, so this is a mitigation against casual abuse, not a guarantee: the stage throttling stays as
 * the global cap until the edge WAF (ADR-0037 §6).
 */
export const clientAddress = (request: FastifyRequest): string | undefined => {
  const source = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda?.event?.requestContext?.http?.sourceIp;
  const header = request.headers['x-forwarded-for'];
  const hops = (Array.isArray(header) ? header.join(',') : (header ?? ''))
    .split(',')
    .map((hop) => hop.trim())
    .filter((hop) => hop.length > 0 && hop !== source);
  return hops.at(-1) ?? source;
}

/** Body schema from the published contract (ADR-0018): identification keywords and `x-contract` dropped. */
const routeSchema = (contract: Readonly<Record<string, unknown>>): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, ...schema } = contract;
  return schema;
};

const IDEMPOTENCY_KEY_FORMAT = /^[A-Za-z0-9._:-]{8,128}$/;
const TOKEN_FORMAT = /^[A-Za-z0-9_-]{22,128}$/;

/**
 * The commands of the list are public (no JWT authorizer, ADR-0037 §1) and idempotent by nature (§7): repeating one
 * changes nothing, so the `Idempotency-Key` is only checked for format and echoed as the `commandId`.
 */
const commandId = (request: FastifyRequest): string => {
  const key = request.headers[Headers.idempotencyKey];
  if (key === undefined) return ulid();
  if (typeof key !== 'string' || !IDEMPOTENCY_KEY_FORMAT.test(key)) {
    throw new ValidationError('Invalid Idempotency-Key (use UUID/ULID, 8 to 128 characters).', [
      { pointer: `header:${Headers.idempotencyKey}`, detail: 'invalid format' },
    ]);
  }
  return key;
};

const metaOf = (request: FastifyRequest, causationId: string): EventMetadata => ({
  correlationId: request.ctx.correlationId,
  traceparent: request.ctx.traceparent,
  causationId,
  actorType: 'user',
});

/** HTTP input adapter: one public route per contract in `codigo/contratos/waitlist/commands`, plus the RFC 8058 route. */
export const registerCommandRoutes = (app: ServiceApp, handlers: HttpHandlers): void => {
  const route = <B>(name: string, contract: Readonly<Record<string, unknown>>, handle: (body: B, request: FastifyRequest, id: string) => Promise<string>, status: CommandAccepted['status']) =>
    app.route({
      method: 'POST',
      url: commandRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name }),
      schema: { body: routeSchema(contract) },
      onRequest: (request, _reply, done) => {
        request.operation = name;
        done();
      },
      preValidation: async (request) => handlers.admit(clientAddress(request)),
      handler: async (request: FastifyRequest, reply: FastifyReply) => {
        const id = commandId(request);
        const outcome = await handle(request.body as B, request, id);
        // The outcome goes to the log for operations; the answer is the same for all of them (RN-LND-ESPERA-009).
        request.log.info({ outcome }, 'waitlist command handled');
        const body: CommandAccepted = { commandId: id, status };
        return reply.status(200).header('cache-control', 'no-store').send(body);
      },
    });

  route<{ email: string; locale: Locale; consentTextVersion: string }>(
    'JoinWaitlist',
    JoinWaitlist,
    (body, request, id) => handlers.join({ ...body, meta: metaOf(request, id) }),
    'accepted',
  );
  route<{ token: string }>('ConfirmWaitlistEmail', ConfirmWaitlistEmail, (body, request, id) => handlers.confirm({ token: body.token, meta: metaOf(request, id) }), 'completed');
  route<{ token: string }>('LeaveWaitlist', LeaveWaitlist, (body, request, id) => handlers.leave({ token: body.token, meta: metaOf(request, id) }), 'completed');

  // One-click unsubscribe from the mail client (RFC 8058): `POST <url>` with `List-Unsubscribe=One-Click`. The token is
  // in the query string because the client posts to the URL of the header; it runs the same CMD-LeaveWaitlist.
  app.route({
    method: 'POST',
    url: `/api/${SERVICE_SLUG}/v${API_MAJOR}/unsubscribe`,
    onRequest: (request, _reply, done) => {
      request.operation = 'LeaveWaitlist';
      done();
    },
    preValidation: async (request) => handlers.admit(clientAddress(request)),
    handler: async (request: FastifyRequest, reply: FastifyReply) => {
      const token = (request.query as { t?: unknown }).t;
      if (typeof token === 'string' && TOKEN_FORMAT.test(token)) {
        const outcome = await handlers.leave({ token, meta: metaOf(request, ulid()) });
        request.log.info({ outcome }, 'waitlist one-click unsubscribe handled');
      }
      return reply.status(200).header('cache-control', 'no-store').send({ status: 'completed' });
    },
  });
  // Mail clients post `application/x-www-form-urlencoded`; the body (`List-Unsubscribe=One-Click`) is not needed.
  app.addContentTypeParser('application/x-www-form-urlencoded', { parseAs: 'string' }, (_request, body, done) => done(null, body));
};
