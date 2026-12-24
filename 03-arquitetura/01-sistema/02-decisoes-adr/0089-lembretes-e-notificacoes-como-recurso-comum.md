---
id: ADR-0089
status: aprovado
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, 01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes, ADR-0012, ADR-0019, ADR-0086, ADR-0087]
afeta: [servico-notificacoes, servico-tarefas-e-calendario, app-android, app-ios, codigo/contratos, codigo/infra, 03-arquitetura/01-sistema/06-integracoes]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (08-tarefas-e-calendario)
---

# ADR-0089 — Lembretes e notificações como recurso comum

## Contexto

- `VIS-PQ-16` pergunta se lembrete é módulo ou recurso comum. Tarefas e eventos precisam dele agora; medicação e treino vão precisar depois.
- O índice de ADRs lista "notificações push" como decisão em aberto. Não existe hoje envio de push nem cadastro de aparelho.
- O lembrete precisa sair na hora com ninguém usando o app, e deixar de sair se a tarefa foi feita um minuto antes.
- O Firebase já está nos dois apps (ADR-0012).

## Decisão (proposta)

1. **Um serviço novo, `servico-notificacoes`** (slug `notifications`), dono dos aparelhos, das preferências de lembrete e do envio. Ele não conhece tarefas nem eventos.
2. **Pedido por evento:** o serviço de domínio publica `EVT-ReminderScheduled` com id, instante, destinatários, tipo e destino do toque; e `EVT-ReminderCancelled` para desfazer. Nenhuma chamada direta entre serviços. O título vai cifrado no evento, com uma chave KMS de lembretes que só o `servico-notificacoes` pode usar para decifrar: o barramento e o arquivo de eventos nunca têm o texto em claro (`RNF-PRIV-019`).
3. **Agendamento com EventBridge Scheduler,** um agendamento único por lembrete, com nome derivado do id e exclusão automática depois de executar. Pedir de novo com o mesmo id substitui o anterior.
4. **Só o próximo.** Numa série, o `planner` agenda apenas a próxima ocorrência; quando ela passa ou muda, agenda a seguinte. Isso limita os agendamentos ativos e o que precisa ser desfeito.
5. **Conferência na hora do envio:** o serviço verifica cancelamento, preferências e situação da conta. Um registro por lembrete e aparelho impede envio repetido.
6. **Envio pelo FCM** para Android e iOS (com a chave do APNs no Firebase). Token recusado é apagado. No Android há um canal por tipo; no iOS, categoria por tipo.
7. **Privacidade:** a notificação leva título e hora, ou só "Você tem um lembrete" se a pessoa esconder os detalhes. O destino do toque é um id, e o app busca o conteúdo com o login da pessoa.
8. **Sem web nesta fase.** O contrato já prevê o tipo de aparelho, para incluir depois.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Notificação local, agendada por cada app | Não recomendada: a tarefa feita por outra pessoa continuaria avisando até o app abrir, e o sistema limita quantas ficam agendadas |
| Envio dentro do serviço de tarefas | Rejeitada: medicação e treino repetiriam tokens, preferências e envio |
| Processo a cada minuto lendo os vencidos | Rejeitada: custo fixo e atraso, com quase nada para enviar |
| Amazon SNS para push | Não recomendada: o Firebase já está nos apps, e o SNS acrescentaria mais um cadastro de aparelhos |

## Consequências

- (+) Os próximos módulos ganham lembretes sem escrever envio de novo.
- (+) Sem custo fixo. O EventBridge Scheduler inclui 14 milhões de invocações gratuitas por mês.
- (−) Mais um serviço, e a entrega final depende do Google e da Apple: a meta mede até a aceitação pelo FCM (`RNF-DISP-010`).
- (−) O conteúdo passa pelo Google e pela Apple. Por isso só título e hora, com a opção de esconder.
- (−) Exige chave do APNs no Firebase e declarar notificações nas lojas.

## Relação com outros ADRs

ADR-0012 (Firebase), ADR-0019 (eventos), ADR-0070 (preferências do membro), ADR-0086, ADR-0087.

## Perguntas em aberto

TAR-P-13 (recurso comum, sem web) e TAR-P-14 (título na tela bloqueada).

## Fontes

- [Preço do EventBridge](https://aws.amazon.com/eventbridge/pricing)
- [Cotas do EventBridge Scheduler](https://docs.aws.amazon.com/scheduler/latest/UserGuide/scheduler-quotas.html)
