---
status: ativo
data: 2026-12-26
resumo: "No Android, Objetivos, Medidas e avaliação avisam quando uma gravação falha"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Avisar falhas em Objetivos e Medidas, no Android

- Criar, mudar ou excluir objetivo, registro e avaliação falhava sem aviso; agora aparece o erro geral, e o que foi digitado fica (DIV-2178).
- Achado ao conferir no Android a DIV-2085 do web. A outra parte dela (toque perdido com o valor de partida vazio) não acontece aqui.
- Nenhum texto novo: `common.network` ganhou o destino de Objetivos.
- Entra depois dos PRs 894 e 864: com o aviso, repetir fica mais comum, e o 864 evita criar em dobro.
