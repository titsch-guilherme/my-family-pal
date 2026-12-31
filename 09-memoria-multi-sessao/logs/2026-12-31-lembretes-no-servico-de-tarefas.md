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
