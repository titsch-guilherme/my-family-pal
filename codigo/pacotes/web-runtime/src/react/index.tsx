import { QueryClientProvider } from '@tanstack/react-query';
import { SessionContextProvider } from '@mfp/web-auth/react';
import { loadRuntimeConfig } from '@mfp/web-config';
import { ConfigProvider } from '@mfp/web-config/react';
import { HttpClientsProvider } from '@mfp/web-networking/react';
import { TelemetryProvider } from '@mfp/web-telemetry/react';
import { createContext, StrictMode, useContext, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createWebRuntime, type CreateWebRuntimeOptions, type WebRuntime } from '../runtime.ts';

export { useCanChangePassword, usePasswordSignInEnabled, useReauthentication, type PasswordConfirmationProblem } from './password-sign-in.ts';

const WebRuntimeContext = createContext<WebRuntime | null>(null);

/** Config + session + HTTP clients + telemetry + QueryClient, in the order they depend on each other. */
export function WebRuntimeProvider(props: { readonly runtime: WebRuntime; readonly children?: ReactNode }) {
  const { runtime } = props;
  return (
    <WebRuntimeContext.Provider value={runtime}>
      <ConfigProvider config={runtime.config}>
        <TelemetryProvider telemetry={runtime.telemetry}>
          <SessionContextProvider provider={runtime.session}>
            <HttpClientsProvider clients={runtime.http}>
              <QueryClientProvider client={runtime.queryClient}>{props.children}</QueryClientProvider>
            </HttpClientsProvider>
          </SessionContextProvider>
        </TelemetryProvider>
      </ConfigProvider>
    </WebRuntimeContext.Provider>
  );
}

export function useWebRuntime(): WebRuntime {
  const runtime = useContext(WebRuntimeContext);
  if (!runtime) throw new Error('WebRuntime missing: wrap the tree with <WebRuntimeProvider>.');
  return runtime;
}

export interface StartWebAppOptions extends Omit<CreateWebRuntimeOptions, 'queryClient'> {
  /** Absolute path of config.json, e.g. `/app/config.json`. */
  readonly configUrl: string;
  /** Default `document.getElementById('root')`. */
  readonly rootElement?: HTMLElement;
  readonly render: (runtime: WebRuntime) => ReactNode;
}

/**
 * Default bootstrap of a frontend: loads config.json, creates the runtime, initializes the session and
 * renders inside <WebRuntimeProvider>. If the config fails, shows a simple error (without React Query).
 */
export async function startWebApp(options: StartWebAppOptions): Promise<WebRuntime | null> {
  const el = options.rootElement ?? document.getElementById('root');
  if (!el) throw new Error('Root element #root not found');
  const root = createRoot(el);
  try {
    const config = await loadRuntimeConfig({ url: options.configUrl, ...(options.fetch ? { fetch: options.fetch } : {}) });
    const { configUrl: _configUrl, rootElement: _rootElement, render, ...runtimeOptions } = options;
    const runtime = createWebRuntime(config, runtimeOptions);
    await runtime.session.initialize();
    root.render(
      <StrictMode>
        <WebRuntimeProvider runtime={runtime}>{render(runtime)}</WebRuntimeProvider>
      </StrictMode>,
    );
    return runtime;
  } catch (error) {
    console.error('[web-runtime] bootstrap failed', error);
    root.render(
      <div className="mfp-app" role="alert" style={{ padding: 24 }}>
        <p className="mfp-text-title">Não foi possível iniciar o My Family Pal.</p>
        <p className="mfp-text-body mfp-text-secondary">Verifique sua conexão e recarregue a página.</p>
      </div>,
    );
    return null;
  }
}
