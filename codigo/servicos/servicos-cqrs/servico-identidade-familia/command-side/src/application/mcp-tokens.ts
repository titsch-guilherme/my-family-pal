import { ForbiddenError } from '@mfp/service-kit/errors';
import { isMcpClientKnown } from '../domain/mcp-connections.ts';
import { MCP_OPERATIONS } from '../domain/mcp-operations.ts';
import { mayCall, mcpTokenText, readMcpToken, type McpTokenPlace } from '../domain/mcp-token.ts';
import type { Clock, IdentityRepository } from '../ports/identity-repository.ts';
import type { TokenSigner, TokenVerifier } from '../ports/token-key.ts';
import { admitMcpLogin, type McpLogin } from './mcp-admission.ts';

export interface McpTokenIssuerDeps {
  readonly repo: IdentityRepository;
  readonly clock: Clock;
  readonly signer: TokenSigner;
  readonly place: McpTokenPlace;
  readonly noticeVersion: number;
}

export interface McpTokenRequest extends McpLogin {
  readonly writes?: string | undefined;
}

/**
 * Checks the access itself, on what is stored now: the server that asks has no way to get a token of who was not granted, nor
 * of a login that did not come in by the gate (ADR-0084 §5).
 */
export const createMcpTokenIssuer = ({ repo, clock, signer, place, noticeVersion }: McpTokenIssuerDeps) =>
  async ({ writes, ...signIn }: McpTokenRequest): Promise<{ readonly token: string }> => {
    const { userId } = signIn;
    if (writes !== undefined && !Object.hasOwn(MCP_OPERATIONS, writes)) throw new ForbiddenError('No tool writes in this service.', 'unknown-service');
    const user = await repo.getUser(userId);
    const family = user?.familyId ? await repo.getFamily(user.familyId) : undefined;
    const member = family?.members.find((each) => each.memberId === user?.memberId);
    if (!member?.role || !family || admitMcpLogin(user, family, signIn, noticeVersion, clock.now()).state !== 'granted' || !isMcpClientKnown(user, signIn.connectionId)) {
      throw new ForbiddenError('This login has no access to the MCP.', 'mcp-access-not-granted');
    }
    const text = mcpTokenText(place, { userId, familyId: family.familyId, role: member.role, clientName: signIn.clientName, writes }, clock.now());
    return { token: `${text}.${Buffer.from(await signer.sign(text)).toString('base64url')}` };
  };

export interface McpCaller {
  readonly userId: string;
  readonly memberships: string;
  readonly clientName: string;
}

/** Who is behind the token, when it is good for this very request. */
export const createMcpAuthorizer = ({ clock, verifier, place }: { readonly clock: Clock; readonly verifier: TokenVerifier; readonly place: McpTokenPlace }) =>
  async (authorization: string | undefined, method: string, path: string): Promise<McpCaller | undefined> => {
    const token = /^Bearer ([\w.-]+)$/.exec(authorization ?? '')?.[1];
    const read = token ? readMcpToken(token, place, clock.now()) : undefined;
    if (!read || !mayCall(read.claims, method, path) || !(await verifier.isSigned(read.text, read.signature))) return undefined;
    const { sub, memberships, act } = read.claims;
    return { userId: sub, memberships, clientName: act.client };
  };
