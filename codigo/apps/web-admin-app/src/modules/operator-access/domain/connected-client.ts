/** One sign-in of the operator that is still open (RN-BKO-MCP-007). */
export interface ConnectedClient {
  readonly id: string;
  /** Name the client was registered with; the dashboard has its own in the catalog of texts. */
  readonly name: string;
  readonly kind: 'dashboard' | 'api' | 'mcp';
  readonly connectedAt: Date;
  readonly lastUsedAt: Date | null;
  /** The session of this very tab. */
  readonly current: boolean;
}

/** One client that may ask for a sign-in, with the sign-ins of the team that are open in it. */
export interface RegisteredClient {
  readonly name: string;
  readonly kind: 'api' | 'mcp';
  /** Where the sign-in returns to; `null` when it does not go through the browser. */
  readonly redirect: string | null;
  readonly sessions: readonly ClientSession[];
}
export interface ClientSession {
  readonly id: string;
  readonly operatorName: string;
}

type Registration = Omit<RegisteredClient, 'sessions'>;
type OpenSession = Omit<Registration, 'redirect'> & { readonly session: ClientSession };

/** A client with an open sign-in is listed even when it is no longer registered: its access can still be ended. */
export function withSessions(registrations: readonly Registration[], open: readonly OpenSession[]): readonly RegisteredClient[] {
  const same = (a: Omit<Registration, 'redirect'>, b: Omit<Registration, 'redirect'>) => a.name === b.name && a.kind === b.kind;
  const others = open.filter((o, i) => !registrations.some((r) => same(r, o)) && open.findIndex((other) => same(other, o)) === i);
  return [...registrations, ...others.map(({ name, kind }) => ({ name, kind, redirect: null }))].map((client) => ({
    ...client,
    sessions: open.filter((o) => same(client, o)).map(({ session }) => session),
  }));
}

export interface ConnectedClients {
  /** Of that operator only, also for who may see everyone's. */
  list(operatorId: string, options?: { readonly signal?: AbortSignal }): Promise<readonly ConnectedClient[]>;
  /** The clients of the whole team: only for who manages the operators. */
  registered(options?: { readonly signal?: AbortSignal }): Promise<readonly RegisteredClient[]>;
  /** Also resolves when the connection had already ended. */
  disconnect(id: string): Promise<void>;
  /** Every connection of the operator, this session included. */
  disconnectAll(): Promise<void>;
}
