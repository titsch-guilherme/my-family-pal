---
id: DS-COMP-CHIP
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Chip

Controle compacto em pílula para **filtrar** (categorias de receita), **escolher uma opção rápida** (objetivo: peso, cintura) e **sugerir pedidos ao assistente** ("Montar cardápio da semana"). Selecionado usa o abeto claro das ações secundárias com marca de seleção.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
( [✓ quando selecionado] [ícone opcional] Rótulo )
  └ 40 px de altura visível, área de toque estendida a 48 px, radius-full, borda 1,5 px
```

1. **Contêiner:** `bg-surface`, borda `border-strong`, `radius-full`, altura `size-control-sm`.
2. **Marca de seleção** (`mfp-chip__check`): aparece só quando selecionado; é o sinal que não depende de cor.
3. **Ícone** (`mfp-chip__icon`): opcional; nas sugestões, a faísca do assistente.
4. **Rótulo:** DM Sans 500 14 px (700 quando selecionado).

## Variantes

| Variante | Classe / atributo | Uso | Tokens |
|---|---|---|---|
| Filtro (múltipla escolha) | `mfp-chip` + `aria-pressed` | Filtros de receitas, restrições ("Sem peixe") | `bg-surface`, `border-strong`; selecionado `action-secondary-bg/fg`, borda `action-primary-bg` |
| Escolha única | `mfp-chip` + `role="radio"` + `aria-checked` dentro de `role="radiogroup"` | Objetivo exibido (Peso, Cintura); 2 a 5 opções curtas | idem |
| Sugestão | `mfp-chip--suggestion` | Pedidos prontos no [Composer](../Composer/README.md) do assistente; ao tocar, envia o texto | `border-default`, ícone `module-assistente-fg` |

Para alternar **vistas** de uma tela (Cardápio, Receitas, Alimentos) use [SegmentedControl](../SegmentedControl/README.md), não chips.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Fundo `bg-surface`, borda `border-strong` | — |
| Hover | Camada `state-hover` | `:hover` (`.is-hover`) |
| Pressionado | Camada `state-pressed` | `:active` (`.is-pressed`) |
| Foco | Anel de 2 px `border-focus` | `:focus-visible` (`.is-focus`) |
| Selecionado | `action-secondary-bg`, texto `action-secondary-fg` 700, borda `action-primary-bg`, marca de seleção | `aria-pressed="true"` ou `aria-checked="true"` |
| Desativado | `bg-subtle`, texto `text-disabled`, borda tracejada | `:disabled` |
| Carregando | Não se aplica ao chip. Ao filtrar, o carregamento aparece na lista (ProgressBar indeterminada no topo) | — |
| Erro | Não se aplica | — |

## Tokens usados

`bg-surface`, `border-strong`, `border-default`, `text-primary`, `action-secondary-bg`, `action-secondary-fg`, `action-primary-bg`, `module-assistente-fg`, `bg-subtle`, `text-disabled`, `state-hover`, `state-pressed`, `border-focus`, `size-control-sm`, `radius-full`.

## Acessibilidade

- Selecionado: texto 9,55:1 (claro) e 8,78:1 (escuro); borda abeto contra a superfície 7,59:1 e 6,16:1. Não selecionado: `text-primary` sobre `bg-surface` 16,53:1 e 15,18:1.
- A seleção tem três sinais: marca de seleção, peso 700 e cor. Nunca só a cor.
- Grupo de filtros com `role="group"` e `aria-label` ("Filtrar receitas"); escolha única com `role="radiogroup"` e setas para mover.
- Área de toque de 48 px garantida pelo pseudo-elemento; mantenha 8 px entre chips.
- Sugestões do assistente: o rótulo é o próprio pedido; ao tocar, o texto vai para a conversa (nunca executa ação sem passar pela [ConfirmCard](../ConfirmCard/README.md) quando a ação exigir).

## Tema escuro e telas grandes

- No escuro o selecionado vira `abeto-900` com texto `abeto-200` e borda `abeto-300`.
- Em `compact`, a fileira de chips rola na horizontal sem barra visível, com margem `layout-margin-compact` nas pontas. Em `medium` e maiores, os chips quebram linha.
- Com fonte grande, chips crescem em altura (min-height, não height fixa) e quebram linha.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Filtro | `FilterChip(selected, onClick, label, leadingIcon = if (selected) { Icon(Check) } else null, colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MfpColors.actionSecondaryBg, ...), shape = CircleShape)` | `Toggle(isOn:) { Text("Sem peixe") }.toggleStyle(.mfpChip)` (ToggleStyle próprio em cápsula) | `<Chip pressed={...}>` → `button.mfp-chip[aria-pressed]` |
| Escolha única | `FilterChip` dentro de `Row(Modifier.selectableGroup())` com `Modifier.selectable(role = Role.RadioButton)` | `Picker(selection:)` com `.pickerStyle(.mfpChips)` ou `.segmented` quando couber | `role="radio"` + `aria-checked` (React Aria `RadioGroup`) |
| Sugestão | `SuggestionChip(onClick, label, icon)` | `Button { } label: { Label(texto, systemImage: "sparkle") }.buttonStyle(.mfpChip)` | `variant="suggestion"` |
