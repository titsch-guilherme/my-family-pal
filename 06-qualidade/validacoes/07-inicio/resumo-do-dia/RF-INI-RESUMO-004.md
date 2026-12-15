---
id: VAL-RF-INI-RESUMO-004
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario]
afeta: [web-app]
rf: RF-INI-RESUMO-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-14
---

# Validação — RF-INI-RESUMO-004 Próximo treino de quem está usando

Requisito: [RF-INI-RESUMO-004](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-004--próximo-treino-de-quem-está-usando) · capacidade `resumo-do-dia` · matriz: [RF-INI-RESUMO-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-RESUMO-004` | `5dcd02dfccc04808` | — |
| Cenário | `Próximo treino` | `4ddc5b3844ba0f2c` | — |
| Cenário | `Sem plano de treino` | `65fc4ae019b51ab5` | — |
| Cenário | `Só o próprio treino` | `c1afaa1e954a096b` | — |
| RN | `RN-INI-RESUMO-004` | `646f4867ef2cabde` | — |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` | — |
| Contrato | `codigo/contratos/health/queries/GetWorkoutPlan.v1.json` | `10db1056aad1bc6e` | — |
| Tela | `inicio/Inicio` | `86b205edbcf5097f` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-RESUMO-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Próximo treino | web | unitário | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C01 Próximo treino | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Próximo treino | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C01 Próximo treino | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E2 | passou |
| C01 Próximo treino | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Sem plano de treino | web | unitário | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E1 | passou |
| C02 Sem plano de treino | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Sem plano de treino | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C03 Só o próprio treino | web | mockado | `codigo/apps/web-app/modules/home/tests/inicio-tela.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Só o próprio treino | and | mockado (Robolectric Compose + ViewModel, adaptadores simulados) | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeScreenTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 Só o próprio treino | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `20da43f2` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#134; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `56646e923` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#204; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-14 | `ea9dab63e` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#215; camada mockado nativa |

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
