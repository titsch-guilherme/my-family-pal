---
status: ativo
data: 2026-12-31
resumo: "Lembretes no serviço de Tarefas (RF-TAR-LEMBRETE-002 e 003): ele pede e desfaz o próximo lembrete de cada tarefa e evento por evento publicado"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: lembretes no serviço de Tarefas

- Primeira de três partes: o serviço de Tarefas decide quando e quem lembrar. A segunda é o serviço de notificações, que envia. A terceira é a infraestrutura das duas.
- De uma série só o próximo lembrete fica pedido (ADR-0089, item 4). Quando ele toca, a função agendada pede o seguinte.
- O título vai cifrado, e só o serviço de notificações o decifra (RNF-PRIV-019).
- O código de 2026-12-24 foi trazido para cima do PR 1109. A função ainda não roda em nenhum ambiente: ela só existe na terceira parte.
- Depois da revisão (`pr-1110.md`): o plano é feito com os membros que a projeção tem depois do evento. Se ela ainda não o tem, a função espera até 1,75 s e devolve a mensagem à fila. Depois de gravar, lê tudo de novo, para que uma mudança simultânea não deixe um plano velho.
- Duas leituras ficaram como pergunta do 08: quem é lembrado no revezamento na vez de quem não tem conta (`PQ-1276`) e a hora local na repetição pela conclusão (`PQ-1277`).
