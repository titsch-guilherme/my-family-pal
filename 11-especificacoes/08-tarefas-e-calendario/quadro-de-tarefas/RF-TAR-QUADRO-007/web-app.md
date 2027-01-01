---
id: ESP-RF-TAR-QUADRO-007-web-app
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-007
componente: web-app
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [web-app]
base: 32dd5d9493000335
atualizado: 2027-01-01
---

# RF-TAR-QUADRO-007 · web-app — Editar uma tarefa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-007](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-007--editar-uma-tarefa) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro adulto, quero mudar uma tarefa que já existe, para ajustar a rotina da casa sem criar tudo de novo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r10 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | FormularioTarefa, QuadroTarefas |
| Componentes do design system em `3-aprovado` | ✅ | 21 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-28 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-tasks` (remote) em `codigo/apps/web-app/modules/tasks/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateTask` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateTask.v1.json](../../../../codigo/contratos/planner/commands/UpdateTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-GetTask` | consulta (`GET`); respeita a consistência eventual | [GetTask.v1.json](../../../../codigo/contratos/planner/queries/GetTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [FormularioTarefa](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioTarefa/README.md) | `rotina`, `rotinaPreenchida`, `rotinaErros`, `icone`, `mais`, `domestica`, `semData`, `repetirData`, `repetirMes`, `repetirMesDia`, `repetirConclusao`, `livre`, `cadaUm`, `revezar`, `domesticaErros`, `doModelo`, `modeloRepetido`, `editar`, `alcance`, `alcanceRepeticao`, `alcanceMembros`, `excluidaPorOutro`, `mudadaPorOutro`, `descartar`, `salvarErro` | compact, medium, expanded, large | [FormularioTarefa.dc.html](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/FormularioTarefa/FormularioTarefa.dc.html) | 3-aprovado |
| [QuadroTarefas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) | `hoje`, `membro`, `parteEscondida`, `vazio`, `marcada`, `livreFeita`, `quemFez`, `pega`, `jaPega`, `comemoracao`, `semMovimento`, `amanha`, `ontem`, `novoCiclo`, `semana`, `filtro`, `filtrado`, `busca`, `buscaVazia`, `acoes`, `acoesRotina`, `acoesUnica`, `acoesLivre`, `acoesPega`, `acoesPulada`, `acoesDia`, `pulada`, `excluir`, `excluirTudo`, `excluida`, `adicionar`, `menu`, `pedido`, `caixaCheia`, `naoExiste`, `semConexao`, `marcarSemConexao`, `carregando`, `dependente`, `dependenteAcoes` | compact, medium, expanded, large | [QuadroTarefas.dc.html](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/QuadroTarefas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| FormularioTarefa | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| FormularioTarefa | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| FormularioTarefa | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| FormularioTarefa | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | compact | TabBar (inferior) (2 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| QuadroTarefas | medium | NavigationRail (11 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | expanded | NavigationRail (10 estado(s) diferem) | 4 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | large | rail expandido (gaveta) (12 estado(s) diferem) | 4 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |

- FormularioTarefa: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| DatePicker | [DatePicker/web-app.md](../../../00-design-system/DatePicker/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Skeleton | [Skeleton/web-app.md](../../../00-design-system/Skeleton/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TaskItem | [TaskItem/web-app.md](../../../00-design-system/TaskItem/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |
| Widget | [Widget/web-app.md](../../../00-design-system/Widget/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| FormularioTarefa | `mfp-action-dock` | `with-tabbar` | `ActionDock` | ✓ |
| FormularioTarefa | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `Avatar` | ✓ |
| FormularioTarefa | `mfp-banner` | `danger`, `info` | `Banner` | ✓ |
| FormularioTarefa | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| FormularioTarefa | `mfp-checkbox` | `card` | `Checkbox` | ✓ |
| FormularioTarefa | `mfp-chip` | — | `Chip` | ✓ |
| FormularioTarefa | `mfp-date-field` | — | `DateField` | ✓ |
| FormularioTarefa | `mfp-dialog` | — | `Dialog` | ✓ |
| FormularioTarefa | `mfp-field` | `error`, `unit` | `Field` | ✓ |
| FormularioTarefa | `mfp-field-row` | — | `FieldRow` | falta |
| FormularioTarefa | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| FormularioTarefa | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| FormularioTarefa | `mfp-month-grid` | — | `MonthGrid` | ✓ |
| FormularioTarefa | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| FormularioTarefa | `mfp-segmented` | — | `Segmented` | falta |
| FormularioTarefa | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| FormularioTarefa | `mfp-snackbar` | — | `Snackbar` | ✓ |
| FormularioTarefa | `mfp-stat` | — | `Stat` | falta |
| FormularioTarefa | `mfp-tab-bar` | — | `TabBar` | ✓ |
| FormularioTarefa | `mfp-task-item` | — | `TaskItem` | ✓ |
| FormularioTarefa | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| FormularioTarefa | `mfp-widget-celebrate` | — | `WidgetCelebrate` | falta |
| QuadroTarefas | `mfp-action-dock` | `with-tabbar` | `ActionDock` | ✓ |
| QuadroTarefas | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `Avatar` | ✓ |
| QuadroTarefas | `mfp-banner` | `info` | `Banner` | ✓ |
| QuadroTarefas | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| QuadroTarefas | `mfp-checkbox` | — | `Checkbox` | ✓ |
| QuadroTarefas | `mfp-chip` | — | `Chip` | ✓ |
| QuadroTarefas | `mfp-date-field` | — | `DateField` | ✓ |
| QuadroTarefas | `mfp-dialog` | — | `Dialog` | ✓ |
| QuadroTarefas | `mfp-empty-state` | — | `EmptyState` | ✓ |
| QuadroTarefas | `mfp-field` | `leading` | `Field` | ✓ |
| QuadroTarefas | `mfp-field-row` | — | `FieldRow` | falta |
| QuadroTarefas | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| QuadroTarefas | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| QuadroTarefas | `mfp-month-grid` | — | `MonthGrid` | ✓ |
| QuadroTarefas | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| QuadroTarefas | `mfp-progress` | — | `ProgressBar` | ✓ |
| QuadroTarefas | `mfp-segmented` | — | `Segmented` | falta |
| QuadroTarefas | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| QuadroTarefas | `mfp-skeleton` | — | `Skeleton` | ✓ |
| QuadroTarefas | `mfp-snackbar` | — | `Snackbar` | ✓ |
| QuadroTarefas | `mfp-stat` | — | `Stat` | falta |
| QuadroTarefas | `mfp-tab-bar` | — | `TabBar` | ✓ |
| QuadroTarefas | `mfp-task-item` | `done`, `skipped`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `TaskItem` | ✓ |
| QuadroTarefas | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| QuadroTarefas | `mfp-widget-celebrate` | — | `WidgetCelebrate` | falta |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- FormularioTarefa: `.tk-wide`: padding-inline 16px
- FormularioTarefa: `.tk-wide` (min-width: 600px): padding-inline 24px
- FormularioTarefa: `.tk-scroll`: gap 8px · padding 4px 0
- FormularioTarefa: `.tk-chips`: gap 10px 8px
- FormularioTarefa: `.tk-bar`: gap 10px
- FormularioTarefa: `.tk-datenav`: gap 4px
- FormularioTarefa: `.tk-datenav__label`: min-width 0 · margin 0 · font 700 16px/1.3 "DM Sans"
- FormularioTarefa: `.tk-bar > .mfp-segmented` (min-width: 600px): min-width 260px
- FormularioTarefa: `.tk-datenav__label` (min-width: 840px): min-width 200px
- FormularioTarefa: `.tk-board`: gap 16px
- FormularioTarefa: `.tk-board` (min-width: 840px): gap 12px
- FormularioTarefa: `.tk-group`: min-width 0 · padding 14px · border 1px solid var(--mfp-border-default) · border-radius 20px
- FormularioTarefa: `.tk-group__head`: gap 10px · margin-bottom 10px
- FormularioTarefa: `.tk-group__id`: min-width 0
- FormularioTarefa: `.tk-group__name`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-group__count`: margin 2px 0 0 · font 500 13px/1.3 "DM Sans"
- FormularioTarefa: `.tk-tasks`: margin 0 · padding 0
- FormularioTarefa: `.tk-part`: margin 14px 0 2px · font 700 13px/1.3 "DM Sans"
- FormularioTarefa: `.tk-part__toggle`: min-height 44px · margin -10px 0 · border-radius 8px
- FormularioTarefa: `.tk-part__toggle svg`: width 18px · height 18px
- FormularioTarefa: `.tk-free`: padding 12px 14px · border-radius 20px
- FormularioTarefa: `.tk-free__title`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-free__note`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- FormularioTarefa: `.tk-free .tk-tasks`: column-gap 24px · margin-top 4px
- FormularioTarefa: `.tk-party`: margin-bottom 14px
- FormularioTarefa: `.tk-party__bits`: border-radius 28px
- FormularioTarefa: `.tk-party__bits i`: width 8px · height 12px · border-radius 2px
- FormularioTarefa: `.tk-week`: gap 12px
- FormularioTarefa: `.tk-day`: padding 12px 14px · border 1px solid var(--mfp-border-default) · border-radius 16px
- FormularioTarefa: `.tk-day__head`: gap 8px · margin 0 · font 700 15px/1.3 "DM Sans"
- FormularioTarefa: `.tk-day__head span`: font 500 13px/1.3 "DM Sans"
- FormularioTarefa: `.tk-table`: width 100% · font 400 13px/1.35 "DM Sans"
- FormularioTarefa: `.tk-table th`: padding 8px 6px · font 500 13px/1.3 "DM Sans"
- FormularioTarefa: `.tk-table thead th:first-child`: width 92px
- FormularioTarefa: `.tk-table th strong`: font 600 20px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-table td, .tk-table tbody th`: padding 10px 6px
- FormularioTarefa: `.tk-table thead .is-today`: border-radius 12px 12px 0 0
- FormularioTarefa: `.tk-mini`: margin 0 · padding 0 · gap 5px
- FormularioTarefa: `.tk-mini li`: gap 6px · line-height 1.35
- FormularioTarefa: `.tk-mini svg`: width 14px · height 14px · margin-top calc(.675em - 7px)
- FormularioTarefa: `.tk-mini .o`: width 10px · height 10px · margin calc(.675em - 5px) 2px 0 · border 1.5px solid var(--mfp-border-control) · border-radius 50%
- FormularioTarefa: `.tk-whead`: gap 4px
- FormularioTarefa: `.tk-block`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- FormularioTarefa: `.tk-block__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- FormularioTarefa: `.tk-block .mfp-field-row .mfp-date-field__button` (min-width: 380px): gap 6px
- FormularioTarefa: `.mfp-stat dd small`: font 500 13px/1.3 "DM Sans"
- FormularioTarefa: `.tk-note`: margin 0 · font 400 14px/1.45 "DM Sans"
- FormularioTarefa: `.tk-iconrow`: gap 12px
- FormularioTarefa: `.tk-iconrow > .tk-iconpick`: margin-top 23px
- FormularioTarefa: `.tk-iconpick`: width 48px · height 48px · border 1.5px solid var(--mfp-border-control) · border-radius 12px
- FormularioTarefa: `.tk-iconpick svg`: width 24px · height 24px
- FormularioTarefa: `.tk-icons`: gap 10px
- FormularioTarefa: `.tk-stepper`: gap 10px
- FormularioTarefa: `.tk-stepper__value`: min-width 44px · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-every`: gap 10px
- FormularioTarefa: `.tk-weekdays`: gap 6px · max-width 400px
- FormularioTarefa: `.tk-weekdays a`: height 44px · border 1.5px solid var(--mfp-border-control) · border-radius 999px · font 500 13px/1 "DM Sans"
- FormularioTarefa: `.tk-order`: margin 0 · padding 0
- FormularioTarefa: `.tk-balance`: gap 16px · padding 20px · border-radius 28px
- FormularioTarefa: `.tk-balance > svg`: width 44px · height 44px
- FormularioTarefa: `.tk-balance__value`: margin 0 · font 600 40px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-balance__label`: margin 2px 0 0 · font 500 14px/1.35 "DM Sans"
- FormularioTarefa: `.tk-amount`: font 700 15px/1.3 "DM Sans"
- FormularioTarefa: `.tk-rewards`: gap 12px
- FormularioTarefa: `.tk-reward`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- FormularioTarefa: `.tk-reward__top`: gap 12px
- FormularioTarefa: `.tk-reward__id`: min-width 0
- FormularioTarefa: `.tk-reward__id h3`: margin 0 0 6px · font 700 16px/1.3 "DM Sans"
- FormularioTarefa: `.tk-reward__foot`: gap 10px · margin-top auto
- FormularioTarefa: `.tk-reward__foot p`: margin 0 · font 500 13px/1.35 "DM Sans"
- FormularioTarefa: `.tk-timer`: gap 20px · padding 20px 0
- FormularioTarefa: `.tk-dial`: width 260px · height 260px
- FormularioTarefa: `.tk-dial svg`: width 100% · height 100%
- FormularioTarefa: `.tk-dial__time`: gap 4px
- FormularioTarefa: `.tk-dial__time strong`: font 600 60px/1 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-dial__time span`: font 500 14px/1.3 "DM Sans"
- FormularioTarefa: `.tk-dial--plain`: height auto
- FormularioTarefa: `.tk-dial--plain .tk-dial__time`: padding 40px 0
- FormularioTarefa: `.tk-row`: gap 10px
- FormularioTarefa: `.tk-cal`: gap 16px
- FormularioTarefa: `.tk-cal .mfp-month-grid__day` (min-width: 840px): min-height 92px · padding 4px
- FormularioTarefa: `.tk-list`: gap 8px · min-width 0
- FormularioTarefa: `.tk-dayhead`: margin 0 · font 700 15px/1.3 "DM Sans"
- FormularioTarefa: `.tk-cols`: gap 20px
- FormularioTarefa: `.tk-cols` (min-width: 840px): gap 8px
- FormularioTarefa: `.tk-cols .tk-list` (min-width: 840px): padding 8px 4px · border-radius 12px · min-height 420px
- FormularioTarefa: `.tk-fact`: margin 0 · padding-block 6px · gap 12px · font 400 16px/1.45 "DM Sans"
- FormularioTarefa: `.tk-fact svg`: width 22px · height 22px · margin-top 1px
- FormularioTarefa: `.tk-fact small`: font 400 13px/1.4 "DM Sans"
- FormularioTarefa: `.tk-sheet`: max-height 92%
- FormularioTarefa: `.tk-steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.45 "DM Sans"
- FormularioTarefa: `.mfp-snackbar__text:last-child`: padding-right 10px
- FormularioTarefa: `.tk-system`: padding 64px 16px · gap 36px
- FormularioTarefa: `.tk-system__clock`: margin 0 · font 600 72px/1 "Fraunces", Georgia, "Times New Roman", serif
- FormularioTarefa: `.tk-system__clock span`: margin-top 8px · font 500 16px/1.3 "DM Sans"
- FormularioTarefa: `.tk-notif`: width 100% · max-width 420px · gap 12px · padding 14px · border-radius 20px
- FormularioTarefa: `.tk-notif img`: width 40px · height 40px
- FormularioTarefa: `.tk-notif p`: margin 0 · font 700 16px/1.3 "DM Sans"
- FormularioTarefa: `.tk-notif p + p`: font-size 14px
- QuadroTarefas: `.tk-wide`: padding-inline 16px
- QuadroTarefas: `.tk-wide` (min-width: 600px): padding-inline 24px
- QuadroTarefas: `.tk-scroll`: gap 8px · padding 4px 0
- QuadroTarefas: `.tk-chips`: gap 10px 8px
- QuadroTarefas: `.tk-bar`: gap 10px
- QuadroTarefas: `.tk-datenav`: gap 4px
- QuadroTarefas: `.tk-datenav__label`: min-width 0 · margin 0 · font 700 16px/1.3 "DM Sans"
- QuadroTarefas: `.tk-bar > .mfp-segmented` (min-width: 600px): min-width 260px
- QuadroTarefas: `.tk-datenav__label` (min-width: 840px): min-width 200px
- QuadroTarefas: `.tk-board`: gap 16px
- QuadroTarefas: `.tk-board` (min-width: 840px): gap 12px
- QuadroTarefas: `.tk-group`: min-width 0 · padding 14px · border 1px solid var(--mfp-border-default) · border-radius 20px
- QuadroTarefas: `.tk-group__head`: gap 10px · margin-bottom 10px
- QuadroTarefas: `.tk-group__id`: min-width 0
- QuadroTarefas: `.tk-group__name`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-group__count`: margin 2px 0 0 · font 500 13px/1.3 "DM Sans"
- QuadroTarefas: `.tk-tasks`: margin 0 · padding 0
- QuadroTarefas: `.tk-part`: margin 14px 0 2px · font 700 13px/1.3 "DM Sans"
- QuadroTarefas: `.tk-part__toggle`: min-height 44px · margin -10px 0 · border-radius 8px
- QuadroTarefas: `.tk-part__toggle svg`: width 18px · height 18px
- QuadroTarefas: `.tk-free`: padding 12px 14px · border-radius 20px
- QuadroTarefas: `.tk-free__title`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-free__note`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- QuadroTarefas: `.tk-free .tk-tasks`: column-gap 24px · margin-top 4px
- QuadroTarefas: `.tk-party`: margin-bottom 14px
- QuadroTarefas: `.tk-party__bits`: border-radius 28px
- QuadroTarefas: `.tk-party__bits i`: width 8px · height 12px · border-radius 2px
- QuadroTarefas: `.tk-week`: gap 12px
- QuadroTarefas: `.tk-day`: padding 12px 14px · border 1px solid var(--mfp-border-default) · border-radius 16px
- QuadroTarefas: `.tk-day__head`: gap 8px · margin 0 · font 700 15px/1.3 "DM Sans"
- QuadroTarefas: `.tk-day__head span`: font 500 13px/1.3 "DM Sans"
- QuadroTarefas: `.tk-table`: width 100% · font 400 13px/1.35 "DM Sans"
- QuadroTarefas: `.tk-table th`: padding 8px 6px · font 500 13px/1.3 "DM Sans"
- QuadroTarefas: `.tk-table thead th:first-child`: width 92px
- QuadroTarefas: `.tk-table th strong`: font 600 20px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-table td, .tk-table tbody th`: padding 10px 6px
- QuadroTarefas: `.tk-table thead .is-today`: border-radius 12px 12px 0 0
- QuadroTarefas: `.tk-mini`: margin 0 · padding 0 · gap 5px
- QuadroTarefas: `.tk-mini li`: gap 6px · line-height 1.35
- QuadroTarefas: `.tk-mini svg`: width 14px · height 14px · margin-top calc(.675em - 7px)
- QuadroTarefas: `.tk-mini .o`: width 10px · height 10px · margin calc(.675em - 5px) 2px 0 · border 1.5px solid var(--mfp-border-control) · border-radius 50%
- QuadroTarefas: `.tk-whead`: gap 4px
- QuadroTarefas: `.tk-block`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- QuadroTarefas: `.tk-block__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- QuadroTarefas: `.tk-block .mfp-field-row .mfp-date-field__button` (min-width: 380px): gap 6px
- QuadroTarefas: `.mfp-stat dd small`: font 500 13px/1.3 "DM Sans"
- QuadroTarefas: `.tk-note`: margin 0 · font 400 14px/1.45 "DM Sans"
- QuadroTarefas: `.tk-iconrow`: gap 12px
- QuadroTarefas: `.tk-iconrow > .tk-iconpick`: margin-top 23px
- QuadroTarefas: `.tk-iconpick`: width 48px · height 48px · border 1.5px solid var(--mfp-border-control) · border-radius 12px
- QuadroTarefas: `.tk-iconpick svg`: width 24px · height 24px
- QuadroTarefas: `.tk-icons`: gap 10px
- QuadroTarefas: `.tk-stepper`: gap 10px
- QuadroTarefas: `.tk-stepper__value`: min-width 44px · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-every`: gap 10px
- QuadroTarefas: `.tk-weekdays`: gap 6px · max-width 400px
- QuadroTarefas: `.tk-weekdays a`: height 44px · border 1.5px solid var(--mfp-border-control) · border-radius 999px · font 500 13px/1 "DM Sans"
- QuadroTarefas: `.tk-order`: margin 0 · padding 0
- QuadroTarefas: `.tk-balance`: gap 16px · padding 20px · border-radius 28px
- QuadroTarefas: `.tk-balance > svg`: width 44px · height 44px
- QuadroTarefas: `.tk-balance__value`: margin 0 · font 600 40px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-balance__label`: margin 2px 0 0 · font 500 14px/1.35 "DM Sans"
- QuadroTarefas: `.tk-amount`: font 700 15px/1.3 "DM Sans"
- QuadroTarefas: `.tk-rewards`: gap 12px
- QuadroTarefas: `.tk-reward`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- QuadroTarefas: `.tk-reward__top`: gap 12px
- QuadroTarefas: `.tk-reward__id`: min-width 0
- QuadroTarefas: `.tk-reward__id h3`: margin 0 0 6px · font 700 16px/1.3 "DM Sans"
- QuadroTarefas: `.tk-reward__foot`: gap 10px · margin-top auto
- QuadroTarefas: `.tk-reward__foot p`: margin 0 · font 500 13px/1.35 "DM Sans"
- QuadroTarefas: `.tk-timer`: gap 20px · padding 20px 0
- QuadroTarefas: `.tk-dial`: width 260px · height 260px
- QuadroTarefas: `.tk-dial svg`: width 100% · height 100%
- QuadroTarefas: `.tk-dial__time`: gap 4px
- QuadroTarefas: `.tk-dial__time strong`: font 600 60px/1 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-dial__time span`: font 500 14px/1.3 "DM Sans"
- QuadroTarefas: `.tk-dial--plain`: height auto
- QuadroTarefas: `.tk-dial--plain .tk-dial__time`: padding 40px 0
- QuadroTarefas: `.tk-row`: gap 10px
- QuadroTarefas: `.tk-cal`: gap 16px
- QuadroTarefas: `.tk-cal .mfp-month-grid__day` (min-width: 840px): min-height 92px · padding 4px
- QuadroTarefas: `.tk-list`: gap 8px · min-width 0
- QuadroTarefas: `.tk-dayhead`: margin 0 · font 700 15px/1.3 "DM Sans"
- QuadroTarefas: `.tk-cols`: gap 20px
- QuadroTarefas: `.tk-cols` (min-width: 840px): gap 8px
- QuadroTarefas: `.tk-cols .tk-list` (min-width: 840px): padding 8px 4px · border-radius 12px · min-height 420px
- QuadroTarefas: `.tk-fact`: margin 0 · padding-block 6px · gap 12px · font 400 16px/1.45 "DM Sans"
- QuadroTarefas: `.tk-fact svg`: width 22px · height 22px · margin-top 1px
- QuadroTarefas: `.tk-fact small`: font 400 13px/1.4 "DM Sans"
- QuadroTarefas: `.tk-sheet`: max-height 92%
- QuadroTarefas: `.tk-steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.45 "DM Sans"
- QuadroTarefas: `.mfp-snackbar__text:last-child`: padding-right 10px
- QuadroTarefas: `.tk-system`: padding 64px 16px · gap 36px
- QuadroTarefas: `.tk-system__clock`: margin 0 · font 600 72px/1 "Fraunces", Georgia, "Times New Roman", serif
- QuadroTarefas: `.tk-system__clock span`: margin-top 8px · font 500 16px/1.3 "DM Sans"
- QuadroTarefas: `.tk-notif`: width 100% · max-width 420px · gap 12px · padding 14px · border-radius 20px
- QuadroTarefas: `.tk-notif img`: width 40px · height 40px
- QuadroTarefas: `.tk-notif p`: margin 0 · font 700 16px/1.3 "DM Sans"
- QuadroTarefas: `.tk-notif p + p`: font-size 14px

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `formulario-tarefa-editar` | FormularioTarefa `editar` | compact | — |
| `formulario-tarefa-alcance` | FormularioTarefa `alcance` | compact | — |
| `formulario-tarefa-alcance-repeticao` | FormularioTarefa `alcanceRepeticao` | compact | — |
| `formulario-tarefa-alcance-membros` | FormularioTarefa `alcanceMembros` | compact | — |
| `formulario-tarefa-excluida-por-outro` | FormularioTarefa `excluidaPorOutro` | compact | — |
| `formulario-tarefa-mudada-por-outro` | FormularioTarefa `mudadaPorOutro` | compact | — |
| `quadro-tarefas-acoes` | QuadroTarefas `acoes` | compact, large | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-239** (2026-12-13): `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma versão em qualquer máquina, diferente das ferramentas de apoio de `~/projects/.mfp-tools`. As jornadas contra dev só rodam pelo script `e2e…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-300** (2026-12-14): **Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread):** o web-app guarda a sessão entre cargas da página com o *token handler* da seção de sessão da arquitetura de segurança: o refresh token fica num cookie `mfp_rt` `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` (30 dias, a validade…
- **DEC-304** (2026-12-14): O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e **sem nenhuma permissão AWS** (só chama os endpoints públicos do Cognito para um cliente sem segredo). O `config.json` do web-app ganha `auth.tokenHandlerPath: "/api/auth/v1…
- **DEC-305** (2026-12-14): O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o refresh token em memória (como antes do handler, sem sobreviver a uma nova carga da página). Um código recusado pelo Cognito (400) não é te…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-370** (2026-12-14): (Faixa DEC-370 a DEC-389 para o E2E caixa preta; a DEC-220 a DEC-239 está cheia.) **Jornada 03 do iOS com o aceite pelo web.** O app do iOS de dev não recebe o link do convite: ele só chega ao app como link universal, que pede o `apple-app-site-association` publicado e o Team ID de uma conta paga da Apple (PQ-182, P…
- **DEC-374** (2026-12-14): **Web: voltar a um destino retoma a rolagem (RF-APP-NAV-003 C01).** O shell guarda a posição de rolagem por destino e endereço e a devolve quando o destino é retomado, tentando por até 2 s enquanto o conteúdo carrega. Antes a tela voltava ao topo
- **DEC-376** (2026-12-14): **Jornada do módulo 00 (navegação e dados): o que ela não promete.** (1) Os apps de dev não têm os cinco destinos; a jornada confere a ordem dos que existem e a matriz marca `modulo-escondido` nos casos de Alimentação. (2) No celular a barra some nas telas internas: retomar destino e tocar no destino atual (RF-APP-N…
- **DEC-377** (2026-12-14): **Web: retomar um destino guarda a rolagem do elemento que rolou, seja qual for.** A lista de classes que rolam (`.mfp-screen__body`, `.mfp-pane`) deixava de fora o painel de Família em tela larga (`.mfp-family-wide__panes`): depois do deploy do PR 140, a jornada do módulo 00 contra dev voltou ao destino no topo. A…
- **DEC-378** (2026-12-14): **Web: exercício adicionado ao treino entra com alvo em cada série.** O web criava as 3 séries sem repetições nem duração, e o serviço recusa série sem alvo (`set-target-required`, `RN-SAU-TREINO-003`): contra dev, um treino recém-montado não salvava e a tela não dizia nada. As séries passam a entrar com 12 repetiçõ…
- **DEC-379** (2026-12-14): **Web, Treinos: a tela espera a leitura alcançar o comando.** A leitura de Saúde é eventual. Contra dev: (1) a lista dizia "Nenhum treino ainda" logo depois de salvar o treino; (2) o exercício recém-criado abria com "Não foi possível carregar" (404). Agora todo comando do módulo relê os dados na hora e de novo em 0,…
- **DEC-380** (2026-12-14): **Web, Treinos: a tela confia no que acabou de salvar até a leitura mostrar o mesmo.** No detalhe do treino, a leitura logo depois de um comando ainda trazia os exercícios antigos; a tela voltava a eles e a alteração seguinte era montada em cima, desfazendo a anterior (contra dev: a carga recém-posta sumia ao fazer…
- **DEC-381** (2026-12-14): **Web, Treinos: o que o serviço recusava ou a tela escondia.** (1) Adicionar folga ao plano era recusado com 400: a tela mandava o plano como leu, com `planId` e outros campos que o contrato não tem; o adaptador HTTP passa a mandar só nome, modelo e dias ou ciclo. (2) Dois filtros da biblioteca escolhidos em seguida…
- **DEC-382** (2026-12-14): **Jornada 05 (exercícios e treinos) no web: o que ela não promete.** (1) Os cenários do plano (`RF-SAU-TREINO-006` e `-010`) não são dados como cobertos: a jornada monta um plano por estrutura com um treino e uma folga, e os cenários são escritos para arranjos que ela ainda não monta. (2) Treinos de outro adulto, de…
- **DEC-383** (2026-12-14): **Web-app, Treinos: o rascunho do treino novo é de um membro só.** O rascunho que guarda as séries ajustadas durante a ida à biblioteca (DEC-380) era um só para o módulo: ao trocar de membro ou de conta na mesma aba, as séries montadas para um apareciam no treino novo do outro. O rascunho passa a levar o membro e só…
- **DEC-384** (2026-12-14): **Recuo com confirmação no web e no Android (DEC-372 levada aos outros apps).** Saem as esperas fixas da DEC-379 (0,8 s e 3 s), a espera única de 3 s do Android e os 6 s do rascunho do treino. (1) Depois de um comando aceito, a tela lê de novo com esperas de 1, 2, 4 e 8 s e para na primeira leitura diferente do que…
- **DEC-385** (2026-12-14): **Duas alterações seguidas no mesmo treino: o serviço respondia 500 e a tela mostrava a alteração como salva.** Depois do deploy do PR 146, a jornada 05 inteira passou contra dev em 4 de 5 rodadas; na que falhou, a troca de exercício não tinha sido salva, e numa das que passaram o superset também não (log do serviço…
- **DEC-386** (2026-12-14): **Regressão do recuo do PR 147 no web: a lista aberta logo depois de criar a família ficava em "Você não tem acesso a esta família".** Com o PR 147 em dev, a jornada 03 falhou 2 de 2: "Criar família" escreve a família no contexto da tela na hora, o recuo entendia essa escrita como a leitura que confirma e parava, e…
- **DEC-387** (2026-12-14): **Depois de salvar ou descartar a sessão, a lista de treinos ainda dizia "Treino em andamento".** Achado pela jornada 06 no web contra dev: o comando responde antes de o modelo de leitura sair da sessão, e a lista aberta em seguida lia a sessão como ativa, com "Continuar" para um treino já salvo. Correção, com teste…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-466** (2026-12-14): **Web: o perfil do membro segue a regra do app para leitura que falha.** A leitura do perfil (`QRY-GetMemberProfile`) era a única do app com `retry: false`, sem motivo registrado, desde a primeira versão do módulo. Em dev com a cota de Lambda em 5, uma resposta 5xx do serviço ocupado deixava "Não foi possível carreg…
- **DEC-467** (2026-12-14): **Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo.** Achado da jornada 05 contra dev depois do PR 173 (1 falha em 3 execuções): superset feito e desfeito em seguida, e a troca de exercício seguinte foi salva com o superset de volta. A tela guarda o que salvou até a leit…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1251** (2026-12-24): **Ajustes do módulo 08 aprovados (r05):** "Termina em" opcional em toda repetição pela data; tela própria da agenda por link, com dono, detalhe, trocar e tirar; "Devolver" e "Desfazer pulo" também nas opções da tarefa. Fecha as quatro lacunas da DEC-1250
- **DEC-1257** (2026-12-24): **O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último:** (1) quadro, semana, filtro e busca; (2) formulários, editar e excluir; (3) caixa; (4) estrelas; (5) hábitos e cronômetro. Até o último, o módulo fica escondido em dev e prod (`hiddenModules`), e o portão de código dos PRs…
- **DEC-1262** (2026-12-31): **A repetição mensal tem dois jeitos, em tarefas, modelos e eventos.** O que já vem escolhido pela data é a semana e o dia da semana do mês: primeira, segunda, terceira, penúltima ou última ("toda última terça-feira do mês"). A pessoa pode trocar para o número do dia ("todo dia 10"; mês sem esse dia usa o último). O…
- **DEC-1265** (2026-12-31): **Os dois textos novos do web de Tarefas entram como propostos.** Aprovados depois pelo Guilherme, sem mudança, na r10 (TAR-P-35). `rewards.membersChanged`: "Os membros desta recompensa mudaram. Confira antes de continuar." ("The members of this reward changed. Check it before you go on."). `reminders.privacy`: "Pri…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1471** (2026-12-28): **O cartão do acesso ao MCP pede só o texto do motivo, e a lista de acessos também busca pela conta.** (1) O painel de liberar e de retirar tem um só campo "Motivo", como no protótipo, mas de texto livre: o protótipo mostra uma lista de motivos prontos. O campo começa com o texto dado para abrir a ficha. O tipo do m…
- **DEC-1473** (2026-12-28): **Três casos de teste do login do MCP do backoffice mudam de camada, sem mudar o comportamento.** A sessão vencida em todos os canais (`RF-BKO-ACESSO-003` C03) vale por testes, sem jornada, porque uma jornada não espera as 8 horas da sessão: o `servico-backoffice` prova o limite com o relógio simulado, e o painel e…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém…
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`.
- **DEC-1698** (2026-12-24): **O `RF-INI-ATALHO-001` C03 (Início sem atalhos) fica sem captura no web só nas PRs 1 a 5 do web de tarefas (`DEC-1257`).** É dívida anterior do Início: a PR 1 só dá nome e ícone ao destino Tarefas nos atalhos. O caso já passa em teste de tela e na jornada E2E contra dev. Todos os outros itens do portão continuam va…
- **DEC-1699** (2026-12-24): **O PR 624 entra sem esperar outra CI, com dois conflitos juntados à mão.** A CI ficou toda verde em `d465bfcae`. Depois disso, os PRs 625 e 520 entraram e conflitaram em dois arquivos: `ci-web-app.yml`, que ficou igual ao da `main`, e a lista de exports do `ui-web`, que ficou com as duas linhas. Na junção passaram…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2221** (2026-12-27): **A medida de uma porção sem nome se chama "porção" ("serving") em todas as telas da alimentação.** O app não mostra mais "porção padrão": nem no campo "Medida", nem na linha do ingrediente, no detalhe do alimento, no cardápio ou na lista de compras. É o nome que os protótipos aprovados já usam. O catálogo de medida…
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2366** (2026-12-28): **Exceção à DEC-933 só para dois PRs do cardápio: o do serviço e o do cardápio no web.** Os dois entram na `main` com um registro a revalidar, o do `RF-ALI-CARDAPIO-014`, no Android e no iPhone; o do serviço, também no web, que o PR do cardápio no web revalida. O mínimo e o triplo do ingrediente flexível mudam o ger…
- **DEC-2367** (2026-12-28): **O cardápio no web e a montagem passo a passo entram num PR só, com cerca de 2.500 linhas de produto (entrou com 3.103), acima da referência de 1.500 da DEC-732.** As telas Gerar, guia, semana vazia e cardápio descartado têm no protótipo aprovado o botão "Montar passo a passo", e o portão cobra o `RF-ALI-CARDAPIO-0…
- **DEC-2401** (2026-12-28): **O texto dos campos vai para o centro em todas as plataformas que têm o desvio.** O web corrige junto com os protótipos, no componente que os dois dividem. O iPhone foi medido e já está no centro, então não muda; o Android também não
- **DEC-2465** (2026-12-28): **Web, "Conectar outra IA": o que a tela mostra quando falta um texto aprovado.** (1) O app conectado que ainda não fez nenhuma chamada não tem último uso (`lastUsedAt` ausente): a linha mostra só "Conectado em 05/12/2026", a primeira metade de `assistant.mcp.clientMeta`, sem texto novo. (2) Se o navegador recusa a…
- **DEC-2466** (2026-12-28): **Web: a entrada "Conectar outra IA" só aparece com a resposta `granted` do serviço.** Se a leitura de `GetMyMcpAccess` falha, ou o serviço ainda não a tem no ambiente, Conversas fica sem a entrada e sem aviso de erro, porque quem não foi liberado não pode saber que ela existe. Aberta por um endereço antigo, a tela…
- **DEC-2543** (2026-12-28): **O serviço passa a entregar cada gravação às projeções por dois caminhos: o evento publicado direto depois de gravar, e o canal atual (stream e pipe) como garantia.** Opção B da proposta sobre a espera depois de criar a família, para acabar com os atrasos de 13 a 34 s. A ADR-0019 muda antes do código. Começa pela f…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-QUADRO-012` | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). |
| `RN-TAR-QUADRO-015` | Editar uma tarefa que se repete pergunta o alcance: **só esta** ou **esta e as próximas**. Mudar a repetição só aceita "esta e as próximas". O que já passou nunca muda. Em tarefa de vários membros, a edição pergunta também se vale para um ou para todos. |
| `RN-TAR-QUADRO-017` | Os limites do formulário valem na criação e na edição: título de 1 a 60 caracteres e descrição de até 500. Quem salva uma tarefa que outra pessoa mudou ou excluiu é avisado e não sobrescreve sem saber. Quem salva "só esta" numa tarefa que alguém marcou enquanto isso lê "Esta tarefa já foi marcada. Nada foi salvo." (decidido em 2026-12-31, TAR-P-28). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Só esta vez | cobre | Mockado, E2E | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` |
| C02 Desta em diante | provável N/A | Mockado, E2E | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` |
| C03 Tarefa de vários membros | provável N/A | Mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` |
| C04 Tarefa excluída enquanto era editada | provável N/A | Mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` |
| C05 Tarefa marcada enquanto era editada | provável N/A | Mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-007.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-007] <título do cenário>`, para `grep -r RF-TAR-QUADRO-007 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-007.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-007 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-007` | `fab0f9b51d0366fe` |
| Cenário | `Desta em diante` | `648f04281df8e8ed` |
| Cenário | `Só esta vez` | `a6482798e2b51243` |
| Cenário | `Tarefa de vários membros` | `12d28351c0ec18c3` |
| Cenário | `Tarefa excluída enquanto era editada` | `6b26e5ba733200ee` |
| Cenário | `Tarefa marcada enquanto era editada` | `42c2d50574d8ac2a` |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` |
| RN | `RN-TAR-QUADRO-015` | `b555d45763131c36` |
| RN | `RN-TAR-QUADRO-017` | `e57a33533a35c682` |
| Contrato | `codigo/contratos/planner/commands/UpdateTask.v1.json` | `6e05f9f69a48331e` |
| Contrato | `codigo/contratos/planner/events/TaskUpdated.v1.json` | `d817f58fddb8b389` |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `f070dc0f2cbcbff7` |
| Tela | `tarefas-e-calendario/FormularioTarefa` | `f198246db1e8534f` |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `7cd8757849a439e4` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `DatePicker` | `c4b326c3acb4046a` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TaskItem` | `2ee5e2552a7665d2` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `Widget` | `dd295e73e86eeee8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Cenário `Tarefa marcada enquanto era editada` (novo); Componente `Widget` (322dbe14→dd295e73); Contrato `codigo/contratos/planner/commands/UpdateTask.v1.json` (4ef71bc3→6e05f9f6); Contrato `codigo/contratos/planner/queries/GetTask.v1.json` (a5c28587→f070dc0f); RN `RN-TAR-QUADRO-017` (0b8acc41→e57a3353); Tela `tarefas-e-calendario/FormularioTarefa` (d990e1df→f198246d); Tela `tarefas-e-calendario/QuadroTarefas` (5aa19e79→7cd87578) |
| 2027-01-01 | status a atualizar → em implementação |  |
