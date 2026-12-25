import type { OperatorRole } from '../domain/contract.ts';
import { isForRoles, type Tool } from '../domain/tool.ts';
import type { Call, CallTool } from './call-tool.ts';

export type Caller = Omit<Call, 'tool' | 'args'>;

const MY_OPERATOR = 'backoffice/AdminGetMyOperator';

/**
 * Tools of the operator's roles (RN-BKO-MCP-003). The roles come from the management API, which reads them from the pool:
 * the token of an MCP client cannot be relied on to carry the groups, and a role change is worth on the next list (DEC-1469).
 */
export const createListTools = (tools: readonly Tool[], callTool: CallTool) => {
  const myOperator = tools.find(({ operations }) => operations['']?.id === MY_OPERATOR);
  if (!myOperator) throw new Error(`No tool for ${MY_OPERATOR}.`);

  return async (caller: Caller): Promise<readonly Tool[]> => {
    const { answer } = await callTool({ ...caller, tool: myOperator, args: {} });
    const { operator } = answer.data as { readonly operator: { readonly roles: readonly OperatorRole[] } };
    return tools.filter((tool) => isForRoles(tool, operator.roles));
  };
};

export type ListTools = ReturnType<typeof createListTools>;
