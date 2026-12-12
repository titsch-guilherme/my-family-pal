---
id: DS-COMP-ENERGYSUMMARY
status: rascunho
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar (RF-ALI-DIARIO-001, -014), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# EnergySummary

Resumo do **dia** no topo do diário (a busca de alimentos usa o [EnergySummaryCompact](../EnergySummaryCompact/README.md)): um anel com o que **resta** da meta de calorias, o consumido e a meta dos lados, e uma barra por macro com "feito / meta" em gramas. Composição de [ProgressBar](../../3-aprovado/ProgressBar/README.md) (barras) e [Button](../../3-aprovado/Button/README.md) ("Ajustar meta"). Requisitos: `RF-ALI-DIARIO-001`, `RF-ALI-DIARIO-014`.

Referência de funcionalidade: o topo do diário do Lifesum ("Eaten", "Remaining", "Burned"). Diferenças de propósito: **sem "Burned"** (o app não estima gasto calórico, ALI-P-34), anel completo e não vermelho acima da meta (regra "calma, não cobrança" do design system), fundo sálvia do módulo e números em Fraunces.

## Variantes

| Variante | Classe | Uso |
|---|---|---|
| Padrão | `mfp-energy-summary` | Topo do diário |
| Acima da meta | `--over` | Anel completo, uma palavra só ("Acima") e o número com "+" ("+150 kcal"; revisão r02 do módulo 02); nada em vermelho |
| Sem meta | sem barras, com "Definir meta" | Membro sem meta (`RF-ALI-DIARIO-001`) |

## Acessibilidade

- O anel é `role="img"` com o texto "Consumido 420 de 1.800 kcal"; o número do centro repete o restante em texto.
- Cada barra é `role="progressbar"` com `aria-label` "Proteína: 25 de 110 g"; a cor nunca é a única pista (o texto "25 / 110 g" está ao lado).
- Valores com `tabular-nums`; unidade sempre escrita.

## Tokens

`module-alimentacao-bg/fg` (fundo e texto), `action-primary-bg` (arco), `progress-track`, `macro-carboidrato`, `macro-proteina`, `macro-gordura`, `bg-surface`, `font-display`.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Canvas` com `drawArc` para o anel; `LinearProgressIndicator` por macro com a cor do token |
| iOS | `Gauge` com estilo `.accessoryCircularCapacity` customizado ou `Circle().trim`; `ProgressView` por macro |
| Web | `conic-gradient` (protótipo); SVG no app real |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
