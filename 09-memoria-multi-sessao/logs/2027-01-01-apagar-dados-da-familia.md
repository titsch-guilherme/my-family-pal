---
status: ativo
data: 2027-01-01
resumo: "Família excluída: Alimentação, Saúde, Tarefas e notificações passam a apagar tudo o que era dela (RNF-PRIV-006, DEC-2740, DIV-2740)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: apagar os dados de uma família excluída

- Antes, só a Identidade e o `api-agente` apagavam. Alimentação e Saúde tiravam a cópia dos membros; refeições, receitas, treinos, medidas e tarefas ficavam.
- Agora cada um dos quatro serviços tem a reação `data-erasure`, com fila própria e 15 minutos de espera (`DEC-2740`). O código comum está em `@mfp/service-kit/data-erasure`; `event-lambda.ts` junta o que ela e a `data-export` têm em comum.
- Tarefas guarda dados fora da partição da família: cópias das agendas (`EXTCAL#`, `SYNC`) e horários dos lembretes (`REMINDERS`). A reação apaga também esses, e só termina depois que o acesso ao Google for devolvido.
- Notificações aceitava de volta um membro cujo evento chegasse depois da exclusão (`DIV-2740`).
- Nada foi apagado em `dev` nem em `prod`. Limpar as famílias já excluídas é reenviar `FamilyDeleted` às regras `…-data-erasure`, só com o sim do Guilherme, e é o último reenvio a fazer.
- Revisão do PR 1143: a reação passou a recusar evento com famílias diferentes no envelope e nos dados, e os textos dizem o que ainda fica (`IDEMP#` e lápides, só ids).
- Cópias que vencem sozinhas: backups (35 dias) e arquivo de eventos (30 dias em `dev`, 365 em `prod`, `DEC-1263`).
- Falta, no próximo PR: conta excluída e dependente removido, que apagam só os dados da pessoa. Quando apagar os de um adulto que sai e mantém a conta depende da resposta do Guilherme.
