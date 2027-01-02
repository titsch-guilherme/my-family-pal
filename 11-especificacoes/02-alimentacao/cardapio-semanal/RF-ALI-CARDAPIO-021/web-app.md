---
id: ESP-RF-ALI-CARDAPIO-021-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-CARDAPIO-021
componente: web-app
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [web-app]
base: 462c57f65bceca3b
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-021 · web-app — Montar uma refeição com vários alimentos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-021--montar-uma-refeição-com-vários-alimentos) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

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

- **Módulo:** `@mfp/web-app-menu` (remote) em `codigo/apps/web-app/modules/menu/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMenuMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-GenerateWeeklyMenu` | envia (`POST`, com `Idempotency-Key` por tentativa) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-PreviewMenuDay` | consulta (`GET`); respeita a consistência eventual | [PreviewMenuDay.v1.json](../../../../codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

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
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| BannerStack | [BannerStack/web-app.md](../../../00-design-system/BannerStack/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Chip | [Chip/web-app.md](../../../00-design-system/Chip/web-app.md) | 3-aprovado |
| EmptyState | [EmptyState/web-app.md](../../../00-design-system/EmptyState/web-app.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/web-app.md](../../../00-design-system/EnergySummaryCompact/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| FoodItem | [FoodItem/web-app.md](../../../00-design-system/FoodItem/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MacroSplit | [MacroSplit/web-app.md](../../../00-design-system/MacroSplit/web-app.md) | 3-aprovado |
| MealCard | [MealCard/web-app.md](../../../00-design-system/MealCard/web-app.md) | 3-aprovado |
| ModuleScene | [ModuleScene/web-app.md](../../../00-design-system/ModuleScene/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/web-app.md](../../../00-design-system/NutritionFacts/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/web-app.md](../../../00-design-system/ScannerFrame/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| SetupGuide | [SetupGuide/web-app.md](../../../00-design-system/SetupGuide/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Slider | [Slider/web-app.md](../../../00-design-system/Slider/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| StepProgress | [StepProgress/web-app.md](../../../00-design-system/StepProgress/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `ActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `Banner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `sm`, `text` | `Button` | ✓ |
| AdicionarAlimento | `mfp-checkbox` | — | `Checkbox` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `Chip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `Dialog` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `EmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | `over` | `EnergySummaryCompact` | ✓ |
| AdicionarAlimento | `mfp-fab` | `floating` | `Fab` | ✓ |
| AdicionarAlimento | `mfp-field` | `error`, `leading`, `unit` | `Field` | ✓ |
| AdicionarAlimento | `mfp-food-item` | `selected` | `FoodItem` | ✓ |
| AdicionarAlimento | `mfp-icon-button` | `outline`, `tonal` | `IconButton` | ✓ |
| AdicionarAlimento | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| AdicionarAlimento | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| AdicionarAlimento | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| AdicionarAlimento | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| AdicionarAlimento | `mfp-scanner` | — | `Scanner` | falta |
| AdicionarAlimento | `mfp-segmented` | — | `Segmented` | falta |
| AdicionarAlimento | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| AdicionarAlimento | `mfp-slider` | — | `Slider` | ✓ |
| AdicionarAlimento | `mfp-snackbar` | — | `Snackbar` | ✓ |
| AdicionarAlimento | `mfp-tab-bar` | — | `TabBar` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `Tabs` | falta |
| AdicionarAlimento | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Cardapio | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `Avatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `Badge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `BannerStack` | ✓ |
| Cardapio | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| Cardapio | `mfp-card` | — | `Card` | ✓ |
| Cardapio | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Cardapio | `mfp-chip` | — | `Chip` | ✓ |
| Cardapio | `mfp-dialog` | — | `Dialog` | ✓ |
| Cardapio | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Cardapio | `mfp-energy-summary-compact` | `over` | `EnergySummaryCompact` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `Fab` | ✓ |
| Cardapio | `mfp-field` | — | `Field` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MealCard` | ✓ |
| Cardapio | `mfp-module-scene` | `still` | `ModuleScene` | ✓ |
| Cardapio | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Cardapio | `mfp-progress` | — | `ProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `ProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `Segmented` | falta |
| Cardapio | `mfp-setup-guide` | — | `SetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Cardapio | `mfp-slider` | — | `Slider` | ✓ |
| Cardapio | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Cardapio | `mfp-step-progress` | — | `StepProgress` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `cardapio-semana-varios` | Cardapio `semanaVarios` | compact, medium, expanded, large | — |
| `cardapio-refeicao-varios` | Cardapio `refeicaoVarios` | compact, medium, expanded, large | — |
| `cardapio-montar-varios` | Cardapio `montarVarios` | compact, medium, expanded, large | — |
| `cardapio-montar-varios-pronto` | Cardapio `montarVariosPronto` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-busca` | AdicionarAlimento `cardapioBusca` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-resultados` | AdicionarAlimento `cardapioResultados` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-detalhe` | AdicionarAlimento `cardapioDetalhe` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-escolhidos` | AdicionarAlimento `cardapioEscolhidos` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-aviso` | AdicionarAlimento `cardapioAviso` | compact, medium, expanded, large | — |
| `adicionar-alimento-cardapio-nao-lida` | AdicionarAlimento `cardapioAviso` | compact, medium, expanded, large | só evidência, sem nota |
| `adicionar-alimento-cardapio-sem-lista` | AdicionarAlimento `cardapioAviso` | compact, medium, expanded, large | só evidência, sem nota |

