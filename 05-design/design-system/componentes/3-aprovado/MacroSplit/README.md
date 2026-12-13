---
id: DS-COMP-MACROSPLIT
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao (RF-ALI-ALIMENTO-014, RF-ALI-DIARIO-016, RF-ALI-MACRO-009), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12
---

# MacroSplit

Distribuição das **calorias** entre carboidrato, proteína e gordura, em % (4/4/9 kcal por g), com os gramas ao lado. Usada no detalhe do alimento (`RF-ALI-ALIMENTO-014`), no detalhe da refeição (`RF-ALI-DIARIO-016`) e na meta por calorias e % (`RF-ALI-MACRO-009`). Complementa a [MacroBar do MealCard](../MealCard/README.md) (barra horizontal), que continua no cardápio.

Referência de funcionalidade: os anéis de % do detalhe do alimento e da refeição do Lifesum. Diferenças: uma rosca só, com as cores dos tokens de macro, e a legenda com % e gramas.

## Acessibilidade

- A rosca é `role="img"` com o texto completo; a legenda repete tudo em texto (`dl`).
- Ordem fixa: carboidrato, proteína, gordura (igual ao catálogo e à meta).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Canvas.drawArc` em três segmentos |
| iOS | Swift Charts `SectorMark` com `innerRadius` |
| Web | `conic-gradient` com máscara (protótipo); SVG no app real |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
