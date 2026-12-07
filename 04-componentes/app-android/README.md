---
id: COMP-app-android
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/app-android, 02-requisitos-nao-funcionais/02-por-componente/app-android]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# app-android

Experiência nativa do My Family Pal no Android (celulares, tablets e foldables), com todas as funcionalidades dos módulos ativos e o chat com o assistente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | App nativo móvel |
| Stack | Kotlin, Jetpack Compose; `minSdk 30` (Android 11); distribuído pela Google Play |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos)
- RNF específicos do componente: compatibilidade (minSdk 30), usabilidade-e-acessibilidade (dark mode, foldables, tablets), seguranca, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/app-android`](../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/app-android`](../../03-arquitetura/02-por-componente/app-android/README.md)
- Código: [`codigo/apps/app-android`](../../codigo/apps/app-android/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | Google Play (sem URL web). Consome `https://my-family-pal.com/api` e `/agent` |
| dev | Build de distribuição interna/Firebase App Distribution. Consome `https://dev.my-family-pal.com/api` e `/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: Kotlin nativo (`AGENTS.md`, seção 1). Login Google via Cognito (Authorization Code + PKCE). Links de convite abrem o app por App Links (arquivos em `/.well-known/` servidos pela `landing-page`).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
