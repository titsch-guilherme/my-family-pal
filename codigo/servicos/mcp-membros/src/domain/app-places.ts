import type { AppPlace } from './failure.ts';

const FAMILY = '/app/family';

/** What this server does not do, and where the app does it (RN-IA-MCP-005 and -007). */
const PLACES: Readonly<Record<string, string>> = {
  convert_dependent_to_adult: 'Family > the dependent > Convert to adult',
  leave_family: 'Family > your profile > Leave the family',
  remove_member: 'Family > the member > Remove from the family',
  share_invite_again: 'Family > the pending invite > Share',
};

/** Tools that only the device finishes, with nothing for a service to do. */
export const isOnlyInApp = (tool: string): boolean => tool === 'share_invite_again';

/** Raised by the team, a tool may be of any screen. */
export const placeOf = (tool: string, appOrigin: string): AppPlace => {
  const path = PLACES[tool];
  return { url: new URL(path ? FAMILY : '/app/', appOrigin).href, path: path ?? 'The screen of the app where this is done' };
};

export const sharePlace = (appOrigin: string): AppPlace => placeOf('share_invite_again', appOrigin);

export const approvalPlace = (appOrigin: string): AppPlace => ({ url: new URL('/app/assistant/mcp', appOrigin).href, path: 'Assistant > Conversations > Connect another AI > Allow' });

export const noticePlace = (appOrigin: string): AppPlace => ({ url: new URL('/app/assistant', appOrigin).href, path: 'Assistant > Conversations > AI clients (MCP)' });
