---
status: ativo
data: 2027-01-01
resumo: "CMD-ReportSessionAction: o celular conta ao assistente a série que não aplicou ou que a pessoa desfez (DEC-2817)"
pedido: 98-prompt/2027-01-01-celular-conta-a-recusa.md
---

# 2027-01-01: o celular conta a recusa ao assistente

- **Por quê (`DIV-2816`, segunda parte):** só o aparelho sabe se a série entrou. A recusa vivia na memória da tela: reaberta a conversa, a série parecia registrada, e o histórico dizia ao modelo que ela foi feita.
- **Serviço:** `reportAction` troca o `state` da parte `session_action` daquela mensagem. Não muda nada se a mensagem, a ação ou a conversa não existem, e cada pessoa só alcança as suas.
- **Modelo:** o histórico traz `notDone` ou `undone` no lugar de `closed`, e não repõe a chamada como feita. Se ele tenta registrar de novo sem pedido, não sai nada, e ele recebe que não ficou registrado: a pessoa pode ter registrado pelo painel, e contaria em dobro.
- **Ordem:** o serviço sai antes do app. O iPhone faz o mesmo quando tiver o modo treino.
- **Falta:** o app Android, num PR depois do 1240.
