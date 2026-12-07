---
id: DS-COMP-SEGMENTEDCONTROL
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial/Cardapio.dc.html, 05-design/prototipos/0-prototipo-inicial/Objetivo.dc.html]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# SegmentedControl (e Tabs)

Escolha entre **2 a 4 opções irmãs** com rótulos curtos, todas visíveis: subpáginas de um destino (Cardápio | Receitas | Alimentos) ou um filtro de escolha única (Peso | Cintura | Massa magra). A variante **Tabs** (`mfp-tabs`) cobre mais opções ou rótulos longos, com rolagem horizontal.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Quando usar

| Situação | Componente |
|---|---|
| 2 a 4 vistas irmãs do mesmo destino, rótulos de 1 a 2 palavras | `mfp-segmented` com links (`aria-current="page"`) |
| Filtro de **uma** opção sobre o mesmo conteúdo (objetivo exibido, período) | `mfp-segmented` com botões (`aria-pressed`) |
| 5 ou mais opções, rótulos longos ou lista que rola (dias da semana, categorias) | `mfp-tabs` (`role="tablist"`) |
| Filtros que se **combinam** (sem peixe + rápido) | [Chip](../Chip/README.md), não SegmentedControl |
| Destinos principais do app | [TabBar](../TabBar/README.md) / [NavigationRail](../NavigationRail/README.md) |

## Anatomia

```
( ( Cardápio ) Receitas   Alimentos )     ← trilha bg-subtle em pílula, padding 4 px
    └ segmento selecionado: action-secondary-bg / -fg, peso 700

 Segunda   Terça   Quarta   Quinta  …     ← mfp-tabs
           ─────                         ← indicador 3 px action-primary-bg
───────────────────────────────────────  ← border-default
```

1. **Trilha** `mfp-segmented`: `bg-subtle`, `radius-full`; ocupa a largura (ou `--inline`, largura do conteúdo).
2. **Segmento** `__item`: altura 40 px (`size-control-sm`) com área de toque estendida a 48 px; 14 px 500; selecionado em abeto claro (é uma escolha do usuário, logo cor de ação).
3. **Tabs** `mfp-tabs` > `__tab`: 48 px, sublinhado de 3 px no selecionado.

## Variantes

| Variante | Classe / atributo | Uso |
|---|---|---|
| Navegação | `<nav>` + `<a class="mfp-segmented__item" aria-current="page">` | Subpáginas: cada segmento tem URL própria (web) ou rota (nativo) |
| Filtro único | `role="group"` + `<button aria-pressed>` (ou `role="radiogroup"` + `aria-checked`) | Troca o conteúdo na mesma tela |
| Em linha | `mfp-segmented--inline` | Dentro de cartões e barras de ferramentas |
| Tabs | `mfp-tabs` + `mfp-tabs__tab` com `role="tab"` e `aria-selected` | Muitas opções; painel com `role="tabpanel"` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | `text-secondary` sobre a trilha | — |
| Selecionado | `action-secondary-bg` + `action-secondary-fg`, 700 (Tabs: `text-primary` 700 + sublinhado `action-primary-bg`) | `aria-current` / `aria-pressed` / `aria-checked` / `aria-selected` |
| Hover | Camada `state-hover` no segmento | `:hover` (`.is-hover`) |
| Pressionado | Feedback da plataforma; na web igual ao hover | `:active` |
| Foco | Anel `border-focus` no segmento | `:focus-visible` (`.is-focus`) |
| Desativado | Texto `text-disabled`, sem camada; explique perto ("Disponível após 4 semanas de registros") | `:disabled` |
| Carregando | Não se aplica ao controle; o conteúdo trocado mostra seu próprio carregamento | — |
| Erro | Não se aplica | — |

## Tokens usados

`bg-subtle`, `text-secondary`, `text-primary`, `text-disabled`, `action-secondary-bg`, `action-secondary-fg`, `action-primary-bg` (sublinhado), `border-default`, `border-focus`, `state-hover`, `radius-full`, `size-control-sm`, `size-control-md`.

## Acessibilidade

- Selecionado: `action-secondary-fg` sobre `action-secondary-bg` 9,55:1 (claro) e 8,78:1 (escuro). Não selecionado: `text-secondary` sobre `bg-subtle` 6,02:1 e 5,09:1.
- O selecionado também muda o peso (700): a cor não é o único sinal. Sublinhado das Tabs contra a superfície: 7,59:1 (claro) e 6,16:1 (escuro).
- Escolha a semântica certa: links de navegação (`aria-current`), botões alternáveis (`aria-pressed`) ou abas (`role="tab"` + setas do teclado com *roving tabindex*). Não misture.
- Com fonte grande, se os rótulos não cabem, troque o segmentado por Tabs roláveis (não reduza a fonte nem quebre o rótulo em duas linhas).

## Tema escuro e telas grandes

- No escuro, a trilha é `neutro-800` e o selecionado `abeto-900` com texto `abeto-200`; o abeto claro do tema claro não é usado.
- Em `medium`+, o segmentado não ocupa a largura toda: use `--inline` alinhado ao conteúdo (máx. ~480 px). Em `expanded` com lista-detalhe, o segmentado de subpáginas fica no topo do painel de lista; o de filtro, no painel que ele filtra.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Filtro único | `SingleChoiceSegmentedButtonRow { SegmentedButton(selected, onClick, shape = SegmentedButtonDefaults.itemShape(i, n), colors = SegmentedButtonDefaults.colors(activeContainerColor = MfpColors.actionSecondaryBg, activeContentColor = MfpColors.actionSecondaryFg)) }` | `Picker("Objetivo", selection: $goal) { … }.pickerStyle(.segmented)` (aparência do sistema; aceita) | `<SegmentedControl mode="filter">` → `.mfp-segmented` + `aria-pressed` |
| Navegação | `PrimaryTabRow`/`SecondaryTabRow` ou o mesmo `SegmentedButton` ligado ao `NavController` | `Picker(.segmented)` no `.toolbar` (principal) ou `TabView` interno com `.tabViewStyle(.page)` | `<SegmentedControl mode="nav">` com `<a aria-current>` |
| Tabs | `ScrollableTabRow` / `PrimaryScrollableTabRow` com `indicator` em `actionPrimaryBg` | `ScrollView(.horizontal)` de botões com sublinhado (não há abas roláveis nativas) | `<Tabs>` → `.mfp-tabs` (recomendado sobre React Aria `Tabs`) |
