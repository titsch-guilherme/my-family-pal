---
status: ativo
resumo: "Rodada r32 do 02 aprovada pelo Guilherme (DEC-2230): RF-ALI-COMPRAS-008, ícone da lista de compras em Diário, Cardápio, Receitas e Alimentos"
---
# 2026-12-26: Lista de compras nas quatro seções da Alimentação

- Pedido do Guilherme: o ícone da lista de compras visível nas quatro telas principais da Alimentação.
- **Escrito:** `RF-ALI-COMPRAS-008`, `RN-ALI-COMPRAS-017`, casos de teste e linha na matriz; os protótipos `Diario`, `Receitas` e `Alimentos` ganham o ícone que o `Cardapio` já tinha, e `ListaDeCompras` volta à seção de origem (`?from=`).
- O RF é novo, e não mudança no `RF-ALI-COMPRAS-001`, para não invalidar a aprovação dele.
- **Aprovação:** Guilherme, 2026-12-26 18:06 UTC, os oito itens da r32 (DEC-2230).
- **Web:** `ShoppingListLink` e `useShoppingListBack` em `web-navigation`, usados por Diário, Receitas, Alimentos e Cardápio; a seção de origem vai no estado da navegação, e sem ela "Voltar" leva ao Cardápio. `shopping.title` ganhou os destinos `web:foods` e `web:recipes` (DIV-2230), sem texto novo.
- **Falta:** a jornada E2E do web depois do deploy em dev, o Android e o iPhone, um PR por vez. O serviço não muda.