**Fluxos:** [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-071** (2026-12-13): **Implementação do catálogo de alimentos (módulo 02).** (1) A seção Alimentos abre com a lista do catálogo sem texto de busca (tela `Alimentos: lista`), mas o `QRY-SearchFoods` exigia texto: o parâmetro `text` passa a ser opcional; sem ele a consulta lista o catálogo (família primeiro, depois o base, com o filtro de… _(vigente; voltou do arquivo em 2026-12-16, sem os adiamentos (DEC-475))_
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
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1257** (2026-12-24): **O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último:** (1) quadro, semana, filtro e busca; (2) formulários, editar e excluir; (3) caixa; (4) estrelas; (5) hábitos e cronômetro. Até o último, o módulo fica escondido em dev e prod (`hiddenModules`), e o portão de código dos PRs…
- **DEC-1258** (2026-12-24): **A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`).** A pasta do calendário só tem o arquivo de textos gerado, sem pacote nem teste. A suíte volta a ser cobrada na primeira PR do calendário no web, que traz o pacote e os testes. Todas as outras suítes continuam valendo. Dona…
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
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1953** (2026-12-25): **Rodada r27 do 02 aprovada, com as sugestões das duas perguntas.** Onde o cenário era mais antigo que a tela aprovada, vale a tela: porção do item base, cadastro numa página, alérgenos depois de salvar, explicação sem meta, gramas e % por macro, sem "Restaurar" nas calorias, ingrediente sem fibras, "Criar receita"…
- **DEC-1954** (2026-12-25): **Quando o cardápio diz "Meta atendida" (rodada r28 do 02).** Cada macro entre 90% e 110% da meta ganha ✓; o selo "Meta atendida" só aparece quando as calorias e todos os macros da meta da pessoa estão nessa faixa. Alternativa recusada: o selo olhar só as calorias, porque diria "atendida" com gordura em 127%
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2221** (2026-12-27): **A medida de uma porção sem nome se chama "porção" ("serving") em todas as telas da alimentação.** O app não mostra mais "porção padrão": nem no campo "Medida", nem na linha do ingrediente, no detalhe do alimento, no cardápio ou na lista de compras. É o nome que os protótipos aprovados já usam. O catálogo de medida…
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2360** (2026-12-27): **O cardápio se monta passo a passo, e o diário mostra os ingredientes (rodadas r33 e r34 do 02).** A pessoa monta o cardápio dia a dia, com sugestões do app, a cobertura do dia à vista e "Copiar do dia anterior"; "Gerar cardápio" vira o atalho. O ingrediente flexível muda no lugar da porção, de metade ao triplo da…
- **DEC-2364** (2026-12-27): **O Cardápio ganha "Limpar o dia" e "Descartar o cardápio" (rodada r35 do 02).** As duas ficam em "Mais ações", só para membro adulto, na semana atual e nas futuras, com confirmação. Limpar tira as refeições do dia aberto e deixa "Escolher" em cada uma; o aprovado continua aprovado. Descartar apaga o cardápio da sem…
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
| `RN-ALI-CARDAPIO-026` | **Refeição com vários itens:** uma refeição do cardápio pode juntar **de 1 a 10 itens**, alimentos ou receitas, com ou sem receita entre eles, e a semana inteira até **150 itens**. (a) **Porção de partida:** cada item entra com a quantidade e a medida escolhidas na busca (`RN-ALI-DIARIO-006`); a soma delas é **1 porção do prato**. A receita entra em porções. O mesmo alimento escolhido duas vezes soma a quantidade. (b) **Quantidade de cada um:** para o membro com meta, o app calcula **uma porção do prato**, de 0,5 a 3 em passos de 0,25 (`RN-ALI-CARDAPIO-004`), e todos os itens sobem ou descem **juntos**, mantendo a proporção que a pessoa montou. A conta usa a parte da meta que cabe à refeição, e não uma parte para cada item. A receita com ingrediente flexível fica em 1 porção e muda só os flexíveis (`RN-ALI-CARDAPIO-019`). Quem não tem meta come 1 porção do prato. (c) **Arredondamento:** 5 g ou 5 mL, ou 0,25 nas outras medidas. (d) **Nome:** até três itens, os nomes juntos ("Arroz integral, feijão preto e ovo cozido"); com quatro ou mais, os dois primeiros e quantos faltam ("Arroz integral, feijão preto e mais 2"). O cartão mostra a porção do prato de cada membro e, para quem está vendo, a quantidade de cada item. (e) **Ajustar:** uma barra por item, na medida dele, e a barra do prato, que muda todos juntos. A quantidade de um item mudada à mão vale só para a pessoa escolhida, fica marcada como manual e não se mexe mais com o cálculo. "Tirar" remove o item para toda a família; o último item não se tira, a refeição é que fica vazia. (f) **Um conjunto só:** cobertura, avisos de restrição, repetir, copiar, limpar e a lista de compras consideram todos os itens. "Comi o planejado" mostra cada item e registra um por um (`RN-ALI-DIARIO-007`). (g) Os cardápios criados antes desta regra continuam valendo, como refeições de um item. |
| `RN-ALI-CARDAPIO-027` | **Buscar para o cardápio:** toda escolha à mão no cardápio usa **a mesma busca do Diário** (`RF-ALI-ALIMENTO-001`, `RF-ALI-DIARIO-009`, `RF-ALI-DIARIO-017`), com alimentos e receitas na mesma lista, Recentes, Favoritos, Escolhidos, "Código de barras" e "Cadastrar". Vale no passo a passo ("Buscar alimento ou receita" e "Adicionar item"), no "Escolher" da refeição vazia e em "Trocar" e "Adicionar item" de Ajustar refeição. **Diferenças do Diário:** (a) o dia e a refeição já vêm escolhidos e aparecem no título, sem o campo "Refeição"; (b) sem o resumo do dia de quem usa, porque a refeição é de todos; (c) sem "Calorias rápidas", que não é um alimento; (d) "Quanto?" é a porção de partida, não a de cada pessoa (`RN-ALI-CARDAPIO-026`); (e) o aviso de restrição considera **todos** os que comem (`RN-ALI-RESTRICAO-006`), aparece uma vez para o conjunto, dizendo o item, o motivo e de quem, e não impede. **Qualquer alimento da busca serve**, mesmo sem refeição marcada (`RN-ALI-ALIMENTO-021`): a marca só diz o que o app pode escolher sozinho. A receita de outra refeição entra com o aviso de `RN-ALI-CARDAPIO-009`. Em "Trocar", a busca escolhe um item só. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado), [ADR-0096](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0096-refeicao-do-cardapio-com-varios-itens.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Compor o almoço com alimentos da busca | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C02 Porção de partida | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C03 Quantidades de cada pessoa | provável N/A | Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C04 Mudar um item só para uma pessoa | provável N/A | Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C05 Ver a refeição na semana | cobre | Unitário, Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C06 Adicionar e tirar um item | cobre | E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C07 Aviso de restrição para quem come | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C08 Cobertura do dia com vários itens | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C09 Registrar o planejado com vários itens | cobre | E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C10 Lista de compras com alimentos avulsos | cobre | E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C11 Limite de itens | provável N/A | Unitário | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C12 Alimento sem refeição marcada | provável N/A | E2E | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |
| C13 Cardápio criado antes | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-app/modules/menu/tests/rf-ali-cardapio-021.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-021] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-021 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-021.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-021.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-021 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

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
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-31 | criada | gerada a partir do RF aprovado |
| 2027-01-01 | status a fazer → em implementação | Montar refeição com vários alimentos no cardápio |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (dcec9ebe→de0288b9); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (415ce96b→98b39ccb); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (3e17a70a→1b02b9ed); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (92f8b102→a891ebeb); Contrato `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` (7dc0bbcf→0ab27ad1) |
| 2027-01-02 | status a atualizar → implementada |  |
