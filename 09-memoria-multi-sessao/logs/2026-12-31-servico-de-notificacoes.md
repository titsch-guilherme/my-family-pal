---
status: ativo
data: 2026-12-31
resumo: "Serviço de notificações (RF-TAR-LEMBRETE-001 a 005, ADR-0089): aparelhos, escolhas e envio dos lembretes pelo FCM, ainda sem infraestrutura"
pedido: 98-prompt/2026-12-31-finalizar-tarefas.md
---

# 2026-12-31: serviço de notificações

- Segunda de três partes dos lembretes, em cima do PR 1110. O serviço é um recurso comum: ele não conhece tarefas nem eventos.
- Na hora, confere de novo se o lembrete vale, quem está na família e o que a pessoa escolheu. Só então abre o título e envia.
- Corrigido ao trazer o código de 2026-12-24: um lembrete pedido de novo enquanto o cancelamento ainda desfazia o agendamento perdia o agendamento.
- Sem a configuração `push` do ambiente, tudo é preparado e nada é enviado. Falta a federação de acesso no Firebase e, para o iPhone, a chave do APNs.
