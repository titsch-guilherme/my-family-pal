---
id: CODIGO-SERVICOS-SERVICOS-CQRS-TEMPLATE-SERVICO
status: proposto
deriva_de: [04-componentes/servicos-cqrs, 03-arquitetura/02-por-componente/servicos-cqrs, ADR-0006, ADR-0018, ADR-0019, ADR-0020, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# Template de serviço CQRS

Esqueleto funcional de um microsserviço (Node 26.14.0, Fastify 5.12.8, hexagonal), com um fluxo de exemplo ponta a ponta sobre um agregado genérico **Item**:

```
POST /api/template/v1/commands/CreateItem   -> estado + evento ItemCreated (outbox) + idempotência, numa transação
        ... outbox -> DynamoDB Streams -> EventBridge Pipes -> barramento -> SQS (ADR-0019; IaC) ...
SQS -> projetor idempotente -> projeção de leitura
GET  /api/template/v1/queries/GetItem | ListItems   -> lê só a projeção
```

| Pacote | Lado | Funções Lambda | Tabela (ADR-0020) |
|---|---|---|---|
| [`@mfp/template-servico-command`](command-side/README.md) | escrita | `command-api` | `mfp-<env>-template-servico-write` |
| [`@mfp/template-servico-query`](query-side/README.md) | leitura | `query-api`, `projector` | `mfp-<env>-template-servico-read` |

Ambos dependem de [`@mfp/service-kit`](../../../pacotes/service-kit/README.md) (app Fastify, correlação, autenticação por claims, erros RFC 9457, idempotência) e de `@mfp/contracts`. Decisões: [ADR-0033](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md); camadas e regras de dependência: [`09-modulos-e-camadas`](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md); arquitetura do componente: [`servicos-cqrs`](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md).

## Criar um serviço novo

```bash
cd codigo/servicos/servicos-cqrs
node scripts/new-service.ts servico-saude health   # <servico-nome> <slug>
cd ../.. && pnpm install                            # codigo/
pnpm --filter @mfp/servico-saude-command --filter @mfp/servico-saude-query test
```

O script copia este template renomeando pacotes (`@mfp/<servico>-command|query`), o nome do serviço (logs, `source` dos eventos, tabelas) e o slug da rota; nunca sobrescreve arquivos (um `README.md` existente é preservado). Depois: troque o domínio "Item" pelo do serviço, publique os schemas em `codigo/contratos/<servico>/` e crie a pilha CDK. Passo a passo e checklist: [`04-componentes/servicos-cqrs/_template-servico/docs`](../../../../04-componentes/servicos-cqrs/_template-servico/docs/README.md).

## Rodar e testar

Na pasta do lado (`command-side` ou `query-side`), com Node 26.14.0 e `pnpm install` feito em `codigo/`:

| Comando | O que faz |
|---|---|
| `pnpm test` | Vitest: domínio, caso de uso (adaptadores em memória), HTTP com `app.inject()`, adaptadores DynamoDB com client mockado, projetor, regras de dependência |
| `pnpm typecheck` | `tsc` (TypeScript 7, `erasableSyntaxOnly`) |
| `pnpm dev` | `node --watch src/main/server.ts`: servidor local (command em `:3000`, query em `:3001`), adaptadores em memória montados por `main/local.ts`. A Lambda (`main/lambda.ts` → `main/container.ts`) só monta adaptadores da AWS, e o `pnpm build` reprova o bundle que levar algo local ([ADR-0067](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)) |
| `pnpm build` | esbuild: bundle ESM por função em `dist/` (alvo `node26`) |

Chamada local de exemplo (autenticação de desenvolvimento por header, só fora de prod):

```bash
curl -i -X POST localhost:3000/api/template/v1/commands/CreateItem \
  -H 'x-dev-actor: {"userId":"u1","memberships":{"FAM1":"admin"}}' \
  -H 'idempotency-key: 0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b' -H 'content-type: application/json' \
  -d '{"familyId":"FAM1","name":"Arroz","quantity":2}'
```

## Empacotamento Lambda

`pnpm build` gera um `.mjs` por função (ESM, `platform: node`, `target: node26`), que o IaC publica em funções **arm64**. O bundle é necessário porque os pacotes internos são source-first (TypeScript) e o Node não remove tipos de arquivos em `node_modules`. O IaC pode usar `NodejsFunction` (esbuild) no lugar do script; o script existe para validar o empacotamento no CI e localmente.

**Plano B (risco do runtime):** se o runtime gerenciado `nodejs26.x` não estiver disponível em `us-east-1` (região primária, ADR-0002) quando o primeiro serviço for implantado, empacotar a mesma entrada (`main/lambda.ts`) em **imagem de container Lambda arm64** com Node 26.14.0 fixado (ADR-0033, seção "Runtime Node 26 na Lambda"). Nada no código muda: só o artefato e o `Dockerfile` do IaC.
