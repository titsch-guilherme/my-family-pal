---
id: DS-COMP-ENERGYSUMMARYCOMPACT
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar (RF-ALI-DIARIO-014), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12
---

# EnergySummaryCompact

Versão de **uma faixa** do [EnergySummary](../EnergySummary/README.md), criada na revisão r02 do módulo 02 para o topo de "Adicionar alimento": a pessoa vê quanto resta sem empurrar a lista de alimentos para baixo. Um anel pequeno, "Restam 953 kcal", "1.247 de 2.200 kcal" e três barras finas de macro (C, P, G) sem os números de cada macro. Requisito: `RF-ALI-DIARIO-014` (cenário "Resumo compacto ao adicionar").

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Padrão | `mfp-energy-summary-compact` | Topo de "Adicionar alimento" |
| Acima da meta | `--over` | Anel completo e "Acima +150 kcal"; nada em vermelho |

## Acessibilidade

- O anel é `role="img"` com "Consumido 1.247 de 2.200 kcal"; o restante está em texto ao lado.
- Cada barra é `role="progressbar"` com `aria-label` "Proteína: 71 de 140 g"; a letra C, P ou G fica visível e a cor é só reforço.
- Altura mínima de 64 px; nada é tocável (o resumo completo, com "Ajustar meta", fica no diário).

## Tokens

`bg-surface`, `border-default`, `action-primary-bg` (arco), `progress-track`, `macro-carboidrato`, `macro-proteina`, `macro-gordura`, `font-display` (número).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Row` com `CircularProgressIndicator` pequeno, textos e três `LinearProgressIndicator` |
| iOS | `HStack` com `Gauge` circular pequeno, textos e três `ProgressView` |
| Web | `grid` de três colunas; `conic-gradient` no protótipo, SVG no app real |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
