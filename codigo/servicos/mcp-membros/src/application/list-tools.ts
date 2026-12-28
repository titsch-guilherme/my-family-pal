import { rateLimited } from '../domain/failure.ts';
import type { MemberStore } from '../ports/member-store.ts';
import type { Tool, Toolbox } from '../ports/toolbox.ts';
import { createAdmission, createOnBehalf, type AdmissionDeps, type Request } from './admission.ts';

export type ListTools = (request: Request) => Promise<readonly Tool[]>;

export const isFor = ({ adminsOnly }: Pick<Tool, 'adminsOnly'>, role: string): boolean => !adminsOnly || role === 'admin';

/** By the role of the person now. It only makes the list shorter: the service decides (RN-IA-LIMITES-004). */
export const createListTools = (deps: AdmissionDeps & { readonly toolbox: Toolbox; readonly store: MemberStore; readonly now: () => Date }): ListTools => {
  const admit = createAdmission(deps);
  const onBehalf = createOnBehalf(deps);
  return async (request) => {
    const admitted = await admit(request.connection);
    // It reads the services as a tool does, so it counts as one (RN-IA-MCP-010).
    const wait = await deps.store.takeCall(request.connection.personId, deps.now());
    if (wait !== undefined) throw rateLimited(wait);
    const { member } = await onBehalf(request, admitted);
    return deps.toolbox.tools.filter((tool) => isFor(tool, member.role));
  };
};
