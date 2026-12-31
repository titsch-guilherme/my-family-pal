---
id: VAL-RF-TAR-AGENDA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario]
afeta: [servico-tarefas-e-calendario]
rf: RF-TAR-AGENDA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-AGENDA-001 Conectar uma conta do Google

Requisito: [RF-TAR-AGENDA-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-001--conectar-uma-conta-do-google-decidido-em-2026-12-24-tar-p-10) · capacidade `agendas-externas` · matriz: [RF-TAR-AGENDA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-AGENDA-001` | `e903acef46a54f39` | — |
| Cenário | `Conectar` | `c514763ab831b9bb` | — |
| Cenário | `Conta diferente da do login` | `f03a557a331b733a` | — |
| Cenário | `Autorização recusada` | `4b3e41d7e7c32680` | — |
| Cenário | `Só leitura` | `a470274d76903272` | — |
| RN | `RN-TAR-AGENDA-001` | `be31c9bd73a49ce1` | — |
| RN | `RN-TAR-AGENDA-002` | `579bef0f161069eb` | — |
| RN | `RN-TAR-AGENDA-003` | `e8e8d16d073d97d0` | — |
| Contrato | `codigo/contratos/planner/events/CalendarAccountConnected.v1.json` | `44aa2e1816178b02` | — |
| Contrato | `codigo/contratos/planner/commands/FinishCalendarConnection.v1.json` | `4e9ae6d76b400162` | — |
| Contrato | `codigo/contratos/planner/commands/StartCalendarConnection.v1.json` | `02b7077c15b8dd2e` | — |
| Tela | `tarefas-e-calendario/AgendasConectadas` | `0addf9a6915e2d94` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-AGENDA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conectar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-google.test.ts` | Local (Vitest) | E1 | passou |
| C02 Conta diferente da do login | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-google.test.ts` | Local (Vitest) | E1 | passou |
| C03 Autorização recusada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-google.test.ts` | Local (Vitest) | E1 | passou |
| C04 Só leitura | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-google.test.ts` | Local (Vitest) | E1 | passou |
| C01 Conectar | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-001-005.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Conta diferente da do login | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-001-005.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Autorização recusada | web | mockado | `codigo/apps/web-app/modules/calendar/tests/rf-tar-agenda-001-005.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Só leitura | web | — | N/A — a permissão pedida ao Google é do serviço; a tela diz o que será lido (C01) | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `5a90910bf` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1109; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `2c014b2ac3` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
