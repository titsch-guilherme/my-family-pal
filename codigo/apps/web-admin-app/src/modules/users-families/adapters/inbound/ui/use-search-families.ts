import { useQuery } from '@tanstack/react-query';
import { useUsersFamiliesUseCases } from '../../../di/users-families-dependencies.tsx';

/** Cache keys of the module (memory only; the term may be an e-mail and never goes to telemetry). */
export const usersFamiliesQueryKeys = {
  search: (input: string) => ['users-families', 'search', input] as const,
};

/** `submitted` is the term already sent by the operator (null = has not searched yet). */
export function useSearchFamilies(submitted: string | null) {
  const { searchFamilies } = useUsersFamiliesUseCases();
  return useQuery({
    queryKey: usersFamiliesQueryKeys.search(submitted ?? ''),
    queryFn: ({ signal }) => searchFamilies(submitted ?? '', { signal }),
    enabled: submitted !== null,
  });
}
