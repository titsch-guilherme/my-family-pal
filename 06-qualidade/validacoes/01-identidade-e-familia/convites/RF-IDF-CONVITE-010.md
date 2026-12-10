---
id: VAL-RF-IDF-CONVITE-010
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [servico-identidade-familia, web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-010
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-CONVITE-010 Aceitar convite

Requisito: [RF-IDF-CONVITE-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-010--aceitar-convite) · capacidade `convites` · matriz: [RF-IDF-CONVITE-010](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-010` | `08459aca34db9505` | — |
| Cenário | `Aceite com login` | `2b990a262d12935f` | — |
| Cenário | `Aceite com sessão já aberta e sem família` | `430d8ac6234cc5ff` | — |
| Cenário | `Convite expira entre a abertura e o aceite` | `7b4b5391464b111c` | — |
| RN | `RN-IDF-CONVITE-013` | `f68e767a602b7a2b` | — |
| RN | `RN-IDF-CONVITE-014` | `17df2631bdb2197c` | — |
| Contrato | `codigo/contratos/family/commands/AcceptInvite.v1.json` | `e1b297f5a9fd0c31` | — |
| Contrato | `codigo/contratos/family/events/InviteAccepted.v1.json` | `80d1e006eecb5ed0` | — |
| Contrato | `codigo/contratos/family/events/MemberJoined.v1.json` | `007709ef73a7b995` | — |
| Tela | `identidade-e-familia/AceitarConvite` | `7ac20c1407b91dbd` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-010` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aceite com login | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E1 | passou |
| C01 Aceite com login | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Aceite com login | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Aceite com login | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Aceite com sessão já aberta e sem família | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E1 | passou |
| C02 Aceite com sessão já aberta e sem família | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Aceite com sessão já aberta e sem família | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Aceite com sessão já aberta e sem família | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Convite expira entre a abertura e o aceite | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-010.test.ts` | Local (Vitest) | E1 | passou |
| C03 Convite expira entre a abertura e o aceite | web |  |  |  |  |  |
| C03 Convite expira entre a abertura e o aceite | and |  |  |  |  |  |
| C03 Convite expira entre a abertura e o aceite | ios |  |  |  |  |  |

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
