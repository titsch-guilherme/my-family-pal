import { Button, EmptyState } from '@mfp/ui';
import { t } from './texts.ts';

export const LoadFailed = (props: { readonly busy: boolean; readonly onRetry: () => void }) => (
  <EmptyState
    role="alert"
    tone="danger"
    title={t.ops.loadError}
    actions={
      <Button busy={props.busy} onClick={props.onRetry}>
        {t.ops.retry}
      </Button>
    }
  />
);
