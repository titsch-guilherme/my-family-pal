import { useInfiniteQuery } from '@tanstack/react-query';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import type { AccountSearch } from '../../../domain/account-search.ts';

/** `askedAt` sets two equal searches apart: asking again reads the service again, and is one more record in the audit trail. */
type SubmittedSearch = AccountSearch & { readonly askedAt: number };
type Submitted = readonly [SubmittedSearch | null, (search: AccountSearch) => void];
const Context = createContext<Submitted | null>(null);

/** Above the search and the records, so coming back from a record finds the results. The term never goes to the URL. */
export function AccountSearchProvider(props: { readonly children?: ReactNode }) {
  const [search, setSearch] = useState<SubmittedSearch | null>(null);
  const value = useMemo<Submitted>(() => [search, ({ term, filter }) => setSearch({ term, filter, askedAt: Date.now() })], [search]);
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useSubmittedSearch(): Submitted {
  const value = useContext(Context);
  if (!value) throw new Error('AccountSearchProvider missing');
  return value;
}

export function useAccountSearch(search: SubmittedSearch | null) {
  const { accounts } = useUsersFamiliesDependencies();
  return useInfiniteQuery({
    queryKey: ['users-families', 'search', search],
    queryFn: ({ pageParam, signal }) => accounts.search(search as AccountSearch, { cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    enabled: search !== null,
    // Every request is a record in the audit trail: only the operator's own action asks again.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
