export type OperatorRole = 'platform-admin' | 'support' | 'catalog-curator' | 'read-only';
export type AuditChannel = 'web' | 'api' | 'mcp';

export interface AuditChange {
  readonly field: string;
  readonly before?: unknown;
  readonly after?: unknown;
}

/** One call of an operator, in any channel (RN-BKO-AUDIT-002). */
export interface AuditEvent {
  readonly id: string;
  readonly at: Date;
  readonly operator: { readonly id: string; readonly name: string; readonly roles: readonly OperatorRole[] };
  readonly channel: AuditChannel;
  readonly client: string;
  /** Name in the contract, such as `AdminBlockUser`. */
  readonly operation: string;
  readonly target: { readonly id: string; readonly label: string | null } | null;
  readonly reason: string | null;
  readonly outcome: 'done' | 'refused' | 'failed';
  readonly errorCode: string | null;
  readonly recentPasskey: boolean;
  readonly changes: readonly AuditChange[];
}

export type AuditPeriod = 'today' | 'last7' | 'last30';

/** What the operator chose on the screen. */
export interface AuditFilter {
  readonly period: AuditPeriod;
  readonly operatorId?: string;
  readonly targetId?: string;
  readonly channel?: AuditChannel;
  readonly onlyActions?: boolean;
}

/** The filter with its period in dates: the same one has to go in both steps of the export. */
export interface AuditCriteria extends Omit<AuditFilter, 'period'> {
  readonly from: Date;
  readonly to: Date;
}

const DAY_MS = 24 * 60 * 60_000;

export const criteriaOf = ({ period, ...rest }: AuditFilter, now: Date): AuditCriteria => {
  const from = new Date(now);
  if (period === 'today') from.setHours(0, 0, 0, 0);
  else from.setTime(now.getTime() - (period === 'last7' ? 7 : 30) * DAY_MS);
  return { ...rest, from, to: now };
};

/** RN-BKO-AUDIT-003: the others only see what they did themselves. */
export const seesEveryone = (roles: readonly OperatorRole[]): boolean => roles.includes('platform-admin') || roles.includes('read-only');
/** Exporting and listing the operators are of the platform administrator alone. */
export const isPlatformAdmin = (roles: readonly OperatorRole[]): boolean => roles.includes('platform-admin');

export interface AuditPage {
  readonly events: readonly AuditEvent[];
  readonly nextCursor: string | null;
}

export type ReasonKind = 'support' | 'privacy' | 'abuse' | 'data-correction' | 'other';
export interface Reason {
  readonly kind: ReasonKind;
  readonly text: string;
}

/** A link that lasts a few minutes. */
export interface ExportedFile {
  readonly url: string;
  readonly fileName: string;
}

export type ExportRefusalReason = 'too-large' | 'role-not-allowed' | 'not-done';

export class ExportRefusal extends Error {
  readonly reason: ExportRefusalReason;

  constructor(reason: ExportRefusalReason, options?: { readonly cause?: unknown }) {
    super(`export refused: ${reason}`, options);
    this.name = 'ExportRefusal';
    this.reason = reason;
  }
}

/** Port: the audit trail of the environment, newest first. The export rejects with `ExportRefusal`. */
export interface AuditTrail {
  search(criteria: AuditCriteria, options?: { readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<AuditPage>;
  operators(options?: { readonly signal?: AbortSignal }): Promise<readonly { readonly id: string; readonly name: string }[]>;
  /** Resolves to the confirmation that `export` spends. */
  prepareExport(criteria: AuditCriteria, reason: Reason): Promise<string>;
  export(criteria: AuditCriteria, reason: Reason, confirmationId: string): Promise<ExportedFile>;
}
