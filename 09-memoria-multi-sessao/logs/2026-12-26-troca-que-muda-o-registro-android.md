---
status: ativo
data: 2026-12-26
resumo: "Trocar repetição por tempo no Android recomeça as séries com o valor de sempre, e o treino salva"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Troca que muda o registro no Android

- Trocar um exercício por repetição por um por tempo deixava o alvo antigo na série, e o serviço recusava o treino ao salvar. Agora a troca põe o alvo de sempre da nova medida, no plano (RF-SAU-TREINO-014) e durante o treino (RF-SAU-EXECUCAO-005).
- É o par do PR 650, do web.
- As séries já feitas numa troca no meio do treino ficam para o PR seguinte (RF-SAU-EXECUCAO-005 C09, DEC-2070), que depende dos campos novos do serviço.
