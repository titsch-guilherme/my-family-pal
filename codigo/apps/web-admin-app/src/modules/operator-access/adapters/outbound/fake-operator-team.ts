import { ActionRefusal } from '../../domain/sensitive-action.ts';
import type { OperatorTeam, TeamMember } from '../../domain/team.ts';

const HOUR_MS = 60 * 60_000;
/** The last time the clock showed this hour: today, or yesterday while it is still to come. */
const lastTime = (hours: number, minutes: number): Date => {
  const at = new Date();
  at.setHours(hours, minutes, 0, 0);
  if (at.getTime() > Date.now()) at.setDate(at.getDate() - 1);
  return at;
};

const member = (name: string, over: Partial<TeamMember>): TeamMember => ({
  id: `op_${name.toLowerCase()}`,
  name,
  email: `${name.toLowerCase()}@my-family-pal.com`,
  roles: ['read-only'],
  status: 'active',
  hasPasskey: true,
  hasAuthenticator: true,
  lastAccessAt: null,
  inviteExpiresAt: null,
  ...over,
});
const invited = (): Partial<TeamMember> => ({
  status: 'invited',
  hasPasskey: false,
  hasAuthenticator: false,
  inviteExpiresAt: new Date(Date.now() + 72 * HOUR_MS),
});

/** People of the approved prototypes: synthetic data. Changes last until the page is reloaded. */
export function createFakeOperatorTeam(): OperatorTeam {
  let members: readonly TeamMember[] = [
    member('Rafa', { roles: ['platform-admin'], lastAccessAt: new Date() }),
    member('Bia', { roles: ['support'], lastAccessAt: lastTime(11, 14) }),
    member('Caio', { roles: ['catalog-curator'], lastAccessAt: lastTime(10, 31) }),
    member('Dani', invited()),
  ];
  const change = (id: string, over: Partial<TeamMember>) => {
    members = members.map((m) => (m.id === id ? { ...m, ...over } : m));
    if (!members.some((m) => m.status === 'active' && m.roles.includes('platform-admin'))) throw new ActionRefusal('last-admin');
  };
  return {
    list: async () => members,
    prepare: async () => ({ id: crypto.randomUUID(), expiresAt: new Date(Date.now() + 5 * 60_000), signInNeeded: false }),
    async execute(action) {
      const before = members;
      try {
        if (action.type === 'invite') members = [...members.filter((m) => m.email !== action.email), member(action.name, { ...invited(), email: action.email, roles: action.roles })];
        else if (action.type === 'change-roles') change(action.memberId, { roles: action.roles });
        else if (action.type === 'reset-factors') change(action.memberId, invited());
        else change(action.memberId, { status: 'deactivated' });
      } catch (error) {
        members = before;
        throw error;
      }
    },
  };
}
