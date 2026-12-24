// Texts of the Trilha screen, from the catalog. `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';
import type { AuditChannel, AuditEvent, AuditPeriod, OperatorRole } from '../../../domain/audit-trail.ts';
import { EN_US, PT_BR, type Texts } from './texts.generated.ts';

export const t: Texts = localized<Texts>({ 'pt-BR': PT_BR, 'en-US': EN_US });

const ROLE = {
  'platform-admin': 'roleAdmin',
  support: 'roleSupport',
  'catalog-curator': 'roleCurator',
  'read-only': 'roleRead',
} as const satisfies Record<OperatorRole, keyof Texts['ops']>;
const CHANNEL = { web: 'channelWeb', api: 'channelApi', mcp: 'channelMcp' } as const satisfies Record<AuditChannel, keyof Texts['ops']>;

export const roleNames = (roles: readonly OperatorRole[]): string => roles.map((role) => t.ops[ROLE[role]]).join(', ');
export const channelName = (channel: AuditChannel): string => t.ops[CHANNEL[channel]];
export const periodName = (period: AuditPeriod): string => t.opsAudit[period];

/** Text of `AdminBlockUser` is `opsAudit.opBlockUser`. An operation still without one shows its name in the contract. */
export const operationName = (operation: string): string => {
  const text = (t.opsAudit as unknown as Record<string, unknown>)[operation.replace(/^Admin/, 'op')];
  return typeof text === 'string' ? text : operation;
};

export const outcomeText = ({ outcome, errorCode }: AuditEvent): string => {
  if (outcome === 'done') return t.opsAudit.done;
  return (outcome === 'refused' ? t.opsAudit.refused : t.opsAudit.failed)(errorCode ?? '—');
};

export const whenText = (at: Date, options: { readonly seconds?: boolean } = {}): string => {
  const language = document.documentElement.lang || 'pt-BR';
  const time = at.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit', ...(options.seconds ? { second: '2-digit' } : {}) });
  const day = at.toDateString() === new Date().toDateString() ? new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(0, 'day') : at.toLocaleDateString(language);
  return `${day}, ${time}`;
};
