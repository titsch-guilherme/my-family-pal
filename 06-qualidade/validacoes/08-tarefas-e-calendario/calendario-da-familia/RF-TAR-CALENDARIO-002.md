---
id: VAL-RF-TAR-CALENDARIO-002
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario]
afeta: []
rf: RF-TAR-CALENDARIO-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-CALENDARIO-002 Criar um evento

Requisito: [RF-TAR-CALENDARIO-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-002--criar-um-evento) · capacidade `calendario-da-familia` · matriz: [RF-TAR-CALENDARIO-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CALENDARIO-002` | `11f0a0c86460d200` | — |
| Cenário | `Evento com hora` | `5e9380518c95aced` | — |
| Cenário | `Dia inteiro` | `da333a9fc4e4176a` | — |
| Cenário | `Repetição` | `2502828a2651a34a` | — |
| Cenário | `Fim antes do início` | `ad6cb3ca30067028` | — |
| Cenário | `Conflito de horário` | `109bee6ebf6f05b4` | — |
| RN | `RN-TAR-CALENDARIO-004` | `50bf1cb3b49d475d` | — |
| RN | `RN-TAR-CALENDARIO-005` | `094929a8e2db4a3d` | — |
| RN | `RN-TAR-CALENDARIO-006` | `940d02e4201e8d8f` | — |
| Contrato | `codigo/contratos/planner/events/CalendarEventCreated.v1.json` | `65e13de6dfddd233` | — |
| Contrato | `codigo/contratos/planner/commands/CreateEvent.v1.json` | `ecc27dc1e10d75de` | — |
| Tela | `tarefas-e-calendario/FormularioEvento` | `9d583da72437a98c` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CALENDARIO-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Evento com hora |  |  |  |  |  |  |
| C02 Dia inteiro |  |  |  |  |  |  |
| C03 Repetição |  |  |  |  |  |  |
| C04 Fim antes do início |  |  |  |  |  |  |
| C05 Conflito de horário |  |  |  |  |  |  |
| C01 Evento com hora | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dia inteiro | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C03 Repetição | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C04 Fim antes do início | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C05 Conflito de horário | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E1 | passou |
| C01 Evento com hora | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dia inteiro | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Repetição | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Fim antes do início | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Conflito de horário | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Todo mês, pela semana | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario.test.ts` | Local (Vitest) | E3 | passou |
| C06 Todo mês, pela semana | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-calendario-002.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `6665c64e7` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1107; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1132; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2027-01-01 | `50e09309b9` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1138; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E4 | 2027-01-01 | `c7e3ef7e9a` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1138; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
