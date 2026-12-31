---
id: ESP-RF-TAR-LEMBRETE-004-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-LEMBRETE-004
componente: app-android
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [app-android]
base: c76fd55ba56bd8a0
atualizado: 2026-12-24
---

# RF-TAR-LEMBRETE-004 · app-android — Abrir o item pelo lembrete

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-004--abrir-o-item-pelo-lembrete-decidido-em-2026-12-24-tar-p-14) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro com conta, quero tocar no lembrete e cair no item, para resolver na hora.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Calendario, Lembretes, QuadroTarefas |
| Componentes do design system em `3-aprovado` | ✅ | 23 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:calendar` em `codigo/apps/app-android/feature/calendar/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/calendar/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetTask` | consulta (`GET`); respeita a consistência eventual | [GetTask.v1.json](../../../../codigo/contratos/planner/queries/GetTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-GetEvent` | consulta (`GET`); respeita a consistência eventual | [GetEvent.v1.json](../../../../codigo/contratos/planner/queries/GetEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Calendario](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Calendario/README.md) | `mes`, `mesDia`, `semana`, `agenda`, `vazio`, `detalhe`, `detalheRepete`, `detalheConectada`, `ocupado`, `excluir`, `excluirUnico`, `excluido`, `filtro`, `filtrado`, `camadas`, `camadaFalhou`, `busca`, `buscaVazia`, `menu`, `atualizado`, `conexaoComProblema`, `naoExiste`, `semConexao`, `carregando`, `dependente`, `dependenteEvento` | compact, medium, expanded, large | [Calendario.dc.html](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Calendario/Calendario.dc.html) | 3-aprovado |
| [Lembretes](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) | `oferta`, `ligados`, `negado`, `preferencias`, `semTarefas`, `esconder`, `web`, `notificacaoTarefa`, `notificacaoEvento`, `notificacaoEscondida` | compact, medium, expanded, large | [Lembretes.dc.html](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/Lembretes/Lembretes.dc.html) | 3-aprovado |
| [QuadroTarefas](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) | `hoje`, `membro`, `parteEscondida`, `vazio`, `marcada`, `livreFeita`, `quemFez`, `pega`, `jaPega`, `comemoracao`, `semMovimento`, `amanha`, `ontem`, `novoCiclo`, `semana`, `filtro`, `filtrado`, `busca`, `buscaVazia`, `acoes`, `acoesRotina`, `acoesUnica`, `acoesLivre`, `acoesPega`, `acoesPulada`, `acoesDia`, `pulada`, `excluir`, `excluirTudo`, `excluida`, `adicionar`, `menu`, `pedido`, `naoExiste`, `semConexao`, `marcarSemConexao`, `carregando`, `dependente`, `dependenteAcoes` | compact, medium, expanded, large | [QuadroTarefas.dc.html](../../../../05-design/telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/QuadroTarefas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Calendario | compact | TabBar (inferior) (2 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Calendario | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| Calendario | expanded | NavigationRail (7 estado(s) diferem) | 2 (lado a lado) | 7 colunas | botão alinhado ao fim | o próprio |
| Calendario | large | rail expandido (gaveta) (7 estado(s) diferem) | 2 (lado a lado) | 7 colunas | botão alinhado ao fim | o próprio |
| Lembretes | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| Lembretes | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Lembretes | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Lembretes | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | compact | TabBar (inferior) (2 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| QuadroTarefas | medium | NavigationRail (11 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | expanded | NavigationRail (10 estado(s) diferem) | 4 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| QuadroTarefas | large | rail expandido (gaveta) (12 estado(s) diferem) | 4 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| DatePicker | [DatePicker/app-android.md](../../../00-design-system/DatePicker/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| EventItem | [EventItem/app-android.md](../../../00-design-system/EventItem/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MonthGrid | [MonthGrid/app-android.md](../../../00-design-system/MonthGrid/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TaskItem | [TaskItem/app-android.md](../../../00-design-system/TaskItem/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |
| Widget | [Widget/app-android.md](../../../00-design-system/Widget/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Calendario | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| Calendario | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `MfpAvatar` | ✓ |
| Calendario | `mfp-avatar-stack` | — | `MfpAvatarStack` | ✓ |
| Calendario | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Calendario | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Calendario | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Calendario | `mfp-chip` | — | `MfpChip` | ✓ |
| Calendario | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Calendario | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Calendario | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Calendario | `mfp-event-item` | `all-day`, `busy`, `chip`, `layer`, `past`, `stacked`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `MfpEventItem` | falta |
| Calendario | `mfp-field` | `leading` | `MfpField` | ✓ |
| Calendario | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Calendario | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Calendario | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Calendario | `mfp-month-grid` | — | `MfpMonthGrid` | falta |
| Calendario | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Calendario | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Calendario | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Calendario | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| Calendario | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Calendario | `mfp-stat` | — | `MfpStat` | falta |
| Calendario | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Calendario | `mfp-task-item` | — | `MfpTaskItem` | falta |
| Calendario | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Calendario | `mfp-widget-celebrate` | — | `MfpWidgetCelebrate` | falta |
| Lembretes | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| Lembretes | `mfp-avatar` | — | `MfpAvatar` | ✓ |
| Lembretes | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Lembretes | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Lembretes | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Lembretes | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Lembretes | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Lembretes | `mfp-field` | — | `MfpField` | ✓ |
| Lembretes | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Lembretes | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Lembretes | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Lembretes | `mfp-month-grid` | — | `MfpMonthGrid` | falta |
| Lembretes | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Lembretes | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Lembretes | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Lembretes | `mfp-stat` | — | `MfpStat` | falta |
| Lembretes | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Lembretes | `mfp-task-item` | — | `MfpTaskItem` | falta |
| Lembretes | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Lembretes | `mfp-widget-celebrate` | — | `MfpWidgetCelebrate` | falta |
| QuadroTarefas | `mfp-action-dock` | `with-tabbar` | `MfpActionDock` | ✓ |
| QuadroTarefas | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `MfpAvatar` | ✓ |
| QuadroTarefas | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| QuadroTarefas | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| QuadroTarefas | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| QuadroTarefas | `mfp-chip` | — | `MfpChip` | ✓ |
| QuadroTarefas | `mfp-date-field` | — | `MfpDateField` | ✓ |
| QuadroTarefas | `mfp-dialog` | — | `MfpDialog` | ✓ |
| QuadroTarefas | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| QuadroTarefas | `mfp-field` | `leading` | `MfpField` | ✓ |
| QuadroTarefas | `mfp-field-row` | — | `MfpFieldRow` | falta |
| QuadroTarefas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| QuadroTarefas | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| QuadroTarefas | `mfp-month-grid` | — | `MfpMonthGrid` | falta |
| QuadroTarefas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| QuadroTarefas | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| QuadroTarefas | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| QuadroTarefas | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| QuadroTarefas | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| QuadroTarefas | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| QuadroTarefas | `mfp-stat` | — | `MfpStat` | falta |
| QuadroTarefas | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| QuadroTarefas | `mfp-task-item` | `done`, `skipped`, `tone-1`, `tone-2`, `tone-3`, `tone-4` | `MfpTaskItem` | falta |
| QuadroTarefas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| QuadroTarefas | `mfp-widget-celebrate` | — | `MfpWidgetCelebrate` | falta |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Calendario: `.tk-wide`: padding-inline 16px
- Calendario: `.tk-wide` (min-width: 600px): padding-inline 24px
- Calendario: `.tk-scroll`: gap 8px · padding 4px 0
- Calendario: `.tk-chips`: gap 10px 8px
- Calendario: `.tk-bar`: gap 10px
- Calendario: `.tk-datenav`: gap 4px
- Calendario: `.tk-datenav__label`: min-width 0 · margin 0 · font 700 16px/1.3 "DM Sans"
- Calendario: `.tk-bar > .mfp-segmented` (min-width: 600px): min-width 260px
- Calendario: `.tk-datenav__label` (min-width: 840px): min-width 200px
- Calendario: `.tk-board`: gap 16px
- Calendario: `.tk-board` (min-width: 840px): gap 12px
- Calendario: `.tk-group`: min-width 0 · padding 14px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Calendario: `.tk-group__head`: gap 10px · margin-bottom 10px
- Calendario: `.tk-group__id`: min-width 0
- Calendario: `.tk-group__name`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-group__count`: margin 2px 0 0 · font 500 13px/1.3 "DM Sans"
- Calendario: `.tk-tasks`: margin 0 · padding 0
- Calendario: `.tk-part`: margin 14px 0 2px · font 700 13px/1.3 "DM Sans"
- Calendario: `.tk-part__toggle`: min-height 44px · margin -10px 0 · border-radius 8px
- Calendario: `.tk-part__toggle svg`: width 18px · height 18px
- Calendario: `.tk-free`: padding 12px 14px · border-radius 20px
- Calendario: `.tk-free__title`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-free__note`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Calendario: `.tk-free .tk-tasks`: column-gap 24px · margin-top 4px
- Calendario: `.tk-party`: margin-bottom 14px
- Calendario: `.tk-party__bits`: border-radius 28px
- Calendario: `.tk-party__bits i`: width 8px · height 12px · border-radius 2px
- Calendario: `.tk-week`: gap 12px
- Calendario: `.tk-day`: padding 12px 14px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Calendario: `.tk-day__head`: gap 8px · margin 0 · font 700 15px/1.3 "DM Sans"
- Calendario: `.tk-day__head span`: font 500 13px/1.3 "DM Sans"
- Calendario: `.tk-table`: width 100% · font 400 13px/1.35 "DM Sans"
- Calendario: `.tk-table th`: padding 8px 6px · font 500 13px/1.3 "DM Sans"
- Calendario: `.tk-table thead th:first-child`: width 92px
- Calendario: `.tk-table th strong`: font 600 20px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-table td, .tk-table tbody th`: padding 10px 6px
- Calendario: `.tk-table thead .is-today`: border-radius 12px 12px 0 0
- Calendario: `.tk-mini`: margin 0 · padding 0 · gap 5px
- Calendario: `.tk-mini li`: gap 6px · line-height 1.35
- Calendario: `.tk-mini svg`: width 14px · height 14px · margin-top calc(.675em - 7px)
- Calendario: `.tk-mini .o`: width 10px · height 10px · margin calc(.675em - 5px) 2px 0 · border 1.5px solid var(--mfp-border-control) · border-radius 50%
- Calendario: `.tk-whead`: gap 4px
- Calendario: `.tk-block`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Calendario: `.tk-block__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Calendario: `.tk-block .mfp-field-row .mfp-date-field__button` (min-width: 380px): gap 6px
- Calendario: `.mfp-stat dd small`: font 500 13px/1.3 "DM Sans"
- Calendario: `.tk-note`: margin 0 · font 400 14px/1.45 "DM Sans"
- Calendario: `.tk-iconrow`: gap 12px
- Calendario: `.tk-iconrow > .tk-iconpick`: margin-top 23px
- Calendario: `.tk-iconpick`: width 48px · height 48px · border 1.5px solid var(--mfp-border-control) · border-radius 12px
- Calendario: `.tk-iconpick svg`: width 24px · height 24px
- Calendario: `.tk-icons`: gap 10px
- Calendario: `.tk-stepper`: gap 10px
- Calendario: `.tk-stepper__value`: min-width 44px · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-every`: gap 10px
- Calendario: `.tk-weekdays`: gap 6px · max-width 400px
- Calendario: `.tk-weekdays a`: height 44px · border 1.5px solid var(--mfp-border-control) · border-radius 999px · font 500 13px/1 "DM Sans"
- Calendario: `.tk-order`: margin 0 · padding 0
- Calendario: `.tk-balance`: gap 16px · padding 20px · border-radius 28px
- Calendario: `.tk-balance > svg`: width 44px · height 44px
- Calendario: `.tk-balance__value`: margin 0 · font 600 40px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-balance__label`: margin 2px 0 0 · font 500 14px/1.35 "DM Sans"
- Calendario: `.tk-amount`: font 700 15px/1.3 "DM Sans"
- Calendario: `.tk-rewards`: gap 12px
- Calendario: `.tk-reward`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Calendario: `.tk-reward__top`: gap 12px
- Calendario: `.tk-reward__id`: min-width 0
- Calendario: `.tk-reward__id h3`: margin 0 0 6px · font 700 16px/1.3 "DM Sans"
- Calendario: `.tk-reward__foot`: gap 10px · margin-top auto
- Calendario: `.tk-reward__foot p`: margin 0 · font 500 13px/1.35 "DM Sans"
- Calendario: `.tk-timer`: gap 20px · padding 20px 0
- Calendario: `.tk-dial`: width 260px · height 260px
- Calendario: `.tk-dial svg`: width 100% · height 100%
- Calendario: `.tk-dial__time`: gap 4px
- Calendario: `.tk-dial__time strong`: font 600 60px/1 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-dial__time span`: font 500 14px/1.3 "DM Sans"
- Calendario: `.tk-dial--plain`: height auto
- Calendario: `.tk-dial--plain .tk-dial__time`: padding 40px 0
- Calendario: `.tk-row`: gap 10px
- Calendario: `.tk-cal`: gap 16px
- Calendario: `.tk-cal .mfp-month-grid__day` (min-width: 840px): min-height 92px · padding 4px
- Calendario: `.tk-list`: gap 8px · min-width 0
- Calendario: `.tk-dayhead`: margin 0 · font 700 15px/1.3 "DM Sans"
- Calendario: `.tk-cols`: gap 20px
- Calendario: `.tk-cols` (min-width: 840px): gap 8px
- Calendario: `.tk-cols .tk-list` (min-width: 840px): padding 8px 4px · border-radius 12px · min-height 420px
- Calendario: `.tk-fact`: margin 0 · padding-block 6px · gap 12px · font 400 16px/1.45 "DM Sans"
- Calendario: `.tk-fact svg`: width 22px · height 22px · margin-top 1px
- Calendario: `.tk-fact small`: font 400 13px/1.4 "DM Sans"
- Calendario: `.tk-sheet`: max-height 92%
- Calendario: `.tk-steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.45 "DM Sans"
- Calendario: `.mfp-snackbar__text:last-child`: padding-right 10px
- Calendario: `.tk-system`: padding 64px 16px · gap 36px
- Calendario: `.tk-system__clock`: margin 0 · font 600 72px/1 "Fraunces", Georgia, "Times New Roman", serif
- Calendario: `.tk-system__clock span`: margin-top 8px · font 500 16px/1.3 "DM Sans"
- Calendario: `.tk-notif`: width 100% · max-width 420px · gap 12px · padding 14px · border-radius 20px
- Calendario: `.tk-notif img`: width 40px · height 40px
- Calendario: `.tk-notif p`: margin 0 · font 700 16px/1.3 "DM Sans"
- Calendario: `.tk-notif p + p`: font-size 14px
- Lembretes: `.tk-wide`: padding-inline 16px
- Lembretes: `.tk-wide` (min-width: 600px): padding-inline 24px
- Lembretes: `.tk-scroll`: gap 8px · padding 4px 0
- Lembretes: `.tk-chips`: gap 10px 8px
- Lembretes: `.tk-bar`: gap 10px
- Lembretes: `.tk-datenav`: gap 4px
- Lembretes: `.tk-datenav__label`: min-width 0 · margin 0 · font 700 16px/1.3 "DM Sans"
- Lembretes: `.tk-bar > .mfp-segmented` (min-width: 600px): min-width 260px
- Lembretes: `.tk-datenav__label` (min-width: 840px): min-width 200px
- Lembretes: `.tk-board`: gap 16px
- Lembretes: `.tk-board` (min-width: 840px): gap 12px
- Lembretes: `.tk-group`: min-width 0 · padding 14px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Lembretes: `.tk-group__head`: gap 10px · margin-bottom 10px
- Lembretes: `.tk-group__id`: min-width 0
- Lembretes: `.tk-group__name`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-group__count`: margin 2px 0 0 · font 500 13px/1.3 "DM Sans"
- Lembretes: `.tk-tasks`: margin 0 · padding 0
- Lembretes: `.tk-part`: margin 14px 0 2px · font 700 13px/1.3 "DM Sans"
- Lembretes: `.tk-part__toggle`: min-height 44px · margin -10px 0 · border-radius 8px
- Lembretes: `.tk-part__toggle svg`: width 18px · height 18px
- Lembretes: `.tk-free`: padding 12px 14px · border-radius 20px
- Lembretes: `.tk-free__title`: margin 0 · font 600 19px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-free__note`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Lembretes: `.tk-free .tk-tasks`: column-gap 24px · margin-top 4px
- Lembretes: `.tk-party`: margin-bottom 14px
- Lembretes: `.tk-party__bits`: border-radius 28px
- Lembretes: `.tk-party__bits i`: width 8px · height 12px · border-radius 2px
- Lembretes: `.tk-week`: gap 12px
- Lembretes: `.tk-day`: padding 12px 14px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Lembretes: `.tk-day__head`: gap 8px · margin 0 · font 700 15px/1.3 "DM Sans"
- Lembretes: `.tk-day__head span`: font 500 13px/1.3 "DM Sans"
- Lembretes: `.tk-table`: width 100% · font 400 13px/1.35 "DM Sans"
- Lembretes: `.tk-table th`: padding 8px 6px · font 500 13px/1.3 "DM Sans"
- Lembretes: `.tk-table thead th:first-child`: width 92px
- Lembretes: `.tk-table th strong`: font 600 20px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-table td, .tk-table tbody th`: padding 10px 6px
- Lembretes: `.tk-table thead .is-today`: border-radius 12px 12px 0 0
- Lembretes: `.tk-mini`: margin 0 · padding 0 · gap 5px
- Lembretes: `.tk-mini li`: gap 6px · line-height 1.35
- Lembretes: `.tk-mini svg`: width 14px · height 14px · margin-top calc(.675em - 7px)
- Lembretes: `.tk-mini .o`: width 10px · height 10px · margin calc(.675em - 5px) 2px 0 · border 1.5px solid var(--mfp-border-control) · border-radius 50%
- Lembretes: `.tk-whead`: gap 4px
- Lembretes: `.tk-block`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Lembretes: `.tk-block__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Lembretes: `.tk-block .mfp-field-row .mfp-date-field__button` (min-width: 380px): gap 6px
- Lembretes: `.mfp-stat dd small`: font 500 13px/1.3 "DM Sans"
- Lembretes: `.tk-note`: margin 0 · font 400 14px/1.45 "DM Sans"
- Lembretes: `.tk-iconrow`: gap 12px
- Lembretes: `.tk-iconrow > .tk-iconpick`: margin-top 23px
- Lembretes: `.tk-iconpick`: width 48px · height 48px · border 1.5px solid var(--mfp-border-control) · border-radius 12px
- Lembretes: `.tk-iconpick svg`: width 24px · height 24px
- Lembretes: `.tk-icons`: gap 10px
- Lembretes: `.tk-stepper`: gap 10px
- Lembretes: `.tk-stepper__value`: min-width 44px · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-every`: gap 10px
- Lembretes: `.tk-weekdays`: gap 6px · max-width 400px
- Lembretes: `.tk-weekdays a`: height 44px · border 1.5px solid var(--mfp-border-control) · border-radius 999px · font 500 13px/1 "DM Sans"
- Lembretes: `.tk-order`: margin 0 · padding 0
- Lembretes: `.tk-balance`: gap 16px · padding 20px · border-radius 28px
- Lembretes: `.tk-balance > svg`: width 44px · height 44px
- Lembretes: `.tk-balance__value`: margin 0 · font 600 40px/1.05 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-balance__label`: margin 2px 0 0 · font 500 14px/1.35 "DM Sans"
- Lembretes: `.tk-amount`: font 700 15px/1.3 "DM Sans"
- Lembretes: `.tk-rewards`: gap 12px
- Lembretes: `.tk-reward`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- Lembretes: `.tk-reward__top`: gap 12px
- Lembretes: `.tk-reward__id`: min-width 0
- Lembretes: `.tk-reward__id h3`: margin 0 0 6px · font 700 16px/1.3 "DM Sans"
- Lembretes: `.tk-reward__foot`: gap 10px · margin-top auto
- Lembretes: `.tk-reward__foot p`: margin 0 · font 500 13px/1.35 "DM Sans"
- Lembretes: `.tk-timer`: gap 20px · padding 20px 0
- Lembretes: `.tk-dial`: width 260px · height 260px
- Lembretes: `.tk-dial svg`: width 100% · height 100%
- Lembretes: `.tk-dial__time`: gap 4px
- Lembretes: `.tk-dial__time strong`: font 600 60px/1 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-dial__time span`: font 500 14px/1.3 "DM Sans"
- Lembretes: `.tk-dial--plain`: height auto
- Lembretes: `.tk-dial--plain .tk-dial__time`: padding 40px 0
- Lembretes: `.tk-row`: gap 10px
- Lembretes: `.tk-cal`: gap 16px
- Lembretes: `.tk-cal .mfp-month-grid__day` (min-width: 840px): min-height 92px · padding 4px
- Lembretes: `.tk-list`: gap 8px · min-width 0
- Lembretes: `.tk-dayhead`: margin 0 · font 700 15px/1.3 "DM Sans"
- Lembretes: `.tk-cols`: gap 20px
- Lembretes: `.tk-cols` (min-width: 840px): gap 8px
- Lembretes: `.tk-cols .tk-list` (min-width: 840px): padding 8px 4px · border-radius 12px · min-height 420px
- Lembretes: `.tk-fact`: margin 0 · padding-block 6px · gap 12px · font 400 16px/1.45 "DM Sans"
- Lembretes: `.tk-fact svg`: width 22px · height 22px · margin-top 1px
- Lembretes: `.tk-fact small`: font 400 13px/1.4 "DM Sans"
- Lembretes: `.tk-sheet`: max-height 92%
- Lembretes: `.tk-steps`: margin 0 · padding-left 22px · gap 8px · font 400 15px/1.45 "DM Sans"
- Lembretes: `.mfp-snackbar__text:last-child`: padding-right 10px
- Lembretes: `.tk-system`: padding 64px 16px · gap 36px
- Lembretes: `.tk-system__clock`: margin 0 · font 600 72px/1 "Fraunces", Georgia, "Times New Roman", serif
- Lembretes: `.tk-system__clock span`: margin-top 8px · font 500 16px/1.3 "DM Sans"
- Lembretes: `.tk-notif`: width 100% · max-width 420px · gap 12px · padding 14px · border-radius 20px
- Lembretes: `.tk-notif img`: width 40px · height 40px
- Lembretes: `.tk-notif p`: margin 0 · font 700 16px/1.3 "DM Sans"
- Lembretes: `.tk-notif p + p`: font-size 14px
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

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `calendario-nao-existe` | Calendario `naoExiste` | compact | — |
| `lembretes-esconder` | Lembretes `esconder` | compact | — |
| `lembretes-notificacao-escondida` | Lembretes `notificacaoEscondida` | compact | — |
| `quadro-tarefas-nao-existe` | QuadroTarefas `naoExiste` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1251** (2026-12-24): **Ajustes do módulo 08 aprovados (r05):** "Termina em" opcional em toda repetição pela data; tela própria da agenda por link, com dono, detalhe, trocar e tirar; "Devolver" e "Desfazer pulo" também nas opções da tarefa. Fecha as quatro lacunas da DEC-1250
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-008` | A notificação mostra o título e a hora, nunca a descrição, as notas ou o local. Com "Esconder detalhes nos lembretes", mostra só "Você tem um lembrete". |
| `RN-TAR-LEMBRETE-009` | Tocar no lembrete abre o item no dia certo; se ele não existe mais, abre o quadro ou o calendário de hoje com um aviso. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-019](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0040](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0040-privacidade-do-treino-em-segundo-plano.md) (aprovado), [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tocar no lembrete | cobre | Mockado | `codigo/apps/app-android/feature/calendar/src/test/kotlin/com/myfamilypal/feature/calendar/RfTarLembrete004Test.kt` |
| C02 Item que não existe mais | cobre | Mockado | `codigo/apps/app-android/feature/calendar/src/test/kotlin/com/myfamilypal/feature/calendar/RfTarLembrete004Test.kt` |
| C03 Esconder detalhes | provável N/A | Mockado | `codigo/apps/app-android/feature/calendar/src/test/kotlin/com/myfamilypal/feature/calendar/RfTarLembrete004Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-004] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-004 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-LEMBRETE-004.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-004 --componentes notif,and,ios`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-004` | `7efa62776d0a1310` |
| Cenário | `Esconder detalhes` | `5edb6f623123b44c` |
| Cenário | `Item que não existe mais` | `81346891312fd223` |
| Cenário | `Tocar no lembrete` | `5652754ca85e7c59` |
| RN | `RN-TAR-LEMBRETE-008` | `c51b0e27a590c7f7` |
| RN | `RN-TAR-LEMBRETE-009` | `4ab4964bb106df1b` |
| Contrato | `codigo/contratos/planner/queries/GetEvent.v1.json` | `714b703e37f8b4d7` |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `a5c2858743e7db6d` |
| Tela | `tarefas-e-calendario/Calendario` | `e26bc6f0f8a74509` |
| Tela | `tarefas-e-calendario/Lembretes` | `b203b4a59064b4d3` |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `5aa19e79dfaea0e1` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `DatePicker` | `c4b326c3acb4046a` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EventItem` | `8f0b1cf7c3e7b123` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MonthGrid` | `80db64f978f300b8` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TaskItem` | `2ee5e2552a7665d2` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `Widget` | `322dbe14ab5ce256` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
