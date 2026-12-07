---
id: CODIGO-PACOTES-WEB-RUNTIME
status: rascunho
deriva_de: [03-arquitetura/01-sistema/09-modulos-e-camadas, 03-arquitetura/02-por-componente/web-app]
afeta: [web-app, web-admin-app]
atualizado: 2026-12-07
---

# `@mfp/web-runtime`

Composição dos pacotes técnicos a partir do `config.json`: cria sessão, clientes HTTP (`api` e `agent`), telemetria e `QueryClient`, e monta os providers React na ordem certa. Evita repetir o bootstrap no shell, em cada remote standalone e no web-admin-app. A landing-page não usa este pacote (não tem sessão nem `QueryClient`; monta só o que precisa a partir de `@mfp/web-config`, `@mfp/web-networking` e `@mfp/web-telemetry`).

## API — `@mfp/web-runtime`

| Export | Papel |
|---|---|
| `WebRuntime` | `{ config, session: SessionProvider, http: { api, agent }, telemetry, queryClient }` |
| `createWebRuntime(config, { app, origin?, fetch?, session?, telemetry?, queryClient? })` | `auth.mode` → adaptador Cognito ou dev; `telemetry.sink` → console/no-op (RUM: ver `@mfp/web-telemetry`); `agent` com timeout de 60 s |
| `createDefaultQueryClient()` | `staleTime` 30 s (consistência eventual das projeções), sem retentativa em 4xx/cancelamento, até 2 retentativas no resto; mutations sem retentativa automática |

## API — `@mfp/web-runtime/react` (peer: `react`, `react-dom`, `@tanstack/react-query`)

| Export | Papel |
|---|---|
| `WebRuntimeProvider({ runtime })` | `ConfigProvider` → `TelemetryProvider` → `SessionContextProvider` → `HttpClientsProvider` → `QueryClientProvider` |
| `useWebRuntime()` | acesso direto ao runtime |
| `startWebApp({ app, configUrl, render, rootElement?, fetch?, session?, telemetry? })` | carrega o config, cria o runtime, `await session.initialize()`, `createRoot(#root).render(<StrictMode><WebRuntimeProvider>…)`. Se o config falhar, mostra erro simples e devolve `null` |

Exemplo (SPA Vite do web-admin-app):

```tsx
import '@mfp/ui/styles.css';
startWebApp({ app: 'web-admin-app', configUrl: '/config.json', render: () => <ThemeProvider><BrowserRouter><AdminRoutes /></BrowserRouter></ThemeProvider> });
```

O tema (`@mfp/ui`) fica fora do runtime de propósito: o runtime não depende de UI.

Testes: `pnpm --filter @mfp/web-runtime test`.
