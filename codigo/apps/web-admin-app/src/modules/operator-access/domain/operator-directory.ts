import type { Operator } from './operator.ts';

/** `inactive`: signed in, but without an active operator account. `unauthenticated`: the API no longer takes the session. */
export type OperatorAccess =
  | { readonly status: 'active'; readonly operator: Operator }
  | { readonly status: 'inactive' }
  | { readonly status: 'unauthenticated' };

/** Port: who is signed in, as the management API sees it. Rejects when the API cannot answer. */
export interface OperatorDirectory {
  current(options?: { readonly signal?: AbortSignal }): Promise<OperatorAccess>;
}
