---
id: DS-COMP-MEALLOG
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar (RF-ALI-DIARIO-001, -006, -013, -016), 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-27
aprovado_em: 2026-12-12
---

# MealLog

Uma **refeição do diário**: nome, faixa recomendada (`RF-ALI-DIARIO-013`), total em kcal, situação ("Abaixo da faixa", "Dentro da faixa", "Acima da faixa"; `RN-ALI-DIARIO-017`), os itens registrados e as ações. Quando o cardápio tem a refeição e ela ainda está vazia, mostra a receita planejada com "Comi o planejado" (`RF-ALI-DIARIO-006`). Composição de [Card](../Card/README.md), [ListItem](../ListItem/README.md) e [Button](../Button/README.md).

Referência de funcionalidade: as refeições do diário do Lifesum ("Recommended … kcal" e o "+"). Diferenças: sem ilustração por refeição (o design system não usa fotos ou desenhos de comida nas listas), situação em texto e cor neutra ou sálvia (nunca vermelho), e a ligação com o cardápio da família.

## Variantes e estados

| Variante / estado | Como aparece |
|---|---|
| Com itens | Lista de itens (nome, quantidade e medida, kcal); tocar abre as ações do item |
| Com ingredientes | Receita, refeição do cardápio ou alimento composto: abaixo do item, uma linha por ingrediente (nome, quantidade, kcal), recuada, com um fio à esquerda (`__ingredients`, `__ingredient`). Até 4 linhas e "Mais N ingredientes" (`__more`), que abre a lista no próprio cartão (`RN-ALI-DIARIO-021`, proposto em 2026-12-27) |
| Vazia | Só cabeçalho e "Adicionar" |
| Com o planejado | Faixa tracejada "No cardápio: …" com "Comi o planejado" |
| Item planejado | Dia futuro: meta do item termina com "· Planejado"; a refeição não tem ações (ALI-P-31) |
| Sem meta | Sem faixa e sem situação |
| Dentro da faixa | Situação com `success-bg`/`success-fg`; abaixo ou acima ficam neutras |

## Acessibilidade

- O cabeçalho é um link para o detalhe da refeição, com o nome como título (`h3`).
- A situação é texto, não só cor; o total tem a unidade ("412 kcal").
- Alvos de toque de 48 px nos itens e de 44 px em "Mais N ingredientes", que tem `aria-expanded`.
- Os ingredientes são uma lista dentro do item, e o leitor de tela lê "Arroz branco cru, 80 g, 290 kcal". Não são tocáveis: quem abre as ações é o prato.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Card` com `ListItem`s (Material 3) |
| iOS | `Section` de `List` com cabeçalho customizado |
| Web | `article` com `ul` |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
