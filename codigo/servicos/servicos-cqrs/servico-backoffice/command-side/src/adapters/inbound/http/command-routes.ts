import AdminChangeOperatorRoles from '@mfp/contracts/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json' with { type: 'json' };
import AdminDeactivateOperator from '@mfp/contracts/backoffice/admin/commands/AdminDeactivateOperator.v1.json' with { type: 'json' };
import AdminExportAuditLog from '@mfp/contracts/backoffice/admin/commands/AdminExportAuditLog.v1.json' with { type: 'json' };
import AdminInviteOperator from '@mfp/contracts/backoffice/admin/commands/AdminInviteOperator.v1.json' with { type: 'json' };
import AdminResetOperatorFactors from '@mfp/contracts/backoffice/admin/commands/AdminResetOperatorFactors.v1.json' with { type: 'json' };
import AdminSignOutEverywhere from '@mfp/contracts/backoffice/admin/commands/AdminSignOutEverywhere.v1.json' with { type: 'json' };
import { fingerprintOf, registerCommand, type ServiceApp } from '@mfp/service-kit';
import { ConflictError, DomainError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import type { ExportAuditLog } from '../../../application/audit-log.ts';
import type { ChangeOperatorRoles, InviteOperator, OperatorTarget, TwoStepCommand } from '../../../application/commands.ts';
import { assertRecentSignIn } from '../../../application/session.ts';
import type { AuditTarget, Clock, ConfirmationStore, IdGenerator } from '../../../ports/backoffice.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import type { AuditDetails, Auditor, Reason } from './auditor.ts';
import { commandOperation, type Operation } from './operations.ts';
import { sessionOf } from './session-hook.ts';

/** RN-BKO-MCP-004: a confirmation is good for 5 minutes. */
const CONFIRMATION_TTL_MS = 5 * 60_000;

const OPERATIONS = {
  invite: commandOperation(AdminInviteOperator),
  changeRoles: commandOperation(AdminChangeOperatorRoles),
  deactivate: commandOperation(AdminDeactivateOperator),
  resetFactors: commandOperation(AdminResetOperatorFactors),
  signOut: commandOperation(AdminSignOutEverywhere),
  exportAuditLog: commandOperation(AdminExportAuditLog),
} as const;
export const COMMAND_OPERATIONS: ReadonlyArray<Operation> = Object.values(OPERATIONS);

export interface CommandHandlers {
  readonly invite: TwoStepCommand<InviteOperator>;
  readonly changeRoles: TwoStepCommand<ChangeOperatorRoles>;
  readonly deactivate: TwoStepCommand<OperatorTarget>;
  readonly resetFactors: TwoStepCommand<OperatorTarget>;
  readonly signOut: TwoStepCommand<unknown>;
  readonly exportAuditLog: TwoStepCommand<ExportAuditLog>;
}

export interface CommandRouteDeps {
  readonly handlers: CommandHandlers;
  readonly confirmations: ConfirmationStore;
  readonly auditor: Auditor;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

interface TwoStepBody {
  readonly dryRun?: boolean;
  readonly confirmationId?: string;
  readonly reason?: Reason;
  readonly operatorId?: string;
}

const operatorTarget = ({ operatorId }: { readonly operatorId?: string }): AuditTarget | undefined => (operatorId ? { type: 'operator', id: operatorId } : undefined);

/**
 * One route per command. All of them take two steps in every channel (DEC-181): `dryRun` says the effect and gives a
 * `confirmationId`; the second call, with the same parameters, spends it and executes.
 */
export const registerCommandRoutes = (app: ServiceApp, { handlers, confirmations, auditor, clock, ids }: CommandRouteDeps): void => {
  const route = <TBody, TResult>(
    operation: Operation,
    command: TwoStepCommand<TBody, TResult>,
    targetOf: (body: TBody & TwoStepBody) => AuditTarget | undefined = operatorTarget,
  ): void => {
    const preview = async (body: TBody, request: FastifyRequest, fingerprint: string) => {
      const session = sessionOf(request);
      const effect = await command.preview(body, session);
      const now = clock.now();
      const confirmation = { id: ids.next(), operatorId: session.operator.operatorId, fingerprint, expiresAt: new Date(now.getTime() + CONFIRMATION_TTL_MS) };
      await confirmations.save(confirmation);
      return {
        ...effect,
        confirmationId: confirmation.id,
        expiresAt: confirmation.expiresAt.toISOString(),
        recentPasskeyRequired: operation.recentSignIn && session.recentUntil <= now,
      };
    };

    const execute = async (body: TBody, request: FastifyRequest, fingerprint: string, confirmationId: string | undefined, details: AuditDetails) => {
      const session = sessionOf(request);
      if (!confirmationId) throw new DomainError('confirmation_required', 'Peça a prévia com dryRun e confirme com o confirmationId.', 400);
      // Before the confirmation is spent, so the operator can sign in again and use the same one.
      if (operation.recentSignIn) assertRecentSignIn(session, clock.now());
      if (!(await confirmations.consume(confirmationId, session.operator.operatorId, fingerprint, clock.now()))) {
        throw new ConflictError('A confirmação venceu, já foi usada ou é de outros parâmetros.', 'confirmation_mismatch');
      }
      await auditor.record(request, operation, 'requested', details);
      return command.execute(body, session);
    };

    registerCommand<TBody & TwoStepBody, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name: operation.name,
      bodySchema: operation.input,
      handler: async ({ body, request }) => {
        const { dryRun, confirmationId, ...parameters } = body;
        const details = { target: targetOf(body), reason: body.reason };
        const fingerprint = fingerprintOf(operation.name, parameters);
        let result: TResult;
        try {
          if (operation.reasonRequired && !body.reason) throw new DomainError('reason_required', 'Informe o motivo.', 400);
          if (dryRun) return { result: await preview(body, request, fingerprint) };
          result = await execute(body, request, fingerprint, confirmationId, details);
        } catch (error) {
          if (error instanceof DomainError) await auditor.refused(request, operation, error.code, details);
          else if (!dryRun) await auditor.record(request, operation, 'failed', details, 'internal-error');
          throw error;
        }
        // An invitation only knows its operator now; the trail is searched by target, also when it brings one back (DEC-1018).
        const target = details.target ?? operatorTarget((result ?? {}) as { readonly operatorId?: string });
        // The change is made and its `requested` record exists: losing this one must not tell the operator it failed.
        await auditor
          .record(request, operation, 'done', { ...details, target, changes: command.changes?.(result) })
          .catch((error: unknown) => request.log.error({ error_type: error instanceof Error ? error.name : 'unknown' }, 'audit outcome not recorded'));
        return { result };
      },
    });
  };

  route(OPERATIONS.invite, handlers.invite);
  route(OPERATIONS.changeRoles, handlers.changeRoles);
  route(OPERATIONS.deactivate, handlers.deactivate);
  route(OPERATIONS.resetFactors, handlers.resetFactors);
  route(OPERATIONS.signOut, handlers.signOut);
  route(OPERATIONS.exportAuditLog, handlers.exportAuditLog, ({ filter }) => (filter.targetId ? { type: 'audit', id: filter.targetId } : undefined));
};
