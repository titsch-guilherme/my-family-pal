---
status: ativo
data: 2026-12-26
resumo: "Padrões de série no Android: Preferências, perfil do dependente e exercício novo com os valores da pessoa (RF-SAU-TREINO-019, PR 540)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Padrões de série no Android (RF-SAU-TREINO-019)

- O código é de 2026-12-24 e esperava a vez. Nesta etapa a branch recebeu a `main` e o PR 803.
- Os padrões da pessoa são lidos do serviço de saúde e guardados por conta: no `HttpHealthStore` eles ficam dentro de `Kept`, e sair da conta os apaga (DIV-2090).
- O exercício novo num treino entra com os padrões de quem vai treinar, não os de quem monta. O exercício adicionado durante a execução continua com os valores de sempre, como no web e no iPhone.
- O PR do relógio da série (816) também mexe na criação das séries: quem entrar por último troca o campo `stopwatch` por `timerMode`.
