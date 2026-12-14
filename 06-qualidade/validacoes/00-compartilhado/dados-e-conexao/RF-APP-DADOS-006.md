---
id: VAL-RF-APP-DADOS-006
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-APP-DADOS-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-14
---

# Validação — RF-APP-DADOS-006 Voltar de uma criação atualiza a tela de origem

Requisito: [RF-APP-DADOS-006](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-006--voltar-de-uma-criação-atualiza-a-tela-de-origem) · capacidade `dados-e-conexao` · matriz: [RF-APP-DADOS-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-DADOS-006` | `18f068849a68dfe2` | — |
| Cenário | `Criar e voltar` | `2b096f65bc8b101b` | — |
| Cenário | `A lista já tinha itens` | `c28a525382e32425` | — |
| Cenário | `Voltar sem criar` | `b9a30ebba00dbbe1` | — |
| Cenário | `O serviço ainda não mostra o item novo` | `93a3ad25d8ec8562` | — |
| Cenário | `Criação feita por outro caminho` | `ba058a640fe947a8` | — |
| RN | `RN-APP-DADOS-008` | `24e3d9767c9f72ff` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-DADOS-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Criar e voltar | and, ios, web |  |  |  |  |  |
| C02 A lista já tinha itens | and, ios, web |  |  |  |  |  |
| C03 Voltar sem criar | and, ios, web |  |  |  |  |  |
| C04 O serviço ainda não mostra o item novo | and, ios, web |  |  |  |  |  |
| C05 Criação feita por outro caminho | and, ios, web |  |  |  |  |  |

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
