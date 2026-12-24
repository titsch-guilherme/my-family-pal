// Module composition: picks the adapter (HTTP, or the local fake with the `dev.fakeAdapters` flag, ADR-0067) and creates
// the use cases.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpFamilyDirectory } from '../adapters/outbound/http-family-directory.ts';
import { createSearchFamilies, type SearchFamilies } from '../application/search-families.ts';
import type { FamilyDirectory } from '../domain/family-directory.ts';
import { useLocalDirectory } from './local-adapters.local.ts';

export interface UsersFamiliesUseCases {
  readonly searchFamilies: SearchFamilies;
}

const Context = createContext<UsersFamiliesUseCases | null>(null);

export function createUsersFamiliesUseCases(directory: FamilyDirectory): UsersFamiliesUseCases {
  return { searchFamilies: createSearchFamilies({ directory }) };
}

/** `directory` allows injecting a fake in tests. */
export function UsersFamiliesDependenciesProvider(props: { readonly directory?: FamilyDirectory; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const localDirectory = useLocalDirectory();
  const { directory } = props;
  const useCases = useMemo(
    () => createUsersFamiliesUseCases(directory ?? (localDirectory ? localDirectory() : createHttpFamilyDirectory(http))),
    [directory, localDirectory, http],
  );
  return <Context.Provider value={useCases}>{props.children}</Context.Provider>;
}

export function useUsersFamiliesUseCases(): UsersFamiliesUseCases {
  const value = useContext(Context);
  if (!value) throw new Error('UsersFamiliesDependenciesProvider ausente');
  return value;
}
