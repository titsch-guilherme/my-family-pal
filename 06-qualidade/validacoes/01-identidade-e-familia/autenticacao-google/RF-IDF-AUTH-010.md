---
id: VAL-RF-IDF-AUTH-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-AUTH-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-AUTH-010 Excluir conta (item "Excluir conta" no perfil)

Requisito: [RF-IDF-AUTH-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-010--excluir-conta) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-010` | `8b25b258b07d4e0e` | — |
| Cenário | `Itens no perfil` | `8f0c6b573cfbcd30` | — |
| Cenário | `Excluir conta` | `cde7e3b8b57a7131` | — |
| Cenário | `Único administrador ou único adulto ativo` | `02ac8a739b55ccd9` | — |
| Cenário | `Dependente com conta vinculada` | `9e2d48df9a52baed` | — |
| RN | `RN-IDF-AUTH-010` | `c631014375e4afce` | — |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` | — |
| Contrato | `codigo/contratos/family/events/FamilyDeleted.v1.json` | `25ebecdada9bf7da` | — |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` | — |
| Contrato | `codigo/contratos/family/events/UserAccountDeleted.v1.json` | `851068bc53d56295` | — |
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

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Itens no perfil | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Itens no perfil | web |  |  |  |  |  |
| C01 Itens no perfil | and |  |  |  |  |  |
| C01 Itens no perfil | ios |  |  |  |  |  |
| C02 Excluir conta | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Excluir conta | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/FamilyAndMembersTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Excluir conta | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Excluir conta | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Único administrador ou único adulto ativo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E1 | passou |
| C03 Único administrador ou único adulto ativo | web |  |  |  |  |  |
| C03 Único administrador ou único adulto ativo | and |  |  |  |  |  |
| C03 Único administrador ou único adulto ativo | ios |  |  |  |  |  |
| C04 Dependente com conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` | Local (Vitest) | E1 | passou |
| C04 Dependente com conta vinculada | web |  |  |  |  |  |
| C04 Dependente com conta vinculada | and |  |  |  |  |  |
| C04 Dependente com conta vinculada | ios |  |  |  |  |  |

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
