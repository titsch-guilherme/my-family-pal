---
status: ativo
resumo: "Rodada r31 do 02 aprovada pelo Guilherme (DEC-2220): RF-ALI-RECEITA-013 e RF-ALI-ALIMENTO-022, código de barras em 'Escolha o ingrediente', na receita e no alimento por ingredientes"
---
# 2026-12-26: Ingrediente pelo código de barras

- Pedido do Guilherme: buscar o ingrediente pelo código de barras, na receita e ao criar alimento por ingredientes.
- **Escrito:** `RF-ALI-RECEITA-013`, `RF-ALI-ALIMENTO-022`, `RN-ALI-ALIMENTO-024`, casos de teste e linhas na matriz; os protótipos `Receitas` e `Alimentos` ganham `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente` e `naoEncontradoIngrediente`.
- Os RFs são novos, e não mudança no `RF-ALI-RECEITA-003` e no `RF-ALI-ALIMENTO-018`, para não invalidar a aprovação deles.
- **Aprovação:** Guilherme, 2026-12-26 17:10 UTC, os sete itens da r31 (DEC-2220).
- **Requisitos:** PR 880, na main.
- **Web:** `BarcodeLookup` (foods) serve a tela do leitor e o alimento composto; na receita, `IngredientBarcode`. O cadastro do produto não encontrado abre dentro do alimento composto; na receita, vai a Alimentos e volta com o rascunho (`?food=`, ou `?picking=1` para quem desiste). Dez textos ganharam o destino `web:recipes` (DIV-2220).
- **Android:** a receita abre o leitor que já existe em `feature/foods` pela rota `IngredientBarcode` e recebe o alimento por `CreatedFood`, que guarda um lugar por tipo de formulário (receita e alimento composto), porque um pode estar aberto sobre o outro. Só `addFood.barcode` ganhou destino, `android:recipes` (DIV-2221). Resposta que chega depois de "Voltar" é ignorada, com teste.
- **iPhone:** a receita abre Alimentos no leitor (`Route.ingredientBarcode`) e recebe o alimento pelo mesmo caminho de "Cadastrar alimento"; quem desiste volta a "Escolha o ingrediente" com a busca de antes. No alimento por ingredientes, o leitor abre dentro da escolha do ingrediente. Só `addFood.barcode` ganhou destino, `ios:recipes` (DIV-2223). A resposta atrasada também foi corrigida (DIV-2222).
- **Falta:** a jornada 02/32 do Android na main (PR 914), a mesma jornada no iPhone e a leitura com uma câmera real, que nunca foi testada.
- **Atenção no web:** o `FoodPicker` também serve os alimentos do dia a dia, que ficaram fora do pedido.
