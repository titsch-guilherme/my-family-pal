---
id: ESP-RF-SAU-TREINO-014-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-014
componente: app-android
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-android]
base: 63f761ef84b774aa
atualizado: 2027-01-02
---

# RF-SAU-TREINO-014 · app-android — Trocar um exercício do treino por outro equivalente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-014--trocar-um-exercício-do-treino-por-outro-equivalente) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero trocar um exercício por outro que trabalhe os mesmos músculos, para adaptar o treino ao equipamento que tenho.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r48 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | BibliotecaExercicios, TreinosPlano |
| Componentes do design system em `3-aprovado` | ✅ | 20 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-montar-plano |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-62 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:workouts` em `codigo/apps/app-android/feature/workouts/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/workouts/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkout` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateWorkout.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-SearchExercises` | consulta (`GET`); respeita a consistência eventual | [SearchExercises.v1.json](../../../../codigo/contratos/health/queries/SearchExercises.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [BibliotecaExercicios](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) | `lista`, `ingles`, `filtro`, `filtros`, `trocar`, `trocarJaNoTreino`, `vazio`, `criar`, `criarTempo`, `detalhe`, `detalheVideo`, `adicionarVideo`, `videoInvalido`, `historico`, `historicoMembro`, `buscaDeitada` | compact, medium, expanded, large | [BibliotecaExercicios.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/BibliotecaExercicios.dc.html) | 3-aprovado |
| [TreinosPlano](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) | `visaoGeral`, `dia`, `arrastar`, `acoes`, `series`, `trocar`, `removido`, `copiar`, `copiado`, `emAndamento`, `sessaoAberta`, `dependente`, `vazio`, `semConexao`, `acoesTreino`, `editarTreino`, `excluirTreino`, `planoSemanal`, `criarPlano`, `copiarDe`, `novoTreino`, `novoTreinoSemanal`, `novoTreinoSemPlano`, `registrarFeito`, `registrado`, `tirarDoPlano`, `acoesPlano`, `planos`, `arquivarPlano`, `semPlano`, `escolherPlano`, `escolherPlanoOutro`, `excluirPlano` | compact, medium, expanded, large | [TreinosPlano.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano/TreinosPlano.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| BibliotecaExercicios | compact | sem navegação (1 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| BibliotecaExercicios | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| BibliotecaExercicios | expanded | NavigationRail (4 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| BibliotecaExercicios | large | rail expandido (gaveta) (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| TreinosPlano | compact | TabBar (inferior) (7 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| TreinosPlano | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| TreinosPlano | expanded | NavigationRail (12 estado(s) diferem) | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |
| TreinosPlano | large | rail expandido (gaveta) (12 estado(s) diferem) | 2 (lado a lado) | — | botão alinhado ao fim | o próprio |

- BibliotecaExercicios: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- TreinosPlano: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MuscleMap | [MuscleMap/app-android.md](../../../00-design-system/MuscleMap/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SetRow | [SetRow/app-android.md](../../../00-design-system/SetRow/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| BibliotecaExercicios | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| BibliotecaExercicios | `mfp-badge` | `module-saude` | `MfpBadge` | ✓ |
| BibliotecaExercicios | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| BibliotecaExercicios | `mfp-button` | `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| BibliotecaExercicios | `mfp-card` | — | `MfpCard` | ✓ |
| BibliotecaExercicios | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| BibliotecaExercicios | `mfp-chip` | `removable` | `MfpChip` | ✓ |
| BibliotecaExercicios | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| BibliotecaExercicios | `mfp-field` | `error`, `leading` | `MfpField` | ✓ |
| BibliotecaExercicios | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| BibliotecaExercicios | `mfp-list-item` | — | `MfpListItem` | ✓ |
| BibliotecaExercicios | `mfp-muscle-legend` | — | `MfpMuscleLegend` | ✓ |
| BibliotecaExercicios | `mfp-muscle-map` | — | `MfpMuscleMap` | ✓ |
| BibliotecaExercicios | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| BibliotecaExercicios | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| BibliotecaExercicios | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| BibliotecaExercicios | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| BibliotecaExercicios | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| TreinosPlano | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| TreinosPlano | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| TreinosPlano | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| TreinosPlano | `mfp-banner` | `info`, `success` | `MfpBanner` | ✓ |
| TreinosPlano | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| TreinosPlano | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| TreinosPlano | `mfp-chip` | — | `MfpChip` | ✓ |
| TreinosPlano | `mfp-date-field` | — | `MfpDateField` | ✓ |
| TreinosPlano | `mfp-dialog` | — | `MfpDialog` | ✓ |
| TreinosPlano | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| TreinosPlano | `mfp-field` | `unit` | `MfpField` | ✓ |
| TreinosPlano | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| TreinosPlano | `mfp-list-item` | — | `MfpListItem` | ✓ |
| TreinosPlano | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| TreinosPlano | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| TreinosPlano | `mfp-set-row` | — | `MfpSetRow` | ✓ |
| TreinosPlano | `mfp-set-table` | — | `MfpSetTable` | falta |
| TreinosPlano | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| TreinosPlano | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| TreinosPlano | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| TreinosPlano | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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
- BibliotecaExercicios: `.bl-tools`: gap 8px
- BibliotecaExercicios: `.bl-tools__hint`: margin 0 · font 400 13px/1.4 "DM Sans"
- BibliotecaExercicios: `.bl-count`: min-width 22px
- BibliotecaExercicios: `.bl-panel`: gap 16px · padding-bottom 8px
- BibliotecaExercicios: `.bl-video`: gap 8px
- BibliotecaExercicios: `.bl-video__link`: margin 0 · font 400 13px/1.4 "DM Sans"
- BibliotecaExercicios: `.bl-video__row`: gap 8px
- BibliotecaExercicios: `.bl-rec small`: font 400 12px/1.3 "DM Sans"
- BibliotecaExercicios: `[data-tilt="true"] .mfp-nav-rail`: gap 0
- BibliotecaExercicios: `[data-tilt="true"] .mfp-top-bar`: padding 0 0 0 16px · width auto · min-height 0
- BibliotecaExercicios: `[data-tilt="true"] .proto-shell__body`: padding-top 8px · gap 4px !important
- BibliotecaExercicios: `[data-tilt="true"] .bl-kbd`: height 200px · font 500 14px/1 "DM Sans"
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
- TreinosPlano: `.tp-block`: gap 8px
- TreinosPlano: `.tp-block__title`: margin 0 · font 700 13px/1.3 "DM Sans"
- TreinosPlano: `.tp-block__hint`: margin 0 · font 400 13px/1.4 "DM Sans"
- TreinosPlano: `.tp-form`: gap 16px · padding-bottom 8px
- TreinosPlano: `.tp-when` (max-width: 379px): gap 16px
- TreinosPlano: `.tp-weekdays`: gap 8px
- TreinosPlano: `.tp-plan-sheet__days`: margin 0 · padding 0 · gap 6px · font 400 14px/1.4 "DM Sans"
- TreinosPlano: `.tp-sheet-actions`: gap 8px · padding-top 8px
- TreinosPlano: `.tp-week`: gap 6px · margin 0 · padding 0
- TreinosPlano: `.tp-week li`: gap 2px · padding 8px 0 · border-radius 12px · border 1px dashed var(--mfp-border-default) · font 400 12px/1.2 "DM Sans"
- TreinosPlano: `.tp-week li strong`: font 600 18px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- TreinosPlano: `.tp-week li[data-workout="true"]`: border 0

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/03-saude-e-exercicios/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `biblioteca-exercicios-trocar` | BibliotecaExercicios `trocar` | compact | — |
| `biblioteca-exercicios-trocar-ja-no-treino` | BibliotecaExercicios `trocarJaNoTreino` | compact | — |
| `treinos-plano-acoes` | TreinosPlano `acoes` | compact | — |
| `treinos-plano-trocar` | TreinosPlano `trocar` | compact | — |

**Fluxos:** [01-montar-plano](../../../../05-design/fluxos/3-aprovado/saude-e-exercicios/01-montar-plano/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-043** (2026-12-12): Resumo de músculos de um treino: primário vale 2, secundário 1; quadríceps, posteriores e panturrilhas contam como "Pernas"; nomeia quem soma 4 ou mais, até 3 nomes; se menos de dois grupos chegam a 4, nomeia os primários na ordem dos exercícios, até 3
- **DEC-044** (2026-12-12): Sugestões de troca seguem a RN-SAU-TREINO-014 literalmente: mais músculos primários em comum, depois mesmo equipamento, depois nome; excluem o próprio exercício e os que já estão no treino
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
- **DEC-641** (2026-12-17): **A tela em inglês da busca de exercícios está aprovada.** O protótipo `BibliotecaExercicios` ganha o estado `ingles`, com os textos en-US do catálogo, e a captura dele prova o RF-SAU-EXERCICIO-001 C03 (Busca no idioma do app). Os outros estados do protótipo não mudam. A exceção para esse caso no PR 264 deixa de ser…
- **DEC-642** (2026-12-17): **Três desenhos de treino aprovados.** `TreinosPlano` ganha o estado `arrastar`: o exercício solto da lista, com borda verde e sombra, sobre o tracejado do lugar onde vai ficar. `BibliotecaExercicios` ganha `historicoMembro`: o histórico de outro membro, com o nome dele na linha de cima. `ExecucaoTreino` ganha `prim…
- **DEC-646** (2026-12-19): **Catálogo de exercícios com o CSV e "por lado" (r27 do 03).** O catálogo passa a 1.414 exercícios com os 527 novos do `per-side-catalogo.csv` (única fonte, pedido de 2026-12-19), e `perSide` marca 484 unilaterais, que terminam a linha da biblioteca com "por lado". Das cópias com o mesmo nome, a nova fica inativa (9…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-810** (2026-12-19): **Tela de treinos: a rodada r31 do 03 vale para o pacote de implementação.** Os protótipos `TreinosPlano`, `BibliotecaExercicios` e `Objetivos` mudaram depois do carimbo do pacote do 03 para os itens da tela de treinos (novo treino, registrar treino feito, tirar do plano, ações e lista de planos, sem plano, filtros…
- **DEC-812** (2026-12-20): **Adiamento do C07 do RF-SAU-EXERCICIO-001 (filtros recolhidos) no iPhone e no web até o PR da biblioteca da r31.** O cenário entrou com a rodada r31, aprovada depois que o PR 383 (tela de treinos do iPhone) estava pronto. O 383 toca o RF, e o portão cobrava o C07 em mockado e screenshot. O C07 é da capacidade "bibl…
- **DEC-1266** (2027-01-01): **Ao sair da conta, o cronômetro para e some do aparelho, sem avisar o fim e sem mudar a tarefa (TAR-P-36), e os outros quatro itens da r11 ficam aprovados.** Correção de um fato: o resumo usado para decidir e a página da rodada diziam que, hoje, o cronômetro continua no web e quem entra depois vê o nome da tarefa.… _(vigente; a parada do cronômetro ao sair da conta (TAR-P-36) foi confirmada pelo Guilherme em 2027-01-01 12:09 UTC (chat do projeto: "Aprovados", em resposta ao resumo das rodadas, que da r11 trazia só ela); os outros quatro itens da r11, que não estavam nesse resumo, foram confirmados por ele em 2027-01-01 14:53 UTC (chat do projeto: "Ok para os 4", em resposta à mensagem do coordenador das 12:36 UTC, que os descrevia em quatro frases: o detalhe com que cada agenda começa, o aviso do fim em qualquer tela do web, a saída da conta sem aviso nem nome da tarefa, e esse caso só com testes automáticos internos). Ele respondeu a essa mensagem, não à página da rodada)_
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. Por isso, o `ci-docs` fica vermelho só no passo…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…
- **DEC-2413** (2026-12-30): **Com o celular deitado, o painel do descanso vira uma faixa baixa de uma linha: −15 s, +15 s e "Pausar" à esquerda, sempre no mesmo lugar, e o tempo à direita deles.** "Usar {tempo} sempre" vai para o começo do rodapé, ao lado de trocar e "Pular descanso", onde aparece e some sem mover nada. Tocar num botão não mud…
- **DEC-2436** (2026-12-28): **Exceção ao portão só para o PR 989, que faz a troca de receita no Android sempre avisar da restrição alimentar.** Ele pode entrar com dois itens em aberto: (1) a captura `cardapio-gerar` do Android abaixo de 95%, só pelo botão "Montar passo a passo", que chega no PR do Montar o cardápio (`RF-ALI-CARDAPIO-016`), co…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida
- **DEC-2670** (2026-12-31): **Exceção ao portão só para o PR 1087, a conversa do assistente no Android.** Ele pode entrar com a captura escura do estado `falha-parcial` em 94,7%, abaixo dos 95%; a clara passa, com 95,9%. A diferença localizada é o botão "Tentar de novo", que o web também não mostra: repetir o mesmo pedido refaria o que já foi…
- **DEC-2674** (2027-01-01): **Exceção à `DEC-732` só para o PR do `RF-ALI-CARDAPIO-021` no Android.** Ele entra com mais de 3.500 linhas de produto num PR só, acima das 1.500. Razão: a busca do diário, a semana, a refeição e o "Montar passo a passo" trocam juntos de uma receita por pessoa para vários alimentos por refeição; dividido, a primeir…
- **DEC-2675** (2027-01-01): **Exceção ao portão só para o PR 1123, os cartões do assistente no Android.** Ele pode entrar com duas capturas pouco abaixo dos 95%: a escura do estado `falha-parcial`, com 94,7%, e a clara do estado `planejado`, com 94,8%. Na primeira falta o botão "Tentar de novo", que espera a resposta da PQ-1910; na segunda fal…
- **DEC-2817** (2027-01-01): **O celular conta ao assistente o que não aplicou no treino.** Um command novo, `CMD-ReportSessionAction`, leva `stale` (o treino mudou e nada foi aplicado), `failed` (o aparelho não conseguiu salvar, descartar ou começar) ou `undone` (a pessoa desfez). A parte `session_action` da conversa, que já tinha `stale` e `u…
- **DEC-2874** (2027-01-02): **Os botões do painel do treino ficam no tamanho atual.** Valem as medidas do `WorkoutCoach` aprovado na r03: todo botão com no mínimo 44 pontos de altura, "−" e "+" com 48, o principal com 56; exercício em 22 pontos, carga e repetições em 24. Mudam só a `RN-IA-TREINO-004` e o `RF-IA-TREINO-002` C03, que pediam 56 p…
- **DEC-2940** (2027-01-02): **Rodada r48 da Saúde, nas três opções recomendadas.** `SAU-P-61`: durante o treino, a busca por texto de "Trocar" e de "Adicionar exercício depois deste" mostra o exercício que já está no treino com "Já está no treino", sem ação; responde à `PQ-2766`. `SAU-P-62`: o mesmo em "Trocar exercício", na biblioteca. Sem te…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-014` | **Trocar exercício:** as sugestões vêm da biblioteca, sem o próprio exercício e sem os que o treino (ou a sessão) já tem, nesta ordem: (1) mais músculos primários em comum; (2) menos músculos primários que o exercício de origem não tem; (3) os exercícios curados do catálogo antes dos importados e dos personalizados da família; (4) mesmo equipamento; (5) mais músculos secundários em comum; (6) nome, no idioma do app. Exemplo: para "Supino reto com barra", as três primeiras são "Flexão de braços", "Supino inclinado com halteres" e "Crucifixo com halteres". **Com texto digitado,** os apps usam a ordem da busca (`RN-SAU-EXERCICIO-004`), e os exercícios que o treino já tem aparecem com "Já está no treino" e sem ação (decidido em 2027-01-02, SAU-P-62); no assistente, quando o pedido traz um exercício parecido e um texto, a semelhança (mesmo músculo primário, depois mesmo equipamento) vem antes da relevância. O novo exercício herda o número de séries e os alvos de repetição ou duração; a carga alvo é mantida só se o equipamento for o mesmo. Trocar no treino altera o treino; trocar durante a sessão é regido por `RN-SAU-EXECUCAO-006`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Sugestões de troca | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014Test.kt` |
| C02 Troca mantém as séries | provável N/A | Mockado, E2E | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014Test.kt` |
| C03 Buscar na troca um exercício que o treino já tem | cobre | Mockado, Screenshot | `codigo/apps/app-android/feature/workouts/src/test/kotlin/com/myfamilypal/feature/workouts/RfSauTreino014Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-014] <título do cenário>`, para `grep -r RF-SAU-TREINO-014 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-014.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-014 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-014` | `d9449b29799ae486` |
| Cenário | `Buscar na troca um exercício que o treino já tem` | `3c32cc8c903a2c00` |
| Cenário | `Sugestões de troca` | `07478a0f831c1053` |
| Cenário | `Troca mantém as séries` | `710f66370e16950f` |
| RN | `RN-SAU-TREINO-014` | `7b51a62dc3f90e21` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkout.v1.json` | `836b0155e6692602` |
| Contrato | `codigo/contratos/health/queries/SearchExercises.v1.json` | `dc3dfa5dbe9c081b` |
| Tela | `saude-e-exercicios/BibliotecaExercicios` | `e09ac947e40fcf4f` |
| Tela | `saude-e-exercicios/TreinosPlano` | `4e0ec8c9cf3fb440` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MuscleMap` | `e811b723aa42df93` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `saude-e-exercicios/01-montar-plano` | `4255142c4160cce7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); Tela `saude-e-exercicios/BibliotecaExercicios` (226358cf→2d2bab5f); Tela `saude-e-exercicios/TreinosPlano` (2ef98127→e25d14f9) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-12 | base alterada; status implementada → a atualizar | Tela `saude-e-exercicios/TreinosPlano` (e25d14f9→82701b1a) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-15 | base alterada; status implementada → a atualizar | Cenário `Sugestões de troca` (f407ff10→07478a0f); Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (87ffae86→cc753e7e); RN `RN-SAU-TREINO-014` (d67291d0→b12206f8); Tela `saude-e-exercicios/BibliotecaExercicios` (2d2bab5f→05b121d4); Tela `saude-e-exercicios/TreinosPlano` (82701b1a→08eaf45a) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Componente `SetRow` (9b27b89f→7ca14cad); Tela `saude-e-exercicios/BibliotecaExercicios` (05b121d4→e66aab34) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (c4869c53→a7987878) |
| 2026-12-17 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `NavigationRail` (4feab192→6018bfc4); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (e66aab34→17035746) |
| 2026-12-17 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (17035746→6186bb39); Tela `saude-e-exercicios/TreinosPlano` (08eaf45a→b6970de6) |
| 2026-12-18 | base alterada | Componente `Card` (b0220584→45548f54) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (6186bb39→4c52150e); Tela `saude-e-exercicios/TreinosPlano` (b6970de6→02fe7525) |
| 2026-12-19 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (4c52150e→c618764c); Tela `saude-e-exercicios/TreinosPlano` (02fe7525→f06d7c64) |
| 2026-12-19 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Tela `saude-e-exercicios/BibliotecaExercicios` (c618764c→ce079c51); Tela `saude-e-exercicios/TreinosPlano` (f06d7c64→6f5c63e8) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (cc753e7e→4edc440f) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/TreinosPlano` (6f5c63e8→f4f18a38) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/TreinosPlano` (f4f18a38→caa361d9) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (ce079c51→4daa60d8) |
| 2026-12-23 | base alterada | Tela `saude-e-exercicios/TreinosPlano` (caa361d9→ae9fbef8) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Tela `saude-e-exercicios/BibliotecaExercicios` (4daa60d8→74642d7f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkout.v1.json` (a7987878→836b0155); Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (4edc440f→544a27ae) |
| 2026-12-30 | base alterada | Tela `saude-e-exercicios/BibliotecaExercicios` (74642d7f→055145cd); Tela `saude-e-exercicios/TreinosPlano` (ae9fbef8→7ef133d3) |
| 2026-12-30 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (544a27ae→dc3dfa5d) |
| 2026-12-31 | status a atualizar → implementada |  |
| 2027-01-02 | base alterada; status implementada → a atualizar | Cenário `Buscar na troca um exercício que o treino já tem` (novo); RN `RN-SAU-TREINO-014` (b12206f8→7b51a62d); Tela `saude-e-exercicios/BibliotecaExercicios` (055145cd→e09ac947); Tela `saude-e-exercicios/TreinosPlano` (7ef133d3→4e0ec8c9) |
