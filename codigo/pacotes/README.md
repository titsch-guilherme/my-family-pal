---
id: CODIGO-PACOTES
status: rascunho
deriva_de: [codigo/README, ADR-0030, ADR-0032, ADR-0033, ADR-0034, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app, web-admin-app, landing-page, servicos-cqrs, api-agente]
atualizado: 2026-12-24
---

# pacotes

Bibliotecas compartilhadas por mais de um componente, todas pacotes do workspace pnpm (`@mfp/*`, *source-first*: `exports` aponta para `src/*.ts`, sem build — ADR-0034). Não são componentes implantáveis; por isso não têm ficha em `04-componentes` e são documentadas pelo ADR que as criou e pelo próprio README. Papel de cada uma no catálogo de módulos: [`09-modulos-e-camadas` §1](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#1-módulos-técnicos-core).

| Pasta | Pacote | Conteúdo | Decisão | Consumidores |
|---|---|---|---|---|
| [`web-networking/`](web-networking/README.md) | `@mfp/web-networking` | Porta `HttpClient` + adaptador `fetch`; `command()`/`query()` CQRS; cabeçalhos `Authorization`, `Idempotency-Key`, `X-Correlation-Id`, `traceparent`; RFC 9457 → `HttpError` | ADR-0032, ADR-0018 | web-app, web-admin-app, landing-page |
| [`web-auth/`](web-auth/README.md) | `@mfp/web-auth` | Porta `SessionProvider`, sessão só em memória, PKCE, adaptadores Cognito (esqueleto) e dev | ADR-0032, ADR-0015 | web-app, web-admin-app |
| [`web-onboarding/`](web-onboarding/README.md) | `@mfp/web-onboarding` | Apresentação dos módulos: o que falta ver neste navegador e o registro do que foi visto | ADR-0091 | web-app |
| [`web-navigation/`](web-navigation/README.md) | `@mfp/web-navigation` | Ids e montagens dos módulos, construtores de rota, deep links, `FeatureModule` (contrato shell ↔ remote) | ADR-0032, ADR-0023 | web-app, web-admin-app, landing-page |
| [`web-telemetry/`](web-telemetry/README.md) | `@mfp/web-telemetry` | Porta `Telemetry`; no-op, console e RUM (cliente injetado); saneamento sem PII | ADR-0012, ADR-0014 | web-app, web-admin-app, landing-page |
| [`web-consent/`](web-consent/README.md) | `@mfp/web-consent` | Escolha de cookies (`mfp_consent`, compartilhada landing ↔ web-app), porta `Analytics` e adaptador GA4 carregado só após o aceite | RF-LND-COOKIES, ADR-0012 | landing-page (web-app a seguir) |
| [`web-config/`](web-config/README.md) | `@mfp/web-config` | Carga e validação do `config.json` de runtime; flags | ADR-0004, ADR-0013 | web-app, web-admin-app, landing-page |
| [`web-runtime/`](web-runtime/README.md) | `@mfp/web-runtime` | Composição (sessão, clientes HTTP, telemetria, `QueryClient`) e providers React; `startWebApp` | ADR-0032 (acrescentado na fundação) | web-app, web-admin-app |
| [`ui-web/`](ui-web/README.md) | `@mfp/ui` | `ThemeProvider`, classes de largura de janela, componentes `Mfp*`; `styles.css` importa `tokens.css` e `mfp-components.css` de `05-design` | ADR-0025, ADR-0026, ADR-0028 | web-app, web-admin-app, landing-page |
| [`service-kit/`](service-kit/README.md) | `@mfp/service-kit` | Factory Fastify, correlação, autenticação por claims, idempotência, erros RFC 9457, logger pino | ADR-0033 | servicos-cqrs (e partes genéricas no api-agente) |
| [`admin-kit/`](admin-kit/README.md) | `@mfp/admin-kit` | Operações de gestão dos serviços: sessão do operador, papéis, motivo, confirmação em duas etapas e registro na trilha | ADR-0061, ADR-0069, DEC-1207 | servico-backoffice e os serviços com operações `Admin*` |
| [`design-tokens/`](design-tokens/README.md) | (`@mfp/design-tokens`, a criar) | Reservado para o build Style Dictionary que lerá `05-design/design-system/tokens/tokens.json`; **ainda sem código** | [ADR-0025](../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) | todos os apps (quando existir) |

`@mfp/contracts` fica em [`../contratos`](../contratos/README.md). Os módulos de design system nativos ficam dentro de cada app: `apps/app-android/core/designsystem` (`:core:designsystem`) e o target `MFPDesignSystem` de `apps/app-ios/Packages/Core`.

Testes de cada pacote: `pnpm --filter <pacote> test` (em `codigo/`). Pacotes `web-*` não podem importar módulos de domínio (verificado pela checagem de arquitetura do `web-app`).
