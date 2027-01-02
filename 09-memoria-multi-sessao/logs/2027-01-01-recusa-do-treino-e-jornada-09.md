---
status: ativo
data: 2027-01-01
resumo: "No Android, a resposta não diz que registrou o que o aparelho recusou (DIV-2816), e a jornada 04/09 cobre o modo treino"
pedido: 98-prompt/2027-01-01-recusa-do-treino-e-jornada-09.md
---

# 2027-01-01: a recusa do aparelho e a jornada 04/09

- **Jornada 04/09 (Android):** uma série pelo painel, o fim do descanso e um toque no painel enquanto o assistente responde. Cobre `RF-IA-TREINO-002` C02, `RF-IA-TREINO-003` C08 e C09 e `RF-IA-TREINO-004` C03.
- **`DIV-2816`:** a imagem da jornada mostrou o "Registrado" do modelo acima do "Nada foi registrado" do app. O serviço manda cada texto escrito depois de uma ferramenta como uma parte nova, e os cartões no fim. `claimNotDone` tira da tela o último texto quando o aparelho recusou ou falhou.
- A jornada não confere essa frase: o que o modelo escreve muda a cada vez. Quem prova é o teste do app, e a imagem da jornada serve de conferência.
- **Falta:** a recusa só existe na memória da tela. Reaberta a conversa, o pedido aparece como feito, e o serviço mostra ao modelo que ele foi feito. Precisa de mudança de contrato, em PR próprio.
