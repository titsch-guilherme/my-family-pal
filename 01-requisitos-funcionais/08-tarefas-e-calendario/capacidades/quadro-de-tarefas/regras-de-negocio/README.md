---
id: RN-TAR-QUADRO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-31
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-QUADRO-001 | O quadro de um dia mostra primeiro o grupo **Livres** (só quando há alguma) e depois um grupo por membro ativo, começando por quem está usando e seguindo a ordem de membros da família. Convidado que ainda não entrou não tem grupo. Dentro do grupo a ordem é: **Pendentes** (as mais antigas primeiro), tarefas domésticas do dia (com hora, por hora; depois as sem hora), **Sem data** e rotinas por parte do dia. | pedido de 2026-12-24 | RF-TAR-QUADRO-001 |
| RN-TAR-QUADRO-002 | As partes do dia usam as **mesmas janelas das refeições** do cardápio (`RN-INI-RESUMO-003`), pela hora do aparelho: **manhã** é a janela do café da manhã (4h01 às 11h); **tarde**, a do almoço e a do lanche da tarde (11h01 às 17h); **noite**, a do jantar e a do lanche da noite (17h01 às 4h). Elas organizam a lista e não são prazo. Se as janelas do cardápio mudarem, estas mudam junto. Cada parte pode ser escondida por grupo, só naquele aparelho. | pedido de 2026-12-24; (decidido em 2026-12-24, TAR-P-04) | RF-TAR-QUADRO-001 |
| RN-TAR-QUADRO-003 | O **progresso** do dia de um membro é "feitas de total". O total soma as rotinas do dia, as tarefas domésticas do dia, as sem data ainda abertas ou feitas no dia e as pendências abertas ou feitas no dia. Pulada sai do total. Filtro e parte do dia escondida não mudam a conta. | derivado de `RF-TAR-QUADRO-001`; (decidido em 2026-12-24, TAR-P-07) | RF-TAR-QUADRO-001 |
| RN-TAR-QUADRO-004 | O **dia é o do aparelho** de quem está olhando: o app diz qual é a data de hoje (ex.: "2026-12-23") e pede as tarefas dela. Não existe fuso da família. Com o quadro aberto, a virada do dia aparece sozinha, e as mudanças de outros aparelhos chegam em até 60 segundos (`RNF-DESEMP-011`). | DEC-1244 (decidido em 2026-12-24, TAR-P-04) | RF-TAR-QUADRO-001 |
| RN-TAR-QUADRO-005 | Um **dia passado** mostra como ele terminou: feita, pulada ou não feita, sem cor de erro nem contagem. Um **dia futuro** mostra só o que está previsto e não repete as pendências de hoje. Pode-se navegar até 12 meses para trás e para a frente. | `DEC-1241`; (decidido em 2026-12-24, TAR-P-17) | RF-TAR-QUADRO-002 |
| RN-TAR-QUADRO-006 | A **semana** mostra sete dias e começa no dia que o idioma do app define. No celular, um membro por vez; em telas largas, todos. | pedido de 2026-12-24 | RF-TAR-QUADRO-002 |
| RN-TAR-QUADRO-007 | O **filtro** liga e desliga: concluídas, puladas, pendentes, livres e cada membro. A escolha é daquele aparelho e fica guardada; o quadro indica quando há filtro ligado e oferece "Limpar filtros". Tudo começa ligado. | pedido de 2026-12-24 | RF-TAR-QUADRO-003 |
| RN-TAR-QUADRO-008 | A **busca** procura no título e na descrição, sem diferenciar maiúsculas nem acentos, a partir de 2 caracteres. Mostra cada tarefa uma vez, com o tipo, a quem cabe e a próxima data. | pedido de 2026-12-24 | RF-TAR-QUADRO-004 |
| RN-TAR-QUADRO-009 | Marcar como feita é um toque e não pede confirmação. O registro guarda **por quem conta**, **quem marcou** e **quando**. Desmarcar volta ao estado anterior. | pedido de 2026-12-24 | RF-TAR-QUADRO-005 |
| RN-TAR-QUADRO-010 | Cada ocorrência é feita uma vez só. Se duas pessoas marcam quase juntas, vale a primeira, e a segunda vê a tarefa feita, sem erro. | derivado de `RF-TAR-QUADRO-005` | RF-TAR-QUADRO-005 |
| RN-TAR-QUADRO-011 | Uma pendência feita com atraso conta no **dia em que foi feita**. Dá para corrigir as marcações dos **últimos 7 dias**, abrindo o dia: a correção vale para aquele dia. Antes disso, o dia fica só para consulta. | (decidido em 2026-12-24, TAR-P-03) | RF-TAR-QUADRO-005 |
| RN-TAR-QUADRO-012 | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). | `PQ-028`, `PQ-144`; (decidido em 2026-12-24, TAR-P-09) | RF-TAR-QUADRO-005, RF-TAR-QUADRO-006, RF-TAR-QUADRO-007, RF-TAR-QUADRO-008, RF-TAR-QUADRO-009 |
| RN-TAR-QUADRO-013 | O **dependente com conta** vê o próprio grupo e as livres. Marca e desmarca as próprias tarefas e pode fazer uma livre. Não cria, não edita, não pula, não exclui e não vê o grupo de outro membro. O serviço recusa o que a tela não oferece. | `RN-IDF-MEMBRO-007`; (decidido em 2026-12-24, TAR-P-09) | RF-TAR-QUADRO-005, RF-TAR-QUADRO-009 |
| RN-TAR-QUADRO-014 | **Pular** vale para uma ocorrência de tarefa que se repete, rotina ou tarefa doméstica. Ela sai do total do dia, não vira pendência e pode ser desfeita enquanto não começar outra. Tarefa que não se repete não é pulada: muda-se a data ou exclui-se. | pedido de 2026-12-24 | RF-TAR-QUADRO-006 |
| RN-TAR-QUADRO-015 | Editar uma tarefa que se repete pergunta o alcance: **só esta** ou **esta e as próximas**. Mudar a repetição só aceita "esta e as próximas". O que já passou nunca muda. Em tarefa de vários membros, a edição pergunta também se vale para um ou para todos. | pedido de 2026-12-24 | RF-TAR-QUADRO-007 |
| RN-TAR-QUADRO-016 | Excluir uma tarefa que se repete oferece **só esta**, **esta e as próximas** (mantém o histórico) e **excluir tudo** (apaga também o histórico). Sempre pede confirmação e diz o que será perdido. | pedido de 2026-12-24 | RF-TAR-QUADRO-008 |
| RN-TAR-QUADRO-017 | Os limites do formulário valem na criação e na edição: título de 1 a 60 caracteres e descrição de até 500. Quem salva uma tarefa que outra pessoa mudou ou excluiu é avisado e não sobrescreve sem saber. | derivado de `RF-TAR-QUADRO-007` | RF-TAR-QUADRO-007 |
| RN-TAR-QUADRO-018 | Quando um membro conclui **todas** as tarefas de hoje (progresso completo, com pelo menos uma feita), o app comemora com uma animação curta, uma vez por dia em cada aparelho, e o serviço publica um evento. Tarefas livres não contam. A animação não bloqueia a tela e respeita o movimento reduzido do sistema. | DEC-1245; revisão r01 (TAR-P-16) | RF-TAR-QUADRO-010 |
| RN-TAR-QUADRO-019 | Uma família tem até **500 tarefas ativas** ao mesmo tempo. Cada rotina ou tarefa que se repete conta uma vez. Ao criar a 501ª, o app não cria e pede para excluir alguma. | `DEC-1256` (decidido em 2026-12-24) | RF-TAR-ROTINA-001, RF-TAR-CHORE-001 |
