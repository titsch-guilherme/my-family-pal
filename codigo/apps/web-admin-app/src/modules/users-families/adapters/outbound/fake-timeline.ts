// Fake adapter (local dev and audit captures): the events of the approved prototypes. Synthetic data.
import type { Timeline } from '../../domain/timeline.ts';
import { today } from './fake-record-directory.ts';
import { timelineOf, type TimelineDto } from './http-timeline.ts';

type Item = TimelineDto['items'][number];
const GUILHERME = { type: 'user', name: 'Guilherme' } as const;
const MARINA = { type: 'user', name: 'Marina' } as const;
const TEAM = { type: 'operator', name: null } as const;

/** Of the account of Marina and of the rest of the family, newest first. */
const items = (): readonly (Item & { readonly ofMarina: boolean })[] => [
  { ofMarina: true, at: today(9, 58), type: 'account', event: 'SignedIn', actor: MARINA, channel: 'app' },
  { ofMarina: true, at: today(9, 40), type: 'team', event: 'AdminEndUserSessions', actor: TEAM, channel: 'web', reason: { text: 'Caso 4821' } },
  { ofMarina: false, at: '2026-12-13T18:20:00-03:00', type: 'nutrition', event: 'WeeklyMenuApproved', actor: GUILHERME },
  { ofMarina: true, at: '2026-12-12T21:05:00-03:00', type: 'nutrition', event: 'MacroTargetsSet', actor: MARINA, subjectMemberId: 'mbr_usr_M4R1' },
  { ofMarina: false, at: '2026-12-12T19:10:00-03:00', type: 'account', event: 'InviteCreated', actor: GUILHERME, subjectMemberId: 'mbr_ped' },
  { ofMarina: true, at: '2026-12-05T19:30:00-03:00', type: 'health', event: 'WorkoutCreated', actor: { type: 'agent', name: 'Marina' }, channel: 'agent', subjectMemberId: 'mbr_usr_M4R1' },
  { ofMarina: false, at: '2026-12-05T12:00:00-03:00', type: 'account', event: 'InviteExpired', actor: { type: 'system', name: null }, subjectMemberId: 'mbr_ana' },
  { ofMarina: true, at: '2026-12-03T18:02:00-03:00', type: 'family', event: 'MemberJoined', actor: MARINA, subjectMemberId: 'mbr_usr_M4R1' },
  { ofMarina: false, at: '2026-12-02T18:30:00-03:00', type: 'family', event: 'DependentAdded', actor: GUILHERME, subjectMemberId: 'mbr_lia' },
  { ofMarina: false, at: '2026-12-02T18:00:00-03:00', type: 'family', event: 'FamilyCreated', actor: GUILHERME },
];

export const createFakeTimeline = (): Timeline => ({
  read: async (owner, _reason, { type }) => {
    const found = items().filter((item) => ('familyId' in owner || item.ofMarina) && (!type || item.type === type || (type === 'account' && item.event === 'AdminEndUserSessions')));
    return timelineOf({ items: found, nextCursor: null });
  },
});
