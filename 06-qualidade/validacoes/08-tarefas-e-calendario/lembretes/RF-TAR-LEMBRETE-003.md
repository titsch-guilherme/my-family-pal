---
id: VAL-RF-TAR-LEMBRETE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario]
afeta: [servico-tarefas-e-calendario, servico-notificacoes]
rf: RF-TAR-LEMBRETE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-LEMBRETE-003 Lembrar de um evento

Requisito: [RF-TAR-LEMBRETE-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-003--lembrar-de-um-evento) · capacidade `lembretes` · matriz: [RF-TAR-LEMBRETE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-LEMBRETE-003` | `cf17b6e167ee0bee` | — |
| Cenário | `Antes do evento` | `725bbaf27851bf4a` | — |
| Cenário | `Participante sem conta` | `7bc483df9f236684` | — |
| Cenário | `Evento cancelado` | `d5f660f7d1f2ba20` | — |
| Cenário | `Agenda conectada` | `de0e2eb60985ea7c` | — |
| RN | `RN-TAR-LEMBRETE-003` | `980d3f5f8693ea54` | — |
| RN | `RN-TAR-LEMBRETE-005` | `edbc7d8b6e456526` | — |
| RN | `RN-TAR-LEMBRETE-007` | `d984dc16f8ce7993` | — |
| Contrato | `codigo/contratos/planner/commands/CreateEvent.v1.json` | `ecc27dc1e10d75de` | — |
| Contrato | `codigo/contratos/planner/events/ReminderCancelled.v1.json` | `bf8b081d1b0fc7a5` | — |
| Contrato | `codigo/contratos/planner/events/ReminderScheduled.v1.json` | `f5cb53406a16c2b2` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateEvent.v1.json` | `1b45cfbb09a08712` | — |
| Tela | `tarefas-e-calendario/FormularioEvento` | `9d583da72437a98c` | — |
| Tela | `tarefas-e-calendario/Lembretes` | `b203b4a59064b4d3` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-LEMBRETE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Antes do evento | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |
| C01 Antes do evento | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E4 | passou |
| C02 Participante sem conta | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |
| C02 Participante sem conta | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E4 | passou |
| C03 Evento cancelado | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |
| C03 Evento cancelado | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E4 | passou |
| C04 Agenda conectada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |
| C04 Agenda conectada | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E4 | passou |
| C01 Antes do evento | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-lembrete-003.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Evento cancelado | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-lembrete-003.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Participante sem conta | web | — | N/A — quem decide o envio é o serviço, e o caso não pede teste na tela; provado nos dois serviços | — | — | — |
| C04 Agenda conectada | web | — | N/A — quem decide o envio é o serviço, e o caso não pede teste na tela; provado nos dois serviços | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `b39decaff` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1110; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `861051a65` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1110, depois da revisão; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2026-12-31 | `4159daf57` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E4 | 2026-12-31 | `a53470493` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111, depois da revisão; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E5 | 2026-12-31 | `2d7e8c4082` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
