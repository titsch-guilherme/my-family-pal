---
id: RN-TAR-ESTRELA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-31
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-ESTRELA-001 | Uma tarefa pode valer de **0 a 10 estrelas**. Começa em 0: quem não usa estrelas não vê nada sobre elas. Só adultos definem o valor. | `DEC-1247`; (decidido em 2026-12-24, TAR-P-20) | RF-TAR-ESTRELA-001 |
| RN-TAR-ESTRELA-002 | Mudar o valor vale para as próximas ocorrências. O que já foi ganho não muda. | derivado de `RN-TAR-QUADRO-015` | RF-TAR-ESTRELA-001 |
| RN-TAR-ESTRELA-003 | As estrelas entram quando a tarefa é marcada como feita e vão para **por quem ela conta**. Cada ocorrência dá estrelas uma vez só, com o valor daquele momento. | `DEC-1247` | RF-TAR-ESTRELA-002 |
| RN-TAR-ESTRELA-004 | Desmarcar tira as mesmas estrelas. Se elas já foram gastas, o saldo fica negativo até a pessoa ganhar mais; o resgate não é desfeito. | derivado de `RN-TAR-QUADRO-009`; (decidido em 2026-12-24, TAR-P-20) | RF-TAR-ESTRELA-002 |
| RN-TAR-ESTRELA-005 | Pular, passar em branco ou não fazer **nunca tira estrelas**. O app não usa estrelas como castigo. | `DEC-1241`; (decidido em 2026-12-24, TAR-P-20) | RF-TAR-ESTRELA-002 |
| RN-TAR-ESTRELA-006 | O **saldo** é a soma do histórico, menos o que está reservado em pedidos. O histórico mostra data, motivo, quantidade e quem lançou. Estrelas não vencem. | derivado de `RF-TAR-ESTRELA-003`; (decidido em 2026-12-24, TAR-P-20) | RF-TAR-ESTRELA-003 |
| RN-TAR-ESTRELA-007 | Adultos veem as estrelas de todos; o dependente com conta vê só as próprias. **Não há ranking nem comparação**: os membros seguem a ordem da família, e a comemoração não cita outra pessoa. | INI-P-14, na parte que continua valendo; (decidido em 2026-12-24, TAR-P-21) | RF-TAR-ESTRELA-003 |
| RN-TAR-ESTRELA-008 | Uma recompensa tem título (1 a 60 caracteres), ícone, descrição opcional (até 500), custo de 1 a 1.000 estrelas e para quem vale (um ou mais membros; todos, se ninguém mudar). Até 50 por família. Só adultos criam, editam e excluem. | `DEC-1247`; (decidido em 2026-12-24, TAR-P-22) | RF-TAR-ESTRELA-004 |
| RN-TAR-ESTRELA-009 | Mudar ou excluir uma recompensa não altera os resgates já feitos. Pedidos ainda sem resposta são cancelados na exclusão, e as estrelas voltam. | derivado de `RF-TAR-ESTRELA-004` | RF-TAR-ESTRELA-004 |
| RN-TAR-ESTRELA-010 | O adulto resgata direto, para si ou para outro membro. O **dependente com conta pede**, e um adulto aceita ou recusa. As estrelas do pedido ficam reservadas até a resposta. Se for recusado, elas voltam na hora, e só quem pediu vê a recusa, por 7 dias ou até pedir a mesma recompensa de novo (decidido em 2026-12-27, `PQ-1267`). | (decidido em 2026-12-24, TAR-P-22) | RF-TAR-ESTRELA-005 |
| RN-TAR-ESTRELA-011 | O resgate exige saldo suficiente e é conferido no serviço, numa gravação única. Sem saldo, o app diz quantas estrelas faltam. | derivado de `RF-TAR-ESTRELA-005` | RF-TAR-ESTRELA-005 |
| RN-TAR-ESTRELA-012 | O pedido aparece para os adultos na tela de recompensas e como um aviso discreto em Tarefas. Não há notificação no aparelho nesta fase. | (decidido em 2026-12-24, TAR-P-22) | RF-TAR-ESTRELA-005 |
| RN-TAR-ESTRELA-013 | Um adulto pode dar ou tirar de 1 a 100 estrelas de cada vez, com motivo obrigatório (até 100 caracteres). Correção é sempre uma linha nova: o histórico não é apagado. | (decidido em 2026-12-24, TAR-P-22) | RF-TAR-ESTRELA-006 |
