---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-NOTIFICACOES
status: proposto
deriva_de: [04-componentes/servicos-cqrs/servico-notificacoes, 01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes, ADR-0033, ADR-0089]
afeta: [servico-notificacoes]
atualizado: 2026-12-24
---

# servico-notificacoes

Código do serviço que guarda os aparelhos e as escolhas de cada pessoa e envia os lembretes na hora (ADR-0089). Ele não conhece tarefas nem eventos: outro serviço pede cada lembrete por evento. Rotas: `/api/notifications/v1/commands/<Command>` e `/api/notifications/v1/queries/<Query>`.

| Pasta | Pacote | O que é |
|---|---|---|
| [`shared`](shared/README.md) | `@mfp/servico-notificacoes-shared` | Escolhas de fábrica e formato dos itens da tabela |
| [`command-side`](command-side/README.md) | `@mfp/servico-notificacoes-command` | Commands, entrada dos eventos e envio |
| [`query-side`](query-side/README.md) | `@mfp/servico-notificacoes-query` | `GetReminderPreferences` |

## Caminho de um lembrete

1. O `servico-tarefas-e-calendario` publica `ReminderScheduled`, com o título já cifrado, ou `ReminderCancelled`.
2. A função `intake` grava o pedido e cria um agendamento no EventBridge Scheduler, com nome derivado do lembrete e da hora. O Scheduler tem precisão de um minuto, então ele chama dois minutos antes e a fila segura até o segundo certo. O que vence em até cinco minutos vai direto para a fila.
3. A função `delivery` confere tudo de novo: se o pedido ainda vale, quem está na família, o que a pessoa escolheu e em que conta o aparelho está. Só então decifra o título e chama o FCM.

## Regras que valem a pena conhecer

- **No máximo uma vez por aparelho.** Antes de enviar, a função grava `SENT#<lembrete>#<hora>#<aparelho>`. Falha passageira do FCM tenta de novo depois de 5, 20, 60 e 120 segundos; depois disso a mensagem vai para a DLQ. Token recusado apaga o aparelho. Lembrete com mais de uma hora de atraso não sai.
- **Uma tabela só.** As escolhas não geram evento, então não há o que projetar: a query lê a tabela de escrita com leitura consistente. Ela nunca lê os tokens.
- **A hora é formatada no aparelho.** O servidor não sabe o fuso (DEC-1244), por isso manda `itemAt` como dado. No Android a mensagem leva só dados; no iOS leva o título e um texto que a extensão de notificação completa.
- **Quem está na família** vem de uma cópia mínima, mantida pelos eventos `mfp.family.*`. Depois do primeiro deploy é preciso reenviar os eventos antigos para a regra `mfp-<env>-notificacoes-intake-family` ([runbook](../../../../04-componentes/servicos-cqrs/servico-notificacoes/README.md#depois-do-primeiro-deploy)).
- **Família excluída:** a função `intake` tira os membros na hora e deixa uma marca, para um evento atrasado não trazer ninguém de volta (`DIV-2740`). Quinze minutos depois, a `data-erasure` apaga os lembretes e o resto da partição (`RNF-PRIV-006`, `DEC-2740`).
- **Sem chave do Google.** O FCM aceita a role da própria função, por federação de identidade. Sem `push` em `codigo/infra/envs`, tudo é preparado e nada é enviado.

No ambiente local, portas `4150` e `4151`; os agendamentos ficam na tabela e a notificação sai no log. Testes: `pnpm --filter "@mfp/servico-notificacoes-*" run "/^(typecheck|test)$/"` (a partir de `codigo/`). Estrutura e regras gerais: [`_template-servico`](../_template-servico/README.md). Ficha: [`04-componentes/servicos-cqrs/servico-notificacoes`](../../../../04-componentes/servicos-cqrs/servico-notificacoes/README.md).
