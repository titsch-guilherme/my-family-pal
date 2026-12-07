import { useQuery } from '@tanstack/react-query';
import { useUsersFamiliesUseCases } from '../../../di/users-families-dependencies.tsx';

/** Chaves de cache do módulo (só memória; o termo pode ser e-mail e nunca vai para telemetria). */
export const usersFamiliesQueryKeys = {
  search: (input: string) => ['users-families', 'search', input] as const,
};

/** `submitted` é o termo já enviado pelo operador (null = ainda não buscou). */
export function useSearchFamilies(submitted: string | null) {
  const { searchFamilies } = useUsersFamiliesUseCases();
  return useQuery({
    queryKey: usersFamiliesQueryKeys.search(submitted ?? ''),
    queryFn: ({ signal }) => searchFamilies(submitted ?? '', { signal }),
    enabled: submitted !== null,
  });
}
