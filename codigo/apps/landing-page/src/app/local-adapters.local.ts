// Local-only adapters of the landing (ADR-0067): the Vite dev server (pnpm local:up) and the tests load this file; the
// production build (dev and prod artifacts) swaps it for `local-adapters.release.ts`, so the fake gateways, their
// sample invite and confirmation token never reach a published bundle. Inside the local build the flags of config.json
// still pick them: `dev.fakeAdapters` (every gateway fake) and `dev.fakeWaitlist` (only the waitlist fake).
import type { FlagValue } from '@mfp/web-config';
import type { InvitePreviewGateway } from '../modules/invite-fallback/index.ts';
import { createFakeInvitePreviewGateway } from '../modules/invite-fallback/local.ts';
import type { WaitlistGateway } from '../modules/waitlist/index.ts';
import { createFakeWaitlistGateway } from '../modules/waitlist/local.ts';

export interface LocalFlags {
  /** Every gateway fake (local only). */
  readonly fakeAdapters: boolean;
  /** Only the waitlist fake. */
  readonly fakeWaitlist: boolean;
}

export interface LocalAdapters {
  readonly flags: (flags: Readonly<Record<string, FlagValue>>) => LocalFlags;
  readonly waitlist: () => WaitlistGateway;
  readonly invitePreview: () => InvitePreviewGateway;
}

/** Local token that confirms with the fake gateway (`/waitlist/confirm#t=local-confirm-token-0001`). */
export const FAKE_CONFIRM_TOKEN = 'local-confirm-token-0001';

/** Local invite of the canonical sample data (Guilherme invited Pedro), valid with the fake gateway (`/invite/<token>`). */
export const FAKE_INVITE_TOKEN = 'token-pedro-0000000000000';

export const localAdapters: LocalAdapters | undefined = {
  flags: (flags) => ({
    fakeAdapters: flags['dev.fakeAdapters'] === true,
    fakeWaitlist: flags['dev.fakeAdapters'] === true || flags['dev.fakeWaitlist'] === true,
  }),
  waitlist: () => createFakeWaitlistGateway({ validTokens: [FAKE_CONFIRM_TOKEN] }),
  invitePreview: () => {
    const invites = createFakeInvitePreviewGateway({ preview: { state: 'valid', type: 'join', familyName: 'Família de Guilherme', inviterFirstName: 'Guilherme', invitedName: 'Pedro' } });
    const unavailable = createFakeInvitePreviewGateway();
    return { getPreview: (token) => (token === FAKE_INVITE_TOKEN ? invites : unavailable).getPreview(token) };
  },
};
