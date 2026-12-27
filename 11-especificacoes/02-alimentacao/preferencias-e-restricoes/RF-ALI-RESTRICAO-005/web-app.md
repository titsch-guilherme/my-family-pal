---
id: ESP-RF-ALI-RESTRICAO-005-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-RESTRICAO-005
componente: web-app
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [web-app]
base: 4e3e001e8aa9c5be
atualizado: 2026-12-25
---

# RF-ALI-RESTRICAO-005 · web-app — Avisos de restrição no alimento, na receita e no diário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RESTRICAO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-005--avisos-de-restrição-no-alimento-na-receita-e-no-diário) · capacidade `preferencias-e-restricoes` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro, quero ver o aviso quando um alimento tem algo que eu não posso comer, para decidir antes de usar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AdicionarAlimento, Diario, Receitas |
| Componentes do design system em `3-aprovado` | ✅ | 27 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-registrar-no-diario, 02-planejar-a-semana |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-foods` (remote) em `codigo/apps/web-app/modules/foods/` (já existe na fundação).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetDietaryRestrictions` | consulta (`GET`); respeita a consistência eventual | [GetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) | `busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas` | compact, medium, expanded, large | [AdicionarAlimento.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/AdicionarAlimento.dc.html) | 3-aprovado |
| [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) | `hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `removido`, `registrarPlanejado`, `trocarItem`, `comiPlanejado`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio` | compact, medium, expanded, large | [Diario.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Diario/Diario.dc.html) | 3-aprovado |
| [Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) | `lista`, `vazio`, `catalogoBase`, `detalheBase`, `detalhe`, `detalheFlexivel`, `acoes`, `criar`, `ingrediente`, `ingredienteFlexivel`, `editar`, `excluir`, `excluida` | compact, medium, expanded, large | [Receitas.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/Receitas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| AdicionarAlimento | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| AdicionarAlimento | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | expanded | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| AdicionarAlimento | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Diario | compact | TabBar (inferior) (3 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Diario | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| Diario | expanded | NavigationRail (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Diario | large | rail expandido (gaveta) (2 estado(s) diferem) | 2 (lado a lado) | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | compact | sem navegação (4 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Receitas | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | expanded | NavigationRail (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | large | rail expandido (gaveta) (4 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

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
| EnergySummary | [EnergySummary/web-app.md](../../../00-design-system/EnergySummary/web-app.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/web-app.md](../../../00-design-system/EnergySummaryCompact/web-app.md) | 3-aprovado |
| Fab | [Fab/web-app.md](../../../00-design-system/Fab/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| FoodItem | [FoodItem/web-app.md](../../../00-design-system/FoodItem/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| MacroSplit | [MacroSplit/web-app.md](../../../00-design-system/MacroSplit/web-app.md) | 3-aprovado |
| MealLog | [MealLog/web-app.md](../../../00-design-system/MealLog/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/web-app.md](../../../00-design-system/NutritionFacts/web-app.md) | 3-aprovado |
| ProgressBar | [ProgressBar/web-app.md](../../../00-design-system/ProgressBar/web-app.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/web-app.md](../../../00-design-system/ScannerFrame/web-app.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/web-app.md](../../../00-design-system/SegmentedControl/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| Snackbar | [Snackbar/web-app.md](../../../00-design-system/Snackbar/web-app.md) | 3-aprovado |
| TabBar | [TabBar/web-app.md](../../../00-design-system/TabBar/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `ActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `Avatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `Banner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `text` | `Button` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `Chip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `Dialog` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `EmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | — | `EnergySummaryCompact` | ✓ |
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
| AdicionarAlimento | `mfp-snackbar` | — | `Snackbar` | ✓ |
| AdicionarAlimento | `mfp-tab-bar` | — | `TabBar` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `Tabs` | falta |
| AdicionarAlimento | `mfp-top-bar` | `large` | `TopBar` | ✓ |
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
| Receitas | `mfp-segmented` | — | `Segmented` | falta |
| Receitas | `mfp-sheet` | `contained` | `Sheet` | ✓ |
| Receitas | `mfp-snackbar` | — | `Snackbar` | ✓ |
| Receitas | `mfp-tab-bar` | — | `TabBar` | ✓ |
| Receitas | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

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
| `adicionar-alimento-receita` | AdicionarAlimento `receita` | compact, medium, expanded, large | — |
| `adicionar-alimento-aviso` | AdicionarAlimento `aviso` | compact, medium, expanded, large | — |
| `alimentos-detalhe-sem-alergenos` | Alimentos `detalheSemAlergenos` | compact, medium, expanded, large | — |
| `diario-lia` | Diario `lia` | compact, medium, expanded, large | — |
| `receitas-lista` | Receitas `lista` | compact, medium, expanded, large | — |

**Fluxos:** [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md), [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md).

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
- **DEC-332** (2026-12-14): **Receitas no Android sem a captura `large`.** O Android de Receitas captura `compact`, `medium` e `expanded`, claro e escuro (54 capturas), como os módulos 01 e 03, que também não têm `large` no Android. No `large` a gaveta do design system (`MfpNavigationSuite`) tem 360 dp e não tem o cabeçalho "My Family Pal" do…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-336** (2026-12-14): **Alimentação visível em dev, mesmo parcial.** A pedido do responsável, para validar Receitas. O web-app de dev volta a publicar foods, recipes e menu (a DEC-330 os escondia em dev e prod). Prod segue escondido até cada capacidade passar no seu G0. Os três módulos saem juntos porque Receitas leva ao diário e ao cada…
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
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-745** (2026-12-18): **Meta sugerida: o caso "Meta manual" do web fica para o PR do web.** Estende a DEC-070 só ao caso `RF-ALI-MACRO-012` C02 no `web-app`: o PR do serviço muda os contratos da meta sugerida, o portão conta o web como afetado e cobraria a captura do caso, que chega no PR do web (branch `claude/meta-sugerida-web-u09xzi`,…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-901** (2026-12-20): **ADR-0078 nos apps: a saúde começa pelo fim do treino, a alimentação pelo diário.** Na saúde, web, Android e iPhone trocam primeiro a janela de 30 s do fim do treino (sessão salva ou descartada, treino em andamento, treino e plano atualizados) pela leitura até a versão; as outras telas da saúde passam depois, uma d…
- **DEC-931** (2026-12-20): **O PR 392 entra com o portão bloqueado só pela suíte E2E do 03 no web.** A jornada 12 do 03, e também a 01 do 00, falham contra dev com "Não foi possível carregar os membros" logo depois de aceitar um convite. A correção desse defeito está no próprio PR, no gateway da família, e o E2E roda contra o que está publica…
- **DEC-932** (2026-12-20): **O PR 396 entra com o portão bloqueado só pela jornada 12 do 03 no web.** O PR corrige o que a jornada acusa depois do aceite do convite (a tela relê o contexto da conta antes de ir ao Início), e o E2E roda contra o que está publicado, então a jornada só passa depois do merge e do deploy-dev. A exceção vale só para…
- **DEC-1200** (2026-12-24): (Faixa DEC-1200 a DEC-1219 da implementação do backoffice.) **O painel do backoffice em dev fica em `admin.dev.my-family-pal.com`, num app próprio do Amplify Hosting, até o CloudFront ser liberado.** É a mesma ponte da landing e do `web-app`, com a API de gestão na mesma origem (`/api`), CSP que só fala com o pool d…
- **DEC-1258** (2026-12-24): **A suíte `web-app/calendar` fica N/A no portão das cinco PRs do web de tarefas (`DEC-1257`).** A pasta do calendário só tem o arquivo de textos gerado, sem pacote nem teste. A suíte volta a ser cobrada na primeira PR do calendário no web, que traz o pacote e os testes. Todas as outras suítes continuam valendo. Dona…
- **DEC-1375** (2026-12-24): **O registro guarda só os módulos vistos, também quando a primeira apresentação é interrompida.** A `RN-ONB-REGISTRO-001` e a `RN-ONB-NOVIDADE-002` valem como aprovadas. O registro não distingue quem parou no meio de quem recebeu um módulo novo, então, ao reabrir, os módulos que faltaram aparecem com a etiqueta "Nov…
- **DEC-1410** (2026-12-24): **Cada módulo decide sozinho se o dado sensível está revelado.** Alimentação e saúde guardam uma cópia da revelação, por membro e operador, que expira junto com os 30 minutos; sem ela, a consulta nem lê o dado. A tela só consulta a saúde depois da revelação e tenta de novo por até 15 segundos enquanto a cópia chega.… _(vigente, a revisar pelo responsável)_
- **DEC-1464** (2026-12-24): **A aprovação de uma ação do MCP fica na própria confirmação da API de gestão, e exige passkey usada depois do pedido.** A prévia de uma ação que pede passkey guarda, por 5 minutos, o cliente, o alvo, o efeito e o motivo; `AdminApproveActionRequest` marca essa confirmação, e só ela, como aprovada. Um login anterior…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1522** (2026-12-24): **No web, a escolha entre "Tirar foto" e "Escolher da galeria" aparece no celular e no tablet; no computador, o botão abre direto a escolha de arquivo.** O navegador do computador não abre a câmera por essa via: os dois itens fariam a mesma coisa. O teste é o tipo de ponteiro (`pointer: coarse`)
- **DEC-1542** (2026-12-24): **O PR 572 entra com a suíte E2E do assistente no web sem execução.** A jornada `04-assistente-ia/02-cartoes-de-visualizacao` cobre C05, C06 e C07 do RF-IA-CONVERSA-016 e precisa do modelo real, que a AWS ainda bloqueia na conta de dev. A exceção vale só para essa jornada e só para este PR: qualquer outro bloqueio d…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1565** (2026-12-24): **O alimento do catálogo base que o gerador põe no cardápio entra com o nome no idioma do app.** Estende a DEC-347 ao `CMD-GenerateWeeklyMenu`, que passa a receber `locale` (opcional): sem ele, fica o nome do USDA. A lista de compras copia o nome do cardápio, então segue junto; trocar ou duplicar uma refeição mantém… _(vigente; a revisar pelo Guilherme)_
- **DEC-1676** (2026-12-24): **Escolhas de desenho das receitas do app, no serviço e no web.** (a) "Do app" é um filtro que liga e desliga ao lado das refeições: as refeições filtram as receitas do app; "Todas" e "Favoritas" voltam às da família. (b) Depois de "Adicionar à família", a pessoa continua na receita do app, e o botão vira "Ver na fa…
- **DEC-1677** (2026-12-24): **A família sem receitas chega às receitas do app pela tela vazia.** O estado `vazio` de Receitas ganha o botão "Ver receitas do app" ao lado de "Criar receita"
- **DEC-1691** (2026-12-24): **`ci-web-app` e `ci-servicos` rodam num job só cada**, no lugar de um job por pacote mais `changes`, `matrix complete` e `resultado`. Rodam os mesmos pacotes e as mesmas checagens, e o job se chama `resultado`. O motivo é a fila do GitHub: 522 jobs à espera em 2026-12-24, 207 deles do `ci-web-app`. A revisar pelo r…
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1951** (2026-12-25): **A meta sugerida aceita o gasto em repouso na mesma faixa do perfil de saúde: 500 a 10.000 kcal por dia.** O contrato `CalculateSuggestedMacroTargets.v1` aceitava 800 a 4.000, sem regra que pedisse isso, e a tela aceita e traz preenchido qualquer valor do perfil. Quem tinha 600 ou 5.000 kcal recebia erro com um val…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RESTRICAO-003` | Um alimento guarda os **alérgenos que contém** e as **dietas com que é compatível**, ambos do catálogo, e o estado "não informado" quando ninguém informou. Uma receita **herda** os alérgenos dos ingredientes e só é compatível com uma dieta se todos os ingredientes forem. Ingrediente "não informado" deixa a receita "parcialmente informada". |
| `RN-ALI-RESTRICAO-006` | **Avisos:** detalhe do alimento, detalhe da receita, troca de receita no cardápio e registro no diário avisam quando há conflito com as restrições do membro em foco (no cardápio: de qualquer membro da família). Avisos informam e nunca bloqueiam, exceto a pergunta de confirmação da troca manual. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Detalhe do alimento | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao-005.test.tsx` |
| C02 Receita | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao-005.test.tsx` |
| C03 Alimento sem informação | cobre | Screenshot, E2E | `codigo/apps/web-app/modules/foods/tests/rf-ali-restricao-005.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RESTRICAO-005] <título do cenário>`, para `grep -r RF-ALI-RESTRICAO-005 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RESTRICAO-005.md](../../../../06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RESTRICAO-005 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RESTRICAO-005` | `7c8223d094816b53` |
| Cenário | `Alimento sem informação` | `8b9c9ae1e1b8219e` |
| Cenário | `Detalhe do alimento` | `866fbd3642d94858` |
| Cenário | `Receita` | `5e7e63b011515a90` |
| RN | `RN-ALI-RESTRICAO-003` | `e32d3dc0a386967a` |
| RN | `RN-ALI-RESTRICAO-006` | `d853da11709ec804` |
| Contrato | `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` | `38ee4e6a564e0a3f` |
| Tela | `alimentacao/AdicionarAlimento` | `abb8ffcd6f04b711` |
| Tela | `alimentacao/Diario` | `430e9b6386d6096d` |
| Tela | `alimentacao/Receitas` | `e99fd27af1962b96` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `EnergySummary` | `78a26a322201cfa5` |
| Componente | `EnergySummaryCompact` | `b9fbf30b430c0ebe` |
| Componente | `Fab` | `721c3d9673ee8979` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `MealLog` | `576660c6f405db86` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/01-registrar-no-diario` | `c4a3e8c30653c7fc` |
| Fluxo | `alimentacao/02-planejar-a-semana` | `16f825fa588a75da` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Tela `alimentacao/AdicionarAlimento` (67ff5eca→c690642d); Tela `alimentacao/Diario` (17e9d37d→c656e297); Tela `alimentacao/Receitas` (40ee9cb1→ad599d63) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143) |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Tela `alimentacao/AdicionarAlimento` (c690642d→b75fabfb); Tela `alimentacao/Diario` (c656e297→2a95ceda); Tela `alimentacao/Receitas` (ad599d63→4d024142) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-18 | base alterada | Componente `Card` (b0220584→45548f54); Tela `alimentacao/AdicionarAlimento` (b75fabfb→20a8dae2); Tela `alimentacao/Diario` (2a95ceda→9ec41da8) |
| 2026-12-18 | base alterada | Tela `alimentacao/Diario` (9ec41da8→09765486) |
| 2026-12-18 | base alterada | Tela `alimentacao/Diario` (09765486→4f03bd4a) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Fluxo `alimentacao/01-registrar-no-diario` (13ded205→c4a3e8c3); Tela `alimentacao/AdicionarAlimento` (20a8dae2→e9bbd91c); Tela `alimentacao/Diario` (4f03bd4a→430e9b63); Tela `alimentacao/Receitas` (4d024142→8a15d005) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` (7f323bbd→38ee4e6a) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` (7f323bbd→38ee4e6a) |
| 2026-12-25 | base alterada | Tela `alimentacao/AdicionarAlimento` (e9bbd91c→abb8ffcd) |
| 2026-12-25 | base alterada | Tela `alimentacao/Receitas` (8a15d005→e99fd27a) |
| 2026-12-25 | status a atualizar → implementada |  |
