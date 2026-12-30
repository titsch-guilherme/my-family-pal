---
status: ativo
data: 2026-12-30
resumo: "Android repete a leitura recusada com 429 e leva a ação principal ao fim do conteúdo quando ela não cabe com o campo acima do teclado"
pedido: 98-prompt/2026-12-30-leituras-recusadas-e-teclado-android.md
atualizado: 2026-12-30
---
# 2026-12-30: leituras recusadas e teclado no Android

- **Leitura recusada (`DIV-2492`, `PQ-2490`):** o `GET` que o gateway recusa com 429 volta até duas vezes, com espera sorteada de até 1 e 2 segundos. O 429 de um serviço (com `code`) não se repete.
- **Teclado (`DIV-2550`, `RN-APP-TELA-002`):** `MfpTypingRoom` mede a barra do topo, o campo e a ação. Se não cabem acima do teclado, a ação vai para o fim da rolagem e volta ao rodapé quando ele fecha.
- **Achado nos testes (`DIV-2493`, aberta):** no treino com o celular deitado e o teclado fechado, o painel do descanso não deixa espaço para as séries.
- **Falta:** os textos da `RN-APP-TELA-002` e a `DIV-2550` chegam com o PR 1019. Registro do RF-APP-TELA-001, capturas, jornadas e portão ficam para depois do gate da Saúde.
