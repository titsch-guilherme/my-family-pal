---
id: VAL-RF-IDF-FAMILIA-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-FAMILIA-006 Remover membro adulto

Requisito: [RF-IDF-FAMILIA-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-006--remover-membro-adulto) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-006` | `cec25e31a32edfc2` | — |
| Cenário | `Remover adulto ativo` | `df4c7a233937cfa7` | — |
| Cenário | `Não remove a si mesmo` | `57a21df468eb1fb6` | — |
| Cenário | `Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024)` | `f2f342e3b25b46ef` | — |
| Cenário | `Membro pendente` | `4e0c6f2d43cb80e0` | — |
| RN | `RN-IDF-FAMILIA-001` | `531fe3d9482f843e` | — |
| RN | `RN-IDF-FAMILIA-006` | `bc3896f43fad8639` | — |
| RN | `RN-IDF-FAMILIA-007` | `358f4b3baa26e9f3` | — |
| RN | `RN-IDF-FAMILIA-011` | `0671181a6632a238` | — |
| Contrato | `codigo/contratos/family/events/MemberRemoved.v1.json` | `c6c9f3e88a6daaef` | — |
| Contrato | `codigo/contratos/family/commands/RemoveMember.v1.json` | `294d5a832793b4b2` | — |
| Tela | `identidade-e-familia/PerfilAdulto` | `a16274fc6d1b8e61` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `44ea7df83fd70f6b` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Remover adulto ativo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E1 | passou |
| C01 Remover adulto ativo | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Remover adulto ativo | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Remover adulto ativo | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Não remove a si mesmo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E1 | passou |
| C02 Não remove a si mesmo | web |  |  |  |  |  |
| C02 Não remove a si mesmo | and |  |  |  |  |  |
| C02 Não remove a si mesmo | ios |  |  |  |  |  |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E1 | passou |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | web |  |  |  |  |  |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | and |  |  |  |  |  |
| C03 Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024) | ios |  |  |  |  |  |
| C04 Membro pendente | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-006.test.ts` | Local (Vitest) | E1 | passou |
| C04 Membro pendente | web |  |  |  |  |  |
| C04 Membro pendente | and |  |  |  |  |  |
| C04 Membro pendente | ios |  |  |  |  |  |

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
