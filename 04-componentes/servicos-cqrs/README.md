---
id: COMP-servicos-cqrs
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0006, ADR-0033]
afeta: [app-android, app-ios, web-app, web-admin-app, api-agente]
atualizado: 2026-12-07
---

# servicos-cqrs

Conjunto de microsserviços com separação entre commands (escrita) e queries (leitura), atrás de `https://my-family-pal.com/api` (prod) e `https://dev.my-family-pal.com/api` (dev).

## Resumo

| Item | Valor |
|---|---|
| Tipo | Conjunto de serviços (um por domínio) |
| Stack | TypeScript 7 em Node 26.14.0, Fastify 5, arquitetura hexagonal, um app por lado (`command-side`, `query-side`); Lambda arm64 atrás do API Gateway HTTP API via `@fastify/aws-lambda`; validação por JSON Schema + Ajv; DynamoDB ([ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md), ADR-0006, ADR-0020). Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | Camadas `domain` / `application` / `ports` / `adapters` (inbound: http, sqs; outbound: dynamodb, memory, outbox) / `main` ([`09-modulos-e-camadas` §3.2](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente)); kit compartilhado [`@mfp/service-kit`](../../codigo/pacotes/service-kit/README.md); template [`_template-servico`](../../codigo/servicos/servicos-cqrs/_template-servico/README.md) |
| Dono | A definir |
| Status | rascunho — template e `@mfp/service-kit` criados e verificados (iteração 06); os três serviços ainda não foram gerados |

### Serviços

| Serviço | Módulo de RF | Slug | Ficha |
|---|---|---|---|
| servico-identidade-familia | 01 | `family` | [ficha](servico-identidade-familia/README.md) |
| servico-alimentacao | 02 | `nutrition` | [ficha](servico-alimentacao/README.md) |
| servico-saude | 03 | `health` | [ficha](servico-saude/README.md) |
| servico-tarefas-e-calendario | 08 | `planner` | [ficha](servico-tarefas-e-calendario/README.md) |
| servico-notificacoes | 08 (recurso comum) | `notifications` | [ficha](servico-notificacoes/README.md) |
| servico-backoffice | 05 | `backoffice` | [ficha](servico-backoffice/README.md) |

## Requisitos de origem

- RF: `01-requisitos-funcionais/01-identidade-e-familia`, `02-alimentacao`, `03-saude-e-exercicios` (e as rotas administrativas de `05-backoffice`)
- RNF específicos do componente: latência, idempotência, consistência eventual, autorização, manutenibilidade (RNF-CQRS-MANUT-001/002), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`](../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md)
- Arquitetura: [`03-arquitetura/02-por-componente/servicos-cqrs`](../../03-arquitetura/02-por-componente/servicos-cqrs/README.md)
- Contratos: catálogo em [`03-arquitetura/01-sistema/03-cqrs-e-eventos`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md); schemas em [`codigo/contratos`](../../codigo/contratos/README.md); ver [_contratos-compartilhados](_contratos-compartilhados/README.md)
- Código: [`codigo/servicos/servicos-cqrs`](../../codigo/servicos/servicos-cqrs/README.md) (esta pasta só tem documentação)

## Como rodar

Em cada lado (`command-side` ou `query-side`) do template ou de um serviço gerado, com `pnpm install` feito em `codigo/`: `pnpm dev` (servidor local, adaptadores em memória; command em `:3000`, query em `:3001`), `pnpm test` (inclui o teste de arquitetura), `pnpm typecheck`, `pnpm build` (bundle esbuild por função). Exemplo de chamada local e empacotamento Lambda: [`_template-servico`](../../codigo/servicos/servicos-cqrs/_template-servico/README.md).

**Novo serviço:** em `codigo/servicos/servicos-cqrs`, `node scripts/new-service.ts <servico-nome> <slug>` (gera o código a partir do template, sem sobrescrever nada); depois copie a documentação de [`_template-servico/docs`](_template-servico/docs/README.md), que traz o passo a passo.

## Qualidade, CI e ambiente local

Decisões de 2026-12-07 ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md); ADRs `proposto` até a revisão):

| Item | Valor |
|---|---|
| Região AWS | `us-east-1` (primária; ADR-0002 aprovado com a mudança) |
| Workflow de CI | `.github/workflows/ci-servicos.yml` (todos os serviços num job só, `DEC-1691`) e `ci-contratos.yml`, com filtro de caminho em `codigo/servicos/servicos-cqrs/**` e `codigo/contratos/**` |
| O que a CI roda | typecheck, testes (inclui arquitetura), build esbuild por função e validação/retrocompatibilidade dos contratos |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md` (Definition of Done do componente; todo PR segue o template) |
| Testado só localmente, com evidência no PR | execução local dos serviços; mudanças que atravessam vários serviços são testadas no ambiente local completo, com evidência no PR |
| Ambiente local | `pnpm dev` por serviço (em memória) ou o ambiente local completo ([`codigo/ambiente-local`](../../codigo/ambiente-local/README.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) para mudanças transversais em vários serviços sem depender do `dev` |
| Região e runtime | `us-east-1`; verificar `nodejs26.x` na região antes do primeiro deploy (PQ-148) |

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com/api/<slug>/v<major>/...`; rotas administrativas em `https://admin.my-family-pal.com/api/...` |
| dev | `https://dev.my-family-pal.com/api/<slug>/v<major>/...`; rotas administrativas em `https://admin.dev.my-family-pal.com/api/...` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante 3: commands e queries separados (pacotes e funções distintos). O `api-agente` só chega aos serviços por estes contratos, com o token do usuário (invariante 4). Comunicação entre serviços só por eventos.

## Documentação local

- Uma ficha por serviço (tabela acima); modelo de documentação em [`_template-servico/docs`](_template-servico/docs/README.md)
- [`_contratos-compartilhados`](_contratos-compartilhados/README.md)

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/servicos-cqrs`](../../03-arquitetura/02-por-componente/servicos-cqrs/README.md), do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) e do [ADR-0033](../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md).
