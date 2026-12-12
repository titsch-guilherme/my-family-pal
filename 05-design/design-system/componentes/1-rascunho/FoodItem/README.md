---
id: DS-COMP-FOODITEM
status: rascunho
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao (RF-ALI-ALIMENTO-001, -015; RF-ALI-DIARIO-009, -017), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# FoodItem

Linha de **alimento ou receita** nas listas de busca, recentes e favoritos: nome, medida e kcal, selos "Receita" (receita da família na mesma lista, escolhida com 1 porção; revisão r02 do módulo 02, `RF-ALI-DIARIO-005`), "Verificado" (`RF-ALI-ALIMENTO-015`) e "Favorito" (`RF-ALI-DIARIO-009`), carboidrato, proteína, gordura e fibras, e o botão de escolher que marca o item para registrar vários de uma vez (`RF-ALI-DIARIO-017`). Composição de [ListItem](../../3-aprovado/ListItem/README.md), [Badge](../../3-aprovado/Badge/README.md) e [IconButton](../../3-aprovado/IconButton/README.md).

Referência de funcionalidade: a lista "Last tracked" do Lifesum. Diferenças: selos com texto (não só ícone), macros com ponto da cor do token e letra por extenso no leitor de tela, e o "+" vira "escolhido" (✓) em vez de registrar direto.

## Estados

| Estado | Como aparece |
|---|---|
| Padrão | Contorno `border-default`; botão "+" tonal |
| Escolhido | Borda `action-primary-bg` e botão ✓ preenchido; `aria-pressed="true"` |
| Foco | Anel `border-focus` no link do nome e no botão |

## Acessibilidade

- O nome abre o detalhe (link); o botão tem rótulo próprio: "Escolher Pão italiano" / "Tirar Pão italiano dos escolhidos".
- Macros como lista com "C 23 g" visível e a cor como reforço.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `ListItem` com `supportingContent` e `trailingContent` (`FilledTonalIconToggleButton`) |
| iOS | Linha de `List` com `Toggle` de estilo botão |
| Web | `div` com link e `button aria-pressed` |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
