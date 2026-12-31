---
id: VAL-RF-TAR-ESTRELA-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario]
afeta: []
rf: RF-TAR-ESTRELA-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ESTRELA-001 Dar estrelas a uma tarefa

Requisito: [RF-TAR-ESTRELA-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-001--dar-estrelas-a-uma-tarefa-decidido-em-2026-12-24-tar-p-20) · capacidade `estrelas-e-recompensas` · matriz: [RF-TAR-ESTRELA-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ESTRELA-001` | `af62eed3d8ebab38` | — |
| Cenário | `Tarefa com estrelas` | `64d3041fa676dcd1` | — |
| Cenário | `Sem estrelas` | `e1ad00d7d8eed095` | — |
| Cenário | `Valor fora do limite` | `212f99e115157876` | — |
| Cenário | `Mudar o valor depois` | `cea396af3cf464d9` | — |
| RN | `RN-TAR-ESTRELA-001` | `3c30566181ebf2ba` | — |
| RN | `RN-TAR-ESTRELA-002` | `70ab02657d22865b` | — |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `fe64695f38cfbdfe` | — |
| Contrato | `codigo/contratos/planner/commands/CreateRoutine.v1.json` | `34046f14258c223a` | — |
| Contrato | `codigo/contratos/planner/commands/UpdateTask.v1.json` | `4ef71bc35bbea6a6` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ESTRELA-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tarefa com estrelas |  |  |  |  |  |  |
| C02 Sem estrelas |  |  |  |  |  |  |
| C03 Valor fora do limite |  |  |  |  |  |  |
| C04 Mudar o valor depois |  |  |  |  |  |  |
| C01 Tarefa com estrelas | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C02 Sem estrelas | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C03 Valor fora do limite | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C04 Mudar o valor depois | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C01 Tarefa com estrelas | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Sem estrelas | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Valor fora do limite | web | — | N/A — a recusa é do serviço; a tela só oferece valores dentro do limite; provado no servico-tarefas-e-calendario | — | — | — |
| C04 Mudar o valor depois | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `b80752aea` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#653; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-25 | `96c6187661` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
