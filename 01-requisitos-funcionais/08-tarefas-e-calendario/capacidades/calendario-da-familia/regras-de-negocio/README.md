---
id: RN-TAR-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-CALENDARIO-001 | O calendário tem três modos: **Agenda** (lista por dia), **Semana** e **Mês**. O app lembra o último modo naquele aparelho. A semana começa no dia que o idioma define. | pedido de 2026-12-24 | RF-TAR-CALENDARIO-001 |
| RN-TAR-CALENDARIO-002 | Eventos de dia inteiro vêm no topo; os outros, por hora. Evento de vários dias aparece em cada dia. O que já passou fica esmaecido e continua com contraste de leitura (`RNF-USAB-008`). Dia vazio mostra "Sem eventos". | pedido de 2026-12-24 | RF-TAR-CALENDARIO-001 |
| RN-TAR-CALENDARIO-003 | O horário de um evento é guardado em **UTC** e aparece no fuso do aparelho. Evento de dia inteiro é só uma data e não muda de dia por causa do fuso. | DEC-1244 (decidido em 2026-12-24, TAR-P-04) | RF-TAR-CALENDARIO-001 |
| RN-TAR-CALENDARIO-004 | Um evento tem título (1 a 100 caracteres), início e fim ou dia inteiro, participantes, local (até 200), notas (até 1.000), repetição e lembretes. O título e o início são obrigatórios. O fim não pode ser antes do início. | `VIS-FASE-3` | RF-TAR-CALENDARIO-002 |
| RN-TAR-CALENDARIO-005 | A repetição é diária, semanal (com dias da semana), mensal (dos dois jeitos de `RN-TAR-CHORE-016`) ou anual, a cada N, com fim opcional. | `VIS-FASE-3` | RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003 |
| RN-TAR-CALENDARIO-006 | Os participantes são membros da família; sem ninguém escolhido, o evento é **da família toda**. O autor fica registrado. Conflito de horário de um participante é avisado e não impede salvar. | (decidido em 2026-12-24, TAR-P-09) | RF-TAR-CALENDARIO-002, RF-TAR-CALENDARIO-003 |
| RN-TAR-CALENDARIO-007 | Editar ou excluir evento que se repete pergunta o alcance: só este, este e os próximos ou todos. Evento de agenda conectada só pode ser mudado na agenda de origem. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-CALENDARIO-003 |
| RN-TAR-CALENDARIO-008 | O filtro liga e desliga membros, agendas conectadas e camadas. Eventos da família toda aparecem com qualquer membro ligado. A escolha é daquele aparelho. | pedido de 2026-12-24 | RF-TAR-CALENDARIO-004 |
| RN-TAR-CALENDARIO-009 | A busca procura no título, no local e nas notas, de 12 meses para trás a 12 para a frente. Evento "Ocupado" não tem texto para achar. | pedido de 2026-12-24 | RF-TAR-CALENDARIO-005 |
| RN-TAR-CALENDARIO-010 | O calendário pode mostrar **camadas** de outros módulos: tarefas domésticas com data, refeições do cardápio e treinos do plano. Começam desligadas. **Rotinas nunca entram no calendário**, para não encher os dias. | (decidido em 2026-12-24, TAR-P-15) | RF-TAR-CALENDARIO-006 |
| RN-TAR-CALENDARIO-011 | Uma camada é só leitura, leva ao item no módulo dono e segue a permissão dele. Falha numa camada não esconde os eventos. O calendário não guarda cópia desses dados. | `VIS-FASE-3`; ADR-0042 | RF-TAR-CALENDARIO-006 |
| RN-TAR-CALENDARIO-012 | Todo adulto vê, cria, edita e exclui eventos da família. O dependente com conta vê os eventos em que participa e os da família toda, sem editar. | `RN-IDF-MEMBRO-007`; (decidido em 2026-12-24, TAR-P-09) | RF-TAR-CALENDARIO-007 |
