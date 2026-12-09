import { tr } from '@mfp/web-navigation';
import { Button, EmptyState } from '@mfp/ui';
import type { ModuleId } from '@mfp/web-navigation';
import { FeatureModuleRoutes } from '@mfp/web-navigation/react';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { moduleLabel } from './module-labels.ts';
import { useRemoteRegistry, useRemoteState } from './remote-context.tsx';

/** Monta as rotas de uma montagem de um remote, carregando-o sob demanda e isolando falhas. */
export function RemoteRoutes(props: { readonly moduleId: ModuleId; readonly mount: string }) {
  const { moduleId, mount } = props;
  const registry = useRemoteRegistry();
  const state = useRemoteState(moduleId);
  const location = useLocation();

  useEffect(() => {
    if (state.status === 'idle') registry.load(moduleId).catch(() => {});
  }, [registry, moduleId, state.status]);

  switch (state.status) {
    case 'ready':
      return (
        <RemoteErrorBoundary moduleId={moduleId} resetKey={location.pathname}>
          <FeatureModuleRoutes module={state.module} mount={mount} />
        </RemoteErrorBoundary>
      );
    case 'failed':
      return <RemoteUnavailable moduleId={moduleId} onRetry={() => registry.retry(moduleId).catch(() => {})} />;
    case 'unconfigured':
      return <RemoteUnavailable moduleId={moduleId} />;
    default:
      return (
        <div role="status" aria-live="polite" className="mfp-stack">
          <div className="mfp-progress mfp-progress--indeterminate" aria-hidden="true">
            <div className="mfp-progress__fill" />
          </div>
          <span className="mfp-visually-hidden">{tr(`Carregando ${moduleLabel(moduleId)}…`, `Loading ${moduleLabel(moduleId)}…`)}</span>
        </div>
      );
  }
}

export function RemoteUnavailable(props: { readonly moduleId: ModuleId; readonly onRetry?: () => void }) {
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={tr(`${moduleLabel(props.moduleId)} indisponível no momento`, `${moduleLabel(props.moduleId)} is unavailable right now`)}
      body={tr('O restante do app continua funcionando. Tente de novo em instantes.', 'The rest of the app keeps working. Try again in a moment.')}
      actions={props.onRetry ? <Button onClick={props.onRetry}>{tr('Tentar de novo', 'Try again')}</Button> : undefined}
    />
  );
}

interface BoundaryProps {
  readonly moduleId: ModuleId;
  readonly resetKey: string;
  readonly children?: ReactNode;
}

/** Erro de render dentro de um remote não derruba o shell; reseta ao navegar. */
export function RemoteErrorBoundary(props: BoundaryProps) {
  const telemetry = useTelemetry();
  return (
    <ErrorBoundaryImpl {...props} onError={(error) => telemetry.error(error, { moduleId: props.moduleId, reason: 'render' })} />
  );
}

class ErrorBoundaryImpl extends Component<BoundaryProps & { readonly onError: (error: unknown) => void }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, _info: ErrorInfo) {
    this.props.onError(error);
  }

  override componentDidUpdate(prev: BoundaryProps) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  override render() {
    if (this.state.failed) {
      return <RemoteUnavailable moduleId={this.props.moduleId} onRetry={() => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}
