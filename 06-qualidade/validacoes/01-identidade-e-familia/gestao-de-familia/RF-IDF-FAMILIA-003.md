---
id: VAL-RF-IDF-FAMILIA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-FAMILIA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-FAMILIA-003 Nome da família

Requisito: [RF-IDF-FAMILIA-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-003--nome-da-família-decidido-em-2026-12-08-pq-032) · capacidade `gestao-de-familia` · matriz: [RF-IDF-FAMILIA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-FAMILIA-003` | `114b2da7f8935244` | — |
| Cenário | `Renomear` | `98c4e182a237cd3d` | — |
| Cenário | `Sem permissão` | `f237521e06b1e485` | — |
| RN | `RN-IDF-FAMILIA-004` | `751a1cd166b2d585` | — |
| Contrato | `codigo/contratos/family/events/FamilyRenamed.v1.json` | `a5c6fe3c8c6d18fd` | — |
| Contrato | `codigo/contratos/family/commands/RenameFamily.v1.json` | `99e662feb161bfe3` | — |
| Tela | `identidade-e-familia/CriarFamilia` | `ac2b175fd1365f2f` | — |
| Tela | `identidade-e-familia/Familia` | `10c217d27ca396e3` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `1ef68b25fb714a8e` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-FAMILIA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Renomear | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Renomear | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-familia.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Renomear | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Renomear | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Sem permissão | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-familia-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Sem permissão | web |  |  |  |  |  |
| C02 Sem permissão | and |  |  |  |  |  |
| C02 Sem permissão | ios |  |  |  |  |  |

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
