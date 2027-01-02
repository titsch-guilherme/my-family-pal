// `/account/start` (RF-IDF-AUTH-005): after signing in, sends the person to the terms (no account yet), to
// "Criar sua família" (account without family) or to the start of the app.
import { BrandLogo, Button, EmptyState, EntryScreen, ProgressBar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { retryThrottled } from '@mfp/web-networking';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate, useLocation } from 'react-router';
import { useAccountUseCases } from '../../../di/account-dependencies.tsx';
import { CURRENT_TERMS_VERSION } from '../../../domain/account.ts';
import { t } from './texts.ts';

const TARGET = { terms: routes.account.terms(), 'create-family': routes.family.create(), home: routes.home.root() } as const;
const START_KEY = ['account', 'start'];

export function StartPage() {
  const useCases = useAccountUseCases();
  const client = useQueryClient();
  // The terms were accepted in "Criar conta" (RF-IDF-SENHA-001 C02): registers that and goes on, without asking again.
  // What was accepted is the version of this build. A failure falls back to the terms screen, which has its own message and
  // retry, and shows the version in force if it is another one by now: the code lasts a day (DIV-2765).
  const { termsAccepted } = (useLocation().state ?? {}) as { termsAccepted?: boolean };
  const start = useQuery({
    queryKey: START_KEY,
    queryFn: async ({ signal }) => {
      const destination = await useCases.start({ signal });
      if (destination !== 'terms' || !termsAccepted) return { destination, created: false };
      const next = await useCases.acceptTerms(CURRENT_TERMS_VERSION).catch(() => null);
      // Same as the terms screen: what was read before the account existed is read again.
      if (next) void client.invalidateQueries({ predicate: ({ queryKey }) => queryKey.join() !== START_KEY.join() });
      return { destination: next ?? destination, created: next !== null };
    },
    retry: retryThrottled,
    gcTime: 0,
  });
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
  return <Navigate to={TARGET[start.data.destination]} replace {...(start.data.created ? { state: { accountCreated: true } } : {})} />;
}
