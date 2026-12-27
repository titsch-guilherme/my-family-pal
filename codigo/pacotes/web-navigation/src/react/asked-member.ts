// The person of `?member=` in a screen that shows or changes the data of one member (DIV-2123, DIV-2144). Whoever is
// missing from the member list is never replaced by the viewer without a word: an entry would go to the wrong person.

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

/** What the hook uses of the query that reads the family (TanStack Query). */
export interface FamilyRead<H> {
  readonly data: H | undefined;
  readonly dataUpdatedAt: number;
  readonly error: Error | null;
  readonly isFetching: boolean;
  readonly refetch: () => Promise<unknown>;
}

export interface AskedMemberOptions<H, M> {
  /** The members the viewer may open. */
  readonly membersOf: (household: H) => ReadonlyArray<M>;
  readonly viewerOf: (household: H) => M | undefined;
  /** The list is of an earlier read, because the service could not answer now. */
  readonly isStale?: (household: H) => boolean;
  /**
   * Who shows when a read that worked does not have the person (out of the family, or not visible to the viewer): the
   * viewer, on a screen that says whose data it shows and lets choose; nobody (an error) on the other ones.
   */
  readonly whenGone: 'viewer' | 'error';
}

/**
 * The member the screen shows, and the read to hand to the screen's loading state while there is none: it is loading
 * while the family is read again, and an error, with "Tentar de novo", when that read fails or does not have the person.
 */
export function useAskedMember<H, M extends { readonly memberId: string }, R extends FamilyRead<H>>(read: R, options: AskedMemberOptions<H, M>): readonly [M | undefined, R] {
  const [params] = useSearchParams();
  const asked = params.get('member') || null;
  // A read older than the question may lack someone who has just joined: only one that ended after it decides.
  const [since, setSince] = useState(() => ({ asked, at: Date.now() }));
  if (since.asked !== asked) setSince({ asked, at: Date.now() });

  const household = read.data;
  const found = household && (asked ? options.membersOf(household).find((m) => m.memberId === asked) : options.viewerOf(household));
  const missing = !!household && !!asked && !found;
  const failed = missing && (!!read.error || (options.isStale?.(household) ?? false));
  const decided = missing && !failed && read.dataUpdatedAt >= since.at;
  const readAgain = missing && !failed && !decided && !read.isFetching;
  const { refetch } = read;
  useEffect(() => {
    if (readAgain) void refetch();
  }, [readAgain, refetch]);

  if (!missing) return [found || undefined, read];
  if (decided && options.whenGone === 'viewer') return [options.viewerOf(household), read];
  const error = read.error ?? (failed || decided ? new Error('member_not_found') : null);
  return [undefined, { ...read, data: undefined, error } as R];
}
