---
id: VAL-RF-TAR-QUADRO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario]
afeta: []
rf: RF-TAR-QUADRO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-QUADRO-001 Ver o dia de cada membro

Requisito: [RF-TAR-QUADRO-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-001--ver-o-dia-de-cada-membro) · capacidade `quadro-de-tarefas` · matriz: [RF-TAR-QUADRO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-QUADRO-001` | `1fa4edc840750d75` | — |
| Cenário | `Um grupo por membro` | `bc7eea4a27bf558a` | — |
| Cenário | `Progresso do dia` | `273cb6dad0c88a88` | — |
| Cenário | `Escolher um membro no celular` | `0b9cf23b71e18e44` | — |
| Cenário | `Mostrar só uma parte do dia` | `f207bd9541008ad5` | — |
| Cenário | `Quadro aberto na virada do dia` | `8e6cc5adbf8dbbaa` | — |
| Cenário | `Mudança feita em outro aparelho` | `cca6cacecdac786d` | — |
| Cenário | `Família sem tarefas` | `99ca242e3199ff89` | — |
| RN | `RN-TAR-QUADRO-001` | `6809b96d22bd71fb` | — |
| RN | `RN-TAR-QUADRO-002` | `f7a63ba5cb8ec642` | — |
| RN | `RN-TAR-QUADRO-003` | `65b9684ed7682d05` | — |
| RN | `RN-TAR-QUADRO-004` | `929e0600a8da591a` | — |
| Contrato | `codigo/contratos/planner/queries/GetTaskBoard.v1.json` | `6a0c0a4cfc0a0acf` | — |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `5aa19e79dfaea0e1` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `322dbe14ab5ce256` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-QUADRO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Um grupo por membro | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C02 Progresso do dia | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-quadro.test.ts` | Local (Vitest) | E1 | passou |
| C03 Escolher um membro no celular | tar | — | N/A — a escolha do membro no celular é da tela; o serviço devolve sempre todos os grupos | — | — | — |
| C04 Mostrar só uma parte do dia | tar | — | N/A — o filtro por parte do dia é da tela, sobre o quadro já lido | — | — | — |
| C05 Quadro aberto na virada do dia | tar | — | N/A — a tela relê o quadro com a nova data local; o serviço recebe a data pronta | — | — | — |
| C06 Mudança feita em outro aparelho | tar | — | N/A — a releitura do quadro é da tela (RF-APP-DADOS) | — | — | — |
| C07 Família sem tarefas | tar | — | N/A — a explicação e os botões são da tela; o serviço devolve o quadro vazio | — | — | — |
| C01 Um grupo por membro | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Progresso do dia | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Escolher um membro no celular | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Mostrar só uma parte do dia | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Quadro aberto na virada do dia | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C05 Quadro aberto na virada do dia | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Mudança feita em outro aparelho | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Mudança feita em outro aparelho | web | mockado (tela com gateway em memória, jsdom) | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E2 | passou |
| C07 Família sem tarefas | web | unitário | `codigo/apps/web-app/modules/tasks/tests/rf-tar-quadro-001.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `36bc88f75` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#624; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2026-12-25 | `7a0171ce84` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
