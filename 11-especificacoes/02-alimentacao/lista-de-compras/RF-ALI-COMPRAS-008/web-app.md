---
id: ESP-RF-ALI-COMPRAS-008-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-COMPRAS-008
componente: web-app
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [web-app]
base: 0ccc7999f59668d1
atualizado: 2026-12-26
---

# RF-ALI-COMPRAS-008 · web-app — Abrir a lista de qualquer seção da Alimentação

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-008](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-008--abrir-a-lista-de-qualquer-seção-da-alimentação) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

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

- **Módulo:** `@mfp/web-app-lista-de-compras` (remote) em `codigo/apps/web-app/modules/lista-de-compras/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetShoppingList` | consulta (`GET`); respeita a consistência eventual | [GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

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
| Accordion | [Accordion/web-app.md](../../../00-design-system/Accordion/web-app.md) | 3-aprovado |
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
| EnergySummary | [EnergySummary/web-app.md](../../../00-design-system/EnergySummary/web-app.md) | 3-aprovado |
| Fab | [Fab/web-app.md](../../../00-design-system/Fab/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| FoodItem | [FoodItem/web-app.md](../../../00-design-system/FoodItem/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MacroSplit | [MacroSplit/web-app.md](../../../00-design-system/MacroSplit/web-app.md) | 3-aprovado |
| MealCard | [MealCard/web-app.md](../../../00-design-system/MealCard/web-app.md) | 3-aprovado |
| MealLog | [MealLog/web-app.md](../../../00-design-system/MealLog/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/web-app.md](../../../00-design-system/NutritionFacts/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/web-app.md](../../../00-design-system/ScannerFrame/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| SetupGuide | [SetupGuide/web-app.md](../../../00-design-system/SetupGuide/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Skeleton | [Skeleton/web-app.md](../../../00-design-system/Skeleton/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Alimentos | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Alimentos | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| Alimentos | `mfp-badge` | `success`, `warning` | `Badge` | ✓ |
| Alimentos | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Alimentos | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| Alimentos | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Alimentos | `mfp-chip` | — | `Chip` | ✓ |
| Alimentos | `mfp-dialog` | — | `Dialog` | ✓ |
| Alimentos | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Alimentos | `mfp-fab` | `floating` | `Fab` | ✓ |
| Alimentos | `mfp-field` | `error`, `leading`, `unit` | `Field` | ✓ |
| Alimentos | `mfp-food-item` | — | `FoodItem` | ✓ |
| Alimentos | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Alimentos | `mfp-list-item` | `interactive`, `selected` | `ListItem` | ✓ |
| Alimentos | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| Alimentos | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Alimentos | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| Alimentos | `mfp-scanner` | — | `Scanner` | falta |
| Alimentos | `mfp-segmented` | — | `Segmented` | falta |
| Alimentos | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Alimentos | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Alimentos | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Alimentos | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Cardapio | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Cardapio | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `Avatar` | ✓ |
| Cardapio | `mfp-badge` | `success` | `Badge` | ✓ |
| Cardapio | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Cardapio | `mfp-banner-stack` | `collapsed`, `expanded` | `BannerStack` | ✓ |
| Cardapio | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| Cardapio | `mfp-card` | — | `Card` | ✓ |
| Cardapio | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Cardapio | `mfp-chip` | — | `Chip` | ✓ |
| Cardapio | `mfp-dialog` | — | `Dialog` | ✓ |
| Cardapio | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Cardapio | `mfp-fab` | `floating` | `Fab` | ✓ |
| Cardapio | `mfp-field` | — | `Field` | ✓ |
| Cardapio | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Cardapio | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| Cardapio | `mfp-macro-bar` | — | `MacroBar` | ✓ |
| Cardapio | `mfp-meal-card` | — | `MealCard` | ✓ |
| Cardapio | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Cardapio | `mfp-progress` | `indeterminate` | `ProgressBar` | ✓ |
| Cardapio | `mfp-progress-label` | — | `ProgressLabel` | falta |
| Cardapio | `mfp-segmented` | — | `Segmented` | falta |
| Cardapio | `mfp-setup-guide` | — | `SetupGuide` | ✓ |
| Cardapio | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Cardapio | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Cardapio | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Cardapio | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Diario | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Diario | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| Diario | `mfp-badge` | `success` | `Badge` | ✓ |
| Diario | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Diario | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `Button` | ✓ |
| Diario | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Diario | `mfp-chip` | — | `Chip` | ✓ |
| Diario | `mfp-energy-summary` | `over` | `EnergySummary` | ✓ |
| Diario | `mfp-fab` | `floating` | `Fab` | ✓ |
| Diario | `mfp-field` | — | `Field` | ✓ |
| Diario | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Diario | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| Diario | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| Diario | `mfp-meal-log` | — | `MealLog` | ✓ |
| Diario | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Diario | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| Diario | `mfp-progress` | — | `ProgressBar` | ✓ |
| Diario | `mfp-segmented` | — | `Segmented` | falta |
| Diario | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Diario | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Diario | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Diario | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| ListaDeCompras | `mfp-accordion` | — | `Accordion` | ✓ |
| ListaDeCompras | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| ListaDeCompras | `mfp-banner` | `warning` | `Banner` | ✓ |
| ListaDeCompras | `mfp-button` | `outline`, `primary`, `text` | `Button` | ✓ |
| ListaDeCompras | `mfp-checkbox` | — | `Checkbox` | ✓ |
| ListaDeCompras | `mfp-empty-state` | — | `EmptyState` | ✓ |
| ListaDeCompras | `mfp-field` | — | `Field` | ✓ |
| ListaDeCompras | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| ListaDeCompras | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| ListaDeCompras | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| ListaDeCompras | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| ListaDeCompras | `mfp-skeleton` | — | `Skeleton` | ✓ |
| ListaDeCompras | `mfp-snackbar` | — | `Snackbar` | ✓ |
| ListaDeCompras | `mfp-tab-bar` | — | `TabBar` | ✓ |
| ListaDeCompras | `mfp-top-bar` | `large` | `TopBar` | ✓ |
| Receitas | `mfp-action-dock` | — | `ActionDock` | ✓ |
| Receitas | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| Receitas | `mfp-badge` | `info`, `success`, `warning` | `Badge` | ✓ |
| Receitas | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| Receitas | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `Button` | ✓ |
| Receitas | `mfp-card` | — | `Card` | ✓ |
| Receitas | `mfp-checkbox` | — | `Checkbox` | ✓ |
| Receitas | `mfp-chip` | — | `Chip` | ✓ |
| Receitas | `mfp-dialog` | — | `Dialog` | ✓ |
| Receitas | `mfp-empty-state` | — | `EmptyState` | ✓ |
| Receitas | `mfp-fab` | `floating` | `Fab` | ✓ |
| Receitas | `mfp-field` | `leading`, `unit` | `Field` | ✓ |
| Receitas | `mfp-food-item` | — | `FoodItem` | ✓ |
| Receitas | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| Receitas | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| Receitas | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| Receitas | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| Receitas | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| Receitas | `mfp-scanner` | — | `Scanner` | falta |
| Receitas | `mfp-segmented` | — | `Segmented` | falta |
| Receitas | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Receitas | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Receitas | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Receitas | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `alimentos-lista` | Alimentos `lista` | compact, medium, expanded, large | — |
| `cardapio-semana` | Cardapio `semana` | compact, medium, expanded, large | — |
| `diario-hoje` | Diario `hoje` | compact, medium, expanded, large | — |
| `receitas-lista` | Receitas `lista` | compact, medium, expanded, large | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-071** (2026-12-13): **Implementação do catálogo de alimentos (módulo 02).** (1) A seção Alimentos abre com a lista do catálogo sem texto de busca (tela `Alimentos: lista`), mas o `QRY-SearchFoods` exigia texto: o parâmetro `text` passa a ser opcional; sem ele a consulta lista o catálogo (família primeiro, depois o base, com o filtro de… _(vigente; voltou do arquivo em 2026-12-16, sem os adiamentos (DEC-475))_
- **DEC-115** (2026-12-13): **Avisos de restrição no detalhe do alimento e "Alérgenos não informados".** O detalhe do alimento (base e família) mostra, para cada alérgeno do alimento que o usuário evita, o aviso "Contém leite: atenção à intolerância à lactose de Guilherme" (RF-ALI-RESTRICAO-005 C01), com a restrição do próprio usuário; quando… _(vigente; confirmada pelo responsável em 2026-12-13 21:51 UTC (thread do projeto, "De acordo com as decisões"))_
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
- **DEC-332** (2026-12-14): **Receitas no Android sem a captura `large`.** O Android de Receitas captura `compact`, `medium` e `expanded`, claro e escuro (54 capturas), como os módulos 01 e 03, que também não têm `large` no Android. No `large` a gaveta do design system (`MfpNavigationSuite`) tem 360 dp e não tem o cabeçalho "My Family Pal" do…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-336** (2026-12-14): **Alimentação visível em dev, mesmo parcial.** A pedido do responsável, para validar Receitas. O web-app de dev volta a publicar foods, recipes e menu (a DEC-330 os escondia em dev e prod). Prod segue escondido até cada capacidade passar no seu G0. Os três módulos saem juntos porque Receitas leva ao diário e ao cada…
- **DEC-347** (2026-12-18): **O que se grava de um item do catálogo base leva o nome no idioma do app** (segue a DEC-346). O registro no diário (`CMD-LogFood`), o ingrediente de receita (`CMD-CreateRecipe` e `CMD-UpdateRecipe`) e a cópia no catálogo da família (`CMD-AddFoodToFamilyCatalog`) recebem `locale` (pt-BR ou en-US) e congelam o nome d… _(vigente; tomada por Claude na ausência do responsável e aprovada pelo Guilherme em 2026-12-19 13:05 UTC ("Dec347 aprovada", mensagem cmsg_01BhvHafZXCXoX3zaoHyXggy2Q1ki522TUY93Em7pxoFJJ do projeto))_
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
- **DEC-520** (2026-12-14): (Faixa DEC-520 a DEC-599 para o primeiro round de melhorias, repartida entre as threads do round.) **Primeiro round de melhorias em lotes pequenos, com os releases seguindo.** Pedido do responsável no project chat: os itens `BL-APP-DADOS-01`, `-02`, `BL-IDF-PERFIL-01`, `BL-IDF-UNIDADES-01` e 25 itens novos (telas de…
- **DEC-521** (2026-12-14): **Receitas da planilha do responsável entram só com ingredientes e quantidades.** A planilha "Catálogo e Planejamento Mensal PF" (10 abas, cerca de 51 receitas de Panelinha e Natasha's Kitchen) é de terceiros. Palavras do responsável: "deixe o link da receita original como dado interno para referencia futura, use ap…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-644** (2026-12-17): **Aviso ao sair do treino no web com algo ainda sendo salvo.** Cada mudança da sessão aparece na tela na hora e vai ao serviço depois, em fila, e nada da sessão fica no navegador (cr01 SAU-007). Fechar ou recarregar a aba nesse intervalo perdia o que ainda estava na fila. Enquanto houver mudança a caminho, o navegad…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-741** (2026-12-18): **Leitor de código de barras no web: digitar o código.** O web entra nos casos "Código digitado" e "Código inválido" do `RF-ALI-ALIMENTO-002`, "Código desconhecido" do `RF-ALI-ALIMENTO-008` e "Digitar o código" e "Produto não encontrado" do `RF-ALI-DIARIO-004` (camadas Mockado, Screenshot e E2E). Sem câmera no naveg…
- **DEC-742** (2026-12-18): **Busca do Adicionar alimento: favoritos do membro primeiro.** Em cada grupo da busca (da família e catálogo base), os favoritos do membro do diário vêm antes; o resto segue a ordem do serviço, por nome. Vale onde há um membro (Adicionar alimento); a seção Alimentos, que é da família, continua por nome. A reordenaçã…
- **DEC-747** (2026-12-20): **Detalhe de alimento do catálogo base no web largo: exceção renovada para o protótipo da r19.** A captura `web-alimentos-detalhe-base-large.png` tinha a exceção DEC-071, que caiu porque o protótipo Alimentos mudou na r19 (alimento composto e refeições do cardápio) e o web ainda não tem o código da r19. A nota é 94,…
- **DEC-752** (2026-12-23): **Capturas do iPhone que desenham recursos ainda não implementados entram no PR 402 por exceção de aderência.** O protótipo aprovado da Meta nutricional mostra a linha "Alimentos do dia a dia" (ALI-06) nos estados `ver` e `remover`, e o de Alimentos mostra o painel "No cardápio" no detalhe (RF-ALI-ALIMENTO-019) e a…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-1187** (2026-12-24): **Os textos do "No cardápio" no web: o aviso "Refeições do cardápio salvas." fica, e a frase de ajuda perde o artigo antes do nome do alimento** ("O cardápio pode sugerir {name} nas refeições marcadas"), porque o artigo fixo errava com nomes femininos. Confirmado pelo Guilherme em 2026-12-24
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1220** (2026-12-23): (Faixa DEC-1220 a DEC-1239 da lista de compras.) **Lista de compras automática, simples como uma nota de lista.** Os ingredientes entram sozinhos quando o cardápio da semana é aprovado. Todo membro com conta, inclusive o dependente, edita a lista. Marcar exige conexão, como no resto do app. Os alimentos do dia a dia…
- **DEC-1257** (2026-12-24): **O web do módulo 08 entra em 5 PRs, e as capturas das telas de Tarefas ficam para o último:** (1) quadro, semana, filtro e busca; (2) formulários, editar e excluir; (3) caixa; (4) estrelas; (5) hábitos e cronômetro. Até o último, o módulo fica escondido em dev e prod (`hiddenModules`), e o portão de código dos PRs…
- **DEC-1258** (2026-12-24): **A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`).** A pasta do calendário só tem o arquivo de textos gerado, sem pacote nem teste. A suíte volta a ser cobrada na primeira PR do calendário no web, que traz o pacote e os testes. Todas as outras suítes continuam valendo. Dona…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.…
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1542** (2026-12-24): **O PR 572 entra com a suíte E2E do assistente no web sem execução.** A jornada `04-assistente-ia/02-cartoes-de-visualizacao` cobre C05, C06 e C07 do RF-IA-CONVERSA-016 e precisa do modelo real, que a AWS ainda bloqueia na conta de dev. A exceção vale só para essa jornada e só para este PR: qualquer outro bloqueio d…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém…
- **DEC-1673** (2026-12-24): **Escolhas de desenho dos alimentos do dia a dia, no serviço e no web.** (a) A lista fica num registro por membro, com até 20 alimentos, cada um uma vez: marcar de novo troca a quantidade. (b) Os valores são os do alimento de hoje: corrigir o alimento muda a soma e o próximo cardápio; o alimento que a família exclui…
- **DEC-1674** (2026-12-24): **A linha "Alimentos do dia a dia" aparece também na meta de outro adulto e na meta sugerida que ficou antiga.** O protótipo `MetaNutricional` não a tinha nos estados `outroAdulto` e `antiga`; entra nos dois, no protótipo e no web, porque quem vê e altera a meta vê e altera a lista (`RN-ALI-MACRO-017`)
- **DEC-1675** (2026-12-24): **As três opções de "Como informar os valores" quebram o texto em duas linhas quando não cabem no celular.** Os rótulos continuam os mesmos, e só este seletor muda; o `SegmentedControl` do design system segue como é
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1677** (2026-12-24): **A família sem receitas chega às receitas do app pela tela vazia.** O estado `vazio` de Receitas ganha o botão "Ver receitas do app" ao lado de "Criar receita"
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`.
- **DEC-1698** (2026-12-24): **O `RF-INI-ATALHO-001` C03 (Início sem atalhos) fica sem captura no web só nas PRs 1 a 5 do web de tarefas (`DEC-1257`).** É dívida anterior do Início: a PR 1 só dá nome e ícone ao destino Tarefas nos atalhos. O caso já passa em teste de tela e na jornada E2E contra dev. Todos os outros itens do portão continuam va…
- **DEC-1699** (2026-12-24): **O PR 624 entra sem esperar outra CI, com dois conflitos juntados à mão.** A CI ficou toda verde em `d465bfcae`. Depois disso, os PRs 625 e 520 entraram e conflitaram em dois arquivos: `ci-web-app.yml`, que ficou igual ao da `main`, e a lista de exports do `ui-web`, que ficou com as duas linhas. Na junção passaram…
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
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
| C01 Ícone nas quatro seções | cobre | Mockado, Screenshot, E2E | `codigo/apps/web-app/modules/lista-de-compras/tests/rf-ali-compras-008.test.tsx` |
| C02 Abrir a lista pelo Diário | cobre | Mockado, E2E | `codigo/apps/web-app/modules/lista-de-compras/tests/rf-ali-compras-008.test.tsx` |
| C03 Voltar para a seção de origem | cobre | Mockado, E2E | `codigo/apps/web-app/modules/lista-de-compras/tests/rf-ali-compras-008.test.tsx` |
| C04 Tela interna não mostra o ícone | cobre | Mockado | `codigo/apps/web-app/modules/lista-de-compras/tests/rf-ali-compras-008.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-008] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-008 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-008.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-008 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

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
