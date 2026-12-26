import { commandRoutePath, fingerprintOf, queryRoutePath, registerCommand, registerQuery, type CommandOutput, type ServiceApp } from '@mfp/service-kit';
import { ConflictError, DomainError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import { limitCalls } from '../call-limit.ts';
import type { AdminCommand, Caller, CommandCall } from '../command.ts';
import type { AuditTarget, AuditWriter, CallCounter, Channel, Clock, ConfirmationStore, ConnectionStore, IdGenerator, OperatorAccounts, Reason } from '../ports.ts';
import { assertRecentSignIn, openSession, reauthRequired, type Session } from '../session.ts';
import { createAuditor } from './auditor.ts';
import { assertNoneInUrl, headerParams } from './header-params.ts';
import { commandOperation, queryOperation, type AdminContract, type Operation } from './operations.ts';
import { accessTokenOf, installOperatorSession, sessionOf, type ClaimsSource } from './session-hook.ts';

/** RN-BKO-MCP-004: a confirmation is good for 5 minutes. */
const CONFIRMATION_TTL_MS = 5 * 60_000;

export interface AdminApiOptions {
  /** Service slug and version of the path: `/api/<slug>/v<major>/...`. */
  readonly slug: string;
  readonly major: number;
  readonly claims: ClaimsSource;
  readonly operators: OperatorAccounts;
  /** Channel of each app client of the operators' pool; a client that is not here has no access. */
  readonly channels: Readonly<Record<string, Channel>>;
  readonly connections: Pick<ConnectionStore, 'use'>;
  readonly calls: CallCounter;
  readonly confirmations: ConfirmationStore;
  readonly trail: AuditWriter;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** On what the operation acts, for the trail. */
export interface AuditSubject {
  readonly target?: AuditTarget | undefined;
  readonly familyId?: string | undefined;
  /** Of a search. Only the trail keeps it. */
  readonly term?: string | undefined;
}

/** Called before the operation and again with its result, when only the result knows the target or its name. */
export type SubjectOf<TInput, TResult> = (input: TInput, result?: TResult) => AuditSubject;

export interface AdminApi {
  command<TBody, TResult>(contract: AdminContract, command: AdminCommand<TBody, TResult>, subjectOf?: SubjectOf<TBody, TResult>): void;
  query<TQuery, TResult>(contract: AdminContract, handle: (query: TQuery, session: Session, request: FastifyRequest) => Promise<TResult>, subjectOf?: SubjectOf<TQuery, TResult>): void;
}

interface ControlFields {
  readonly dryRun?: boolean;
  readonly confirmationId?: string;
  readonly reason?: Reason;
}

/**
 * The management operations of a service, each from its contract (`Admin<Name>`): who may call it, how often, the reason, the two steps,
 * the recent sign-in and the record in the trail. Create it before the routes: it adds the hook that opens the session.
 */
export const createAdminApi = (app: ServiceApp, options: AdminApiOptions): AdminApi => {
  const { slug, major, confirmations, clock, ids } = options;
  const operations = new Map<string, Operation>();
  const auditor = createAuditor(options);
  installOperatorSession(app, { operations, claims: options.claims, open: openSession(options), limit: limitCalls(options), auditor });

  /** Runs the operation and records a refusal or a failure, which an operation without a session never reaches. */
  const audited = async <T>(request: FastifyRequest, operation: Operation, details: () => AuditSubject & { readonly reason?: Reason | undefined }, work: () => Promise<T>, recordFailure: boolean): Promise<T> => {
    try {
      return await work();
    } catch (error) {
      if (error instanceof DomainError) await auditor.record(request, operation, 'refused', details(), error.code);
      else if (recordFailure) await auditor.record(request, operation, 'failed', details(), 'internal-error');
      throw error;
    }
  };
  const assertReason = (operation: Operation, input: ControlFields): void => {
    if (!input.reason && operation.reasonRequired(input)) throw new DomainError('reason_required', 'Informe o motivo.', 400);
  };

  return {
    command<TBody, TResult>(contract: AdminContract, command: AdminCommand<TBody, TResult>, subjectOf: SubjectOf<TBody, TResult> = () => ({})) {
      const operation = commandOperation(contract);
      const { name } = operation;
      if (operation.twoStep && !command.preview) throw new Error(`${name} takes two steps and has no preview.`);
      operations.set(commandRoutePath({ slug, major, name }), operation);

      // In the MCP the passkey approves one action, in the dashboard, instead of a recent sign-in (DEC-1460).
      const needsApproval = (session: Session): boolean => operation.recentSignIn && session.channel === 'mcp';

      const preview = async (body: TBody & ControlFields, session: Session, fingerprint: string, caller: Caller) => {
        const effect = await command.preview?.(body, session, caller);
        const now = clock.now();
        const { reason } = body;
        const approval =
          effect && needsApproval(session)
            ? { ...effect, ...(reason ? { reason } : {}), clientId: session.clientId, operation: name, requestedAt: now, approved: false }
            : undefined;
        const confirmation = {
          id: ids.next(),
          operatorId: session.operator.operatorId,
          fingerprint,
          expiresAt: new Date(now.getTime() + CONFIRMATION_TTL_MS),
          ...(approval ? { approval } : {}),
        };
        await confirmations.save(confirmation);
        return {
          ...effect,
          confirmationId: confirmation.id,
          expiresAt: confirmation.expiresAt.toISOString(),
          recentPasskeyRequired: operation.recentSignIn && session.recentUntil <= now,
        };
      };

      const execute = async (body: TBody & ControlFields, session: Session, fingerprint: string, call: CommandCall & Caller, requested: () => Promise<void>) => {
        const { confirmationId } = body;
        if (operation.twoStep && !confirmationId) throw new DomainError('confirmation_required', 'Peça a prévia com dryRun e confirme com o confirmationId.', 400);
        const { operatorId } = session.operator;
        const approved = needsApproval(session);
        // Before the confirmation is spent, so the operator can use the passkey and confirm with the same one.
        if (approved && confirmationId) {
          const pending = await confirmations.find(confirmationId, operatorId, clock.now());
          if (pending?.fingerprint === fingerprint && !pending.approval?.approved) throw reauthRequired();
        } else if (operation.recentSignIn) assertRecentSignIn(session, clock.now());
        if (confirmationId && !(await confirmations.consume(confirmationId, operatorId, fingerprint, clock.now(), { approved }))) {
          throw new ConflictError('A confirmação venceu, já foi usada ou é de outros parâmetros.', 'confirmation_mismatch');
        }
        await requested();
        return command.execute(body, session, call);
      };

      registerCommand<TBody & ControlFields, unknown>(app, {
        slug,
        major,
        name,
        bodySchema: operation.input,
        async handler({ body, request, ctx, idempotency }) {
          const { dryRun, confirmationId: _confirmationId, ...parameters } = body;
          const session = sessionOf(request);
          const accessToken = accessTokenOf(request);
          const { reason } = body;
          const details = { ...subjectOf(body), reason };
          const fingerprint = fingerprintOf(name, parameters);
          const work = async (): Promise<CommandOutput<unknown>> => {
            assertReason(operation, body);
            if (dryRun) return { result: await preview(body, session, fingerprint, { accessToken }) };
            // `requested` is only recorded once the approval is spent.
            const approved = needsApproval(session);
            const { changes, target: named, familyId, ...output } = await execute(body, session, fingerprint, { ctx, idempotency, accessToken }, () => auditor.record(request, operation, 'requested', { ...details, approved }));
            const subject = subjectOf(body, output.result);
            const target = named && named.id === subject.target?.id ? named : subject.target;
            // The change is made and its `requested` record exists: losing this one must not tell the operator it failed.
            await auditor
              .record(request, operation, 'done', { reason, familyId, ...subject, target, changes, approved })
              .catch((error: unknown) => request.log.error({ error_type: error instanceof Error ? error.name : 'unknown' }, 'audit outcome not recorded'));
            return output;
          };
          return audited(request, operation, () => details, work, !dryRun);
        },
      });
    },

    query<TQuery, TResult>(contract: AdminContract, handle: (query: TQuery, session: Session, request: FastifyRequest) => Promise<TResult>, subjectOf: SubjectOf<TQuery, TResult> = () => ({})) {
      const operation = queryOperation(contract);
      const { name, headerInput } = operation;
      operations.set(queryRoutePath({ slug, major, name }), operation);
      registerQuery<Record<string, unknown>, TResult>(app, {
        slug,
        major,
        name,
        querySchema: operation.input,
        async handler({ query, request }) {
          let details: AuditSubject & { readonly reason?: Reason | undefined } = {};
          const work = async (): Promise<TResult> => {
            const input = { ...query, ...(headerInput ? headerParams(request, headerInput) : {}) } as TQuery & ControlFields;
            const { reason } = input;
            details = { ...subjectOf(input), reason };
            assertReason(operation, input);
            const result = await handle(input, sessionOf(request), request);
            // No personal data leaves without its record: a trail that is down fails the query.
            await auditor.record(request, operation, 'done', { ...subjectOf(input, result), reason });
            return result;
          };
          return audited(request, operation, () => details, work, false);
        },
      });
    },
  };
};
