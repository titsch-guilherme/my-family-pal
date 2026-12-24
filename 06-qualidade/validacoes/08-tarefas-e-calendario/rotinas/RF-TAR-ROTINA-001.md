---
id: VAL-RF-TAR-ROTINA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/historias-de-usuario]
afeta: []
rf: RF-TAR-ROTINA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ROTINA-001 Criar uma rotina

Requisito: [RF-TAR-ROTINA-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas/historias-de-usuario/README.md#rf-tar-rotina-001--criar-uma-rotina) · capacidade `rotinas` · matriz: [RF-TAR-ROTINA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ROTINA-001` | `c6267813e3fa4588` | — |
| Cenário | `Rotina diária` | `6fe5dd6dc0776252` | — |
| Cenário | `Dias da semana` | `d820bcc81d0d0e35` | — |
| Cenário | `Mais de uma parte do dia` | `04a2db7ea928bbf4` | — |
| Cenário | `Campos obrigatórios` | `bc2faca4b197c895` | — |
| Cenário | `Ícone sugerido` | `f1f96493660b843e` | — |
| RN | `RN-TAR-ROTINA-001` | `9a81c1584a2f6fe9` | — |
| RN | `RN-TAR-ROTINA-002` | `942f571d0ce51d6e` | — |
| RN | `RN-TAR-ROTINA-003` | `f02bafad14440b30` | — |
| RN | `RN-TAR-ROTINA-008` | `60033e173b727c09` | — |
| Contrato | `codigo/contratos/planner/commands/CreateRoutine.v1.json` | `34046f14258c223a` | — |
| Contrato | `codigo/contratos/planner/events/TaskCreated.v1.json` | `64f1bc5d2b521951` | — |
| Tela | `tarefas-e-calendario/FormularioTarefa` | `d990e1dfafaff174` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ROTINA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Rotina diária | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-rotina.test.ts` | Local (Vitest) | E1 | passou |
| C02 Dias da semana | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-rotina.test.ts` | Local (Vitest) | E1 | passou |
| C03 Mais de uma parte do dia | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-rotina.test.ts` | Local (Vitest) | E1 | passou |
| C04 Campos obrigatórios | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-rotina.test.ts` | Local (Vitest) | E1 | passou |
| C05 Ícone sugerido | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-rotina.test.ts` | Local (Vitest) | E1 | passou |
| C01 Rotina diária | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-rotina-001.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Dias da semana | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-rotina-001.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Mais de uma parte do dia | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-rotina-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Campos obrigatórios | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-rotina-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Ícone sugerido | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-rotina-001.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `8a3ca8a311` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
