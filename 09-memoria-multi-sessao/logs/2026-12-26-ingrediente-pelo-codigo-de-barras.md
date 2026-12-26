---
status: ativo
resumo: "Rodada r31 do 02 aprovada pelo Guilherme (DEC-2220): RF-ALI-RECEITA-013 e RF-ALI-ALIMENTO-022, código de barras em 'Escolha o ingrediente', na receita e no alimento por ingredientes"
---
# 2026-12-26: Ingrediente pelo código de barras

- Pedido do Guilherme: buscar o ingrediente pelo código de barras, na receita e ao criar alimento por ingredientes.
- **Escrito:** `RF-ALI-RECEITA-013`, `RF-ALI-ALIMENTO-022`, `RN-ALI-ALIMENTO-024`, casos de teste e linhas na matriz; os protótipos `Receitas` e `Alimentos` ganham `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente` e `naoEncontradoIngrediente`.
- Os RFs são novos, e não mudança no `RF-ALI-RECEITA-003` e no `RF-ALI-ALIMENTO-018`, para não invalidar a aprovação deles.
- **Aprovação:** Guilherme, 2026-12-26 17:10 UTC, os sete itens da r31 (DEC-2220).
- **Falta:** o web, o Android e o iPhone, um PR por vez. O serviço não muda (`QRY-LookupFoodByBarcode` já existe) e não há texto novo, só destinos novos no catálogo para os textos do leitor.
- **Atenção no web:** o `FoodPicker` também serve os alimentos do dia a dia, que ficaram fora do pedido.
