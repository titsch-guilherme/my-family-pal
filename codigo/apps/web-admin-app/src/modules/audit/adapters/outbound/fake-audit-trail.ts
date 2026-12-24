import type { AuditEvent, AuditTrail } from '../../domain/audit-trail.ts';

const DAY_MS = 24 * 60 * 60_000;
const family = (id: string, label: string) => ({ id, label });
const GUILHERME = family('fam_7Q2K', 'Família de Guilherme');
const BIA = { id: 'op_bia', name: 'Bia', roles: ['support'] } as const;

/** Events of the approved prototype: synthetic data, all of the last day on which it was already 11:14. */
const createEvents = (): readonly AuditEvent[] => {
  const today = new Date();
  today.setHours(11, 15, 0, 0);
  const shift = today.getTime() > Date.now() ? DAY_MS : 0;
  const event = (id: string, [hours, minutes, seconds = 0]: readonly number[], over: Partial<AuditEvent>): AuditEvent => {
    const at = new Date();
    at.setHours(hours ?? 0, minutes, seconds, 0);
    return {
      id, at: new Date(at.getTime() - shift), operator: BIA, channel: 'web', client: 'web-admin-app', operation: 'AdminGetFamily',
      target: null, reason: null, outcome: 'done', errorCode: null, recentPasskey: false, changes: [], ...over,
    };
  };
  return [
    event('aud_01JF…9QX', [11, 14, 3], {
      channel: 'mcp', client: 'Claude Code', operation: 'AdminRemoveMember', target: GUILHERME, reason: 'Pedido do administrador da família (caso 4830)',
      recentPasskey: true, changes: [{ field: 'role', before: 'member', after: null }],
    }),
    event('aud_01JF8AA', [11, 2], { operator: { id: 'op_rafa', name: 'Rafa', roles: ['platform-admin'] }, operation: 'AdminBlockFamily', target: family('fam_S0UZ', 'Família Souza'), reason: 'abuso' }),
    event('aud_01JF7AB', [10, 42], { target: GUILHERME, reason: 'caso 4821' }),
    event('aud_01JF7AA', [10, 41], { operation: 'AdminRevealSensitiveData', target: { id: 'usr_M4R1', label: 'Marina' }, reason: 'caso 4821' }),
    event('aud_01JF6AA', [10, 31], { operator: { id: 'op_caio', name: 'Caio', roles: ['catalog-curator'] }, operation: 'AdminApplyCatalogBatch', target: { id: 'L-0043', label: 'Catálogo base' }, reason: 'revisão TACO' }),
    event('aud_01JF5AA', [9, 40], { operation: 'AdminSearchAccounts' }),
  ];
};

export function createFakeAuditTrail(): AuditTrail {
  const events = createEvents();
  // The same choice of the fake operator: the support only has what Bia did.
  const visible = () => (sessionStorage.getItem('mfp.fake.operator-access') === 'support' ? events.filter((e) => e.operator.id === BIA.id) : events);
  return {
    search: async (criteria) => ({
      events: visible().filter(
        (e) =>
          e.at >= criteria.from &&
          (!criteria.operatorId || e.operator.id === criteria.operatorId) &&
          (!criteria.targetId || e.target?.id === criteria.targetId) &&
          (!criteria.channel || e.channel === criteria.channel) &&
          !(criteria.onlyActions && /^Admin(Get|List|Search)/.test(e.operation)),
      ),
      nextCursor: null,
    }),
    operators: async () => [...new Map(events.map(({ operator: { id, name } }) => [id, { id, name }])).values()],
    prepareExport: async () => crypto.randomUUID(),
    export: async () => ({ url: 'data:text/csv;charset=utf-8,', fileName: 'trilha.csv' }),
  };
}
