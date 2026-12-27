---
status: ativo
data: 2026-12-26
resumo: "Android diz por que não exclui o único exercício de um treino (RF-SAU-EXERCICIO-004 C04)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Excluir o único exercício de um treino, no Android

- Com a r40 do 03 na `main` (PR 868), o 409 `exercise-is-only-exercise-of-workout` mostra `exercises.deleteOnlyExercise`. As outras falhas seguem com o erro geral.
- O Android está feito na DIV-2159 e na DIV-2180; faltam o web nas duas e o iPhone na DIV-2159.
- C04 é mockado, sem E2E.
