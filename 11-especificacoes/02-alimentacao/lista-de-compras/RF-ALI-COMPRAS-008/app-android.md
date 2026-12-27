---
id: ESP-RF-ALI-COMPRAS-008-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-COMPRAS-008
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: 0ccc7999f59668d1
atualizado: 2026-12-26
---

# RF-ALI-COMPRAS-008 · app-android — Abrir a lista de qualquer seção da Alimentação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-008--abrir-a-lista-de-qualquer-seção-da-alimentação) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro da família, quero ver o ícone da lista de compras nas quatro seções da Alimentação, para abrir a lista de onde eu estiver, sem passar pelo Cardápio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-26-r32 (2026-12-26) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Alimentos, Cardapio, Diario, ListaDeCompras, Receitas |
| Componentes do design system em `3-aprovado` | ✅ | 31 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:lista-de-compras` em `codigo/apps/app-android/feature/lista-de-compras/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/lista-de-compras/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetShoppingList` | consulta (`GET`); respeita a consistência eventual | [GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Alimentos](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/README.md) | `lista`, `vazioFamilia`, `detalheBase`, `detalheMarca`, `adicionado`, `detalheFamilia`, `detalheSemAlergenos`, `detalheDependente`, `acoes`, `criar`, `criarErro`, `criarPorcao`, `criarComposto`, `criarCompostoPorcoes`, `criarCompostoErro`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `medidas`, `alergenos`, `refeicoes`, `excluir` | compact, medium, expanded, large | [Alimentos.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Alimentos/Alimentos.dc.html) | 3-aprovado |
| [Cardapio](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/README.md) | `semana`, `semanaAtendida`, `semanaFlexivel`, `guia`, `vazio`, `gerar`, `gerando`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoFlexivel`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `semanaPassada`, `hoje`, `hojeFlexivel` | compact, medium, expanded, large | [Cardapio.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Cardapio/Cardapio.dc.html) | 3-aprovado |
| [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) | `hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `removido`, `registrarPlanejado`, `trocarItem`, `comiPlanejado`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio` | compact, medium, expanded, large | [Diario.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Diario/Diario.dc.html) | 3-aprovado |
| [ListaDeCompras](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/README.md) | `lista`, `adicionar`, `editar`, `removido`, `comprados`, `limpo`, `arrastar`, `mover`, `vazia`, `carregando`, `semConexao` | compact, medium, expanded, large | [ListaDeCompras.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/ListaDeCompras/ListaDeCompras.dc.html) | 3-aprovado |
| [Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) | `lista`, `vazio`, `catalogoBase`, `detalheBase`, `detalhe`, `detalheFlexivel`, `acoes`, `criar`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `ingredienteFlexivel`, `editar`, `excluir`, `excluida` | compact, medium, expanded, large | [Receitas.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/Receitas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Alimentos | compact | sem navegação (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Alimentos | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Alimentos | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Cardapio | compact | TabBar (inferior) (6 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| Cardapio | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | expanded | NavigationRail (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Cardapio | large | rail expandido (gaveta) (9 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Diario | compact | TabBar (inferior) (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Diario | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Diario | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Diario | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| ListaDeCompras | compact | sem navegação | 1 | — | — | o próprio |
| ListaDeCompras | medium | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | expanded | NavigationRail | 1 | — | — | o próprio |
| ListaDeCompras | large | rail expandido (gaveta) | 1 | — | — | o próprio |
| Receitas | compact | sem navegação (4 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Receitas | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | expanded | NavigationRail (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | large | rail expandido (gaveta) (4 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| BannerStack | [BannerStack/app-android.md](../../../00-design-system/BannerStack/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| EnergySummary | [EnergySummary/app-android.md](../../../00-design-system/EnergySummary/app-android.md) | 3-aprovado |
| Fab | [Fab/app-android.md](../../../00-design-system/Fab/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| FoodItem | [FoodItem/app-android.md](../../../00-design-system/FoodItem/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| MealCard | [MealCard/app-android.md](../../../00-design-system/MealCard/app-android.md) | 3-aprovado |
| MealLog | [MealLog/app-android.md](../../../00-design-system/MealLog/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-android.md](../../../00-design-system/NutritionFacts/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/app-android.md](../../../00-design-system/ScannerFrame/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| SetupGuide | [SetupGuide/app-android.md](../../../00-design-system/SetupGuide/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Alimentos | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Alimentos | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Alimentos | `mfp-badge` | `success`, `warning` | `MfpBadge` | ✓ |
| Alimentos | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Alimentos | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Alimentos | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Alimentos | `mfp-chip` | — | `MfpChip` | ✓ |
| Alimentos | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Alimentos | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Alimentos | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Alimentos | `mfp-field` | `error`, `leading`, `unit` | `MfpField` | ✓ |
| Alimentos | `mfp-food-item` | — | `MfpFoodItem` | ✓ |
| Alimentos | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Alimentos | `mfp-list-item` | `interactive`, `selected` | `MfpListItem` | ✓ |
| Alimentos | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Alimentos | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Alimentos | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Alimentos | `mfp-scanner` | — | `MfpScanner` | falta |
| Alimentos | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Alimentos | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Alimentos | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Alimentos | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Alimentos | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Cardapio | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `MfpBannerStack` | ✓ |
| Cardapio | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Cardapio | `mfp-card` | — | `MfpCard` | ✓ |
| Cardapio | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Cardapio | `mfp-chip` | — | `MfpChip` | ✓ |
| Cardapio | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Cardapio | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Cardapio | `mfp-field` | — | `MfpField` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MfpMacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MfpMealCard` | ✓ |
| Cardapio | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Cardapio | `mfp-progress` | `indeterminate` | `MfpProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `MfpProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Cardapio | `mfp-setup-guide` | — | `MfpSetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Cardapio | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Diario | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Diario | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Diario | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Diario | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Diario | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Diario | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Diario | `mfp-chip` | — | `MfpChip` | ✓ |
| Diario | `mfp-energy-summary` | `over` | `MfpEnergySummary` | ✓ |
| Diario | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Diario | `mfp-field` | — | `MfpField` | ✓ |
| Diario | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Diario | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Diario | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Diario | `mfp-meal-log` | — | `MfpMealLog` | ✓ |
| Diario | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Diario | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Diario | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| Diario | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Diario | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Diario | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Diario | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Diario | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| ListaDeCompras | `mfp-accordion` | — | `MfpAccordion` | ✓ |
| ListaDeCompras | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| ListaDeCompras | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| ListaDeCompras | `mfp-button` | `outline`, `primary`, `text` | `MfpButton` | ✓ |
| ListaDeCompras | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| ListaDeCompras | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| ListaDeCompras | `mfp-field` | — | `MfpField` | ✓ |
| ListaDeCompras | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| ListaDeCompras | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| ListaDeCompras | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| ListaDeCompras | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| ListaDeCompras | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| ListaDeCompras | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| ListaDeCompras | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| ListaDeCompras | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Receitas | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Receitas | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Receitas | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Receitas | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Receitas | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Receitas | `mfp-card` | — | `MfpCard` | ✓ |
| Receitas | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Receitas | `mfp-chip` | — | `MfpChip` | ✓ |
| Receitas | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Receitas | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Receitas | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Receitas | `mfp-field` | `leading`, `unit` | `MfpField` | ✓ |
| Receitas | `mfp-food-item` | — | `MfpFoodItem` | ✓ |
| Receitas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Receitas | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Receitas | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Receitas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Receitas | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Receitas | `mfp-scanner` | — | `MfpScanner` | falta |
| Receitas | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Receitas | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Receitas | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Receitas | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Receitas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Alimentos: `.sx-members`: gap 8px · padding 2px 0 4px
- Alimentos: `.sx-section`: width 100%
- Alimentos: `.sx-stack`: gap 12px · min-width 0
- Alimentos: `.sx-split`: gap 16px
- Alimentos: `.sx-grid`: gap 12px
- Alimentos: `.sx-day`: gap 8px
- Alimentos: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Alimentos: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Alimentos: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Alimentos: `.sx-dock`: gap 10px · width 100%
- Alimentos: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Alimentos: `.sx-fields`: gap 16px
- Alimentos: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Alimentos: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Alimentos: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Alimentos: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Alimentos: `.sx-big small`: font 500 14px/1 "DM Sans"
- Alimentos: `.sx-chips`: gap 8px
- Alimentos: `.sx-photo`: border-radius 16px
- Alimentos: `.sx-photo svg`: width 40px · height 40px
- Alimentos: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Alimentos: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Alimentos: `.sx-qty`: gap 12px
- Alimentos: `.sx-row`: gap 12px
- Alimentos: `.sx-fab-space`: height 72px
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
- Diario: `.sx-members`: gap 8px · padding 2px 0 4px
- Diario: `.sx-section`: width 100%
- Diario: `.sx-stack`: gap 12px · min-width 0
- Diario: `.sx-split`: gap 16px
- Diario: `.sx-grid`: gap 12px
- Diario: `.sx-day`: gap 8px
- Diario: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Diario: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Diario: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Diario: `.sx-dock`: gap 10px · width 100%
- Diario: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Diario: `.sx-fields`: gap 16px
- Diario: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Diario: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Diario: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Diario: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Diario: `.sx-big small`: font 500 14px/1 "DM Sans"
- Diario: `.sx-chips`: gap 8px
- Diario: `.sx-photo`: border-radius 16px
- Diario: `.sx-photo svg`: width 40px · height 40px
- Diario: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Diario: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Diario: `.sx-qty`: gap 12px
- Diario: `.sx-row`: gap 12px
- Diario: `.sx-fab-space`: height 72px
- ListaDeCompras: `.sx-list`: margin 0 · padding 0
- ListaDeCompras: `.sx-row-item`: min-height 52px · border-radius 12px
- ListaDeCompras: `.sx-grip-space`: width 44px
- ListaDeCompras: `.sx-check`: width 36px
- ListaDeCompras: `.sx-text`: min-width 0 · gap 12px · min-height 44px · padding 11px 0 11px 6px · border 0 · font 400 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-name`: min-width 0
- ListaDeCompras: `.sx-qty`: font-size 15px
- ListaDeCompras: `.sx-input`: min-width 0
- ListaDeCompras: `.sx-add`: gap 12px · width 100% · min-height 52px · padding 0 0 0 38px · border 0 · font 500 16px/1.4 "DM Sans"
- ListaDeCompras: `.sx-add svg`: width 22px · height 22px
- ListaDeCompras: `.sx-done`: margin-top 12px
- ListaDeCompras: `.sx-skel__row`: gap 14px · min-height 52px · padding-left 38px
- ListaDeCompras: `.sx-skel__box`: width 24px · height 24px · border-radius 7px
- Receitas: `.sx-members`: gap 8px · padding 2px 0 4px
- Receitas: `.sx-section`: width 100%
- Receitas: `.sx-stack`: gap 12px · min-width 0
- Receitas: `.sx-split`: gap 16px
- Receitas: `.sx-grid`: gap 12px
- Receitas: `.sx-day`: gap 8px
- Receitas: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Receitas: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Receitas: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Receitas: `.sx-dock`: gap 10px · width 100%
- Receitas: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Receitas: `.sx-fields`: gap 16px
- Receitas: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Receitas: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Receitas: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Receitas: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Receitas: `.sx-big small`: font 500 14px/1 "DM Sans"
- Receitas: `.sx-chips`: gap 8px
- Receitas: `.sx-photo`: border-radius 16px
- Receitas: `.sx-photo svg`: width 40px · height 40px
- Receitas: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Receitas: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Receitas: `.sx-qty`: gap 12px
- Receitas: `.sx-row`: gap 12px
- Receitas: `.sx-fab-space`: height 72px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `alimentos-lista` | Alimentos `lista` | compact | — |
| `cardapio-semana` | Cardapio `semana` | compact | — |
| `diario-hoje` | Diario `hoje` | compact | — |
| `receitas-lista` | Receitas `lista` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-115** (2026-12-13): **Avisos de restrição no detalhe do alimento e "Alérgenos não informados".** O detalhe do alimento (base e família) mostra, para cada alérgeno do alimento que o usuário evita, o aviso "Contém leite: atenção à intolerância à lactose de Guilherme" (RF-ALI-RESTRICAO-005 C01), com a restrição do próprio usuário; quando… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-332** (2026-12-14): **Receitas no Android sem a captura `large`.** O Android de Receitas captura `compact`, `medium` e `expanded`, claro e escuro (54 capturas), como os módulos 01 e 03, que também não têm `large` no Android. No `large` a gaveta do design system (`MfpNavigationSuite`) tem 360 dp e não tem o cabeçalho "My Family Pal" do…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-520** (2026-12-14): (Faixa DEC-520 a DEC-599 para o primeiro round de melhorias, repartida entre as threads do round.) **Primeiro round de melhorias em lotes pequenos, com os releases seguindo.** Pedido do responsável no project chat: os itens `BL-APP-DADOS-01`, `-02`, `BL-IDF-PERFIL-01`, `BL-IDF-UNIDADES-01` e 25 itens novos (telas de…
- **DEC-521** (2026-12-14): **Receitas da planilha do responsável entram só com ingredientes e quantidades.** A planilha "Catálogo e Planejamento Mensal PF" (10 abas, cerca de 51 receitas de Panelinha e Natasha's Kitchen) é de terceiros. Palavras do responsável: "deixe o link da receita original como dado interno para referencia futura, use ap…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-742** (2026-12-18): **Busca do Adicionar alimento: favoritos do membro primeiro.** Em cada grupo da busca (da família e catálogo base), os favoritos do membro do diário vêm antes; o resto segue a ordem do serviço, por nome. Vale onde há um membro (Adicionar alimento); a seção Alimentos, que é da família, continua por nome. A reordenaçã…
- **DEC-747** (2026-12-20): **Detalhe de alimento do catálogo base no web largo: exceção renovada para o protótipo da r19.** A captura `web-alimentos-detalhe-base-large.png` tinha a exceção DEC-071, que caiu porque o protótipo Alimentos mudou na r19 (alimento composto e refeições do cardápio) e o web ainda não tem o código da r19. A nota é 94,…
- **DEC-752** (2026-12-23): **Capturas do iPhone que desenham recursos ainda não implementados entram no PR 402 por exceção de aderência.** O protótipo aprovado da Meta nutricional mostra a linha "Alimentos do dia a dia" (ALI-06) nos estados `ver` e `remover`, e o de Alimentos mostra o painel "No cardápio" no detalhe (RF-ALI-ALIMENTO-019) e a…
- **DEC-1187** (2026-12-24): **Os textos do "No cardápio" no web: o aviso "Refeições do cardápio salvas." fica, e a frase de ajuda perde o artigo antes do nome do alimento** ("O cardápio pode sugerir {name} nas refeições marcadas"), porque o artigo fixo errava com nomes femininos. Confirmado pelo Guilherme em 2026-12-24
- **DEC-1220** (2026-12-23): (Faixa DEC-1220 a DEC-1239 da lista de compras.) **Lista de compras automática, simples como uma nota de lista.** Os ingredientes entram sozinhos quando o cardápio da semana é aprovado. Todo membro com conta, inclusive o dependente, edita a lista. Marcar exige conexão, como no resto do app. Os alimentos do dia a dia…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1674** (2026-12-24): **A linha "Alimentos do dia a dia" aparece também na meta de outro adulto e na meta sugerida que ficou antiga.** O protótipo `MetaNutricional` não a tinha nos estados `outroAdulto` e `antiga`; entra nos dois, no protótipo e no web, porque quem vê e altera a meta vê e altera a lista (`RN-ALI-MACRO-017`)
- **DEC-1675** (2026-12-24): **As três opções de "Como informar os valores" quebram o texto em duas linhas quando não cabem no celular.** Os rótulos continuam os mesmos, e só este seletor muda; o `SegmentedControl` do design system segue como é
- **DEC-1677** (2026-12-24): **A família sem receitas chega às receitas do app pela tela vazia.** O estado `vazio` de Receitas ganha o botão "Ver receitas do app" ao lado de "Criar receita"
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1953** (2026-12-25): **Rodada r27 do 02 aprovada, com as sugestões das duas perguntas.** Onde o cenário era mais antigo que a tela aprovada, vale a tela: porção do item base, cadastro numa página, alérgenos depois de salvar, explicação sem meta, gramas e % por macro, sem "Restaurar" nas calorias, ingrediente sem fibras, "Criar receita"…
- **DEC-1954** (2026-12-25): **Quando o cardápio diz "Meta atendida" (rodada r28 do 02).** Cada macro entre 90% e 110% da meta ganha ✓; o selo "Meta atendida" só aparece quando as calorias e todos os macros da meta da pessoa estão nessa faixa. Alternativa recusada: o selo olhar só as calorias, porque diria "atendida" com gordura em 127%
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1981** (2026-12-25): **O PR 402 entra com exceção de aderência, com dono, para as 130 capturas do iPhone do 02 que ficaram abaixo de 95% depois de trazer a main.** São dois grupos. (1) 73 capturas de acabamento por tela, entre 90% e 95% (diário: comi o planejado, editar, trocar item, Lia, registrar planejado, removido, futuro, ações do…
- **DEC-1985** (2026-12-25): **Seis capturas da meta com sugestão antiga no iPhone (`ios-meta-nutricional-antiga-*`) ficam abaixo de 95% por coisas fora do PR 752.** A primeira é a linha "Alimentos do dia a dia", que o protótipo mostra entre as ações da meta. Ela é do RF-ALI-MACRO-013, que o iPhone ainda não tem, e a dona é a thread "Levar os R…
- **DEC-1994** (2026-12-25): **A captura `ios-alimentos-acoes-large-nativo.png` entra no PR 751 com aderência de 94,3%, por exceção com dono.** A folha de ações já segue o protótipo: as outras 7 capturas dela estão entre 96% e 99%. O que falta aparece atrás da folha, no painel "No cardápio" (`RF-ALI-ALIMENTO-019`), que o iPhone ainda não tem. É…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2030** (2026-12-25): **O alimento composto rende de 1 a 50 porções (rodada r30 do 02).** O cadastro pelos ingredientes ganha "Rende (porções)", com 1 como padrão; a porção é a soma dos ingredientes dividida por esse número, e a panela inteira deixa de ser a única medida. Mudar o número num alimento que já existe não mexe no diário já fe…
- **DEC-2220** (2026-12-26): **O ingrediente se escolhe também pelo código de barras (rodada r31 do 02).** "Escolha o ingrediente", na receita e no alimento por ingredientes, ganha "Código de barras" ao lado da busca por nome: nos apps abre a câmera, com a opção de digitar o código; no web só se digita (ADR-0048, DEC-741). Código encontrado abr…
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-017` | **Por onde se abre a lista:** o ícone "Lista de compras" fica no topo das quatro seções da Alimentação (Diário, Cardápio, Receitas e Alimentos), à direita do título e antes de "Mais ações", em todos os tamanhos de tela e para todo membro com conta. No Diário de outro membro, o ícone abre a mesma lista, que é da família. Continua visível com a seção vazia, carregando ou sem conexão. As telas internas (as que têm "Voltar") não mostram o ícone. "Voltar" na lista leva à seção de onde a pessoa veio; aberta por um link direto, leva ao Cardápio. "Ver lista", ao aprovar o cardápio, continua igual. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-004](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-006](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0032](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ícone nas quatro seções | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras008Test.kt` |
| C02 Abrir a lista pelo Diário | cobre | Mockado, E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras008Test.kt` |
| C03 Voltar para a seção de origem | cobre | Mockado, E2E | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras008Test.kt` |
| C04 Tela interna não mostra o ícone | cobre | Mockado | `codigo/apps/app-android/feature/lista-de-compras/src/test/kotlin/com/myfamilypal/feature/lista-de-compras/RfAliCompras008Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-008] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-008 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-008.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-008 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-008` | `0a97786360c29fcd` |
| Cenário | `Abrir a lista pelo Diário` | `f3dac5ce1f24d92b` |
| Cenário | `Tela interna não mostra o ícone` | `9fb046cfc008bc1a` |
| Cenário | `Voltar para a seção de origem` | `88cc5a8482eb4383` |
| Cenário | `Ícone nas quatro seções` | `999262b0c571b0fe` |
| RN | `RN-ALI-COMPRAS-017` | `95efd74e06e5a164` |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` |
| Tela | `alimentacao/Alimentos` | `c19856513fe42a7e` |
| Tela | `alimentacao/Cardapio` | `9e32d06fb86a3b6a` |
| Tela | `alimentacao/Diario` | `bb82bdd42311bb7b` |
| Tela | `alimentacao/ListaDeCompras` | `1b6838ef344da547` |
| Tela | `alimentacao/Receitas` | `6a711ca85ccc4005` |
| Componente | `Accordion` | `ceea928c8d42482f` |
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
| Componente | `EnergySummary` | `78a26a322201cfa5` |
| Componente | `Fab` | `721c3d9673ee8979` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `MealCard` | `9641d3c1801d0c47` |
| Componente | `MealLog` | `576660c6f405db86` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `SetupGuide` | `90d8ae17502a4a3c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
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
| 2026-12-26 | criada | gerada a partir do RF aprovado |
| 2026-12-26 | status a fazer → implementada |  |
