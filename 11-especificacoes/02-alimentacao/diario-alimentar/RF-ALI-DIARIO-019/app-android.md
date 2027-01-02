---
id: ESP-RF-ALI-DIARIO-019-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-DIARIO-019
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: 01ea779164f56792
atualizado: 2027-01-02
---

# RF-ALI-DIARIO-019 · app-android — Ajustar os ingredientes ao registrar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-019--ajustar-os-ingredientes-ao-registrar) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ajustar cada ingrediente flexível numa barra e tirar ou mudar qualquer outro ingrediente na hora de registrar, para o diário ter o que comi de verdade, mesmo quando faltou algo em casa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | AdicionarAlimento, Diario |
| Componentes do design system em `3-aprovado` | ✅ | 27 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-registrar-no-diario |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-61 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:foods` em `codigo/apps/app-android/feature/foods/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/foods/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogFood` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateDiaryEntry` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [AdicionarAlimento](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/README.md) | `busca`, `resultados`, `favoritos`, `escolhidos`, `descartar`, `registrado`, `cadastrar`, `semResultado`, `detalhe`, `detalheMarca`, `liquido`, `receita`, `receitaFlexivel`, `aviso`, `leitor`, `digitarCodigo`, `codigoInvalido`, `naoEncontrado`, `caloriasRapidas` | compact, medium, expanded, large | [AdicionarAlimento.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/AdicionarAlimento/AdicionarAlimento.dc.html) | 3-aprovado |
| [Diario](../../../../05-design/telas/3-aprovado/alimentacao/Diario/README.md) | `hoje`, `menuAdd`, `refeicao`, `itemAcoes`, `editar`, `removido`, `registrarPlanejado`, `trocarItem`, `comiPlanejado`, `registrarFlexivel`, `registrarOutros`, `registrarSemIngrediente`, `ingredientes`, `ingredientesSemUm`, `ingredientesAbertos`, `editarFlexivel`, `copiarRefeicao`, `copiado`, `ontem`, `futuro`, `acima`, `nutrientes`, `marina`, `lia`, `liaPropria`, `semConexao`, `maisAcoes`, `vazio` | compact, medium, expanded, large | [Diario.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Diario/Diario.dc.html) | 3-aprovado |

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

