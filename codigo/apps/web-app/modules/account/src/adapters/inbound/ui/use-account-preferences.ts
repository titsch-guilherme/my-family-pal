import { useQuery } from '@tanstack/react-query';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';

export const accountQueryKeys = { all: ['account'] as const, list: ['account', 'list'] as const };

export function useAccountPreferences() {
  const { listAccountPreferences } = useAccountUseCases();
  return useQuery({ queryKey: accountQueryKeys.list, queryFn: ({ signal }) => listAccountPreferences({ signal }) });
}
