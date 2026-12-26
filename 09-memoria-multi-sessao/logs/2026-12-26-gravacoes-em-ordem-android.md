---
status: ativo
data: 2026-12-26
resumo: "Mudanças do plano gravadas uma de cada vez, descarte bloqueado enquanto o treino é salvo e \"Tentar de novo\" em Treinos, no Android (DIV-2160 a DIV-2162)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: gravações em ordem no Android (DIV-2160 e DIV-2161)

- Toda gravação do `WorkoutsPlanViewModel` passa por `inTurn`. Uma gravação nova nessa tela precisa passar também, e as que mudam os dias do plano usam `planInTurn`.
- Com outra mudança a caminho, a leitura que segue uma gravação não vai à tela: a última a terminar lê de novo.
- Os dias do plano não têm identificador. Por isso um dia arrastado sobre uma ordem que falhou não é enviado: a posição dele seria de outro dia.
- A fila é da tela. Duas telas ou dois aparelhos mudando o mesmo treino continuam valendo pela última gravação.
- A branch parte do PR 852 e entra depois da rodada única.
- `DIV-2162`, no mesmo PR: a leitura que falha em Treinos tem "Tentar de novo" (`LoadFailed`). Uma tela nova de Treinos usa `LoadBody`, que já traz o botão.
