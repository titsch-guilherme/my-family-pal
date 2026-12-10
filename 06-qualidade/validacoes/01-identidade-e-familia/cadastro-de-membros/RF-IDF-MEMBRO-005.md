---
id: VAL-RF-IDF-MEMBRO-005
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, app-android, app-ios]
rf: RF-IDF-MEMBRO-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-MEMBRO-005 Uso do app pelo dependente com conta vinculada

Requisito: [RF-IDF-MEMBRO-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-005--uso-do-app-pelo-dependente-com-conta-vinculada-decidido-em-2026-12-07-pq-026-revisto-em-2026-12-08) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-005` | `c2564eafd1b2f343` | — |
| Cenário | `O que o dependente vê` | `3aca25b1f4f1767b` | — |
| Cenário | `O que o dependente faz` | `a426222dbf597999` | — |
| Cenário | `Responsável e dependente alteram o mesmo dado` | `028937ec5ef57bef` | — |
| Cenário | `Dependente não altera dados de outros membros` | `e953039f52717918` | — |
| RN | `RN-IDF-MEMBRO-006` | `50658fc60dde69a1` | — |
| RN | `RN-IDF-MEMBRO-007` | `41f18b351d826e3b` | — |
| Tela | `identidade-e-familia/InicioDependente` | `7cd4a63ab6f952b3` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 O que o dependente vê | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E1 | passou |
| C01 O que o dependente vê | and |  |  |  |  |  |
| C01 O que o dependente vê | ios |  |  |  |  |  |
| C02 O que o dependente faz | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E1 | passou |
| C02 O que o dependente faz | and |  |  |  |  |  |
| C02 O que o dependente faz | ios |  |  |  |  |  |
| C03 Responsável e dependente alteram o mesmo dado | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E1 | passou |
| C03 Responsável e dependente alteram o mesmo dado | and |  |  |  |  |  |
| C03 Responsável e dependente alteram o mesmo dado | ios |  |  |  |  |  |
| C04 Dependente não altera dados de outros membros | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-005.test.ts` | Local (Vitest) | E1 | passou |
| C04 Dependente não altera dados de outros membros | and |  |  |  |  |  |
| C04 Dependente não altera dados de outros membros | ios |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |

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
