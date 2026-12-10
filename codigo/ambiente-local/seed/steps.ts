// Seed steps, in order. Each one is a command of a real service, sent as a persona through the local edge.
// Data set of ADR-0035 §4 (synthetic, never real data):
//   family A: admin-a1 and admin-a2 (admins), member-a (adult member), "Robin" (managed dependent, no account),
//             dependent-a-account (dependent with a linked Google account), "Taylor" (pending invite);
//   family B: admin-b alone; no-family: registered, without family.
// Values produced by a step (family id, invite token) are saved under a name and used by the next ones.

export type SeedContext = Readonly<Record<string, string>>;

export interface SeedStep {
  /** Stable id: becomes the Idempotency-Key (`seed-<id>`), so a second run replays instead of duplicating. */
  readonly id: string;
  readonly persona: string;
  /** `/api/<slug>/v1/commands/<Command>` */
  readonly path: string;
  readonly body: object | ((context: SeedContext) => object);
  /** Values to keep from the command result (`result` of CommandAccepted). */
  readonly save?: (result: Record<string, unknown>) => Record<string, string>;
}

/** Version of the terms the seed accepts (servico-identidade-familia `TERMS_VERSION`, default). */
export const SEED_TERMS_VERSION = 'terms-0.1+privacy-0.1';

const family = (command: string) => `/api/family/v1/commands/${command}`;
const tokenOf = (result: Record<string, unknown>) => String(result.url ?? '').split('/invite/')[1] ?? '';
const register = (persona: string): SeedStep => ({
  id: `register-${persona}`,
  persona,
  path: family('RegisterUserAccount'),
  body: { termsVersion: SEED_TERMS_VERSION },
});

export const SEED_STEPS: readonly SeedStep[] = [
  ...['admin-a1', 'admin-a2', 'member-a', 'dependent-a-account', 'admin-b', 'no-family'].map(register),
  {
    id: 'family-a',
    persona: 'admin-a1',
    path: family('CreateFamily'),
    body: { name: 'Family A' },
    save: (result) => ({ familyA: String(result.familyId) }),
  },
  {
    id: 'family-a-invite-admin-a2',
    persona: 'admin-a1',
    path: family('CreateInvite'),
    body: (c) => ({ familyId: c.familyA, invitedName: 'Sam A2' }),
    save: (result) => ({ inviteA2: tokenOf(result), memberA2: String(result.memberId) }),
  },
  { id: 'family-a-accept-admin-a2', persona: 'admin-a2', path: family('AcceptInvite'), body: (c) => ({ inviteToken: c.inviteA2 }) },
  {
    id: 'family-a-promote-admin-a2',
    persona: 'admin-a1',
    path: family('ChangeMemberRole'),
    body: (c) => ({ familyId: c.familyA, memberId: c.memberA2, role: 'admin' }),
  },
  {
    id: 'family-a-invite-member-a',
    persona: 'admin-a1',
    path: family('CreateInvite'),
    body: (c) => ({ familyId: c.familyA, invitedName: 'Jordan A' }),
    save: (result) => ({ inviteMember: tokenOf(result) }),
  },
  { id: 'family-a-accept-member-a', persona: 'member-a', path: family('AcceptInvite'), body: (c) => ({ inviteToken: c.inviteMember }) },
  {
    id: 'family-a-dependent-managed',
    persona: 'admin-a1',
    path: family('AddDependent'),
    body: (c) => ({ familyId: c.familyA, displayName: 'Robin' }),
  },
  {
    id: 'family-a-dependent-with-account',
    persona: 'admin-a1',
    path: family('AddDependent'),
    body: (c) => ({ familyId: c.familyA, displayName: 'Riley' }),
    save: (result) => ({ dependentRiley: String(result.memberId) }),
  },
  {
    id: 'family-a-link-invite-riley',
    persona: 'admin-a1',
    path: family('CreateAccountLinkInvite'),
    body: (c) => ({ familyId: c.familyA, memberId: c.dependentRiley }),
    save: (result) => ({ inviteRiley: tokenOf(result) }),
  },
  {
    id: 'family-a-accept-link-riley',
    persona: 'dependent-a-account',
    path: family('AcceptInvite'),
    body: (c) => ({ inviteToken: c.inviteRiley }),
  },
  {
    id: 'family-a-pending-invite',
    persona: 'admin-a1',
    path: family('CreateInvite'),
    body: (c) => ({ familyId: c.familyA, invitedName: 'Taylor' }),
    save: (result) => ({ pendingInviteUrl: String(result.url) }),
  },
  { id: 'family-b', persona: 'admin-b', path: family('CreateFamily'), body: { name: 'Family B' } },
];
