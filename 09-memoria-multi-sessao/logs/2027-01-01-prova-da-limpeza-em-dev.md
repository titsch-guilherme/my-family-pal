---
status: ativo
data: 2027-01-01
resumo: "Limpeza conferida em dev com famílias de teste: família excluída e lista de compras fecharam; Tarefas de quem sai deixou eventos do outbox (DIV-2742) (RNF-PRIV-006, DEC-2740, DEC-2741)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: prova da limpeza da família excluída em `dev`

- Família `01MB7TBSS52EN0XEWZ6YAY0B6Z`, criada só para o teste, com dependente, alimento, diário, lista de compras, meta, rotina, tarefa com lembrete, evento e estrelas. A conta foi excluída às 05:08 UTC, e a família foi junto.
- Conferência às 05:31 UTC, só leitura, por outra thread, com o perfil de `dev`: sobrou só `DIRECTORY#DELETED` em `alimentacao-read`, `saude-read`, `tarefas-e-calendario-read` e `notificacoes-write`. Nada nas outras quatro tabelas, e nenhum horário de lembrete.
- As quatro DLQs estavam em zero. As filas tinham mensagens adiadas: pelo prazo de 15 minutos, são exclusões mais novas, provavelmente das contas de teste das jornadas. Elas não foram abertas.
- É a primeira prova da condição de IAM por partição, que o DynamoDB Local não aplica.
- Ainda sem prova em `dev`: as cópias das agendas conectadas, porque nenhuma foi conectada, e a limpeza de quem sai da família, que espera o deploy do PR 1145.

## Lista de compras de quem saiu (PR 1154)

- Família de teste `01MB831YYR0QEV8JGRVCGNHTV7`, com um cardápio aprovado que citava a dependente 49 vezes e a adulta 49 vezes. A dependente foi removida às 07:41 UTC.
- Pelo app, às 07:56 UTC, a lista já aprovada passou de 3.150 g para 1.575 g, a parte de quem ficou, e o cardápio não citava mais quem saiu.
- Às 07:57 UTC, só leitura, por outra thread: nada com o id dela nas tabelas de escrita de Alimentação e Saúde; nas de leitura, só `DIRECTORY`. Filas e DLQs em zero.

## Tarefas de quem sai (PR 1163)

- Família de teste `01MB87457J9ANTT04PB6HQDN2H`, com cinco tarefas diárias (só do dependente, só da adulta, dos dois, em rodízio e de qualquer um), três eventos, duas recompensas e estrelas. O dependente foi removido às 08:51 UTC.
- Pelo app, às 09:07 UTC, quadro, agenda, recompensas e estrelas não citavam mais quem saiu. A tarefa só dele ficou para qualquer um a partir do dia seguinte, porque a do dia já estava feita. A de qualquer um que ele fez ficou como pulada. O rodízio seguiu com a adulta. O evento só dele ficou com ela, e a recompensa só dele saiu (`DEC-2742`).
- As tarefas, o evento e as 7 estrelas da adulta continuaram iguais.
- Às 09:11 UTC, só leitura, por outra thread: a prova **não** fechou. Na tabela de escrita sobraram cinco eventos do outbox (três `TaskCreated` e dois `CalendarEventCreated`) com o id dele na lista `memberIds`. Não era esperado: é a `DIV-2742`, corrigida no mesmo dia, e a prova se repete depois do deploy.
- Também ficou o id dele na ordem do rodízio, na escrita e na leitura. Esse é o item 6 da `DEC-2742`, a revisar.
- O resto saiu: nas tabelas de leitura, só `DIRECTORY`; filas e DLQs em zero.
- A limpeza rodou com as permissões novas, o que prova a condição de IAM por partição nelas.

## Tarefas de quem sai, de novo (depois do PR 1172)

- Família de teste `01MB8J1FQZEBK47KBB4QNJMFHH`, igual à anterior e com um lembrete e um treino que a adulta copiou do dependente. O dependente foi removido às 12:02 UTC.
- Pelo app, às 12:17 UTC, nada citava mais quem saiu, e o que é da adulta continuou igual.
- Às 12:19 UTC, só leitura, por outra thread: nenhum evento do outbox cita quem saiu, o que fecha a `DIV-2742`. Em Tarefas ficou só a ordem do rodízio (`DEC-2742`, item 6). Filas e DLQs em zero.
- Sobrou o id dele em dois lugares não esperados: a marca de um lembrete cancelado, em notificações, e a origem do treino copiado, na Saúde. É a `DIV-2743`, corrigida no mesmo dia, e a prova se repete depois do deploy.

## Saúde, notificações e a vez dada a quem fica (PR 1182)

- Família de teste `01MB8Q2VZ0P4RZZE67Y1XNX127`, igual à anterior e com uma tarefa diária do dependente, com hora e lembrete, cuja vez do dia foi dada à adulta. O dependente foi removido às 13:30 UTC, e a limpeza rodou às 13:45 UTC nos quatro serviços.
- Pelo app, às 13:46 UTC, nada citava quem saiu, fora a chave da vez dada à adulta, e o que é dela continuou igual.
- Às 13:47 UTC, só leitura, por outra thread: o lembrete cancelado e a origem do treino copiado saíram, o que fecha a `DIV-2743`. Alimentação e Saúde só têm `DIRECTORY`. O lembrete da adulta continua ativo, só para ela. Filas paradas e DLQs em zero.
- O id de quem saiu ficou onde a `DEC-2742` prevê: a ordem do rodízio (item 6) e a chave da vez dada à adulta (item 1), na tarefa e no plano do lembrete.
- Não esperado: um evento `ReminderScheduled` do outbox, criado dois segundos depois da limpeza, com essa chave. É a `DIV-2744`: entre a saída e a limpeza, a vez dada à adulta sumia do quadro dela e o lembrete era cancelado; a limpeza devolvia a vez, e o lembrete era pedido de novo. Por isso, esta prova não exercitou a guarda do PR 1182 que mantém o lembrete de quem fica.

## A vez dada a quem fica, de novo (depois do PR 1185)

- Família de teste `01MB8VC78SQWA8R2N74ER76FJ7`, igual à anterior. O dependente foi removido às 14:45 UTC, e a limpeza rodou às 15:00 UTC nos quatro serviços, sem erro. `dev` estava no commit `e03e8f578`, com o PR 1185 e ainda sem o 1188.
- Pelo app, às 15:01 UTC, a vez dada à adulta seguia no quadro dela, e o resto do que é dela continuou igual.
- Às 15:03 UTC, só leitura, por outra thread: nenhum evento do outbox cita quem saiu, o que fecha a `DIV-2744`. O lembrete dessa vez continua ativo, só para a adulta. Alimentação e Saúde só têm `DIRECTORY`. As DLQs da limpeza estão em zero; as filas tinham 18 a 20 mensagens de exclusões mais novas, que não foram abertas.
- O id de quem saiu ficou só onde está previsto: `DIRECTORY`, a marca de membro inativo em notificações, a ordem do rodízio (`DEC-2742`, item 6) e a chave da vez dada à adulta (item 1), na tarefa, no plano do lembrete e no lembrete.
- O rodízio que continua com a vez já resolvida (`DIV-2746`, PR 1193) veio depois e só tem teste automatizado.

As contas de teste das outras provas foram excluídas depois da conferência. As das provas de Tarefas também.

Para o defeito não voltar, `service-kit/tests/data-erasure-events.test.ts` lê os contratos de eventos dos quatro serviços e falha quando um campo que diz quem é a pessoa não é procurado pela limpeza nem está na lista de exceções do teste. Ele reconhece o campo pelo nome ou pela descrição.
