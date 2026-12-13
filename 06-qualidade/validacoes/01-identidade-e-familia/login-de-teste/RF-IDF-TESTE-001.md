---
id: VAL-RF-IDF-TESTE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-TESTE-001 Criar conta de teste por API

Requisito: [RF-IDF-TESTE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-001--criar-conta-de-teste-por-api) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-001` | `d40e3c12c08ced51` | — |
| Cenário | `Conta criada pelo pré-voo` | `63a184169953c579` | — |
| Cenário | `Conta nasce vazia` | `841f0aee2f0bc055` | — |
| Cenário | `Chave ausente ou errada` | `7169adba2bf99e04` | — |
| Cenário | `Quem chama não escolhe o e-mail` | `aab9cbcb45c47b7f` | — |
| Cenário | `Senha fraca` | `5549666909aaf8ec` | — |
| Cenário | `Teto de contas de teste` | `044cb7e763d2f951` | — |
| RN | `RN-IDF-TESTE-001` | `a50aa9f5dd89ae85` | — |
| RN | `RN-IDF-TESTE-002` | `250ee663c059dc6f` | — |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` | — |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` | — |
| RN | `RN-IDF-TESTE-008` | `b13fd2106374c44d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conta criada pelo pré-voo |  |  |  |  |  |  |
| C02 Conta nasce vazia |  |  |  |  |  |  |
| C03 Chave ausente ou errada |  |  |  |  |  |  |
| C04 Quem chama não escolhe o e-mail |  |  |  |  |  |  |
| C05 Senha fraca |  |  |  |  |  |  |
| C06 Teto de contas de teste |  |  |  |  |  |  |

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
