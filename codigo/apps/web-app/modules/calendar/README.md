---
id: CODIGO-WEB-APP-MODULE-CALENDAR
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app]
atualizado: 2027-01-01
---

# `@mfp/web-app-calendar` — Calendário

Remote Module Federation do web-app. O calendário da família. Origem: `01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia`.

**Estado:** mês, semana e agenda, detalhes do evento, criar, editar e excluir (com o alcance de um evento que se repete), filtro por membro, camadas de tarefas, refeições e treinos, e busca. Também as agendas conectadas (link e Google), o menu "Mais opções" e a escolha dos lembretes (`/calendar/reminders`), que o menu do quadro de tarefas também abre. No navegador não há notificação: a tela só guarda o que vale no celular e no tablet. O módulo fica escondido em dev e prod (`hiddenModules`) e ainda não tem destino na navegação (área 00): abre só pela rota `/calendar`.

| Camada | Arquivo |
|---|---|
| domain | `src/domain/calendar.ts` (períodos e linhas), `event.ts`, `event-form.ts` (o que se preenche, as regras e os comandos), `layers.ts`, `filter.ts`, `search.ts`, `dates.ts`, portas `src/domain/calendar-gateway.ts` (que junta `agendas-gateway.ts` e `reminders.ts`) e `src/domain/device-store.ts` |
| adapters/outbound | `http-calendar-gateway.ts` (serviço `planner`; `nutrition` e `health` para as camadas), `http-agendas-gateway.ts`, `http-reminders-gateway.ts` (serviço `notifications`), `fake-calendar-gateway.ts`, `browser-device-store.ts` |
| adapters/inbound | `src/adapters/inbound/ui/CalendarPage.tsx`, `CalendarViews.tsx`, `EventLine.tsx`, `EventSheet.tsx`, `DeleteEvent.tsx`, `CalendarFilter.tsx`, `SearchPage.tsx`, `EventFormPage.tsx`, `EventFormFields.tsx`, `FormShell.tsx`, `use-calendar.ts` |
| di | `src/di/calendar-dependencies.tsx` |
| contrato do remote | `src/module.tsx` (exposto como `./Module`) |

O modo, os membros escondidos e as camadas ligadas ficam só no aparelho (`localStorage`). Cada camada é pedida em separado: a que falha avisa e não esconde os eventos. Ao salvar, só vai o que a pessoa mudou; se outra pessoa salvou antes, a mesma mudança é reenviada sobre a versão nova.

Comandos: `pnpm --filter @mfp/web-app-calendar dev` (standalone em http://localhost:3112/app/calendar), `build`, `test`, `typecheck`. Arquitetura e regras: [`codigo/apps/web-app/README.md`](../../README.md).
