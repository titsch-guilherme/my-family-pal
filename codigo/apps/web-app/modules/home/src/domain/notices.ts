// RN-INI-RESUMO-002 and -010: the stack of notices that ask for action, in this order: (0) AI app that asks for
// permission to use the account (RN-IA-MCP-013); (1) invite that failed (admins
// only, the same item as the Family badge, RN-APP-NAV-007: an expired invite); (2) this week's menu in Draft;
// (3) this week without a menu. A dismissed notice does not come back while the same item is pending: the key names
// the item (ADR-0070), so a new invite or a new draft menu comes in again.

export interface FailedInvite {
  readonly inviteId: string;
  readonly invitedName: string;
  readonly targetMemberId: string;
}

/** An AI app the person has not allowed yet (RF-IA-MCP-010). */
export interface McpRequest {
  readonly connectionId: string;
  readonly name: string;
}

export type Notice =
  | { readonly kind: 'mcp-request'; readonly key: string; readonly request: McpRequest }
  | { readonly kind: 'failed-invite'; readonly key: string; readonly invite: FailedInvite }
  | { readonly kind: 'draft-menu'; readonly key: string; readonly menuId: string; readonly weekStart: string }
  | { readonly kind: 'no-menu'; readonly key: string; readonly weekStart: string };

export interface NoticeFacts {
  readonly mcpRequests?: readonly McpRequest[];
  /** `undefined`: not known (the source failed or is not for this member). */
  readonly failedInvites?: readonly FailedInvite[];
  /** This week's menu: `null` none, `undefined` not known or the Menu is not launched here (no menu notices). */
  readonly menu?: { readonly menuId: string; readonly status: 'draft' | 'approved' } | null;
  readonly weekStart: string;
}

export function noticeStack(facts: NoticeFacts, dismissed: ReadonlySet<string>): Notice[] {
  const stack: Notice[] = [];
  for (const request of facts.mcpRequests ?? []) stack.push({ kind: 'mcp-request', key: `mcp-request:${request.connectionId}`, request });
  for (const invite of facts.failedInvites ?? []) stack.push({ kind: 'failed-invite', key: `failed-invite:${invite.inviteId}`, invite });
  if (facts.menu?.status === 'draft') stack.push({ kind: 'draft-menu', key: `draft-menu:${facts.menu.menuId}`, menuId: facts.menu.menuId, weekStart: facts.weekStart });
  if (facts.menu === null) stack.push({ kind: 'no-menu', key: `no-menu:${facts.weekStart}`, weekStart: facts.weekStart });
  return stack.filter((n) => !dismissed.has(n.key));
}
