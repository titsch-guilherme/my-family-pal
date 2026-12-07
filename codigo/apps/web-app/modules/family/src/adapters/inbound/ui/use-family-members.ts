import { useQuery } from '@tanstack/react-query';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';

/** Chaves de cache do módulo (commands futuros invalidam por aqui). */
export const familyQueryKeys = {
  all: ['family'] as const,
  members: ['family', 'members'] as const,
};

export function useFamilyMembers() {
  const { listFamilyMembers } = useFamilyUseCases();
  return useQuery({ queryKey: familyQueryKeys.members, queryFn: ({ signal }) => listFamilyMembers({ signal }) });
}
