// `/account/start` (RF-IDF-AUTH-005): after signing in, sends the person to the terms (no account yet), to
// "Criar sua família" (account without family) or to the start of the app.
import { BrandLogo, Button, EmptyState, EntryScreen, ProgressBar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { retryThrottled } from '@mfp/web-networking';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { t } from './texts.ts';

const TARGET = { terms: routes.account.terms(), 'create-family': routes.family.create(), home: routes.home.root() } as const;

export function StartPage() {
  const useCases = useAccountUseCases();
  const start = useQuery({ queryKey: ['account', 'start'], queryFn: ({ signal }) => useCases.start({ signal }), retry: retryThrottled, gcTime: 0 });
  if (start.isPending) {
    return (
      <EntryScreen top={<BrandLogo />}>
        <ProgressBar label={t.start.loading} />
      </EntryScreen>
    );
  }
  if (start.error) {
    return (
      <EntryScreen top={<BrandLogo />} bottom={<Button size="lg" block onClick={() => void start.refetch()}>{t.start.retry}</Button>}>
        <EmptyState role="alert" tone="danger" title={t.start.error} />
      </EntryScreen>
    );
  }
  return <Navigate to={TARGET[start.data]} replace />;
}
