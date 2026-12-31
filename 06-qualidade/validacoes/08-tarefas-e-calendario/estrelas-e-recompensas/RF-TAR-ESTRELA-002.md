---
id: VAL-RF-TAR-ESTRELA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario]
afeta: []
rf: RF-TAR-ESTRELA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-ESTRELA-002 Ganhar estrelas ao concluir

Requisito: [RF-TAR-ESTRELA-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-002--ganhar-estrelas-ao-concluir-decidido-em-2026-12-24-tar-p-20) · capacidade `estrelas-e-recompensas` · matriz: [RF-TAR-ESTRELA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-ESTRELA-002` | `0dc0e7981bf804f4` | — |
| Cenário | `Tarefa feita` | `bfce5495d381c216` | — |
| Cenário | `Desmarcar` | `79b1d896f7f6a805` | — |
| Cenário | `Marcar duas vezes` | `9399e0e58c801885` | — |
| Cenário | `Tarefa livre` | `ba0fd74eb2c7dd0a` | — |
| Cenário | `Pulada ou não feita` | `674d50a3c5515b68` | — |
| Cenário | `Desmarcar depois de gastar` | `e9873685d919ab8b` | — |
| RN | `RN-TAR-ESTRELA-003` | `268ef0dde4ba5a00` | — |
| RN | `RN-TAR-ESTRELA-004` | `95de167a5d8032af` | — |
| RN | `RN-TAR-ESTRELA-005` | `a09b679c9f39c20c` | — |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` | — |
| Contrato | `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` | `0f73be24b99c9645` | — |
| Contrato | `codigo/contratos/planner/events/StarsChanged.v1.json` | `fc2accd63338b6b7` | — |
| Tela | `tarefas-e-calendario/Estrelas` | `859a521bc4944eba` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-ESTRELA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tarefa feita |  |  |  |  |  |  |
| C02 Desmarcar |  |  |  |  |  |  |
| C03 Marcar duas vezes |  |  |  |  |  |  |
| C04 Tarefa livre |  |  |  |  |  |  |
| C05 Pulada ou não feita |  |  |  |  |  |  |
| C06 Desmarcar depois de gastar |  |  |  |  |  |  |
| C01 Tarefa feita | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C02 Desmarcar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C03 Marcar duas vezes | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C04 Tarefa livre | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C05 Pulada ou não feita | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C06 Desmarcar depois de gastar | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela.test.ts` | Local (Vitest) | E1 | passou |
| C01 Tarefa feita | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Desmarcar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Marcar duas vezes | web | — | N/A — não somar duas vezes é do serviço; provado no servico-tarefas-e-calendario | — | — | — |
| C04 Tarefa livre | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Pulada ou não feita | web | — | N/A — quem ganha estrelas é decidido no serviço; a tela mostra o saldo que ele devolve; provado no servico-tarefas-e-calendario | — | — | — |
| C06 Desmarcar depois de gastar | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-estrela.test.tsx` | Local (Vitest) | E2 | passou |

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
