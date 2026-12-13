---
id: VAL-RF-IDF-TESTE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-TESTE-002 Entrar com e-mail e senha na build de dev

Requisito: [RF-IDF-TESTE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-002--entrar-com-e-mail-e-senha-na-build-de-dev) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-002` | `dfab439c25500c53` | — |
| Cenário | `Formulário visível na build de dev com o toggle ligado` | `b39dcbc9365f4b8c` | — |
| Cenário | `Entrar com a conta de teste` | `f907cb37e9c23f28` | — |
| Cenário | `Sessão igual à do login com Google` | `573feb152f692b36` | — |
| Cenário | `E-mail ou senha incorretos` | `a95a56e1696a6a8e` | — |
| Cenário | `Campos vazios` | `3febc9fc76e8bd7a` | — |
| Cenário | `Toggle desligado` | `5ecf13bcef00945f` | — |
| Cenário | `Build de prod` | `717b0597472c0b40` | — |
| RN | `RN-IDF-TESTE-005` | `78d987e2758a273e` | — |
| RN | `RN-IDF-TESTE-006` | `ac29e516f546c9f3` | — |
| RN | `RN-IDF-TESTE-007` | `b838dabc5b360ee6` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Formulário visível na build de dev com o toggle ligado |  |  |  |  |  |  |
| C02 Entrar com a conta de teste |  |  |  |  |  |  |
| C03 Sessão igual à do login com Google |  |  |  |  |  |  |
| C04 E-mail ou senha incorretos |  |  |  |  |  |  |
| C05 Campos vazios |  |  |  |  |  |  |
| C06 Toggle desligado |  |  |  |  |  |  |
| C07 Build de prod |  |  |  |  |  |  |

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
