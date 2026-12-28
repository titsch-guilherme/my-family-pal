import { isTestAccountEmail } from '@mfp/contracts';
import { admitMcpSignIn, type McpAdmission, type McpSignIn } from '../domain/mcp-connections.ts';
import type { Family, UserAccount } from '../domain/model.ts';

/** A login, as the MCP server tells it. */
export interface McpLogin extends McpSignIn {
  readonly userId: string;
  /** It came by the client of the E2E, which only takes test accounts (RN-IA-MCP-012). */
  readonly testAccountsOnly?: boolean;
}

/** Of the check of every call and of the issuer of the tokens: neither one lets in what the other refuses. */
export const admitMcpLogin = (user: UserAccount | undefined, family: Family | undefined, login: McpLogin, noticeVersion: number, now: Date): McpAdmission =>
  login.testAccountsOnly && !isTestAccountEmail(user?.email) ? { state: 'not_granted' } : admitMcpSignIn(user, family, login, noticeVersion, now);
