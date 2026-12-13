---
id: CODIGO-WEB-APP-MODULE-GOALS
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, 01-requisitos-funcionais/03-saude-e-exercicios]
afeta: [web-app]
atualizado: 2026-12-12
---

# `@mfp/web-app-goals` — Objetivos e Medidas

Remote Module Federation do web-app: Saúde › Objetivos e Saúde › Medidas (`01-requisitos-funcionais/03-saude-e-exercicios/capacidades/{objetivos,progresso}`), contra o `servico-saude` (contratos `codigo/contratos/health`) e o contexto da família.

## Rotas

| Rota | Tela (protótipo em `05-design/telas/3-aprovado/saude-e-exercicios`) |
|---|---|
| `/goals` | Objetivos (`?member=`, `?status=completed\|archived`) |
| `/goals/new` | Objetivos, criar (`?member=`, `?measure=` abre direto nos valores) |
| `/goals/:goalId` | Progresso, andamento do objetivo |
| `/goals/:goalId/edit` | Objetivos, editar |
| `/measurements` | Progresso, medidas |
| `/measurements/:measureId` | Progresso, medida sem objetivo |
| `/measurements/assessment` | AvaliacaoCorporal, nova avaliação |
| `/measurements/assessment/:assessmentId` | AvaliacaoCorporal, resultado |

No build local, com `dev.fakeAdapters`, `?state=<estado do protótipo>` abre cada estado aprovado (roteiro de captura do módulo 03). O fake e a leitura da flag moram em `src/di/local-adapters.local.ts`; o build de produção usa o gêmeo `.release.ts` e não leva nenhum dos dois (ADR-0067).

## Camadas

| Camada | Arquivo |
|---|---|
| domain | `src/domain/health.ts` (tipos e regras: andamento, estimativa de gordura, validação, eixo do gráfico), porta `health-gateway.ts`, catálogo de medidas `measures.ts` + `measure-catalog.generated.ts` |
| application | `src/application/goals-use-cases.ts` |
| adapters/outbound | `http-health-gateway.ts`, `fake-health-gateway.ts` (dados dos protótipos) |
| adapters/inbound | `src/adapters/inbound/ui/` (TanStack Query em `state.ts`, textos do catálogo em `texts.generated.ts`, telas) |
| di | `src/di/goals-dependencies.tsx` |

`measure-catalog.generated.ts` é gerado de `01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json` por `node scripts/generate-measure-catalog.mjs` (o teste `tests/measure-catalog.test.ts` falha se estiver desatualizado).

Comandos: `pnpm --filter @mfp/web-app-goals dev`, `build`, `test`, `typecheck`. Testes: `tests/rf-sau-objetivo-*.test.tsx` e `tests/rf-sau-progresso-*.test.tsx`, um nome `[RF-…] Cnn …` por cenário.
