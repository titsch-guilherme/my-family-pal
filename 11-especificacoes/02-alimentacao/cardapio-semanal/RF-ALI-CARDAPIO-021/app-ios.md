---
id: ESP-RF-ALI-CARDAPIO-021-app-ios
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar os RFs novos da alimentação ao iPhone
rf: RF-ALI-CARDAPIO-021
componente: app-ios
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-ios]
base: 462c57f65bceca3b
atualizado: 2027-01-01
---

# RF-ALI-CARDAPIO-021 · app-ios — Montar uma refeição com vários alimentos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-021--montar-uma-refeição-com-vários-alimentos) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como membro adulto, quero compor a refeição de um dia com uma combinação de alimentos e receitas, para planejar o que a família come de verdade sem precisar cadastrar uma receita para cada prato.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-31-r38 (2026-12-31) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AdicionarAlimento, Cardapio |
| Componentes do design system em `3-aprovado` | ✅ | 30 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-planejar-a-semana |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-80 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureMenu` em `codigo/apps/app-ios/Packages/Features/Menu/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureMenu/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMenuMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-GenerateWeeklyMenu` | envia (`POST`, com `Idempotency-Key` por tentativa) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-PreviewMenuDay` | consulta (`GET`); respeita a consistência eventual | [PreviewMenuDay.v1.json](../../../../codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) | `busca`, `resultados`, `favoritos`, `escolhidos`, `avisoVarios`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `receitaFlexivel`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas`, `cardapioBusca`, `cardapioResultados`, `cardapioDetalhe`, `cardapioEscolhidos`, `cardapioAviso` | compact, medium, expanded, large | [AdicionarAlimento.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/AdicionarAlimento.dc.html) | 3-aprovado |
| [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) | `semana`, `semanaAtendida`, `semanaFlexivel`, `semanaVarios`, `guia`, `vazio`, `montarContinuar`, `montarInicio`, `montarDia`, `montarVarios`, `montarVariosPronto`, `montarDiaPronto`, `montarCopiar`, `montarCopiarPrimeiro`, `montarCopiado`, `montarRepetir`, `montarCompletando`, `montarResumo`, `montarSubstituir`, `gerar`, `gerando`, `gerandoDemorado`, `gerandoMovimentoReduzido`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoNaoLida`, `trocarNaoLida`, `trocarSemLista`, `refeicaoFlexivel`, `refeicaoFlexivelAjustada`, `refeicaoFlexivelMarina`, `refeicaoFlexivelLia`, `refeicaoVarios`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `maisAcoes`, `limparDia`, `diaLimpo`, `descartar`, `descartado`, `semanaPassada`, `hoje`, `hojeFlexivel` | compact, medium, expanded, large | [Cardapio.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/Cardapio.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AdicionarAlimento | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| AdicionarAlimento | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Cardapio | compact | TabBar (inferior) (6 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Cardapio | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | expanded | NavigationRail (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | large | rail expandido (gaveta) (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

- AdicionarAlimento: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- Cardapio: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-ios.md](../../../00-design-system/ActionDock/app-ios.md) | 3-aprovado |
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| BannerStack | [BannerStack/app-ios.md](../../../00-design-system/BannerStack/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Chip | [Chip/app-ios.md](../../../00-design-system/Chip/app-ios.md) | 3-aprovado |
| EmptyState | [EmptyState/app-ios.md](../../../00-design-system/EmptyState/app-ios.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-ios.md](../../../00-design-system/EnergySummaryCompact/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| FoodItem | [FoodItem/app-ios.md](../../../00-design-system/FoodItem/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-ios.md](../../../00-design-system/MacroSplit/app-ios.md) | 3-aprovado |
| MealCard | [MealCard/app-ios.md](../../../00-design-system/MealCard/app-ios.md) | 3-aprovado |
| ModuleScene | [ModuleScene/app-ios.md](../../../00-design-system/ModuleScene/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-ios.md](../../../00-design-system/NutritionFacts/app-ios.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-ios.md](../../../00-design-system/ProgressBar/app-ios.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/app-ios.md](../../../00-design-system/ScannerFrame/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-ios.md](../../../00-design-system/SetupGuide/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| Slider | [Slider/app-ios.md](../../../00-design-system/Slider/app-ios.md) | 3-aprovado |
| Snackbar | [Snackbar/app-ios.md](../../../00-design-system/Snackbar/app-ios.md) | 3-aprovado |
| StepProgress | [StepProgress/app-ios.md](../../../00-design-system/StepProgress/app-ios.md) | 3-aprovado |
| TabBar | [TabBar/app-ios.md](../../../00-design-system/TabBar/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| AdicionarAlimento | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `MfpChip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
| AdicionarAlimento | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| AdicionarAlimento | `mfp-field` | `error`, `leading`, `unit` | `MfpField` | ✓ |
| AdicionarAlimento | `mfp-food-item` | `selected` | `MfpFoodItem` | ✓ |
| AdicionarAlimento | `mfp-icon-button` | `outline`, `tonal` | `MfpIconButton` | ✓ |
| AdicionarAlimento | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| AdicionarAlimento | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| AdicionarAlimento | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| AdicionarAlimento | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| AdicionarAlimento | `mfp-scanner` | — | `MfpScanner` | falta |
| AdicionarAlimento | `mfp-segmented` | — | `MfpSegmented` | falta |
| AdicionarAlimento | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| AdicionarAlimento | `mfp-slider` | — | `MfpSlider` | ✓ |
| AdicionarAlimento | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| AdicionarAlimento | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `MfpTabs` | ✓ |
| AdicionarAlimento | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| Cardapio | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `MfpBannerStack` | ✓ |
| Cardapio | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Cardapio | `mfp-card` | — | `MfpCard` | ✓ |
| Cardapio | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Cardapio | `mfp-chip` | — | `MfpChip` | ✓ |
| Cardapio | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| Cardapio | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Cardapio | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Cardapio | `mfp-field` | — | `MfpField` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MfpMacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MfpMealCard` | ✓ |
| Cardapio | `mfp-module-scene` | `still` | `MfpModuleScene` | ✓ |
| Cardapio | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Cardapio | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `MfpSegmented` | falta |
| Cardapio | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Cardapio | `mfp-slider` | — | `MfpSlider` | ✓ |
| Cardapio | `mfp-snackbar` | — | `MfpSnackbar` | falta |
| Cardapio | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `MfpTabBar (DEC-001)` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- AdicionarAlimento: `.sx-warn`: gap 12px · margin 0 · padding 0 · max-height 40vh
- AdicionarAlimento: `.sx-warn li`: gap 2px · font 400 14px/1.4 "DM Sans"
- AdicionarAlimento: `.sx-warn strong`: font 700 15px/1.35 "DM Sans"
- AdicionarAlimento: `.sx-members`: gap 8px · padding 2px 0 4px
- AdicionarAlimento: `.sx-section`: width 100%
- AdicionarAlimento: `.sx-stack`: gap 12px · min-width 0
- AdicionarAlimento: `.sx-split`: gap 16px
- AdicionarAlimento: `.sx-grid`: gap 12px
- AdicionarAlimento: `.sx-day`: gap 8px
- AdicionarAlimento: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-dock`: gap 10px · width 100%
- AdicionarAlimento: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- AdicionarAlimento: `.sx-fields`: gap 16px
- AdicionarAlimento: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- AdicionarAlimento: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- AdicionarAlimento: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- AdicionarAlimento: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- AdicionarAlimento: `.sx-big small`: font 500 14px/1 "DM Sans"
- AdicionarAlimento: `.sx-chips`: gap 8px
- AdicionarAlimento: `.sx-photo`: border-radius 16px
- AdicionarAlimento: `.sx-photo svg`: width 40px · height 40px
- AdicionarAlimento: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- AdicionarAlimento: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- AdicionarAlimento: `.sx-qty`: gap 12px
- AdicionarAlimento: `.sx-row`: gap 12px
- AdicionarAlimento: `.sx-fab-space`: height 72px
- AdicionarAlimento: `.sx-logsheet`: gap 12px · padding 0 16px 16px
- AdicionarAlimento: `.sx-logsheet .mfp-energy-summary-compact`: padding 8px 12px
- AdicionarAlimento: `.sx-bars`: gap 16px
- AdicionarAlimento: `.sx-oth`: gap 8px
- AdicionarAlimento: `.sx-oth__head`: gap 12px · min-height 48px · padding 4px 0 · border 0 · font 400 15px/1.35 "DM Sans"
- AdicionarAlimento: `.sx-oth__head > span`: gap 2px
- AdicionarAlimento: `.sx-oth__head svg`: width 20px · height 20px
- AdicionarAlimento: `.sx-oth__head:focus-visible`: border-radius 8px
- AdicionarAlimento: `.sx-oth__list`: margin 0 · padding 0
- AdicionarAlimento: `.sx-oth__list li`: gap 12px · min-height 52px
- Cardapio: `.sx-members`: gap 8px · padding 2px 0 4px
- Cardapio: `.sx-section`: width 100%
- Cardapio: `.sx-stack`: gap 12px · min-width 0
- Cardapio: `.sx-split`: gap 16px
- Cardapio: `.sx-grid`: gap 12px
- Cardapio: `.sx-day`: gap 8px
- Cardapio: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Cardapio: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Cardapio: `.sx-dock`: gap 10px · width 100%
- Cardapio: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Cardapio: `.sx-fields`: gap 16px
- Cardapio: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Cardapio: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Cardapio: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Cardapio: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.sx-big small`: font 500 14px/1 "DM Sans"
- Cardapio: `.sx-chips`: gap 8px
- Cardapio: `.sx-photo`: border-radius 16px
- Cardapio: `.sx-photo svg`: width 40px · height 40px
- Cardapio: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Cardapio: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Cardapio: `.sx-qty`: gap 12px
- Cardapio: `.sx-row`: gap 12px
- Cardapio: `.sx-seal`: gap 4px 8px · margin-bottom 4px
- Cardapio: `.sx-met svg`: width 14px · height 14px
- Cardapio: `.sx-flex`: gap 12px
- Cardapio: `.sx-own`: margin-top 8px
- Cardapio: `.sx-flex .mfp-field__input`: width 100%
- Cardapio: `.sx-fab-space`: height 72px
- Cardapio: `.gen`: gap 16px · padding 4px 0 8px
- Cardapio: `.gen__art`: width 100% · max-width 480px · height 280px · padding 24px · border-radius 28px
- Cardapio: `.gen__text`: min-height 62px · max-width 360px
- Cardapio: `.gen__phrase`: margin 0 · font 600 24px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.gen__bar`: width 100% · max-width 320px
- Cardapio: `.gen__foot`: min-height 48px
- Cardapio: `.gen__sr`: width 1px · height 1px · margin -1px
- Cardapio: `.wz-copy svg`: width 18px · height 18px
- Cardapio: `.sx-dish`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- Cardapio: `.sx-impact`: gap 8px · padding 12px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Cardapio: `.sx-impact h3`: margin 0 · font 700 14px/1.3 "DM Sans"
- Cardapio: `.sx-impact .mfp-energy-summary-compact`: padding 0 · border 0 · min-height 0
- Cardapio: `.sx-impact__foot`: gap 2px
- Cardapio: `.sx-impact .mfp-badge`: padding-block 1px
- Cardapio: `.sx-bars`: gap 16px
- Cardapio: `.wz-cov .mfp-progress`: height 6px
- Cardapio: `.wz-cov .sx-row > span:first-child`: font 600 14px/1.3 "DM Sans"
- Cardapio: `.wz-cov .sx-seal`: margin-bottom 2px
- Cardapio: `.wz-row`: width 100% · font inherit
- Cardapio: `.wz-best`: width fit-content · margin-bottom 4px
- Cardapio: `.wz-add svg`: width 22px · height 22px
- Cardapio: `.wz-done`: gap 8px · padding 14px 16px 6px
- Cardapio: `.wz-check`: width 28px · height 28px · border-radius 50%
- Cardapio: `.wz-check svg`: width 16px · height 16px
- Cardapio: `.wz-people`: gap 6px 14px · margin 0 · padding 0 · font 500 13px/1.3 "DM Sans"
- Cardapio: `.wz-people li, .wz-day__p`: gap 6px
- Cardapio: `.wz-people .mfp-avatar, .wz-day__p .mfp-avatar`: width 22px · height 22px · font-size 11px
- Cardapio: `.wz-acts`: gap 4px
- Cardapio: `.wz-items`: margin 0 · padding 0
- Cardapio: `.wz-items > li`: gap 8px · padding 8px 0
- Cardapio: `.wz-items > li > div`: gap 6px · min-width 0
- Cardapio: `.wz-items p`: margin 0 · font 600 15px/1.3 "DM Sans"
- Cardapio: `.wz-items .mfp-icon-button`: margin -6px -10px 0 0
- Cardapio: `.wz-warn`: gap 6px · margin-top 4px · font 500 13px/1.35 "DM Sans"
- Cardapio: `.wz-warn svg`: width 16px · height 16px
- Cardapio: `.wz-day`: gap 2px · padding 12px 16px · font inherit
- Cardapio: `.wz-day__t`: font 700 15px/1.3 "DM Sans"
- Cardapio: `.wz-day__m`: font 400 13px/1.4 "DM Sans"
- Cardapio: `.wz-day__c`: gap 16px · margin-top 6px · font 500 13px/1.3 "DM Sans"

**Fluxos:** [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1953** (2026-12-25): **Rodada r27 do 02 aprovada, com as sugestões das duas perguntas.** Onde o cenário era mais antigo que a tela aprovada, vale a tela: porção do item base, cadastro numa página, alérgenos depois de salvar, explicação sem meta, gramas e % por macro, sem "Restaurar" nas calorias, ingrediente sem fibras, "Criar receita"…
- **DEC-1954** (2026-12-25): **Quando o cardápio diz "Meta atendida" (rodada r28 do 02).** Cada macro entre 90% e 110% da meta ganha ✓; o selo "Meta atendida" só aparece quando as calorias e todos os macros da meta da pessoa estão nessa faixa. Alternativa recusada: o selo olhar só as calorias, porque diria "atendida" com gordura em 127%
- **DEC-2047** (2026-12-26): **O PR 812 entra sem o resultado da suíte `app-ios/e2e` e sem a captura iOS `meta-nutricional-dia-a-dia` no portão.** A correção do achado 1 da revisão muda o `UnbalancedSplit` em `MemberSettingsViews.swift`, e por isso o portão passa a contar RF-ALI-MACRO-009 como tocado e a cobrar a capacidade 02/macros-por-membro…
- **DEC-2049** (2026-12-26): **A exceção da DEC-2040 vale também para o PR 805.** O PR entra com 6 pendências do `RF-SAU-TREINO-001` no iOS: registro a revalidar, casos C01 a C03 sem teste mockado, e a aderência abaixo de 95% em `ios-treinos-plano-plano-semanal-expanded-nativo.png` e `ios-treinos-plano-plano-semanal-large-nativo.png`. As três c…
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…
- **DEC-2240** (2026-12-26): **O PR do iPhone que junta e substitui os PRs 805 e 806 pode entrar sem os casos C05 a C08 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Dona: a thread do login por senha nos apps, que os entrega no terceiro PR do iPhone, logo d…
- **DEC-2360** (2026-12-27): **O cardápio se monta passo a passo, e o diário mostra os ingredientes (rodadas r33 e r34 do 02).** A pessoa monta o cardápio dia a dia, com sugestões do app, a cobertura do dia à vista e "Copiar do dia anterior"; "Gerar cardápio" vira o atalho. O ingrediente flexível muda no lugar da porção, de metade ao triplo da…
- **DEC-2364** (2026-12-27): **O Cardápio ganha "Limpar o dia" e "Descartar o cardápio" (rodada r35 do 02).** As duas ficam em "Mais ações", só para membro adulto, na semana atual e nas futuras, com confirmação. Limpar tira as refeições do dia aberto e deixa "Escolher" em cada uma; o aprovado continua aprovado. Descartar apaga o cardápio da sem…
- **DEC-2433** (2026-12-28): **O PR 916 pode entrar sem os casos C05 a C07 do `RF-IDF-AUTH-010` no iOS** (excluir a conta com a senha atual, `DIV-2194`): cenários sem teste, sem registro mockado e sem captura. Motivo: o PR entrega o C08 (Google recusado ou de outra conta), e o login por senha ainda não existe no iPhone. Dona: a thread "Levar o…
- **DEC-2601** (2026-12-31): **O PR 1101 pode entrar com 17 itens do portão em aberto no iPhone:** (1) 8 itens dos cenários novos da rodada r37: `RF-ALI-RESTRICAO-004` C05 e C06 (restrições de alguém que não foram lidas, na página da refeição e ao trocar a receita) e `RF-ALI-DIARIO-006` C08 (prato que saiu do catálogo). Dona: a thread "Levar os…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-026` | **Refeição com vários itens:** uma refeição do cardápio pode juntar **de 1 a 10 itens**, alimentos ou receitas, com ou sem receita entre eles, e a semana inteira até **150 itens**. (a) **Porção de partida:** cada item entra com a quantidade e a medida escolhidas na busca (`RN-ALI-DIARIO-006`); a soma delas é **1 porção do prato**. A receita entra em porções. O mesmo alimento escolhido duas vezes soma a quantidade. (b) **Quantidade de cada um:** para o membro com meta, o app calcula **uma porção do prato**, de 0,5 a 3 em passos de 0,25 (`RN-ALI-CARDAPIO-004`), e todos os itens sobem ou descem **juntos**, mantendo a proporção que a pessoa montou. A conta usa a parte da meta que cabe à refeição, e não uma parte para cada item. A receita com ingrediente flexível fica em 1 porção e muda só os flexíveis (`RN-ALI-CARDAPIO-019`). Quem não tem meta come 1 porção do prato. (c) **Arredondamento:** 5 g ou 5 mL, ou 0,25 nas outras medidas. (d) **Nome:** até três itens, os nomes juntos ("Arroz integral, feijão preto e ovo cozido"); com quatro ou mais, os dois primeiros e quantos faltam ("Arroz integral, feijão preto e mais 2"). O cartão mostra a porção do prato de cada membro e, para quem está vendo, a quantidade de cada item. (e) **Ajustar:** uma barra por item, na medida dele, e a barra do prato, que muda todos juntos. A quantidade de um item mudada à mão vale só para a pessoa escolhida, fica marcada como manual e não se mexe mais com o cálculo. "Tirar" remove o item para toda a família; o último item não se tira, a refeição é que fica vazia. (f) **Um conjunto só:** cobertura, avisos de restrição, repetir, copiar, limpar e a lista de compras consideram todos os itens. "Comi o planejado" mostra cada item e registra um por um (`RN-ALI-DIARIO-007`). (g) Os cardápios criados antes desta regra continuam valendo, como refeições de um item. |
| `RN-ALI-CARDAPIO-027` | **Buscar para o cardápio:** toda escolha à mão no cardápio usa **a mesma busca do Diário** (`RF-ALI-ALIMENTO-001`, `RF-ALI-DIARIO-009`, `RF-ALI-DIARIO-017`), com alimentos e receitas na mesma lista, Recentes, Favoritos, Escolhidos, "Código de barras" e "Cadastrar". Vale no passo a passo ("Buscar alimento ou receita" e "Adicionar item"), no "Escolher" da refeição vazia e em "Trocar" e "Adicionar item" de Ajustar refeição. **Diferenças do Diário:** (a) o dia e a refeição já vêm escolhidos e aparecem no título, sem o campo "Refeição"; (b) sem o resumo do dia de quem usa, porque a refeição é de todos; (c) sem "Calorias rápidas", que não é um alimento; (d) "Quanto?" é a porção de partida, não a de cada pessoa (`RN-ALI-CARDAPIO-026`); (e) o aviso de restrição considera **todos** os que comem (`RN-ALI-RESTRICAO-006`), aparece uma vez para o conjunto, dizendo o item, o motivo e de quem, e não impede. **Qualquer alimento da busca serve**, mesmo sem refeição marcada (`RN-ALI-ALIMENTO-021`): a marca só diz o que o app pode escolher sozinho. A receita de outra refeição entra com o aviso de `RN-ALI-CARDAPIO-009`. Em "Trocar", a busca escolhe um item só. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado), [ADR-0096](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0096-refeicao-do-cardapio-com-varios-itens.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Compor o almoço com alimentos da busca | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C02 Porção de partida | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C03 Quantidades de cada pessoa | provável N/A | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C04 Mudar um item só para uma pessoa | provável N/A | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C05 Ver a refeição na semana | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C06 Adicionar e tirar um item | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C07 Aviso de restrição para quem come | cobre | Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C08 Cobertura do dia com vários itens | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C09 Registrar o planejado com vários itens | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C10 Lista de compras com alimentos avulsos | cobre | E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C11 Limite de itens | provável N/A | Unitário | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C12 Alimento sem refeição marcada | provável N/A | E2E | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |
| C13 Cardápio criado antes | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Menu/Tests/MFPFeatureMenuTests/RfAliCardapio021Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-021] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-021 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-021.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-021.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-021 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-021` | `93be24d0de6f6b95` |
| Cenário | `Adicionar e tirar um item` | `44c47ddbacea3ee3` |
| Cenário | `Alimento sem refeição marcada` | `21d72cdb90ee70fa` |
| Cenário | `Aviso de restrição para quem come` | `19a3ce092ffcf108` |
| Cenário | `Cardápio criado antes` | `cc036d374ab9e70f` |
| Cenário | `Cobertura do dia com vários itens` | `3f4edf0deee02b6c` |
| Cenário | `Compor o almoço com alimentos da busca` | `dec1e4d8123643d3` |
| Cenário | `Limite de itens` | `8fd03a821a5a8adb` |
| Cenário | `Lista de compras com alimentos avulsos` | `1705fa49536965df` |
| Cenário | `Mudar um item só para uma pessoa` | `0504e395bb8155e8` |
| Cenário | `Porção de partida` | `914c8b4e3ae34fbc` |
| Cenário | `Quantidades de cada pessoa` | `3afdb016671235bd` |
| Cenário | `Registrar o planejado com vários itens` | `149939705f0a0c40` |
| Cenário | `Ver a refeição na semana` | `aa687180ce800c48` |
| RN | `RN-ALI-CARDAPIO-026` | `37bb0734620bb88c` |
| RN | `RN-ALI-CARDAPIO-027` | `1a061057385c7e5b` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` |
| Contrato | `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` | `0ab27ad19fd07b60` |
| Tela | `alimentacao/AdicionarAlimento` | `5b8e8dd6866f0199` |
| Tela | `alimentacao/Cardapio` | `6a365010745a86a8` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `BannerStack` | `9d22d682b2284825` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `MealCard` | `9641d3c1801d0c47` |
| Componente | `ModuleScene` | `77aaa83ea60dc251` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Slider` | `6680928fe2752492` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/02-planejar-a-semana` | `fee2a7d9a80f6abf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
**Mudar um item à mão e depois adicionar ou tirar outro, antes de salvar (`DIV-2701`).** O web nasceu com este erro, e a revisão do PR 1133 o achou: a tela mostrava 50 g, 1,75, 1,75 e 105 g, e o cardápio guardava 50 g, 3, 3 e 180 g. Para nascer certo aqui:

1. A prévia (`PreviewMenuDay.adjust`) leva tudo o que foi mudado à mão e ainda não foi salvo (`servings`, `itemAmounts`, `ingredientAmounts`), e "Salvar" manda os mesmos campos no `UpdateMenuMeal`.
2. O que for mudado **depois** da última prévia, com item posto ou tirado ou depois de "Voltar ao calculado", vai com a porção do prato que está na tela (`servings`) e com todo item que difere dela. Sem isso o serviço recalcula os outros itens.
3. Repita os testes `C04` "mudar um item e depois adicionar outro" e "mudar um item depois de tirar outro" de `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx`; a lógica está em `modules/menu/src/domain/adjust.ts` (`changesOf`, `changesOn`, `reworks`).

**"Copiar de":** o aviso de restrição vem da prévia do serviço, porque a lista de pratos só tem receitas e alimentos marcados para o cardápio.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-31 | criada | gerada a partir do RF aprovado |
| 2027-01-01 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (dcec9ebe→de0288b9); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (415ce96b→98b39ccb); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (3e17a70a→1b02b9ed); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (92f8b102→a891ebeb); Contrato `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` (7dc0bbcf→0ab27ad1) |
| 2027-01-01 | status a fazer → em implementação | Levar os RFs novos da alimentação ao iPhone |
