---
status: ativo
resumo: Ingrediente flexível (ALI-09) no serviço, e no web das receitas; faltam o web do cardápio e os apps
---
# 2026-12-24: Ingrediente flexível no serviço (módulo 02, ALI-09)

- Pedido: implementar o que a r20 aprovou ([prompt](../../98-prompt/2026-12-24-006-ingrediente-flexivel.md)). Ordem combinada com o coordenador: o serviço entra quando ficar pronto; o web, depois do `RF-ALI-RECEITA-010`.
- Primeiro PR: `RF-ALI-RECEITA-012` no serviço. O ingrediente ganha `flexible` em `CreateRecipe`, `UpdateRecipe` e `GetRecipe`, e os espelhos do backoffice e a ferramenta `update_recipe` do assistente vêm junto.
- DEC-1700: uma edição que não fala da marca não a apaga.
- `C06 Receita trazida do app` depende de `CMD-AddRecipeToFamily`, que entra com o `RF-ALI-RECEITA-010`: adiado pela DEC-1701, e esta thread é a dona.
- Segundo PR: `RF-ALI-CARDAPIO-014` no serviço, depois do `RF-ALI-MACRO-013`. O cardápio ajusta os ingredientes flexíveis de cada membro com meta, um dia de cada vez (`flexible.ts`), e a cobertura, o "Comi o planejado" e a lista de compras contam pelas quantidades dele. `UpdateMenuMeal` ganha `ingredientAmounts`, e `GetWeeklyMenu` diz a quantidade de cada membro e o total a preparar.
- DEC-1703: um ingrediente serve a um macro quando pelo menos 20% das calorias dele vêm desse macro.
- O assistente ainda não oferece `ingredientAmounts`: o cartão de confirmação dele não tem texto aprovado para isso.
- Terceiro PR (2026-12-25): web das receitas. A caixa "Quantidade flexível" no formulário do ingrediente (só com calorias), o selo "Flexível" no detalhe e a marca no cartão de confirmação do assistente, que passa a oferecer `flexible`. DIV-1700 (botão "Tirar da receita", fora do protótipo) e DIV-1701 (quatro textos do protótipo que faltavam no catálogo).
- `C06 Receita trazida do app`: provado no serviço depois do `RF-ALI-RECEITA-010`; a DEC-1701 está encerrada.
- Pendência da revisão do PR 675: a parcela de cada ingrediente é guardada com quatro algarismos, e um cardápio com dez flexíveis por refeição cai de 383 KB para 329 KB (o limite do DynamoDB é 400 KB).
- Falta: o web do cardápio; Android e iPhone no Mac; jornadas E2E.
- Faixa de DEC, DIV e PQ: 1700 a 1709.
