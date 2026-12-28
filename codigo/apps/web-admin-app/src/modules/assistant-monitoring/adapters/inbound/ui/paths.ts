export const familyPath = (familyId: string): string => `/families/${encodeURIComponent(familyId)}`;

/** The card of the assistant, in the record of the family, opens the pause dialog on this person. */
export const PAUSE_PARAM = 'pause';

export const SEARCH_PATH = '/families';
export const userPath = (userId: string): string => `/families/users/${encodeURIComponent(userId)}`;

export const MCP_PATH = '/assistant-monitoring/mcp';
export const mcpMemberPath = (memberId: string): string => `${MCP_PATH}/${encodeURIComponent(memberId)}`;
