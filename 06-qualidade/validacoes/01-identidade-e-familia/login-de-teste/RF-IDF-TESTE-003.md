---
id: VAL-RF-IDF-TESTE-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-TESTE-003 Recusa no servidor fora de dev ou com o toggle desligado

Requisito: [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--recusa-no-servidor-fora-de-dev-ou-com-o-toggle-desligado) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-003` | `693295f45b005270` | — |
| Cenário | `Prod não tem o caminho` | `26c5e2d9899fd7f8` | — |
| Cenário | `Toggle desligado em dev recusa a criação` | `a2f1fce928093db6` | — |
| Cenário | `Toggle desligado em dev recusa o login e a renovação` | `46983d21a71a5382` | — |
| Cenário | `Senha só para contas de teste` | `ca6b61ed1fa56c37` | — |
| Cenário | `Conta Google não é afetada` | `1fa06d1043740850` | — |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` | — |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` | — |
| RN | `RN-IDF-TESTE-009` | `e4d11e2388fdff9a` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Prod não tem o caminho |  |  |  |  |  |  |
| C02 Toggle desligado em dev recusa a criação |  |  |  |  |  |  |
| C03 Toggle desligado em dev recusa o login e a renovação |  |  |  |  |  |  |
| C04 Senha só para contas de teste |  |  |  |  |  |  |
| C05 Conta Google não é afetada |  |  |  |  |  |  |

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
