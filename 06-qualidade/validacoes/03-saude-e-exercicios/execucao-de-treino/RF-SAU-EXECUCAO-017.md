---
id: VAL-RF-SAU-EXECUCAO-017
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario]
afeta: []
rf: RF-SAU-EXECUCAO-017
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo

Requisito: [RF-SAU-EXECUCAO-017](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-017--atualizar-o-treino-pelo-resumo-de-um-treino-já-salvo) · capacidade `execucao-de-treino` · matriz: [RF-SAU-EXECUCAO-017](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-EXECUCAO-017` | `f11bbb988b44ba98` | — |
| Cenário | `Abrir o resumo do treino salvo` | `9b1787e0291b8250` | — |
| Cenário | `Levar as mudanças para o treino` | `9ad528f3b7644db3` | — |
| Cenário | `Usar as cargas de hoje` | `d4669b856235f2c7` | — |
| Cenário | `Nenhuma opção marcada` | `3efb002a1fc53dfe` | — |
| Cenário | `Nada a levar` | `4aafb0bddb2ec49c` | — |
| Cenário | `O treino mudou depois` | `d270f4264ccd41d0` | — |
| Cenário | `Treino livre` | `3facaa3715135349` | — |
| Cenário | `Resumo de um dependente` | `3de4b68fff92e3fb` | — |
| RN | `RN-SAU-EXECUCAO-018` | `c8e2ee0645a14fe1` | — |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `14b4cd5d5abdfa45` | — |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` | `ff07e1232034e948` | — |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` | — |
| Contrato | `codigo/contratos/health/events/WorkoutUpdated.v1.json` | `9b541b3c6ea7d0a9` | — |
| Tela | `saude-e-exercicios/ResumoTreino` | `17ff394d07a8379a` | — |
| Componente | `ActionDock` | `d67f7589857e9fd0` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `MuscleMap` | `e811b723aa42df93` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Componente | `StepProgress` | `31f512198ce7e7a4` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-EXECUCAO-017` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Abrir o resumo do treino salvo |  |  |  |  |  |  |
| C02 Levar as mudanças para o treino |  |  |  |  |  |  |
| C03 Usar as cargas de hoje |  |  |  |  |  |  |
| C04 Nenhuma opção marcada |  |  |  |  |  |  |
| C05 Nada a levar |  |  |  |  |  |  |
| C06 O treino mudou depois |  |  |  |  |  |  |
| C07 Treino livre |  |  |  |  |  |  |
| C08 Resumo de um dependente |  |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|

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
