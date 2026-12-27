import type { CommandOutput, IdempotencyContext, RequestContext } from '@mfp/service-kit';
import type { AuditChange, AuditTarget } from './ports.ts';
import type { Session } from './session.ts';

/** What the operator reads before confirming (first step of the two-step commands). */
export interface Effect {
  readonly effect: string;
  readonly target: AuditTarget;
}

export interface CommandCall {
  readonly ctx: RequestContext;
  /** For the services whose store is `transactional`: the record goes with the state and the outbox. */
  readonly idempotency: IdempotencyContext;
}

/** Who is calling, for what Cognito only does for the holder of the token. Never keep it nor write it in a log. */
export interface Caller {
  readonly accessToken: string;
}

export interface AdminCommandOutput<TResult = unknown> extends CommandOutput<TResult> {
  /** What the trail keeps of the change made. It never goes in the answer. */
  readonly changes?: ReadonlyArray<AuditChange>;
  /** The target of the operation with its name, for the trail. Leave the name out when it is of a dependent (RN-BKO-AUDIT-002). */
  readonly target?: AuditTarget;
  /** Family of the target, for the trail, when the body of the command does not have it. */
  readonly familyId?: string | undefined;
}

/** A management command. The contract says whether it takes two steps: then `preview` is required, and checks the same rules. */
export interface AdminCommand<TBody, TResult = unknown> {
  /** The API always gives the `caller`; only who calls a command by hand may leave it out. */
  preview?(body: TBody, session: Session, caller?: Caller): Promise<Effect>;
  execute(body: TBody, session: Session, call: CommandCall & Caller): Promise<AdminCommandOutput<TResult>>;
}

export type TwoStepCommand<TBody, TResult = unknown> = AdminCommand<TBody, TResult> & Required<Pick<AdminCommand<TBody, TResult>, 'preview'>>;
