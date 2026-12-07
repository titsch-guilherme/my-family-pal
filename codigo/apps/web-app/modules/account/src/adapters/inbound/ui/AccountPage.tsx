import { Card, EmptyState } from '@mfp/ui';
import { useAccountPreferences } from './use-account-preferences.ts';

/** Página placeholder do módulo account. */
export function AccountPage() {
  const { data, isPending, isError } = useAccountPreferences();
  if (isPending) return <p role="status">Carregando…</p>;
  if (isError) return <EmptyState role="alert" tone="danger" title="Não foi possível carregar" />;
  return (
    <section aria-labelledby="account-title" className="mfp-stack">
      <h1 id="account-title" className="mfp-text-h1">
        Conta
      </h1>
      <p className="mfp-text-body-sm mfp-text-secondary">Preferências da conta e do perfil. (esqueleto)</p>
      {data.length === 0 ? (
        <EmptyState title="Nenhuma preferência por aqui" />
      ) : (
        data.map((item) => <Card key={item.id} as="article" title={item.title} />)
      )}
    </section>
  );
}
