---
id: MEM-LOG-2026-12-25-RECEITAS-DO-APP-IPHONE
iteracao: receitas-do-app-no-iphone
status: ativo
data: 2026-12-25
executado_por: Claude (MMB000194USA)
pedido: 98-prompt/2026-12-25-006-receitas-do-app-no-iphone.md
atualizado: 2026-12-25
resumo: "Receitas do app no iPhone (RF-ALI-RECEITA-010) e ingrediente flexível (RF-ALI-RECEITA-012); a lista lê todas as páginas"
---

# Receitas do app e ingrediente flexível no iPhone

## Pedido

Levar a `RF-ALI-RECEITA-010` ao iPhone, copiando o web. A `RF-ALI-RECEITA-012` entrou junto: mexe nos mesmos arquivos e fecha as capturas de `receitas-ingrediente`, que o protótipo novo deixou abaixo de 95%. Prompt em [`98-prompt`](../../98-prompt/2026-12-25-006-receitas-do-app-no-iphone.md).

## O que mudou

- `Packages/Features/Recipes`: chip "Do app" na lista, tela só leitura da receita do app e "Adicionar à família", que depois vira "Ver na família". A família sem receitas ganha "Ver receitas do app" na tela vazia.
- "Quantidade flexível" no ingrediente e o selo "Flexível" no detalhe.
- Correção (achada na revisão do PR 705): a lista de receitas lia só a primeira página de 50; agora lê todas, também nas do app.
- `MFPContracts`: `SearchBaseRecipes`, `GetBaseRecipe` e `AddRecipeToFamily`, com o idioma do app.
- As capturas de Receitas passam a usar a ordem das seções da r17 (Diário, Cardápio, Receitas, Alimentos), igual ao PR 402.

## Falta

- Jornada E2E no iPhone, depois do merge em `dev` (DEC-673).
