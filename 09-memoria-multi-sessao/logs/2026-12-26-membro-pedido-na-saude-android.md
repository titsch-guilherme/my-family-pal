---
status: ativo
data: 2026-12-26
resumo: "Objetivos, medidas e avaliação de outra pessoa nunca viram os de quem usa o app, no Android (DIV-2095)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Membro pedido na Saúde do Android (DIV-2095)

- Conferência da DIV-2123, que a Alimentação tinha: a lista de membros que falha já virava erro na Saúde do Android. O defeito aparecia com a lista antiga (alguém entrou depois, e a releitura falhou) e com quem saiu da família.
- A regra fica em `HealthViewModel`: cada tela diz a pessoa pedida (`asked`), e só mostra uma leitura que a tenha. As telas com seletor (`hasSelector`) voltam a "Você" quando a pessoa saiu da família.
- Treinos já recusava a pessoa fora da família (`WorkoutUseCases.overview`), sem mudança.
