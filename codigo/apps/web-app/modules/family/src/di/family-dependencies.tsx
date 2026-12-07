// Composição do módulo: escolhe adaptadores (HTTP ou fake, pela flag `dev.fakeAdapters`) e cria os
// casos de uso. Só esta camada conhece adapters e application ao mesmo tempo.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeFamilyRepository } from '../adapters/outbound/fake-family-repository.ts';
import { createHttpFamilyRepository } from '../adapters/outbound/http-family-repository.ts';
import { createListFamilyMembers, type ListFamilyMembers } from '../application/list-family-members.ts';
import type { FamilyRepository } from '../domain/family-repository.ts';

export interface FamilyUseCases {
  readonly listFamilyMembers: ListFamilyMembers;
}

const FamilyContext = createContext<FamilyUseCases | null>(null);

export function createFamilyUseCases(repository: FamilyRepository): FamilyUseCases {
  return { listFamilyMembers: createListFamilyMembers({ repository }) };
}

/** Provider do módulo. `repository` permite injetar um fake em testes. */
export function FamilyDependenciesProvider(props: { readonly repository?: FamilyRepository; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { repository } = props;
  const useCases = useMemo(
    () => createFamilyUseCases(repository ?? (useFake ? createFakeFamilyRepository() : createHttpFamilyRepository(http))),
    [repository, useFake, http],
  );
  return <FamilyContext.Provider value={useCases}>{props.children}</FamilyContext.Provider>;
}

export function useFamilyUseCases(): FamilyUseCases {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('FamilyDependenciesProvider ausente');
  return value;
}
