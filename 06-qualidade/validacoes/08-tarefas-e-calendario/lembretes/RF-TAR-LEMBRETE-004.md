---
id: VAL-RF-TAR-LEMBRETE-004
status: rascunho
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario]
afeta: [servico-notificacoes]
rf: RF-TAR-LEMBRETE-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-31
---

# Validação — RF-TAR-LEMBRETE-004 Abrir o item pelo lembrete

Requisito: [RF-TAR-LEMBRETE-004](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-004--abrir-o-item-pelo-lembrete-decidido-em-2026-12-24-tar-p-14) · capacidade `lembretes` · matriz: [RF-TAR-LEMBRETE-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-TAR-LEMBRETE-004` | `7efa62776d0a1310` | — |
| Cenário | `Tocar no lembrete` | `5652754ca85e7c59` | — |
| Cenário | `Item que não existe mais` | `81346891312fd223` | — |
| Cenário | `Esconder detalhes` | `5edb6f623123b44c` | — |
| RN | `RN-TAR-LEMBRETE-008` | `c51b0e27a590c7f7` | — |
| RN | `RN-TAR-LEMBRETE-009` | `4ab4964bb106df1b` | — |
| Contrato | `codigo/contratos/planner/queries/GetEvent.v1.json` | `714b703e37f8b4d7` | — |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `a5c2858743e7db6d` | — |
| Tela | `tarefas-e-calendario/Calendario` | `e26bc6f0f8a74509` | — |
| Tela | `tarefas-e-calendario/Lembretes` | `b203b4a59064b4d3` | — |
| Tela | `tarefas-e-calendario/QuadroTarefas` | `5aa19e79dfaea0e1` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DatePicker` | `c4b326c3acb4046a` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `EventItem` | `8f0b1cf7c3e7b123` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MonthGrid` | `80db64f978f300b8` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Skeleton` | `8c231d77db883013` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TaskItem` | `2ee5e2552a7665d2` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Componente | `Widget` | `dd295e73e86eeee8` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-TAR-LEMBRETE-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Tocar no lembrete | notif | — | N/A — abrir o item é do app; o serviço só leva o destino do toque | — | — | — |
| C02 Item que não existe mais | notif | — | N/A — abrir o item é do app; o serviço só leva o destino do toque | — | — | — |
| C03 Esconder detalhes | notif | unitário | `codigo/servicos/servicos-cqrs/servico-notificacoes/command-side/tests/rf-tar-lembrete.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-31 | `4159daf57` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |
| E2 | 2026-12-31 | `a53470493` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#1111, depois da revisão; anexos em `06-qualidade/auditorias-de-desenvolvimento/08-tarefas-e-calendario/_local/` |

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
