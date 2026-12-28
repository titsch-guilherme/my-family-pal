import type { Tool, Toolbox } from '../ports/toolbox.ts';
import { createAdmission, createOnBehalf, type AdmissionDeps, type Request } from './admission.ts';

export type ListTools = (request: Request) => Promise<readonly Tool[]>;

export const isFor = ({ adminsOnly }: Pick<Tool, 'adminsOnly'>, role: string): boolean => !adminsOnly || role === 'admin';

/** By the role of the person now. It only makes the list shorter: the service decides (RN-IA-LIMITES-004). */
export const createListTools = (deps: AdmissionDeps & { readonly toolbox: Toolbox }): ListTools => {
  const admit = createAdmission(deps);
  const onBehalf = createOnBehalf(deps);
  return async (request) => {
    const { timeZone } = await admit(request.connection);
    const { member } = await onBehalf(request, timeZone);
    return deps.toolbox.tools.filter((tool) => isFor(tool, member.role));
  };
};
