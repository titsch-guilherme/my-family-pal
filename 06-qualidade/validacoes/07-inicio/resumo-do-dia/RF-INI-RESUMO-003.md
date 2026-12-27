---
id: VAL-RF-INI-RESUMO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario]
afeta: []
rf: RF-INI-RESUMO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-INI-RESUMO-003 Próxima refeição da família

Requisito: [RF-INI-RESUMO-003](../../../../01-requisitos-funcionais/07-inicio/capacidades/resumo-do-dia/historias-de-usuario/README.md#rf-ini-resumo-003--próxima-refeição-da-família) · capacidade `resumo-do-dia` · matriz: [RF-INI-RESUMO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-INI-RESUMO-003` | `505011c66ecd6a34` | — |
| Cenário | `Refeição da janela atual` | `3bf7ef77028c1a29` | — |
| Cenário | `Troca de janela` | `d2b2bb5fbb21b314` | — |
| Cenário | `Jantar até as 22h` | `f569b8352f169670` | — |
| Cenário | `Refeição da janela que não está no cardápio` | `ab236f55adaf0798` | — |
| Cenário | `Janela da noite (decidido em 2026-12-10, INI-P-08)` | `60feaeae90918ed4` | — |
| Cenário | `Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08)` | `816be96e3786c61e` | — |
| Cenário | `Cardápio ainda em rascunho` | `acbf83ed1fc3f10c` | — |
| Cenário | `Semana sem cardápio` | `398146fc046a991a` | — |
| RN | `RN-INI-RESUMO-003` | `0050c22150d5063f` | — |
| RN | `RN-INI-RESUMO-009` | `6473a19073948800` | — |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `f039e7e49cbbd721` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-INI-RESUMO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Refeição da janela atual | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C01 Refeição da janela atual | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C01 Refeição da janela atual | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Refeição da janela atual | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C02 Troca de janela | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C02 Troca de janela | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C02 Troca de janela | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Jantar até as 22h | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C03 Jantar até as 22h | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C03 Jantar até as 22h | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Jantar até as 22h | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C04 Refeição da janela que não está no cardápio | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C04 Refeição da janela que não está no cardápio | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C04 Refeição da janela que não está no cardápio | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Refeição da janela que não está no cardápio | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C05 Janela da noite (decidido em 2026-12-10, INI-P-08) | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C05 Janela da noite (decidido em 2026-12-10, INI-P-08) | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C06 Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08) | web | unitário (Vitest) | `codigo/apps/web-app/modules/home/tests/inicio-dominio.test.ts` | Local (Vitest) | E4 | passou |
| C06 Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08) | and | unitário | `codigo/apps/app-android/feature/home/src/test/kotlin/com/myfamilypal/feature/home/HomeRulesTest.kt` | Local (JVM, Gradle) | E12 | passou |
| C06 Lanche da noite no cardápio (decidido em 2026-12-10, INI-P-08) | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |
| C07 Cardápio ainda em rascunho | web | — | N/A — o painel substituiu a tela `Inicio` no web (INI-P-25, DEC-319) | — | — | — |
| C07 Cardápio ainda em rascunho | and | — | N/A — o painel substituiu a tela `Inicio` no Android (INI-P-25, DEC-319) | — | — | — |
| C07 Cardápio ainda em rascunho | ios | mockado | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E1 | passou |
| C08 Semana sem cardápio | web | — | N/A — o painel substituiu a tela `Inicio` no web (INI-P-25, DEC-319) | — | — | — |
| C08 Semana sem cardápio | and | — | N/A — o painel substituiu a tela `Inicio` no Android (INI-P-25, DEC-319) | — | — | — |
| C08 Semana sem cardápio | ios | unitário | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeRulesTests.swift` | Local (swift test, macOS) | E1 | passou |
| C08 Semana sem cardápio | ios | mockado (ViewInspector + modelo, adaptadores simulados) | `codigo/apps/app-ios/Packages/Features/Home/Tests/MFPFeatureHomeTests/HomeScreenTests.swift` | Local (swift test, macOS) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-14 | `5eb217e1d` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E2 | 2026-12-14 | `448c6ca8` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#213; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E3 | 2026-12-14 | `5eb217e1d` | Local (JVM, Gradle; swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#213; camada mockado nativa; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E4 | 2026-12-23 | `04e9ebdfb` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#468; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E5 | 2026-12-26 | `b732d8ad98` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E6 | 2026-12-26 | `b56d052c32` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E7 | 2026-12-26 | `7ef7356644` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E8 | 2026-12-26 | `5c018f1c17` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E9 | 2026-12-26 | `5bc2f83b2c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E10 | 2026-12-26 | `ed7001fd25` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E11 | 2026-12-26 | `215938f155` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |
| E12 | 2026-12-26 | `783ffa472f` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#804; anexos em `06-qualidade/auditorias-de-desenvolvimento/07-inicio/_local/` |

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
