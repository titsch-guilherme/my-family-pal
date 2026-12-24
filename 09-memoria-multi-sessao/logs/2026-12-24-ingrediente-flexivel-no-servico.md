---
status: ativo
resumo: Ingrediente flexível (ALI-09) no serviço de receitas; faltam o cardápio, o web e os apps
---
# 2026-12-24: Ingrediente flexível no serviço (módulo 02, ALI-09)

- Pedido: implementar o que a r20 aprovou ([prompt](../../98-prompt/2026-12-24-006-ingrediente-flexivel.md)). Ordem combinada com o coordenador: o serviço entra quando ficar pronto; o web, depois do `RF-ALI-RECEITA-010`.
- Primeiro PR: `RF-ALI-RECEITA-012` no serviço. O ingrediente ganha `flexible` em `CreateRecipe`, `UpdateRecipe` e `GetRecipe`, e os espelhos do backoffice e a ferramenta `update_recipe` do assistente vêm junto.
- DEC-1700: uma edição que não fala da marca não a apaga.
- `C06 Receita trazida do app` depende de `CMD-AddRecipeToFamily`, que entra com o `RF-ALI-RECEITA-010`: adiado pela DEC-1701, e esta thread é a dona.
- Falta: `RF-ALI-CARDAPIO-014` no serviço, depois do `RF-ALI-MACRO-013` (os dois mudam a cobertura e as porções em `menu.ts`); o web das duas capacidades; Android e iPhone no Mac; jornadas E2E.
- Faixa de DEC, DIV e PQ: 1700 a 1709.
