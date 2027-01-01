---
id: RN-TAR-MODELO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/caixa-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-MODELO-001 | A **caixa de tarefas** é da família. Um modelo guarda tipo, título, ícone, descrição, repetição e partes do dia ou hora. Não guarda data nem membros, nem a data em que a repetição termina: quem cria a tarefa escolhe o fim, e o serviço recusa um modelo que o traga (decidido em 2026-12-31, TAR-P-26). Numa repetição por mês, guarda e mostra o jeito escolhido (`RN-TAR-CHORE-016`): a semana e o dia da semana, ou o número do dia. | pedido de 2026-12-24 | RF-TAR-MODELO-001, RF-TAR-MODELO-002 |
| RN-TAR-MODELO-002 | Dois modelos podem ter o mesmo título, mas o app avisa antes e oferece substituir. | derivado de `RF-TAR-MODELO-001` | RF-TAR-MODELO-001 |
| RN-TAR-MODELO-003 | Modelo e tarefa são independentes: mudar ou excluir um não muda o outro. | derivado de `RF-TAR-MODELO-002` | RF-TAR-MODELO-002, RF-TAR-MODELO-003 |
| RN-TAR-MODELO-004 | Só adultos veem a caixa e mexem nela. Até 100 modelos por família. | (decidido em 2026-12-24, TAR-P-09) | RF-TAR-MODELO-003 |
