---
id: MEM-LOG-2026-12-25-RECEITAS-DO-APP-IPHONE
iteracao: receitas-do-app-no-iphone
status: ativo
data: 2026-12-25
executado_por: Claude (MMB000194USA)
pedido: 98-prompt/2026-12-25-006-receitas-do-app-no-iphone.md
atualizado: 2026-12-25
resumo: "Receitas do app no iPhone (RF-ALI-RECEITA-010): filtro \"Do app\", detalhe só leitura e adicionar à família"
---

# Receitas do app no iPhone

## Pedido

Levar a `RF-ALI-RECEITA-010` ao iPhone, copiando o web. Prompt em [`98-prompt`](../../98-prompt/2026-12-25-006-receitas-do-app-no-iphone.md).

## O que mudou

- `Packages/Features/Recipes`: chip "Do app" na lista, tela só leitura da receita do app e "Adicionar à família", que depois vira "Ver na família". A família sem receitas ganha "Ver receitas do app" na tela vazia.
- `MFPContracts`: `SearchBaseRecipes`, `GetBaseRecipe` e `AddRecipeToFamily`, com o idioma do app.
- As capturas de Receitas passam a usar a ordem das seções da r17 (Diário, Cardápio, Receitas, Alimentos), igual ao PR 402.

## Falta

- Jornada E2E no iPhone, depois do merge em `dev` (DEC-673).
