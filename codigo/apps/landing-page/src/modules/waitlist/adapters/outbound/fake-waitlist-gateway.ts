import type { JoinRequest, WaitlistGateway } from '../../domain/waitlist.ts';

export interface FakeWaitlistOptions {
  readonly closed?: boolean;
  readonly failWith?: Error;
  /** Tokens that confirm; any other token is an expired link. */
  readonly validTokens?: readonly string[];
}

/** In-memory gateway for tests and `dev.fakeAdapters` (the service does not exist locally yet). */
export function createFakeWaitlistGateway(options: FakeWaitlistOptions = {}): WaitlistGateway & { readonly joins: JoinRequest[]; readonly calls: string[] } {
  const joins: JoinRequest[] = [];
  const calls: string[] = [];
  const fail = () => {
    if (options.failWith) throw options.failWith;
  };
  return {
    joins,
    calls,
    async join(request) {
      calls.push('join');
      fail();
      if (options.closed) return 'closed';
      joins.push(request);
      return 'accepted';
    },
    async confirm(token) {
      calls.push('confirm');
      fail();
      return options.validTokens?.includes(token) ? 'confirmed' : 'unavailable';
    },
    async leave() {
      calls.push('leave');
      fail();
    },
  };
}
