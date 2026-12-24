---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-TAREFAS-E-CALENDARIO
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-tarefas-e-calendario, 01-requisitos-funcionais/08-tarefas-e-calendario, ADR-0033]
afeta: [servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# servico-tarefas-e-calendario

Código do serviço do módulo `08-tarefas-e-calendario`. Primeira fatia: rotinas, tarefas domésticas e o quadro do dia. Criado com `node scripts/new-service.ts servico-tarefas-e-calendario planner`. Rotas: `/api/planner/v1/commands/<Command>` e `/api/planner/v1/queries/<Query>`.

| Pasta | Pacote | O que é |
|---|---|---|
| [`shared`](shared/README.md) | `@mfp/servico-tarefas-e-calendario-shared` | Repetição, ocorrências, quadro e formato dos itens, usados pelos dois lados |
| [`command-side`](command-side/README.md) | `@mfp/servico-tarefas-e-calendario-command` | Commands e outbox |
| [`query-side`](query-side/README.md) | `@mfp/servico-tarefas-e-calendario-query` | `GetTaskBoard` e o projetor |

Os dois lados calculam as mesmas ocorrências: o command para saber se a marca é permitida, a query para montar o quadro. Por isso o domínio fica em `shared` e não é copiado.

**Fora desta fatia:** editar, excluir, abrir e buscar tarefa; saldo de estrelas, modelos, lembretes, calendário, hábitos e cronômetro. Cada um entra com a sua capacidade. Enquanto isso, `saveAsTemplate` é recusado (`templates-unavailable`), e `openRewardRequests` é `0`.

Testes por cenário: `pnpm --filter "@mfp/servico-tarefas-e-calendario-*" run "/^(typecheck|test)$/"` (a partir de `codigo/`). No ambiente local, portas `4140` e `4141`. Estrutura e regras gerais: [`_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-tarefas-e-calendario`](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md).
