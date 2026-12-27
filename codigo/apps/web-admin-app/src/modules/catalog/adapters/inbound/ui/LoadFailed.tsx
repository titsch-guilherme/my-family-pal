import { Button, EmptyState } from '@mfp/ui';
import { t } from './texts.ts';

export function LoadFailed({ query }: { readonly query: { readonly isFetching: boolean; readonly refetch: () => Promise<unknown> } }) {
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.ops.loadError}
      actions={
        <Button busy={query.isFetching} onClick={() => void query.refetch()}>
          {t.ops.retry}
        </Button>
      }
    />
  );
}
