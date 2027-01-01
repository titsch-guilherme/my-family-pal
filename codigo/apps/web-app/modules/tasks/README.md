---
id: CODIGO-WEB-APP-MODULE-TASKS
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2026-12-24
---

# `@mfp/web-app-tasks` — Tarefas

Remote Module Federation do web-app. Rotinas e tarefas domésticas da família. Origem: `01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas`.

**Estado:** quadro de um dia e da semana, com filtro e busca, marcar e desmarcar, a comemoração do dia completo e as opções de cada tarefa (pular, pegar, devolver, trocar quem fez); criar, editar, mudar a data ou a pessoa e excluir; a caixa de tarefas (guardar, criar a partir de um modelo, mudar e excluir); estrelas, recompensas e pedidos; histórico da rotina e cronômetro. O calendário, as agendas e os lembretes são do módulo web `calendar`, que ainda não entrou.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/`: `board.ts`, `task.ts`, `task-form.ts` (o que se preenche, as regras e os comandos), `template.ts` (modelos), `stars.ts`, `habit.ts`, `timer.ts`, `filter.ts`, `search.ts`; portas `tasks-gateway.ts` e `device-store.ts` |
| adapters/outbound | `http-tasks-gateway.ts` (serviço `planner`), `fake-tasks-gateway.ts`, `browser-device-store.ts` |
| adapters/inbound | `src/adapters/inbound/ui/`: `AddTask.tsx`, `BoardFilter.tsx`, `BoardMenu.tsx`, `BoardPage.tsx`, `DeleteTask.tsx`, `FormShell.tsx`, `HabitPage.tsx`, `MoveTask.tsx`, `RequestNotice.tsx`, `RewardPage.tsx`, `RewardsPage.tsx`, `SearchPage.tsx`, `StarsPage.tsx`, `TaskBoxPage.tsx`, `TaskFormFields.tsx`, `TaskFormPage.tsx`, `TaskSheets.tsx`, `TemplatePage.tsx`, `TimerNotice.tsx`, `TimerPage.tsx`, `WeekBoard.tsx`, `WhoseTasks.tsx`, `star-parts.tsx`, `task-box.tsx`, `use-board.ts`, `use-stars.ts`, `use-task-form.ts`, `use-timer.tsx` |
| di | `src/di/tasks-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

O filtro, as partes do dia escondidas e o último dia comemorado ficam só no aparelho (`localStorage`). O serviço calcula cada ocorrência (ADR-0087); o cliente só antecipa a marcação na tela e a desfaz se o serviço recusar. As datas que o formulário mostra (vez de cada um, até quando fica pendente) são só uma prévia de uma repetição ainda não salva.

Comandos: `pnpm --filter @mfp/web-app-tasks dev` (standalone em http://localhost:3111/app/tasks), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
