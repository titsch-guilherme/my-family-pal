---
status: ativo
---
# 2026-12-22: Ingrediente flexível nas receitas (módulo 02, feedback ALI-09)

- Pedido: Guilherme, 2026-12-23 02:33 UTC ("escreva os Requisitos e gere os prototipos para essa change"). O feedback ALI-09 foi registrado antes, no PR 408.
- Requisitos novos: `RF-ALI-RECEITA-012` (marcar um ingrediente como flexível, `RN-ALI-RECEITA-014`) e `RF-ALI-CARDAPIO-014` (ajustar os flexíveis à meta de cada membro, `RN-ALI-CARDAPIO-017` e `-018`). Nenhuma regra aprovada foi editada.
- Protótipos: `Receitas` (`ingrediente` com a caixa "Quantidade flexível"; novos `ingredienteFlexivel` e `detalheFlexivel`) e `Cardapio` (novos `semanaFlexivel`, `refeicaoFlexivel` e `hojeFlexivel`). Os números partem dos dados de exemplo do sábado, 12.
- Perguntas com sugestão, à espera do responsável: ALI-P-38 a ALI-P-41 (PQ-436 a PQ-439).
- Rodada r20 do 02, com 13 itens, sem decisão ainda. A reabertura das aprovações alteradas (`reabrir 02 --propagar`) espera o ok dele.
- `especificacao.py verificar` acusa erros até a aprovação: as specs dos dois RFs ainda não existem e sete specs do serviço, `em implementação`, dependem das telas alteradas. As specs são geradas ao registrar a rodada.
- Fica para o PR de código: contratos (`CreateRecipe`, `UpdateRecipe`, `GetRecipe`, `UpdateMenuMeal`, `GetWeeklyMenu`), dados de exemplo e textos no catálogo.
