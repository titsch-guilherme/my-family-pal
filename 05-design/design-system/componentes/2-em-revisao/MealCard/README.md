---
id: DS-COMP-MEALCARD
status: proposto
deriva_de: [05-design/design-system/README, 05-design/_arquivo/backup-claude-artifacts/design-system/components/MealCard, 05-design/_arquivo/0-prototipo-inicial/Cardapio.dc.html]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# MealCard

Cartão de uma refeição do cardápio semanal: horário, nome da receita, calorias por porção, barra de nutrientes com legenda e, no cardápio da família, as porções de cada membro. Composição de [Card](../../3-aprovado/Card/README.md) + MacroBar ([ProgressBar](../../3-aprovado/ProgressBar/README.md)) + [Avatar](../../3-aprovado/Avatar/README.md) + [IconButton](../../3-aprovado/IconButton/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
┌──────────────────────────────────────────────┐
│ JANTAR · 19:30                         [⇅]   │  ← __time (overline)   __action (IconButton)
│ Frango ao curry com arroz integral           │  ← __name
│ 620 kcal por porção                          │  ← __kcal
│ ███████▌██████████▌████████                  │  ← mfp-macro-bar (12 px, 3 segmentos)
│ ● Proteína 28%  ● Carboidrato 42%  ● Gordura 30% │ ← mfp-macro-legend
│ (G) Guilherme 1,5 porç.  (M) Marina 1 porç.   │  ← __servings / __serving
└──────────────────────────────────────────────┘
```

Quem usa fornece: horário e nome da refeição, nome da receita, kcal por porção, porcentagens de proteína, carboidrato e gordura (**somam 100 %**; passe em `--mfp-macro-value`) e, opcionalmente, porções por membro.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Cardápio da família | `mfp-card mfp-meal-card` com `__servings` | Dia do cardápio semanal (porções por membro) |
| Receita | `mfp-card mfp-meal-card` sem `__servings` | Catálogo de receitas, resultado do assistente |
| Sem troca | sem `__action` | Cardápio aprovado ou vista só de leitura (membro sem permissão de edição) |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Cartão contorno | — |
| Hover / pressionado | Só no botão de troca (o cartão em si não é link; o nome pode ser link para a receita) | `:hover`, `:active` no `mfp-icon-button` |
| Foco | Anel `border-focus` no botão de troca ou no link do nome | `:focus-visible` (`.is-focus`) |
| Desativado | Não se aplica: sem permissão, o botão de troca não aparece | — |
| Carregando | O cartão não tem esqueleto: enquanto o cardápio é gerado/trocado, mostre uma [ProgressBar](../../3-aprovado/ProgressBar/README.md) indeterminada no topo da lista (e `aria-busy="true"` na lista) | — |
| Erro | Meta não atendida ou falha ao trocar: [Banner](../../3-aprovado/Banner/README.md) acima dos cartões do dia (`warning` para meta abaixo de 90 %, `danger` para falha). O cartão não muda de cor | — |

## Tokens usados

`bg-surface`, `border-default`, `text-primary`, `text-secondary`, `bg-subtle` (porção), `progress-track`, `macro-proteina`, `macro-carboidrato`, `macro-gordura`, `avatar-1..4-*`, `radius-lg`, `radius-full`, `space-2`, `space-3`, tipografia `overline`, `title`, `caption`.

## Acessibilidade

- Barra: `role="img"` com `aria-label="Proteína 28%, carboidrato 42%, gordura 30%"`; a legenda visível repete o texto e fica `aria-hidden` para não duplicar a leitura.
- **Nome e porcentagem sempre escritos** na legenda: a cor nunca é o único sinal. Os segmentos têm 2 px de separação (sinal não cromático entre cores vizinhas).
- Segmentos contra a trilha (3:1 exigido): proteína 4,79:1, carboidrato 3,97:1, gordura 3,97:1 (claro); 6,18 / 5,59 / 5,74:1 (escuro). Contra `bg-surface`: 6,04 / 4,80 / 4,73:1 (claro) e 7,60 / 8,89 / 6,96:1 (escuro).
- Botão de troca com rótulo específico: "Trocar a receita do jantar" (não só "Trocar").
- Números com unidade e vírgula decimal: "620 kcal", "1,5 porç.".

## Tema escuro e telas grandes

- No escuro os nutrientes usam os tons claros (`salvia-300`, `nogueira-300`, `porcelana-300`) e a trilha `neutro-800`; o cartão mantém a borda.
- Em `expanded`, o cardápio mostra o dia selecionado em grade de 2 colunas de MealCard (ou a semana em colunas no `large`), com o resumo "Metas atendidas no dia" num painel de apoio. Largura mínima útil do cartão: 280 px; abaixo disso a legenda quebra em linhas (já previsto).

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Cartão | `OutlinedCard` (ver [Card](../../3-aprovado/Card/README.md)) com `Row { Column(weight 1f); IconButton }` | `VStack` com `.mfpCard()`; `HStack` + `Button` de troca | `<MealCard meal macros servings onSwap>` → `.mfp-card.mfp-meal-card` |
| Barra de nutrientes | `Row(Modifier.height(12.dp).clip(RoundedCornerShape(6.dp)), horizontalArrangement = spacedBy(2.dp))` com `Box(Modifier.weight(pct))` por macro; `semantics { contentDescription = … }` | `HStack(spacing: 2)` de `Rectangle().fill(.mfpMacroProteina).frame(width: geo.size.width * pct)`; `.accessibilityElement(children: .ignore).accessibilityLabel(…)` | `.mfp-macro-bar` + `--mfp-macro-value` |
| Porções | `FlowRow` de `AssistChip`-like com avatar 24 dp | `ViewThatFits`/`Layout` em fluxo com `Label` + avatar | `.mfp-meal-card__servings` |
| Troca | `IconButton` com ícone Lucide `arrow-up-down` | `Button { } label: { Image("arrow-up-down") }.accessibilityLabel(…)` | `.mfp-icon-button` |
