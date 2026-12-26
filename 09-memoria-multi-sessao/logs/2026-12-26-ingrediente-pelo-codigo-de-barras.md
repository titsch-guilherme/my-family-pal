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
- **Falta:** a jornada E2E do web contra dev, depois do deploy (DEC-673); o Android e o iPhone, um PR por vez. O serviço não muda (`QRY-LookupFoodByBarcode` já existe) e não há texto novo, só os destinos `android:recipes` e `ios:recipes`.
- **Atenção no web:** o `FoodPicker` também serve os alimentos do dia a dia, que ficaram fora do pedido.
