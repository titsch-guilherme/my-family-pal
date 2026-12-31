---
id: ESP-RF-SAU-PROGRESSO-009-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-009
componente: app-android
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [app-android]
base: d417f22ded50e6f3
atualizado: 2026-12-30
---

# RF-SAU-PROGRESSO-009 · app-android — Peso e medidas na unidade do usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-009](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-009--peso-e-medidas-na-unidade-do-usuário) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro que usa libras e polegadas, quero ver e registrar peso e medidas nessas unidades, para acompanhar o corpo como estou acostumado.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r28 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AvaliacaoCorporal, Objetivos, Progresso |
| Componentes do design system em `3-aprovado` | ✅ | 22 componentes |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:goals` em `codigo/apps/app-android/feature/goals/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/goals/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: sem contrato próprio (o serviço só guarda kg e cm; a unidade é da preferência de quem usa o app).

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AvaliacaoCorporal](../../../../05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal/README.md) | `protocolo`, `dobras3`, `erroFaixa`, `perfil`, `confirmar`, `resultado`, `circunferencias`, `dependente`, `excluir` | compact, medium, expanded, large | [AvaliacaoCorporal.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal/AvaliacaoCorporal.dc.html) | 3-aprovado |
| [Objetivos](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/README.md) | `lista`, `vazio`, `criarTipo`, `criarMedida`, `criarValores`, `criado`, `alvoAtingido`, `acoes`, `editar`, `concluidos`, `arquivados`, `excluir`, `excluirSimples`, `dependente`, `avisoDependente`, `outroAdulto`, `dependenteProprio`, `treinoEmAndamento`, `treinoDescanso`, `treinoPausado`, `treinoDoTheo` | compact, medium, expanded, large | [Objetivos.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Objetivos/Objetivos.dc.html) | 3-aprovado |
| [Progresso](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/README.md) | `medidas`, `objetivo`, `foco`, `tabela`, `umRegistro`, `registrar`, `registrado`, `erro`, `registro`, `partida`, `excluir`, `semObjetivo`, `dependente`, `dependenteConta`, `acoesDependente` | compact, medium, expanded, large | [Progresso.dc.html](../../../../05-design/telas/3-aprovado/saude-e-exercicios/Progresso/Progresso.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AvaliacaoCorporal | compact | sem navegação | 1 | — | botão de largura total | o próprio |
| AvaliacaoCorporal | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AvaliacaoCorporal | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AvaliacaoCorporal | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | compact | TabBar (inferior) (4 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Objetivos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Objetivos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | compact | sem navegação (1 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Progresso | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | expanded | NavigationRail (3 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Progresso | large | rail expandido (gaveta) (3 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |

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
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| ProgressChart | [ProgressChart/app-android.md](../../../00-design-system/ProgressChart/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SessionBar | [SessionBar/app-android.md](../../../00-design-system/SessionBar/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| StatGroup | [StatGroup/app-android.md](../../../00-design-system/StatGroup/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AvaliacaoCorporal | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| AvaliacaoCorporal | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| AvaliacaoCorporal | `mfp-button` | `danger`, `lg`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| AvaliacaoCorporal | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| AvaliacaoCorporal | `mfp-chip` | — | `MfpChip` | ✓ |
| AvaliacaoCorporal | `mfp-date-field` | — | `MfpDateField` | ✓ |
| AvaliacaoCorporal | `mfp-dialog` | — | `MfpDialog` | ✓ |
| AvaliacaoCorporal | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| AvaliacaoCorporal | `mfp-icon-button` | `lg`, `outline` | `MfpIconButton` | ✓ |
| AvaliacaoCorporal | `mfp-list-item` | — | `MfpListItem` | ✓ |
| AvaliacaoCorporal | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| AvaliacaoCorporal | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| AvaliacaoCorporal | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| AvaliacaoCorporal | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Objetivos | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Objetivos | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| Objetivos | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Objetivos | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| Objetivos | `mfp-button` | `danger`, `lg`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| Objetivos | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| Objetivos | `mfp-chip` | — | `MfpChip` | ✓ |
| Objetivos | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Objetivos | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Objetivos | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Objetivos | `mfp-field` | `leading`, `unit` | `MfpField` | ✓ |
| Objetivos | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Objetivos | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Objetivos | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Objetivos | `mfp-progress` | `saude` | `MfpProgressBar` | ✓ |
| Objetivos | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Objetivos | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Objetivos | `mfp-session-bar` | `paused`, `rest` | `MfpSessionBar` | ✓ |
| Objetivos | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Objetivos | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Objetivos | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Objetivos | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Progresso | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Progresso | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-3` | `MfpAvatar` | ✓ |
| Progresso | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| Progresso | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| Progresso | `mfp-card` | — | `MfpCard` | ✓ |
| Progresso | `mfp-chip` | — | `MfpChip` | ✓ |
| Progresso | `mfp-date-field` | — | `MfpDateField` | ✓ |
| Progresso | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Progresso | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Progresso | `mfp-field-row` | — | `MfpFieldRow` | ✓ |
| Progresso | `mfp-icon-button` | `lg`, `outline` | `MfpIconButton` | ✓ |
| Progresso | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Progresso | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Progresso | `mfp-progress` | `lg`, `saude` | `MfpProgressBar` | ✓ |
| Progresso | `mfp-progress-chart` | — | `MfpProgressChart` | ✓ |
| Progresso | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Progresso | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Progresso | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Progresso | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Progresso | `mfp-stat` | — | `MfpStat` | falta |
| Progresso | `mfp-stat-group` | — | `MfpStatGroup` | ✓ |
| Progresso | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Progresso | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AvaliacaoCorporal: `.sx-members`: gap 8px · padding 2px 0 4px
- AvaliacaoCorporal: `.sx-section`: width 100%
- AvaliacaoCorporal: `.sx-grid`: gap 12px
- AvaliacaoCorporal: `.sx-goal`: gap 10px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- AvaliacaoCorporal: `.sx-goal__top`: gap 8px
- AvaliacaoCorporal: `.sx-goal__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- AvaliacaoCorporal: `.sx-goal__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- AvaliacaoCorporal: `.sx-goal__now`: font 600 22px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- AvaliacaoCorporal: `.sx-goal__now small`: font 500 13px/1 "DM Sans"
- AvaliacaoCorporal: `.sx-split`: gap 16px
- AvaliacaoCorporal: `.sx-col`: gap 16px · min-width 0
- AvaliacaoCorporal: `.sx-opt`: gap 10px
- AvaliacaoCorporal: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- AvaliacaoCorporal: `.sx-dock`: gap 10px · width 100%
- AvaliacaoCorporal: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- AvaliacaoCorporal: `.sx-howto`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- AvaliacaoCorporal: `.sx-fields`: gap 16px
- AvaliacaoCorporal: `.sx-result`: padding 20px · border-radius 20px
- AvaliacaoCorporal: `.sx-result p`: margin 0
- AvaliacaoCorporal: `.sx-result__value`: font 600 40px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Objetivos: `.sx-members`: gap 8px · padding 2px 0 4px
- Objetivos: `.sx-section`: width 100%
- Objetivos: `.sx-grid`: gap 12px
- Objetivos: `.sx-goal`: gap 10px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Objetivos: `.sx-goal__top`: gap 8px
- Objetivos: `.sx-goal__top > div`: min-width 0
- Objetivos: `.sx-goal__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Objetivos: `.sx-goal__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Objetivos: `.sx-goal__now`: font 600 22px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Objetivos: `.sx-goal__now small`: font 500 13px/1 "DM Sans"
- Objetivos: `.sx-split`: gap 16px
- Objetivos: `.sx-col`: gap 16px · min-width 0
- Objetivos: `.sx-opt`: gap 10px
- Objetivos: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Objetivos: `.sx-dock`: gap 10px · width 100%
- Objetivos: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Objetivos: `.sx-howto`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- Objetivos: `.sx-fields`: gap 16px
- Objetivos: `.sx-result`: padding 20px · border-radius 20px
- Objetivos: `.sx-result p`: margin 0
- Objetivos: `.sx-result__value`: font 600 40px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Progresso: `.sx-members`: gap 8px · padding 2px 0 4px
- Progresso: `.sx-section`: width 100%
- Progresso: `.sx-grid`: gap 12px
- Progresso: `.sx-goal`: gap 10px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Progresso: `.sx-goal__top`: gap 8px
- Progresso: `.sx-goal__title`: margin 0 · font 700 16px/1.3 "DM Sans"
- Progresso: `.sx-goal__meta`: margin 2px 0 0 · font 400 13px/1.35 "DM Sans"
- Progresso: `.sx-goal__now`: font 600 22px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Progresso: `.sx-goal__now small`: font 500 13px/1 "DM Sans"
- Progresso: `.sx-split`: gap 16px
- Progresso: `.sx-col`: gap 16px · min-width 0
- Progresso: `.sx-opt`: gap 10px
- Progresso: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Progresso: `.sx-dock`: gap 10px · width 100%
- Progresso: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Progresso: `.sx-howto`: margin 4px 0 0 · font 400 13px/1.4 "DM Sans"
- Progresso: `.sx-fields`: gap 16px
- Progresso: `.sx-result`: padding 20px · border-radius 20px
- Progresso: `.sx-result p`: margin 0
- Progresso: `.sx-result__value`: font 600 40px/1.1 "Fraunces", Georgia, "Times New Roman", serif

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-025** (2026-12-12): Módulo 03, textos e estados: (a) o termo é "exercício da família": RF-SAU-EXERCICIO-001 e -004 trocam "personalizado" e a BibliotecaExercicios ganha "Duplicar como exercício da família" no menu do exercício do catálogo (muda RF, com reaprovação e `validacao.py impacto` se houver registro); (b) TreinosPlano ganha o e…
- **DEC-037** (2026-12-12): Módulo 03, textos da r09: (a) o tipo de objetivo de nome e unidade livres chama-se "Desempenho" (RF-SAU-OBJETIVO-002 muda; protótipo Objetivos e `goals.typePerformance` voltam a "Desempenho"); (b) o diálogo de alvo atingido diz "Você chegou a {alvo}!" (RF-SAU-OBJETIVO-005 e RN de mensagens mudam; título `goals.reach…
- **DEC-048** (2026-12-12): NavigationRail ganha linhas de seção (Saúde: Treinos, Objetivos, Medidas) no tamanho large, conforme RF-APP-NAV-007
- **DEC-052** (2026-12-12): Rodada r12 do módulo 03 aprovada (6 telas e catálogo de textos; DIV-066..076): datas no formato do DatePicker ("Hoje · 8 dez 2026"), Objetivos em 2 colunas a partir de medium (inclusive large), espaço da dica de AvaliacaoCorporal corrigido no iOS, e aprovações propagadas.
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-375** (2026-12-14): **Android: o seletor de seção de Saúde fica na tela ao carregar e no erro.** Em Objetivos e Medidas o seletor sumia enquanto os dados carregavam e quando a leitura falhava, e a pessoa ficava sem como trocar de seção (visto contra dev, com as leituras recusadas pela cota do Lambda)
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-531** (2026-12-14): (Faixa DEC-530 a DEC-539 do lote 1 de melhorias.) **Android: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no web do PR 228.** (1) Objetivos: o `HealthUseCases` vira um só no app (`@Singleton`) e guarda o objetivo criado (`GoalRules.fromCreation`); cada leitura (`snapshot()`) o acrescenta en…
- **DEC-532** (2026-12-14): **iOS: o item salvo aparece na volta (RN-APP-DADOS-008, FL-APP-DADOS-03) como no Android (DEC-531), guardado por conta.** (1) Objetivos: o `GoalsSession` (um só no app) guarda o objetivo criado (`GoalRules.fromCreation`) com o `memberId` de quem criou; `withSaved` o acrescenta à leitura enquanto ela não o traz, por…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-643** (2026-12-17): **Dois desenhos de Objetivos aprovados.** `Objetivos` ganha `outroAdulto`: a Marina vê os objetivos do Guilherme, com "Saúde · Guilherme" na linha de cima e "Você" no chip dela (RF-SAU-OBJETIVO-001 C03). Ganha também `dependenteProprio`: o Theo, com conta vinculada, vê só o próprio perfil, sem chips de outros membro…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-810** (2026-12-19): **Tela de treinos: a rodada r31 do 03 vale para o pacote de implementação.** Os protótipos `TreinosPlano`, `BibliotecaExercicios` e `Objetivos` mudaram depois do carimbo do pacote do 03 para os itens da tela de treinos (novo treino, registrar treino feito, tirar do plano, ações e lista de planos, sem plano, filtros…
- **DEC-1374** (2026-12-24): **Textos do onboarding que a rodada não tinha em en-US:** "Get to know the app" (Conheça o app), "Tour progress" (Progresso da apresentação), "What changed here" (O que mudou por aqui) e "New in {module}" também quando há várias novidades. O nome do módulo é o da navegação, então Alimentação é "Food" em en-US
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. Por isso, o `ci-docs` fica vermelho só no passo…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2042** (2026-12-26): **As jornadas E2E do RF-SAU-EXECUCAO-017 no Android ficam adiadas até a conversa do assistente chegar ao Android.** Valem para C01, C02, C03 e C08. A única entrada da tela é "Abrir resumo", do assistente, e o app Android ainda não tem a conversa do módulo 04. A tela e os testes de tela saem no fechamento da Saúde
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2295** (2026-12-27): **A escolha "De quem são os dados" some em Objetivos e Progresso quando só há uma pessoa (rodada r41 do 03),** como em Treinos e no Diário. Descartado: manter a fileira com o próprio dependente
- **DEC-2297** (2026-12-27): **O "Entendi" do aviso de saúde vale para o mesmo dependente enquanto o app estiver aberto**, em Objetivos e em Medidas, na criação e na edição. A `RN-SAU-OBJETIVO-009` não diz por quanto tempo ele vale. O web (PR 937, `DIV-2342`) e o iPhone (`DIV-2334`) já faziam assim; no Android, valia só na tela em que era tocad…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2350** (2026-12-27): **As jornadas E2E do Android para a nota geral salva (RF-SAU-EXECUCAO-006 C02) e para o nome antigo do exercício na sessão salva (RF-SAU-EXERCICIO-004 C01) esperam a conversa do assistente chegar ao Android.** Os dois só aparecem no resumo do treino já salvo, que no Android só abre por "Abrir resumo", do assistente.…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2380** (2026-12-27): (Faixa DEC-2380 a DEC-2389 do tempo das jornadas.) **A evidência de uma jornada em aparelho vence só pela área que ela cobre.** Troca o item 1 e a conferência manual do item 4 da `DEC-2252`; os itens 2 e 3 continuam. (1) Ela vence quando, no PR ou na `main`, depois da rodada, muda o fluxo dela, um subflow ou script…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…
- **DEC-2435** (2026-12-28): **As oito jornadas da Saúde no iPhone valem com o app Dev do lote `83621a4a`, embora o Início do iPhone tenha entrado nele sem PR.** É exceção à `DEC-2382`, que pede PRs aprovados na fila. Condições: (1) o commit de lote descreve o que rodou: `git diff` vazio contra `83621a4a` em `codigo/apps/app-ios` e contra o com…
- **DEC-2436** (2026-12-28): **Exceção ao portão só para o PR 989, que faz a troca de receita no Android sempre avisar da restrição alimentar.** Ele pode entrar com dois itens em aberto: (1) a captura `cardapio-gerar` do Android abaixo de 95%, só pelo botão "Montar passo a passo", que chega no PR do Montar o cardápio (`RF-ALI-CARDAPIO-016`), co…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-PROGRESSO-012` | **Unidade do peso e das medidas** (proposta, DEC-647 a revisar): o peso corporal segue a unidade de peso corporal da preferência de quem usa o app (kg ou lb) e as circunferências a unidade de medidas do corpo (cm ou in), em objetivos, registros, gráfico, Medidas e avaliação corporal (`RN-IDF-MEMBRO-018`). Gordura corporal (%), dobras cutâneas (mm) e medidas de desempenho (unidade livre) não mudam. O serviço guarda em kg e cm com duas casas; em lb e in a tela mostra até uma casa decimal, sem zeros à direita. O título padrão de um objetivo novo ("Chegar a 170 lb") é gerado na unidade de quem cria e guardado como texto (DEC-650, a revisar). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-008](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Objetivo de peso em libras | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` |
| C02 Registrar peso em libras | provável N/A | Unitário, Mockado, E2E | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` |
| C03 Medidas em polegadas | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` |
| C04 Gordura, dobras e desempenho não mudam | provável N/A | Unitário | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` |
| C05 Criar objetivo em libras | provável N/A | Unitário, Mockado | `codigo/apps/app-android/feature/goals/src/test/kotlin/com/myfamilypal/feature/goals/RfSauProgresso009Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-009] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-009 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-009.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-009 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-009` | `9c0c34cb9de5a4ed` |
| Cenário | `Criar objetivo em libras` | `1383379bbce98451` |
| Cenário | `Gordura, dobras e desempenho não mudam` | `67a93a615ef6b6f9` |
| Cenário | `Medidas em polegadas` | `1daa7f579c916640` |
| Cenário | `Objetivo de peso em libras` | `dc437b21ca0c33fd` |
| Cenário | `Registrar peso em libras` | `a28f423291b6e582` |
| RN | `RN-SAU-PROGRESSO-012` | `47d67adceedf8108` |
| Tela | `saude-e-exercicios/AvaliacaoCorporal` | `4de3104e8222ea8f` |
| Tela | `saude-e-exercicios/Objetivos` | `20b03e47f0d6a97d` |
| Tela | `saude-e-exercicios/Progresso` | `9c383552f704c384` |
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
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ProgressChart` | `ef28c8f9dbbe13b6` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SessionBar` | `ec1771b240ca363b` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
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
| 2026-12-30 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Componente `SessionBar` (novo); Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (removido); Contrato `codigo/contratos/health/commands/CreateGoal.v1.json` (removido); Contrato `codigo/contratos/health/commands/RecordProgress.v1.json` (removido); Contrato `codigo/contratos/health/queries/GetProgressHistory.v1.json` (removido); Tela `saude-e-exercicios/Objetivos` (3e59e6f3→20b03e47); Tela `saude-e-exercicios/Progresso` (9f43ec4e→9c383552) |
| 2026-12-30 | status a fazer → implementada |  |
