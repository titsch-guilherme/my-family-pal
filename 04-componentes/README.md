---
id: DOC-componentes
status: rascunho
deriva_de: [03-arquitetura, 02-requisitos-nao-funcionais/02-por-componente]
afeta: [codigo]
atualizado: 2026-12-07
---

# 04-componentes

Fichas operacionais de cada componente. **Esta pasta contém só documentação**; todo código e teste vive em [`codigo/`](../codigo/README.md). Para adicionar um componente, copie [`_template-componente`](_template-componente/README.md).

## Fronteira entre 03 e 04

| Pasta | O que descreve |
|---|---|
| `03-arquitetura/02-por-componente/<c>` | Arquitetura do componente: stack, camadas, módulos, integrações, decisões estruturais |
| `04-componentes/<c>` | Ficha operacional: responsabilidade resumida, URL por ambiente, links para RF/RNF/arquitetura/código, runbook, decisões locais de implementação |

O que cada componente tem para implementar, RF a RF, fica nas specs de [`11-especificacoes`](../11-especificacoes/README.md): a fila de cada componente está em `11-especificacoes/<modulo>/_por-componente/<componente>.md`.

Linke, não copie: uma informação tem uma casa. Decisões que afetam mais de um componente são ADRs em `03-arquitetura/01-sistema/02-decisoes-adr`. Versões exatas de toolchain e bibliotecas ficam só em [`09-modulos-e-camadas` §7](../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma); as fichas citam só as versões principais.

Toda ficha segue as mesmas seções do modelo: Resumo (tipo, stack, módulos, dono, status), Requisitos de origem, Arquitetura/RNF/código, **Como rodar**, **Qualidade, CI e ambiente local** (região `us-east-1`, workflow `ci-<componente>.yml`, template de PR, o que é testado só localmente com evidência no PR e o ambiente local), URLs por ambiente, Notas, Documentação local e Perguntas em aberto.

## Componentes

| Componente | Tipo | Responsabilidade | Prod | Dev | Código | RNF | Arquitetura |
|---|---|---|---|---|---|---|---|
| [app-android](app-android/README.md) | App nativo (Kotlin/Compose, minSdk 30) | App Android | Google Play | Distribuição interna | `codigo/apps/app-android` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md) | [Arq.](../03-arquitetura/02-por-componente/app-android/README.md) |
| [app-ios](app-ios/README.md) | App nativo (Swift/SwiftUI, iOS 26) | App iPhone/iPad | App Store | TestFlight | `codigo/apps/app-ios` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md) | [Arq.](../03-arquitetura/02-por-componente/app-ios/README.md) |
| [web-app](web-app/README.md) | SPA React em microfrontends (webpack + Module Federation) | App web do cliente | `my-family-pal.com/app` | `dev.my-family-pal.com/app` | `codigo/apps/web-app` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/web-app/README.md) | [Arq.](../03-arquitetura/02-por-componente/web-app/README.md) |
| [web-admin-app](web-admin-app/README.md) | SPA React + Vite (backoffice) | Administração | `admin.my-family-pal.com` | `admin.dev.my-family-pal.com` | `codigo/apps/web-admin-app` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) | [Arq.](../03-arquitetura/02-por-componente/web-admin-app/README.md) |
| [landing-page](landing-page/README.md) | React + Vite pré-renderizado (site comercial) | Conteúdo comercial, fallback de convites, `/.well-known/` | `my-family-pal.com` (`www` redireciona) | `dev.my-family-pal.com` | `codigo/apps/landing-page` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md) | [Arq.](../03-arquitetura/02-por-componente/landing-page/README.md) |
| [api-agente](api-agente/README.md) | Serviço isolado | Assistente de IA | `my-family-pal.com/agent` | `dev.my-family-pal.com/agent` | `codigo/servicos/api-agente` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) | [Arq.](../03-arquitetura/02-por-componente/api-agente/README.md) |
| [servicos-cqrs](servicos-cqrs/README.md) | Microsserviços CQRS | API do sistema | `my-family-pal.com/api` | `dev.my-family-pal.com/api` | `codigo/servicos/servicos-cqrs` | [RNF](../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) | [Arq.](../03-arquitetura/02-por-componente/servicos-cqrs/README.md) |

Região AWS primária: `us-east-1` ([ADR-0002](../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md)). Workflows e templates de PR: `.github/` ([ADR-0036](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)); ambiente local completo: [`codigo/ambiente-local`](../codigo/ambiente-local/README.md) ([ADR-0035](../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)).

Ambiente é parâmetro: `test.` e `performance-test.` entram sem retrabalho (ver `03-arquitetura/01-sistema/07-infraestrutura`).
