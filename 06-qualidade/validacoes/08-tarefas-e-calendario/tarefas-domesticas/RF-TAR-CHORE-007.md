---
id: VAL-RF-TAR-CHORE-007
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario]
afeta: []
rf: RF-TAR-CHORE-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-TAR-CHORE-007 Revezar entre membros

Requisito: [RF-TAR-CHORE-007](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-007--revezar-entre-membros-decidido-em-2026-12-24-tar-p-06) · capacidade `tarefas-domesticas` · matriz: [RF-TAR-CHORE-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-CHORE-007` | `e83a95cec02f9599` | — |
| Cenário | `Uma vez de cada` | `9c6ce051e079d937` | — |
| Cenário | `Quem não fez passa a vez` | `256824d8340bea3d` | — |
| Cenário | `Trocar a vez` | `657d1c26d14e22d6` | — |
| RN | `RN-TAR-CHORE-015` | `f2144fd5bf461c5b` | — |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `fe64695f38cfbdfe` | — |
| Contrato | `codigo/contratos/planner/queries/GetTaskBoard.v1.json` | `6a0c0a4cfc0a0acf` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-CHORE-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Uma vez de cada | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C02 Quem não fez passa a vez | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore.test.ts` | Local (Vitest) | E1 | passou |
| C03 Trocar a vez |  |  |  |  |  |  |
| C03 Trocar a vez | tar | unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-editar.test.ts` | Local (Vitest) | E2 | passou |
| C01 Uma vez de cada | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-007.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Quem não fez passa a vez | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-007.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Trocar a vez | web | mockado | `codigo/apps/web-app/modules/tasks/tests/rf-tar-chore-007.test.tsx` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `2438fb8d4` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#542; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-24 | `54445ad57e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#557; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E3 | 2026-12-24 | `8a3ca8a311` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E4 | 2026-12-24 | `3274b4489b` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