- AdicionarAlimento: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).
- Diario: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| EnergySummary | [EnergySummary/app-android.md](../../../00-design-system/EnergySummary/app-android.md) | 3-aprovado |
| EnergySummaryCompact | [EnergySummaryCompact/app-android.md](../../../00-design-system/EnergySummaryCompact/app-android.md) | 3-aprovado |
| Fab | [Fab/app-android.md](../../../00-design-system/Fab/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| FoodItem | [FoodItem/app-android.md](../../../00-design-system/FoodItem/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| MealLog | [MealLog/app-android.md](../../../00-design-system/MealLog/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-android.md](../../../00-design-system/NutritionFacts/app-android.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-android.md](../../../00-design-system/ProgressBar/app-android.md) | 3-aprovado |
| ScannerFrame | [ScannerFrame/app-android.md](../../../00-design-system/ScannerFrame/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Slider | [Slider/app-android.md](../../../00-design-system/Slider/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| AdicionarAlimento | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| AdicionarAlimento | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| AdicionarAlimento | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| AdicionarAlimento | `mfp-button` | `lg`, `outline`, `primary`, `sm`, `text` | `MfpButton` | ✓ |
| AdicionarAlimento | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| AdicionarAlimento | `mfp-chip` | — | `MfpChip` | ✓ |
| AdicionarAlimento | `mfp-dialog` | — | `MfpDialog` | ✓ |
| AdicionarAlimento | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| AdicionarAlimento | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
| AdicionarAlimento | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| AdicionarAlimento | `mfp-field` | `error`, `leading`, `unit` | `MfpField` | ✓ |
| AdicionarAlimento | `mfp-food-item` | `selected` | `MfpFoodItem` | ✓ |
| AdicionarAlimento | `mfp-icon-button` | `outline`, `tonal` | `MfpIconButton` | ✓ |
| AdicionarAlimento | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| AdicionarAlimento | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| AdicionarAlimento | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| AdicionarAlimento | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| AdicionarAlimento | `mfp-scanner` | — | `MfpScanner` | falta |
| AdicionarAlimento | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| AdicionarAlimento | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| AdicionarAlimento | `mfp-slider` | — | `MfpSlider` | ✓ |
| AdicionarAlimento | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| AdicionarAlimento | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| AdicionarAlimento | `mfp-tabs` | — | `MfpTabs` | ✓ |
| AdicionarAlimento | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Diario | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Diario | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Diario | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| Diario | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Diario | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Diario | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Diario | `mfp-chip` | — | `MfpChip` | ✓ |
| Diario | `mfp-energy-summary` | `over` | `MfpEnergySummary` | ✓ |
| Diario | `mfp-energy-summary-compact` | `over` | `MfpEnergySummaryCompact` | ✓ |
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
| Diario | `mfp-slider` | — | `MfpSlider` | ✓ |
| Diario | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Diario | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Diario | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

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
- Diario: `.sx-logsheet`: gap 12px · padding 0 16px 16px
- Diario: `.sx-logsheet .mfp-energy-summary-compact`: padding 8px 12px
- Diario: `.sx-bars`: gap 16px
- Diario: `.sx-oth`: gap 8px
- Diario: `.sx-oth__head`: gap 12px · min-height 48px · padding 4px 0 · border 0 · font 400 15px/1.35 "DM Sans"
- Diario: `.sx-oth__head > span`: gap 2px
- Diario: `.sx-oth__head svg`: width 20px · height 20px
- Diario: `.sx-oth__head:focus-visible`: border-radius 8px
- Diario: `.sx-oth__list`: margin 0 · padding 0
- Diario: `.sx-oth__list li`: gap 12px · min-height 52px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `adicionar-alimento-receita-flexivel` | AdicionarAlimento `receitaFlexivel` | compact | — |
| `diario-registrar-planejado` | Diario `registrarPlanejado` | compact | — |
| `diario-registrar-flexivel` | Diario `registrarFlexivel` | compact | — |
| `diario-registrar-outros` | Diario `registrarOutros` | compact | — |
| `diario-registrar-sem-ingrediente` | Diario `registrarSemIngrediente` | compact | — |
| `diario-ingredientes-sem-um` | Diario `ingredientesSemUm` | compact | — |
| `diario-editar-flexivel` | Diario `editarFlexivel` | compact | — |

**Fluxos:** [01-registrar-no-diario](../../../../05-design/fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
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
- **DEC-740** (2026-12-18): (Faixa DEC-740 a DEC-759 da thread de alimentação.) **Protótipos do 02 ajustados no lugar da exceção do portão (r16).** Palavras dele: "Vamos ajustar os protótipo e os screenshots" e "r16 aprovado". Quatro escolhas: (1) o detalhe do alimento (Alimentos e Adicionar alimento) mostra o aviso de restrição com o texto `n…
- **DEC-749** (2026-12-20): **No leitor de código de barras, a lanterna aparece só quando o ambiente está escuro, no iPhone e no Android, e o estado `leitor` do iPhone entra no portão por exceção de aderência.** O protótipo AdicionarAlimento mostra o botão "Lanterna" sempre que o leitor abre; o requisito (RF-ALI-DIARIO-004, cenário "Pouca luz"…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1710** (2026-12-24): (Faixa DEC-1710 a DEC-1719 dos produtos de marca.) **Produtos de marca do Open Food Facts, com a fonte à mostra.** Entram só os vendidos nos EUA com nome, código válido, calorias e macros. Aparecem na busca depois dos alimentos genéricos, e a marca escrita na busca traz os produtos dela primeiro. O nome fica como na…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. Por isso, o `ci-docs` fica vermelho só no passo…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2042** (2026-12-26): **As jornadas E2E do RF-SAU-EXECUCAO-017 no Android ficam adiadas até a conversa do assistente chegar ao Android.** Valem para C01, C02, C03 e C08. A única entrada da tela é "Abrir resumo", do assistente, e o app Android ainda não tem a conversa do módulo 04. A tela e os testes de tela saem no fechamento da Saúde
- **DEC-2230** (2026-12-26): **O ícone da lista de compras fica nas quatro seções da Alimentação (rodada r32 do 02).** Diário, Cardápio, Receitas e Alimentos mostram o ícone no topo, antes de "Mais ações", em todos os estados e tamanhos de tela. As telas internas não o mostram. "Voltar" na lista leva à seção de origem; por link direto, ao Cardá…
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2350** (2026-12-27): **As jornadas E2E do Android para a nota geral salva (RF-SAU-EXECUCAO-006 C02) e para o nome antigo do exercício na sessão salva (RF-SAU-EXERCICIO-004 C01) esperam a conversa do assistente chegar ao Android.** Os dois só aparecem no resumo do treino já salvo, que no Android só abre por "Abrir resumo", do assistente.…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2360** (2026-12-27): **O cardápio se monta passo a passo, e o diário mostra os ingredientes (rodadas r33 e r34 do 02).** A pessoa monta o cardápio dia a dia, com sugestões do app, a cobertura do dia à vista e "Copiar do dia anterior"; "Gerar cardápio" vira o atalho. O ingrediente flexível muda no lugar da porção, de metade ao triplo da…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…
- **DEC-2436** (2026-12-28): **Exceção ao portão só para o PR 989, que faz a troca de receita no Android sempre avisar da restrição alimentar.** Ele pode entrar com dois itens em aberto: (1) a captura `cardapio-gerar` do Android abaixo de 95%, só pelo botão "Montar passo a passo", que chega no PR do Montar o cardápio (`RF-ALI-CARDAPIO-016`), co…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-022` | **Ajustar os ingredientes ao registrar:** ao registrar uma receita ou refeição do cardápio com ingredientes flexíveis (`RN-ALI-RECEITA-014`), cada flexível tem uma barra compacta, no próprio registro, sem abrir outra tela. A barra vai de **0 a 3 vezes** a quantidade da receita para a porção escolhida, em passos de 5 g ou 5 mL, ou 0,25 unidade, com uma marca na quantidade da receita. Tocar no valor permite digitar. **Ponto de partida:** no "Comi o planejado", a quantidade do membro no cardápio (`RN-ALI-CARDAPIO-018`); numa receita, a da receita. Os **outros ingredientes** também podem mudar (`ALI-P-61`): "Outros ingredientes" (ou "Ingredientes", quando nenhum é flexível), fechado por padrão para o registro continuar rápido, abre a lista de todos os que não são flexíveis, cada um marcado e com a quantidade num campo. **Desmarcar** tira o ingrediente do registro ("não usei hoje"); mudar o número registra a quantidade que a pessoa usou. Vale para receita, refeição do cardápio e alimento composto. Com algo mudado, a linha fechada diz o que mudou ("Sem creme de leite") e "Voltar à receita" desfaz. Mudar a **porção** multiplica todos os ingredientes, inclusive os já ajustados; o que foi tirado continua fora. Pelo menos um ingrediente fica: sem nenhum, a pessoa desmarca o prato. As calorias do prato e o "Restam" do dia mudam enquanto a pessoa arrasta. Zero tira o ingrediente do registro. O ajuste vale **só para aquele registro**: não muda o cardápio, a receita, a lista de compras nem o que os outros comeram. Alterar um registro que já tem ingredientes mostra as mesmas barras e a mesma lista, com o que foi tirado desmarcado, para poder voltar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Comi o planejado, com ajuste | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C02 Registrar uma receita com flexíveis | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C03 Mudar a porção depois do ajuste | provável N/A | Unitário, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C04 Não comeu o ingrediente | provável N/A | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C05 Receita sem flexíveis | cobre | Screenshot | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C06 Alterar depois de registrar | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C07 O ajuste é só meu | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C08 Registro rápido | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C09 Tirar um ingrediente que não usei | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C10 Mudar a quantidade de um ingrediente não flexível | provável N/A | Unitário, Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C11 Tirar um ingrediente do alimento composto | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C12 Pôr de volta ao alterar | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |
| C13 Tirar todos os ingredientes | provável N/A | Unitário | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliDiario019Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-019] <título do cenário>`, para `grep -r RF-ALI-DIARIO-019 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-019.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-019.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-019 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-019` | `b7e67c5cf5120d1f` |
| Cenário | `Alterar depois de registrar` | `80841703cb13604f` |
| Cenário | `Comi o planejado, com ajuste` | `46a55988243256b5` |
| Cenário | `Mudar a porção depois do ajuste` | `9ac52c20bdb95df1` |
| Cenário | `Mudar a quantidade de um ingrediente não flexível` | `558a1e9d4b85e2c3` |
| Cenário | `Não comeu o ingrediente` | `fc262783c33223e5` |
| Cenário | `O ajuste é só meu` | `be70a6f51c2cbf71` |
| Cenário | `Pôr de volta ao alterar` | `5ba54a9d8790068a` |
| Cenário | `Receita sem flexíveis` | `600ae6f74870ca3f` |
| Cenário | `Registrar uma receita com flexíveis` | `b02e5fafca75b7be` |
| Cenário | `Registro rápido` | `16516566d0f64be5` |
| Cenário | `Tirar todos os ingredientes` | `358501b869f72957` |
| Cenário | `Tirar um ingrediente do alimento composto` | `885b77f1984bb9dc` |
| Cenário | `Tirar um ingrediente que não usei` | `764c51a83ef2ce10` |
| RN | `RN-ALI-DIARIO-022` | `84bcf6d523db66aa` |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `415ce96b3b801c8b` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `6464318303d48be8` |
| Tela | `alimentacao/AdicionarAlimento` | `216634d5e7230575` |
| Tela | `alimentacao/Diario` | `9decb56a4fdb4ef8` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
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
| Componente | `MealLog` | `79c4e265749b3e59` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
| Componente | `ScannerFrame` | `b9f5c2dcf93fe1d5` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Slider` | `6680928fe2752492` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/01-registrar-no-diario` | `124c8cb5f13e2c85` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-27 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogFood.v1.json` (3cbc3a0d→ddd1516d); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (48ccb430→415ce96b); Contrato `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` (c17dafe5→64643183); Tela `alimentacao/AdicionarAlimento` (01ad1d85→216634d5); Tela `alimentacao/Diario` (ee4b1fd8→9decb56a) |
| 2026-12-28 | status a fazer → em implementação |  |
| 2027-01-02 | status em implementação → implementada |  |
