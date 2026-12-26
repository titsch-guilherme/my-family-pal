---
status: ativo
resumo: "Rodada r32 do 02 aprovada pelo Guilherme (DEC-2230): RF-ALI-COMPRAS-008, ícone da lista de compras em Diário, Cardápio, Receitas e Alimentos"
---
# 2026-12-26: Lista de compras nas quatro seções da Alimentação

- Pedido do Guilherme: o ícone da lista de compras visível nas quatro telas principais da Alimentação.
- **Escrito:** `RF-ALI-COMPRAS-008`, `RN-ALI-COMPRAS-017`, casos de teste e linha na matriz; os protótipos `Diario`, `Receitas` e `Alimentos` ganham o ícone que o `Cardapio` já tinha, e `ListaDeCompras` volta à seção de origem (`?from=`).
- O RF é novo, e não mudança no `RF-ALI-COMPRAS-001`, para não invalidar a aprovação dele.
- **Aprovação:** Guilherme, 2026-12-26 18:06 UTC, os oito itens da r32 (DEC-2230).
- **Falta:** o web, o Android e o iPhone, um PR por vez. O serviço não muda e não há texto novo, só destinos novos no catálogo para `shopping.title`.
