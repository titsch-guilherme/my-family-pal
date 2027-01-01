---
status: ativo
data: 2027-01-01
resumo: "Limpeza da família excluída conferida em dev, com uma família de teste: sobrou só a marca, e a condição de IAM por partição funciona (RNF-PRIV-006, DEC-2740)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: prova da limpeza da família excluída em `dev`

- Família `01MB7TBSS52EN0XEWZ6YAY0B6Z`, criada só para o teste, com dependente, alimento, diário, lista de compras, meta, rotina, tarefa com lembrete, evento e estrelas. A conta foi excluída às 05:08 UTC, e a família foi junto.
- Conferência às 05:31 UTC, só leitura, por outra thread, com o perfil de `dev`: sobrou só `DIRECTORY#DELETED` em `alimentacao-read`, `saude-read`, `tarefas-e-calendario-read` e `notificacoes-write`. Nada nas outras quatro tabelas, e nenhum horário de lembrete.
- As quatro DLQs estavam em zero. As filas tinham mensagens adiadas: pelo prazo de 15 minutos, são exclusões mais novas, provavelmente das contas de teste das jornadas. Elas não foram abertas.
- É a primeira prova da condição de IAM por partição, que o DynamoDB Local não aplica.
- Ainda sem prova em `dev`: as cópias das agendas conectadas, porque nenhuma foi conectada, e a limpeza de quem sai da família, que espera o deploy do PR 1145.
