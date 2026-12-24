// What Conversas and Ações do assistente share: the way back and the list that is still loading or did not load.
import { Button, EmptyState, iconButtonClass, useOnlineStatus } from '@mfp/ui';
import { Link } from 'react-router';
import { BACK, Glyph } from './Glyph.tsx';
import { t } from './texts.ts';

export function BackTo({ to }: { readonly to: string }) {
  return (
    <Link className={iconButtonClass('outline')} to={to} aria-label={t.common.back}>
      <Glyph d={BACK} />
    </Link>
  );
}

export function NotLoaded({ failed, onRetry }: { readonly failed: boolean; readonly onRetry: () => void }) {
  const online = useOnlineStatus();
  if (online && !failed) return <p role="status">{t.common.loading}</p>;
  return (
    <EmptyState
      role="alert"
      title={online ? t.common.loadError : t.assistant.offline}
      actions={
        <Button variant="outline" onClick={onRetry}>
          {t.assistant.retry}
        </Button>
      }
    />
  );
}
