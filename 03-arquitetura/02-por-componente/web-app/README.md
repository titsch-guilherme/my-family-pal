---
id: ARQ-COMP-WEB-APP
status: proposto
deriva_de: [03-arquitetura/01-sistema/01-contexto-e-visao-geral, ADR-0004, ADR-0015, ADR-0021, ADR-0023]
afeta: [web-app]
atualizado: 2026-12-07
---

# Arquitetura — `web-app`

Aplicação web do cliente final, com funcionalidades equivalentes aos apps (inclui o assistente). **React "normal" (SPA), não React Native.** Ficha operacional: `04-componentes/web-app/README.md`.

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com/app/` (dev: `dev.my-family-pal.com/app/`) |
| Stack | React + TypeScript + Vite (SPA, `base: /app/`), React Router, TanStack Query, design system web (tokens + componentes de `05-design/design-system`) |
| Hospedagem | S3 privado + CloudFront do apex, comportamento `/app/*` com SPA fallback por CloudFront Function (ADR-0004) |
| Código | `codigo/apps/web-app` |

## Camadas e módulos

```
codigo/apps/web-app/src/
├── app/            bootstrap, roteamento, providers (auth, query client, flags, tema)
├── features/       um módulo por capacidade: familia, convites, alimentacao, saude, assistente, conta
│   └── <feature>/  pages, components, hooks (useQuery/useMutation), view-models
├── shared/
│   ├── api/        cliente gerado de codigo/contratos (commands, queries), interceptadores
│   ├── auth/       PKCE, token handler, renovação
│   ├── ui/         componentes do design system
│   └── telemetry/  RUM, traceparent, logs de erro
└── config/         config.json carregado em runtime (por ambiente, sem rebuild)
```

- Estado do servidor: TanStack Query (cache, revalidação, retentativa). Estado local mínimo (React state/context).
- Commands: `useMutation` com `Idempotency-Key` gerado por tentativa de ação do usuário; atualização otimista e invalidação das queries afetadas; respeita consistência eventual (`03-arquitetura/01-sistema/03-cqrs-e-eventos`, seção 7).
- Assistente: tela de chat consumindo `/agent` em streaming; renderiza cartões de confirmação (`PendingAction`) e envia a confirmação como requisição estruturada (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md`).
- Convites: rota `/app/invite/:token` para aceite pela web (ADR-0023); compartilhar usa **Web Share API** (`navigator.share`) com fallback "copiar link".
- Responsivo: mesmas classes de largura do design system (ADR-0028); dark mode por `prefers-color-scheme` e tokens.

## Autenticação

- Cognito managed login (`auth.my-family-pal.com`) com Google; Authorization Code + PKCE; app client `web-app`; callback `/app/auth/callback`.
- Access token **só em memória**; refresh token em cookie `HttpOnly` via *token handler* em `/api/auth/*` (proposto — ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, pergunta 2).
- Após entrar em família/mudar papel, força renovação do token (novas claims).
- CSP restrita: `connect-src` só para o próprio domínio e `auth.`; sem scripts de terceiros além do RUM.

## Comunicação com o back-end

| Destino | Como |
|---|---|
| `/api/<servico>/v1/commands|queries/...` | `fetch` com `Authorization: Bearer`, `X-Correlation-Id`, `traceparent`; mesmo domínio (sem CORS) |
| `/agent/v1/...` | Streaming (SSE ou chunked, conforme o compute do agente — ADR-0007) |
| `/api/flags` | Feature flags avaliadas (ADR-0013) |

## Offline e cache

- Sem modo offline no MVP. Cache em memória do TanStack Query; nada sensível em `localStorage`/`IndexedDB`.
- Service worker só para assets estáticos, se o RNF de desempenho pedir (pergunta 1).

## Observabilidade

CloudWatch RUM (ADR-0012), propagação de `traceparent`, normalização de URLs com token (`/app/invite/:token`), padrões em [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## Perguntas em aberto

1. O web-app precisa funcionar como PWA instalável/offline?
2. Token handler no MVP ou novo login a cada recarga (ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`)?
