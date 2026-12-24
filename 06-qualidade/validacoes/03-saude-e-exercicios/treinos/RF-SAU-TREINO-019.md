---
id: VAL-RF-SAU-TREINO-019
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario]
afeta: [servico-saude, app-android, app-ios, web-app]
rf: RF-SAU-TREINO-019
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-SAU-TREINO-019 Padrões de série do membro

Requisito: [RF-SAU-TREINO-019](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-019--padrões-de-série-do-membro) · capacidade `treinos` · matriz: [RF-SAU-TREINO-019](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-SAU-TREINO-019` | `5b4debcbe230fda5` | — |
| Cenário | `Mudar os padrões` | `527e2ccea0792c85` | — |
| Cenário | `Exercício por tempo` | `d5bc14498049d89e` | — |
| Cenário | `Sem preferência` | `6625d2de679c292f` | — |
| Cenário | `Padrões de quem monta para outro` | `e113ce3dfea13b40` | — |
| Cenário | `Responsável define os do dependente` | `787e2e2ed853b675` | — |
| Cenário | `Valor fora do limite` | `a3fe600784e965cd` | — |
| Cenário | `Outro adulto não muda os padrões` | `5f8b067e844eabd6` | — |
| Cenário | `Exercício com cronômetro (proposta, 2026-12-24)` | `b0509eb4436a7724` | — |
| RN | `RN-SAU-TREINO-019` | `a402d4f1c2841499` | — |
| Contrato | `codigo/contratos/health/queries/GetTrainingDefaults.v1.json` | `4ed4834061c53e45` | — |
| Contrato | `codigo/contratos/health/commands/SetTrainingDefaults.v1.json` | `7ae060c376b28275` | — |
| Contrato | `codigo/contratos/health/events/TrainingDefaultsSet.v1.json` | `766d4d016b45b1ec` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-SAU-TREINO-019` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mudar os padrões | sau, and, ios, web |  |  |  |  |  |
| C02 Exercício por tempo | sau, and, ios, web |  |  |  |  |  |
| C03 Sem preferência | sau, and, ios, web |  |  |  |  |  |
| C04 Padrões de quem monta para outro | sau, and, ios, web |  |  |  |  |  |
| C05 Responsável define os do dependente | sau, and, ios, web |  |  |  |  |  |
| C06 Valor fora do limite | sau, and, ios, web |  |  |  |  |  |
| C07 Outro adulto não muda os padrões | sau, and, ios, web |  |  |  |  |  |
| C08 Exercício com cronômetro (proposta, 2026-12-24) | sau, and, ios, web |  |  |  |  |  |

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
