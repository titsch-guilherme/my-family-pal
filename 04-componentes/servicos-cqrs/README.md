---
id: COMP-servicos-cqrs
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0033]
afeta: [app-android, app-ios, web-app, web-admin-app, api-agente]
atualizado: 2026-12-07
---

# servicos-cqrs

Conjunto de microsserviços com separação entre commands (escrita) e queries (leitura), atrás de `https://my-family-pal.com/api` (prod) e `https://dev.my-family-pal.com/api` (dev).

## Resumo

| Item | Valor |
|---|---|
| Stack | TypeScript 7.0.2 em Node 26.14.0, Fastify 5.12.8, arquitetura hexagonal, um app por lado (`command-side`, `query-side`); Lambda arm64 atrás do API Gateway HTTP API via `@fastify/aws-lambda` ([ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), ADR-0006) |
| Camadas | `domain` / `application` / `ports` / `adapters` (inbound: http, sqs; outbound: dynamodb, memory, outbox) / `main`; regras em [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) |
| Kit compartilhado | [`@mfp/service-kit`](../../codigo/pacotes/service-kit/README.md) |
| Template | [`codigo/servicos/servicos-cqrs/_template-servico`](../../codigo/servicos/servicos-cqrs/_template-servico/README.md) |

## Serviços

| Serviço | Módulo de RF | Ficha |
|---|---|---|
| servico-identidade-familia | 01 | [ficha](servico-identidade-familia/README.md) |
| servico-alimentacao | 02 | [ficha](servico-alimentacao/README.md) |
| servico-saude | 03 | [ficha](servico-saude/README.md) |

## Onde está cada coisa

- Código: [`codigo/servicos/servicos-cqrs`](../../codigo/servicos/servicos-cqrs/README.md)
- Contratos: catálogo documentado em `03-arquitetura/01-sistema/03-cqrs-e-eventos`; schemas máquina-legíveis em [`codigo/contratos`](../../codigo/contratos/README.md). Ver [_contratos-compartilhados](_contratos-compartilhados/README.md).
- Arquitetura: `03-arquitetura/02-por-componente/servicos-cqrs`
- RNF: `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`
- Novo serviço: rode `node scripts/new-service.ts <servico-nome> <slug>` em `codigo/servicos/servicos-cqrs` (gera o código a partir do template) e copie a documentação de [`_template-servico/docs`](_template-servico/docs/README.md). Passo a passo na própria página.
