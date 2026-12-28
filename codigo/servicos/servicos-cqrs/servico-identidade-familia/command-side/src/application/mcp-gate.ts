import { connectMcpClient, isMcpClientKnown, type McpAdmission } from '../domain/mcp-connections.ts';
import type { Clock, IdGenerator, IdentityRepository } from '../ports/identity-repository.ts';
import type { McpUses } from '../ports/mcp-uses.ts';
import { run, type CommandEnvelope } from './commands.ts';
import { admitMcpLogin, type McpLogin } from './mcp-admission.ts';

export interface McpGateDeps {
  readonly repo: IdentityRepository;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly uses: McpUses;
  readonly noticeVersion: number;
  /** Of a command the service runs for itself. */
  readonly envelope: (operation: string, subject: string) => CommandEnvelope;
  readonly onUseLost: (error: unknown) => void;
}

/**
 * The MCP server asks this on every call, and keeps no answer (ADR-0084 §3): it reads the write model, so an access that was
 * taken away is worth on the next call. The first call of a login puts the client in the list of the person.
 */
export const createMcpGate = ({ repo, clock, ids, uses, noticeVersion, envelope, onUseLost }: McpGateDeps) =>
  async (signIn: McpLogin): Promise<McpAdmission> => {
    const { userId } = signIn;
    const user = await repo.getUser(userId);
    const family = user?.familyId ? await repo.getFamily(user.familyId) : undefined;
    let admission = admitMcpLogin(user, family, signIn, noticeVersion);
    if (admission.state === 'granted' && !isMcpClientKnown(user, signIn.connectionId)) {
      await run(
        { repo, clock, ids },
        envelope('ConnectMcpClient', `${userId}/${signIn.connectionId}`),
        {
          subject: userId,
          allowSystem: true,
          // Asked again on the state that is written: the access may have ended, or another call connected the same login.
          apply: (draft) => {
            admission = admitMcpLogin(draft.user(userId), draft.family, signIn, noticeVersion);
            if (admission.state === 'granted' && !isMcpClientKnown(draft.user(userId), signIn.connectionId)) connectMcpClient(draft, userId, signIn);
          },
          output: () => ({ aggregateId: userId, result: {} }),
        },
      );
    }
    if (admission.state !== 'granted') return admission;
    // The person would rather have the answer than the time of it.
    await uses.record({ userId, connectionId: signIn.connectionId, lastUsedAt: clock.now().toISOString() }).catch(onUseLost);
    return admission;
  };

export type McpGate = ReturnType<typeof createMcpGate>;
