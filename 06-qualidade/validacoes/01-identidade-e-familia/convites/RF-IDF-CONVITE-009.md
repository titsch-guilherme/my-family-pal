---
id: VAL-RF-IDF-CONVITE-009
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app, app-android, app-ios]
rf: RF-IDF-CONVITE-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-CONVITE-009 Tela de aceite: convite válido

Requisito: [RF-IDF-CONVITE-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-009--tela-de-aceite-convite-válido) · capacidade `convites` · matriz: [RF-IDF-CONVITE-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-009` | `1b6c3422ef8f55f2` | — |
| Cenário | `Convite válido` | `71d1ff3bfb89e57e` | — |
| Cenário | `Sem recusa explícita (decidido em 2026-12-08, PQ-034)` | `cd6ccbcccf759a67` | — |
| RN | `RN-IDF-CONVITE-015` | `ac03aa3851e1c80a` | — |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | — |
| Tela | `identidade-e-familia/AceitarConvite` | `7ac20c1407b91dbd` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `893ee580fec3df97` | — |
| Fluxo | `identidade-e-familia/03-aceitar-convite` | `d0a130564255ab73` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Convite válido | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-aceite.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Convite válido | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Convite válido | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/FamilyTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | web |  |  |  |  |  |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | and |  |  |  |  |  |
| C02 Sem recusa explícita (decidido em 2026-12-08, PQ-034) | ios |  |  |  |  |  |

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
