---
status: ativo
data: 2026-12-26
resumo: "O Android envia de novo a gravação que o gateway recusou por excesso de pedidos (DIV-2125)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Repetir no Android a gravação recusada com 429 (DIV-2125)

- A regra é a do web (PR 851): só gravação, só o 429 sem `code`, até três vezes, com a mesma `Idempotency-Key`, em no máximo 3,5 s de espera.
- Fica em `core/networking` (`ThrottledCommands`), então vale para todas as telas.
- As leituras seguem como estavam.
- A `DIV-2125` está no PR 851. Quando ele entrar, este PR atualiza a linha dela para o Android.
