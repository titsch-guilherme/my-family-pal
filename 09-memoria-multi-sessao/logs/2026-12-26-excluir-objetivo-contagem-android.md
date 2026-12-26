---
status: ativo
data: 2026-12-26
resumo: "Excluir objetivo no Android avisa quantos registros o serviço vai apagar, e não todos os da medida (DIV-2093)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Contagem de registros ao excluir um objetivo no Android (DIV-2093)

- Achado na revisão do PR 809. O app contava o histórico inteiro da medida; o serviço só apaga os registros ligados ao objetivo e já manda essa conta em `entryCount`.
- `Goal.entryCount` vem do serviço, e a tela usa esse número no aviso e para escolher entre a confirmação simples e a reforçada.
- O gateway em memória também apagava a medida inteira. Agora apaga só os registros do objetivo: o inicial e os feitos enquanto ele estava ativo.
- A branch parte do PR 803, que mexe no mesmo `HttpHealthGateway`, e entra depois dele.
