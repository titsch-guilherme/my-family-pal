---
id: VAL-RF-IDF-SOBRE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario]
afeta: []
rf: RF-IDF-SOBRE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-SOBRE-001 Link "Sobre o app" na tela Família

Requisito: [RF-IDF-SOBRE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-001--link-sobre-o-app-na-tela-família) · capacidade `sobre-o-app` · matriz: [RF-IDF-SOBRE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SOBRE-001` | `1a32cf56034dc60b` | — |
| Cenário | `Link visto por qualquer membro` | `909cd4c230c66678` | — |
| Cenário | `Abrir a tela Sobre o app` | `3cce27dad0d7c9a5` | — |
| Cenário | `Telas grandes` | `cf2993229e2fb649` | — |
| Cenário | `Carregando ou sem conexão` | `d4bc001a16dfeef0` | — |
| RN | `RN-IDF-SOBRE-001` | `e46a8a568b8c1cd8` | — |
| Tela | `identidade-e-familia/Familia` | `461fe61eb06bf8bc` | — |
| Tela | `identidade-e-familia/FamiliaAdaptativa` | `f29d7d815201484e` | — |
| Tela | `identidade-e-familia/InicioDependente` | `775ed4c2e0026749` | — |
| Tela | `identidade-e-familia/SobreApp` | `e9acc76ec75f5890` | — |
| Componente | `Accordion` | `ceea928c8d42482f` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `NavigationRail` | `4feab1921408b8f9` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `d93df14393e5f570` | — |
| Componente | `Snackbar` | `40edabe787a2d1cc` | — |
| Componente | `TabBar` | `09a5d97222cbf08e` | — |
| Componente | `TopBar` | `b587f4f3dccd38b7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SOBRE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Link visto por qualquer membro | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C01 Link visto por qualquer membro | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C01 Link visto por qualquer membro | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Abrir a tela Sobre o app | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Abrir a tela Sobre o app | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Abrir a tela Sobre o app | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Telas grandes | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Telas grandes | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Telas grandes | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Carregando ou sem conexão | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/AboutTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C04 Carregando ou sem conexão | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/AboutTests.swift` | Local (swift test, macOS) | E1 | passou |
| C04 Carregando ou sem conexão | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-sobre.test.tsx` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `c2f4cfd6` | Local (JVM, Gradle) | passou | Branch claude/sobre-o-app (testes locais no Mac); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E2 | 2026-12-13 | `36021d2a` | Local (Vitest) | passou | Branch claude/sobre-o-app (testes locais no Mac); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |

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
