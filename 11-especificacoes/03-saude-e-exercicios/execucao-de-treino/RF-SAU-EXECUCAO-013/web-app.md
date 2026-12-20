---
id: ESP-RF-SAU-EXECUCAO-013-web-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-013
componente: web-app
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [web-app]
base: cbffa3e52322b55d
atualizado: 2026-12-19
---

# RF-SAU-EXECUCAO-013 · web-app — Carga na unidade do usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-013](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-013--carga-na-unidade-do-usuário) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro que usa libras, quero ver e registrar as cargas em lb no treino, na execução e no histórico, para não converter de cabeça.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r28 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | BibliotecaExercicios, ExecucaoTreino, ResumoTreino, TreinosPlano |
| Componentes do design system em `3-aprovado` | ✅ | 23 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-workouts` (remote) em `codigo/apps/web-app/modules/workouts/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-UpdateWorkoutSessionDraft` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkout` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkoutSessionSummary` | consulta (`GET`); respeita a consistência eventual | [GetWorkoutSessionSummary.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetExerciseHistory` | consulta (`GET`); respeita a consistência eventual | [GetExerciseHistory.v1.json](../../../../codigo/contratos/health/queries/GetExerciseHistory.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) | `lista`, `ingles`, `filtro`, `trocar`, `vazio`, `criar`, `detalhe`, `historico`, `historicoMembro` | compact, medium, expanded, large | [BibliotecaExercicios.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/BibliotecaExercicios.dc.html) | 3-aprovado |
| [ExecucaoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) | `serie`, `permissao`, `descanso`, `primeiraVez`, `descansoFim`, `pesoCorporal`, `superset`, `menu`, `historico`, `dependente`, `retomar`, `segundoPlano`, `livre`, `trocarNaHora`, `adicionarNaHora`, `trocarBusca`, `naoIniciado`, `pausado`, `descansoPausado`, `descansoAjustado`, `sugestaoCarga`, `ultimo` | compact, medium, expanded, large | [ExecucaoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/ExecucaoTreino.dc.html) | 3-aprovado |
| [ResumoTreino](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) | `resumo`, `incompleto`, `descartar`, `salvo`, `semRede`, `semRecorde`, `livre`, `porFazer`, `corrigir` | compact, medium, expanded, large | [ResumoTreino.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/ResumoTreino/ResumoTreino.dc.html) | 3-aprovado |
| [TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) | `visaoGeral`, `dia`, `arrastar`, `acoes`, `series`, `trocar`, `removido`, `copiar`, `copiado`, `emAndamento`, `sessaoAberta`, `dependente`, `vazio`, `acoesTreino`, `editarTreino`, `excluirTreino`, `planoSemanal`, `criarPlano`, `copiarDe` | compact, medium, expanded, large | [TreinosPlano.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| BibliotecaExercicios | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| BibliotecaExercicios | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| BibliotecaExercicios | expanded | NavigationRail (1 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| BibliotecaExercicios | large | rail expandido (gaveta) (1 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| ExecucaoTreino | compact | sem navegação | 1 | — | — | o próprio |
| ExecucaoTreino | medium | NavigationRail | 1 | — | — | o próprio |
| ExecucaoTreino | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | — | o próprio |
| ExecucaoTreino | large | rail expandido (gaveta) | 1 | 2 colunas | — | o próprio |
| ResumoTreino | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| ResumoTreino | medium | NavigationRail | 1 | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | expanded | NavigationRail (1 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| ResumoTreino | large | rail expandido (gaveta) (1 estado(s) diferem) | 2 (lado a lado) | 4 colunas | botão alinhado ao fim | o próprio |
| TreinosPlano | compact | TabBar (inferior) (2 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| TreinosPlano | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| TreinosPlano | expanded | NavigationRail (5 estado(s) diferem) | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |
| TreinosPlano | large | rail expandido (gaveta) (5 estado(s) diferem) | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MuscleMap | [MuscleMap/web-app.md](../../../00-design-system/MuscleMap/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| RestTimer | [RestTimer/web-app.md](../../../00-design-system/RestTimer/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| SetRow | [SetRow/web-app.md](../../../00-design-system/SetRow/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| StatGroup | [StatGroup/web-app.md](../../../00-design-system/StatGroup/web-app.md) | 3-aprovado |
| StepProgress | [StepProgress/web-app.md](../../../00-design-system/StepProgress/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| BibliotecaExercicios | `mfp-action-dock` | — | `ActionDock` | ✓ |
| BibliotecaExercicios | `mfp-badge` | `module-saude` | `Badge` | ✓ |
| BibliotecaExercicios | `mfp-banner` | `info` | `Banner` | ✓ |
| BibliotecaExercicios | `mfp-button` | `lg`, `outline`, `primary`, `sm` | `Button` | ✓ |
| BibliotecaExercicios | `mfp-card` | — | `Card` | ✓ |
| BibliotecaExercicios | `mfp-checkbox` | — | `Checkbox` | ✓ |
| BibliotecaExercicios | `mfp-chip` | — | `Chip` | ✓ |
| BibliotecaExercicios | `mfp-empty-state` | — | `EmptyState` | ✓ |
| BibliotecaExercicios | `mfp-field` | `leading` | `Field` | ✓ |
| BibliotecaExercicios | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| BibliotecaExercicios | `mfp-list-item` | — | `ListItem` | ✓ |
| BibliotecaExercicios | `mfp-muscle-legend` | — | `MuscleLegend` | ✓ |
| BibliotecaExercicios | `mfp-muscle-map` | — | `MuscleMap` | ✓ |
| BibliotecaExercicios | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| BibliotecaExercicios | `mfp-segmented` | — | `Segmented` | falta |
| BibliotecaExercicios | `mfp-tab-bar` | — | `TabBar` | ✓ |
| BibliotecaExercicios | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| ExecucaoTreino | `mfp-badge` | — | `Badge` | ✓ |
| ExecucaoTreino | `mfp-button` | `block`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| ExecucaoTreino | `mfp-chip` | — | `Chip` | ✓ |
| ExecucaoTreino | `mfp-dialog` | — | `Dialog` | ✓ |
| ExecucaoTreino | `mfp-empty-state` | — | `EmptyState` | ✓ |
| ExecucaoTreino | `mfp-field` | `leading` | `Field` | ✓ |
| ExecucaoTreino | `mfp-icon-button` | `lg`, `outline` | `IconButton` | ✓ |
| ExecucaoTreino | `mfp-list-item` | — | `ListItem` | ✓ |
| ExecucaoTreino | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| ExecucaoTreino | `mfp-rest-timer` | `done`, `paused` | `RestTimer` | ✓ |
| ExecucaoTreino | `mfp-set-row` | `current`, `done` | `SetRow` | ✓ |
| ExecucaoTreino | `mfp-set-table` | `reps` | `SetTable` | ✓ |
| ExecucaoTreino | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| ExecucaoTreino | `mfp-step-progress` | — | `StepProgress` | ✓ |
| ResumoTreino | `mfp-action-dock` | — | `ActionDock` | ✓ |
| ResumoTreino | `mfp-banner` | `warning` | `Banner` | ✓ |
| ResumoTreino | `mfp-button` | `danger`, `lg`, `primary`, `text` | `Button` | ✓ |
| ResumoTreino | `mfp-card` | — | `Card` | ✓ |
| ResumoTreino | `mfp-checkbox` | — | `Checkbox` | ✓ |
| ResumoTreino | `mfp-dialog` | — | `Dialog` | ✓ |
| ResumoTreino | `mfp-field` | — | `Field` | ✓ |
| ResumoTreino | `mfp-icon-button` | `lg`, `outline` | `IconButton` | ✓ |
| ResumoTreino | `mfp-muscle-legend` | — | `MuscleLegend` | ✓ |
| ResumoTreino | `mfp-muscle-map` | — | `MuscleMap` | ✓ |
| ResumoTreino | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| ResumoTreino | `mfp-set-row` | — | `SetRow` | ✓ |
| ResumoTreino | `mfp-snackbar` | — | `Snackbar` | ✓ |
| ResumoTreino | `mfp-stat` | `accent` | `Stat` | falta |
| ResumoTreino | `mfp-stat-group` | — | `StatGroup` | ✓ |
| ResumoTreino | `mfp-step-progress` | — | `StepProgress` | ✓ |
| ResumoTreino | `mfp-top-bar` | — | `TopBar` | ✓ |
| TreinosPlano | `mfp-action-dock` | — | `ActionDock` | ✓ |
| TreinosPlano | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `Avatar` | ✓ |
| TreinosPlano | `mfp-badge` | `module-saude`, `success` | `Badge` | ✓ |
| TreinosPlano | `mfp-banner` | `info`, `success` | `Banner` | ✓ |
| TreinosPlano | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| TreinosPlano | `mfp-checkbox` | `card` | `Checkbox` | ✓ |
| TreinosPlano | `mfp-chip` | — | `Chip` | ✓ |
| TreinosPlano | `mfp-dialog` | — | `Dialog` | ✓ |
| TreinosPlano | `mfp-empty-state` | — | `EmptyState` | ✓ |
| TreinosPlano | `mfp-field` | `unit` | `Field` | ✓ |
| TreinosPlano | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| TreinosPlano | `mfp-list-item` | — | `ListItem` | ✓ |
| TreinosPlano | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| TreinosPlano | `mfp-segmented` | — | `Segmented` | falta |
| TreinosPlano | `mfp-set-row` | — | `SetRow` | ✓ |
| TreinosPlano | `mfp-set-table` | — | `SetTable` | ✓ |
| TreinosPlano | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| TreinosPlano | `mfp-snackbar` | — | `Snackbar` | ✓ |
| TreinosPlano | `mfp-tab-bar` | — | `TabBar` | ✓ |
| TreinosPlano | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- BibliotecaExercicios: `.bl-chips`: gap 8px · min-width 0 · max-width 100% · padding-bottom 2px
- BibliotecaExercicios: `.bl-art`: width 48px · height 48px · border-radius 12px
- BibliotecaExercicios: `.bl-art svg`: width 26px · height 26px
- BibliotecaExercicios: `.bl-check`: min-width 44px · min-height 44px
- BibliotecaExercicios: `.bl-radio .mfp-checkbox__box`: border-radius 999px
- BibliotecaExercicios: `.bl-hero`: height 180px · border-radius 20px
- BibliotecaExercicios: `.bl-hero svg`: width 96px · height 96px
- BibliotecaExercicios: `.bl-steps`: margin 0 · padding-left 20px · gap 6px · font 400 15px/1.5 "DM Sans"
- BibliotecaExercicios: `.bl-facts`: gap 6px 16px · margin 0 · font 400 14px/1.45 "DM Sans"
- BibliotecaExercicios: `.bl-facts dd`: margin 0
- BibliotecaExercicios: `.bl-split`: gap 16px
- BibliotecaExercicios: `.bl-chart`: height 160px
- BibliotecaExercicios: `.bl-chart svg`: width 100% · height 100%
- BibliotecaExercicios: `.bl-x`: font 400 11px/1.2 "DM Sans" · margin-top 4px
- BibliotecaExercicios: `.bl-recs`: gap 8px · margin 0
- BibliotecaExercicios: `.bl-rec`: padding 10px 12px · border-radius 12px
- BibliotecaExercicios: `.bl-rec dt`: font 500 12px/1.3 "DM Sans"
- BibliotecaExercicios: `.bl-rec dd`: margin 2px 0 0 · font 600 18px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- BibliotecaExercicios: `.bl-rec small`: font 400 12px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-top`: gap 8px · padding 8px 16px 0
- ExecucaoTreino: `.ex-top__title`: min-width 0 · margin 0 · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-top__title strong`: font-size 15px
- ExecucaoTreino: `.ex-clock`: gap 6px · min-height 44px · padding 0 12px · border-radius 999px · font 600 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-clock svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-nav`: gap 4px
- ExecucaoTreino: `.ex-nav .mfp-step-progress__label`: margin 0
- ExecucaoTreino: `.ex-tip`: gap 10px · margin 8px 16px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-tip strong`: font-size 14px
- ExecucaoTreino: `.ex-tip svg`: width 20px · height 20px
- ExecucaoTreino: `.ex-tip a`: min-height 44px · padding 0 8px
- ExecucaoTreino: `.ex-progress`: padding 4px 16px 0
- ExecucaoTreino: `.ex-head`: gap 14px · padding 8px 16px 0
- ExecucaoTreino: `.ex-art`: width 72px · height 72px · border-radius 16px
- ExecucaoTreino: `.ex-art svg`: width 40px · height 40px
- ExecucaoTreino: `.ex-name`: margin 0 · font 600 24px/1.15 "Fraunces", Georgia, "Times New Roman", serif
- ExecucaoTreino: `.ex-meta`: margin 4px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-chips`: gap 8px · padding 12px 16px 4px
- ExecucaoTreino: `.ex-note`: margin 4px 16px 8px · padding 10px 12px · border-radius 12px · font 400 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-ss`: margin 8px 16px 4px · padding 10px 12px · border-radius 0 12px 12px 0 · font 500 13px/1.4 "DM Sans"
- ExecucaoTreino: `.ex-for`: gap 8px · padding 8px 16px · font 700 13px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-dock`: gap 10px · padding 12px 16px 16px
- ExecucaoTreino: `.ex-chart`: gap 10px · height 120px · padding 8px 0
- ExecucaoTreino: `.ex-chart span`: border-radius 6px 6px 0 0
- ExecucaoTreino: `.ex-chart-x`: gap 10px · font 400 11px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-dock .mfp-button` (min-width: 600px): min-width 280px
- ExecucaoTreino: `.ex-wrap` (min-width: 840px): gap 24px
- ExecucaoTreino: `.ex-side` (min-width: 840px): margin-top 16px
- ExecucaoTreino: `.ex-side`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 20px
- ExecucaoTreino: `.ex-side ol`: margin 8px 0 0 · padding 0 · gap 2px
- ExecucaoTreino: `.ex-side li`: gap 8px · padding 8px 10px · border-radius 12px · font 500 14px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os`: gap 14px · padding 48px 16px 24px
- ExecucaoTreino: `.ex-os__clock`: margin 0 0 8px · font 600 56px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__tag`: margin 4px 0 0 · font 700 11px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__card`: padding 14px · border-radius 22px
- ExecucaoTreino: `.ex-os__card--android`: border-radius 16px
- ExecucaoTreino: `.ex-os__row`: gap 10px
- ExecucaoTreino: `.ex-os__app`: width 28px · height 28px · border-radius 8px
- ExecucaoTreino: `.ex-os__app svg`: width 16px · height 16px
- ExecucaoTreino: `.ex-os__title`: min-width 0 · margin 0 · font 700 15px/1.3 "DM Sans"
- ExecucaoTreino: `.ex-os__sub`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- ExecucaoTreino: `.ex-os__time`: margin 0 · font 600 30px/1 "DM Sans"
- ExecucaoTreino: `.ex-os__bar`: height 6px · margin 12px 0 · border-radius 99px
- ExecucaoTreino: `.ex-os__bar span`: width 70% · height 100%
- ExecucaoTreino: `.ex-os__actions`: gap 8px
- ExecucaoTreino: `.ex-os__actions a`: padding 9px 10px · border-radius 99px · font 700 14px/1.2 "DM Sans"
- ExecucaoTreino: `.ex-os__card--android .ex-os__actions a`: border-radius 8px · padding-inline 0
- ExecucaoTreino: `.ex-os__note`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- ResumoTreino: `.rs-left`: margin 4px 0 0 · font 700 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-sets td a`: gap 2px 8px · min-height 44px
- ResumoTreino: `.rs-edit`: gap 8px · padding 8px 0
- ResumoTreino: `.rs-hero`: gap 12px
- ResumoTreino: `.rs-hero__text`: min-width 0
- ResumoTreino: `.rs-title`: margin 0 · font 600 30px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- ResumoTreino: `.rs-sub`: margin 6px 0 0 · font 400 14px/1.4 "DM Sans"
- ResumoTreino: `.rs-grid`: gap 16px
- ResumoTreino: `.rs-ex`: padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- ResumoTreino: `.rs-ex h3`: margin 0 · font 700 15px/1.3 "DM Sans" · gap 8px
- ResumoTreino: `.rs-ex h3 span`: font-size 13px
- ResumoTreino: `.rs-sets`: width 100% · margin-top 8px · font 400 14px/1.3 "DM Sans"
- ResumoTreino: `.rs-sets th`: font 500 12px/1.3 "DM Sans" · padding 4px 0
- ResumoTreino: `.rs-sets td`: padding 6px 0
- ResumoTreino: `.rs-sets th:first-child`: width 44px
- ResumoTreino: `.rs-sets th:last-child`: width 112px
- ResumoTreino: `.rs-list`: gap 10px
- ResumoTreino: `.rs-swapped`: font 500 12px/1.3 "DM Sans"
- ResumoTreino: `.rs-dock`: gap 10px
- ResumoTreino: `.rs-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- TreinosPlano: `.tp-section`: width 100%
- TreinosPlano: `.tp-members`: gap 8px · padding 2px 0 4px
- TreinosPlano: `.tp-plan`: gap 12px · padding 16px · border-radius 20px
- TreinosPlano: `.tp-plan__icon`: width 48px · height 48px · border-radius 16px
- TreinosPlano: `.tp-plan__icon svg`: width 26px · height 26px
- TreinosPlano: `.tp-plan__text`: min-width 0
- TreinosPlano: `.tp-plan__name`: margin 0 · font 600 20px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- TreinosPlano: `.tp-plan__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- TreinosPlano: `.tp-split`: gap 24px
- TreinosPlano: `.tp-pane`: gap 12px · min-width 0
- TreinosPlano: `.tp-days`: gap 10px · margin 0 · padding 0
- TreinosPlano: `.tp-day`: gap 10px · padding 12px 12px 12px 6px · border 1.5px solid var(--mfp-border-default) · border-radius 16px
- TreinosPlano: `.tp-handle`: width 20px · height 20px
- TreinosPlano: `.tp-num`: width 56px · height 56px · border-radius 12px
- TreinosPlano: `.tp-num small`: font 600 10px/1 "DM Sans"
- TreinosPlano: `.tp-num strong`: font 600 24px/1 "Fraunces", Georgia, "Times New Roman", serif
- TreinosPlano: `.tp-day__name`: margin 0 · font 700 16px/1.25 "DM Sans"
- TreinosPlano: `.tp-day__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- TreinosPlano: `.tp-day__right`: gap 6px · font 400 12px/1.2 "DM Sans"
- TreinosPlano: `.tp-dayhead`: gap 12px
- TreinosPlano: `.tp-dayhead__text`: min-width 0
- TreinosPlano: `.tp-dayhead h2`: margin 0 · font 600 22px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- TreinosPlano: `.tp-ex`: margin 0 · padding 0
- TreinosPlano: `.tp-ex__item`: gap 10px · padding 10px 0
- TreinosPlano: `.tp-ex__art`: width 52px · height 52px · border-radius 12px
- TreinosPlano: `.tp-ex__art svg`: width 28px · height 28px
- TreinosPlano: `.tp-ex__name`: margin 0 · font 700 15px/1.3 "DM Sans"
- TreinosPlano: `.tp-ex__target`: margin 2px 0 0 · font 400 14px/1.35 "DM Sans"
- TreinosPlano: `.tp-drop`: height 73px · border 1.5px dashed var(--mfp-action-primary-bg) · border-radius 12px
- TreinosPlano: `.tp-ex__item--lifted`: padding 10px 8px 10px 4px · border 1.5px solid var(--mfp-action-primary-bg) · border-radius 12px
- TreinosPlano: `.tp-ss`: margin 6px 0 · padding-left 12px
- TreinosPlano: `.tp-ss__label`: gap 6px · margin 4px 0 0 · font 700 12px/1.3 "DM Sans"
- TreinosPlano: `.tp-ss__label svg`: width 14px · height 14px
- TreinosPlano: `.tp-sheet-list`: margin 0 · padding 0
- TreinosPlano: `.tp-copy-dest`: gap 8px
- TreinosPlano: `.tp-ongoing`: gap 12px
- TreinosPlano: `.tp-add`: gap 8px
- TreinosPlano: `.tp-week`: gap 6px · margin 0 · padding 0
- TreinosPlano: `.tp-week li`: gap 2px · padding 8px 0 · border-radius 12px · border 1px dashed var(--mfp-border-default) · font 400 12px/1.2 "DM Sans"
- TreinosPlano: `.tp-week li strong`: font 600 18px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- TreinosPlano: `.tp-week li[data-workout="true"]`: border 0

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-024** (2026-12-12): Módulo 03, segundo plano: ExecucaoTreino e o fluxo `02-fazer-treino-guiado` ganham o estado `segundoPlano` (Live Activity no iOS, notificação fixa no Android, aviso só com a aba aberta no web), conforme o RF-SAU-EXECUCAO-004 e a ADR-0039. Muda o protótipo, não o RF (DEC-003); reaprovação na mini rodada r07 do módulo…
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-026** (2026-12-12): Módulo 03, plataformas: as 7 telas valem em Android, iOS e web; o estado `segundoPlano` da ExecucaoTreino só em Android e iOS (ADR-0039). Registrado em `telas_por_plataforma` na configuração da auditoria do 03 (D3)
- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-039** (2026-12-12): O estado `segundoPlano` da ExecucaoTreino (Live Activity no iOS, notificação fixa no Android) é só evidência (`so_evidencia`): prova o fluxo, sem nota de aderência e sem bloquear o gate
- **DEC-043** (2026-12-12): Resumo de músculos de um treino: primário vale 2, secundário 1; quadríceps, posteriores e panturrilhas contam como "Pernas"; nomeia quem soma 4 ou mais, até 3 nomes; se menos de dois grupos chegam a 4, nomeia os primários na ordem dos exercícios, até 3
- **DEC-044** (2026-12-12): Sugestões de troca seguem a RN-SAU-TREINO-014 literalmente: mais músculos primários em comum, depois mesmo equipamento, depois nome; excluem o próprio exercício e os que já estão no treino
- **DEC-045** (2026-12-12): O cabeçalho do resumo do treino usa a data longa da plataforma ("terça-feira, 8 de dezembro"), sem texto do catálogo
- **DEC-046** (2026-12-12): Salvar treino livre como novo pede o nome, preenchido com "Treino livre"; o checkbox começa desmarcado
- **DEC-089** (2026-12-13): **Modo treino: o painel é do app, não do modelo** (ADR-0065, proposto). O painel `WorkoutCoach` lê e grava a mesma sessão da tela `ExecucaoTreino`, no aparelho, e funciona sem conexão; tocar em "Registrar série" não chama o modelo nem conta no teto de uso. Só fala e texto passam pelo modelo, que devolve uma ação de…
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
- **DEC-560** (2026-12-16): (Faixa DEC-560 a DEC-569 do módulo 03 na primeira rodada de feedbacks.) **O resumo do treino passa a ser a última página da execução**, depois do último exercício, para que salvar não dependa de achar "Concluir treino" e de mais um botão noutra tela. Motivo: o treino que ficou aberto em 2026-12-15 sem nenhum pedido…
- **DEC-565** (2026-12-17): **Escolhas da etapa B no web que o protótipo não mostra.** (a) Fechar o teclado registra a série só quando algo foi digitado nela: abrir e fechar o teclado sem mexer não registra. (b) A linha do superset some quando todas as séries do grupo estão feitas, e no segundo exercício ela continua dizendo "primeiro → segund…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-641** (2026-12-17): **A tela em inglês da busca de exercícios está aprovada.** O protótipo `BibliotecaExercicios` ganha o estado `ingles`, com os textos en-US do catálogo, e a captura dele prova o RF-SAU-EXERCICIO-001 C03 (Busca no idioma do app). Os outros estados do protótipo não mudam. A exceção para esse caso no PR 264 deixa de ser…
- **DEC-642** (2026-12-17): **Três desenhos de treino aprovados.** `TreinosPlano` ganha o estado `arrastar`: o exercício solto da lista, com borda verde e sombra, sobre o tracejado do lugar onde vai ficar. `BibliotecaExercicios` ganha `historicoMembro`: o histórico de outro membro, com o nome dele na linha de cima. `ExecucaoTreino` ganha `prim…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-016` | **Unidade da carga** (proposta, DEC-647 a revisar): toda carga que o app mostra ou recebe, no treino (alvo por série), na execução (sugestão, campos, botões de passo, indicação de carga), no resumo (volume), no histórico e nos recordes do exercício (1RM estimado), segue a unidade de carga da preferência de **quem está usando o app** (`RN-IDF-MEMBRO-018`), também quando mostra o treino de outro membro. O serviço e os contratos continuam só em kg com duas casas (`RN-IDF-MEMBRO-019`, `DEC-525`). Em libras, a tela mostra até **uma** casa decimal, sem zeros à direita: com kg em duas casas, todo valor digitado em lb com uma casa volta igual ao que foi digitado. Passos em lb: 5 lb para barra e máquina, 2 lb para halteres (`RN-SAU-EXECUCAO-004`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-008](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Carga sugerida em libras | provável N/A | Unitário, Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |
| C02 Registrar em libras | cobre | Unitário, Mockado, E2E | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |
| C03 Botões de passo em libras | provável N/A | Unitário, Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |
| C04 Alvo do treino em libras | cobre | Unitário, Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |
| C05 Volume e recordes em libras | provável N/A | Unitário, Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |
| C06 Treino de outro membro na unidade de quem vê | cobre | Mockado | `codigo/apps/web-app/modules/workouts/tests/rf-sau-execucao-013.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-013] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-013 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-013.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-013 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-013` | `2977c1beec0a02fa` |
| Cenário | `Alvo do treino em libras` | `e552fbb939403ee1` |
| Cenário | `Botões de passo em libras` | `9b279f960f1a4015` |
| Cenário | `Carga sugerida em libras` | `99600d7d3f7af389` |
| Cenário | `Registrar em libras` | `f72d9df9ab8f0df7` |
| Cenário | `Treino de outro membro na unidade de quem vê` | `65c31527276a9c39` |
| Cenário | `Volume e recordes em libras` | `471be6f94f40490e` |
| RN | `RN-SAU-EXECUCAO-016` | `6139a6a01b8b1557` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `9ec3e07a675f8509` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `a7987878361d79fe` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `fb45a0891d6180ac` |
| Contrato | `codigo/contratos/health/queries/GetExerciseHistory.v1.json` | `d3b3e9027f0160a7` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `4b18825efd3465ee` |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `4c52150e45369014` |
| Tela | `saude-e-exercicios/ExecucaoTreino` | `a5a528c3380a48e6` |
| Tela | `saude-e-exercicios/ResumoTreino` | `caf2074fbc05d718` |
| Tela | `saude-e-exercicios/TreinosPlano` | `02fe75250ee5bac1` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `e8dd6477845bc4e8` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MuscleMap` | `e811b723aa42df93` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `40edabe787a2d1cc` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-19 | criada | gerada a partir do RF aprovado |
