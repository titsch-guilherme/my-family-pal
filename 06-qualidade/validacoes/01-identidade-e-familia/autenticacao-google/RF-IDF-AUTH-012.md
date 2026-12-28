---
id: VAL-RF-IDF-AUTH-012
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-IDF-AUTH-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-27
---

# Validação — RF-IDF-AUTH-012 Conta bloqueada

Requisito: [RF-IDF-AUTH-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-012--conta-bloqueada) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-012` | `933b69aa5de526a0` | — |
| Cenário | `Bloqueio durante o uso` | `15d0c6d95a66ff14` | — |
| Cenário | `Entrar com a conta bloqueada` | `16f6d43e2a09a891` | — |
| Cenário | `Família bloqueada` | `fdbbe43fc4b92c16` | — |
| Cenário | `Falar com o suporte` | `f60cb083decf47e1` | — |
| Cenário | `Voltar para o login` | `79c2100dfc292248` | — |
| Cenário | `Depois do desbloqueio` | `6c7ba38225d46593` | — |
| Cenário | `Outras recusas não mostram esta tela` | `38e1af2582093d55` | — |
| RN | `RN-IDF-AUTH-013` | `43280ec51b8c9ba9` | — |
| RN | `RN-IDF-AUTH-014` | `acdfd8049b3d3ac3` | — |
| RN | `RN-IDF-AUTH-015` | `c96cb75998196539` | — |
| Tela | `identidade-e-familia/ContaBloqueada` | `f1270212df8a6728` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bloqueio durante o uso | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | web | screenshot (Playwright, `capturar-web.cjs`, comparado com o protótipo) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (perfil memória) | E1 | passou |
| C02 Entrar com a conta bloqueada | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Entrar com a conta bloqueada | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C03 Família bloqueada | web | unitário (Vitest, shell com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C04 Falar com o suporte | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C04 Falar com o suporte | web | screenshot (Playwright, `capturar-web.cjs`, comparado com o protótipo) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (perfil memória) | E1 | passou |
| C05 Voltar para o login | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C06 Depois do desbloqueio | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C07 Outras recusas não mostram esta tela | web | unitário (Vitest, shell com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | and | unitário (JUnit, adaptador do Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C01 Bloqueio durante o uso | and | unitário (JUnit, dados do aparelho) | `codigo/apps/app-android/app/src/test/kotlin/com/myfamilypal/app/session/SessionDataCleanupTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C01 Bloqueio durante o uso | and | mockado (Compose com Robolectric, app inteiro) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/BlockedAccountMockedTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C01 Bloqueio durante o uso | and | screenshot (Roborazzi, comparado com o protótipo) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/capturas/AccountScreenshotTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C01 Bloqueio durante o uso | ios | unidade (sessão do Cognito e aviso ao app) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Bloqueio durante o uso | ios | unidade (navegação) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Bloqueio durante o uso | ios | unidade (dados do aparelho) | `codigo/apps/app-ios/Packages/Features/Workouts/Tests/MFPFeatureWorkoutsTests/SessionWithoutNetworkTests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Bloqueio durante o uso | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C01 Bloqueio durante o uso | ios | mockado (ViewInspector, app Mock no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/BlockedAccountAppTests.swift` | Local (simulador, macOS) | E6 | passou |
| C01 Bloqueio durante o uso | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/BlockedAccountScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C01 Bloqueio durante o uso | ios | screenshot (swift-snapshot-testing, comparado com o protótipo) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountSnapshotTests.swift` | Local (simulador, macOS) | E7 | passou |
| C02 Entrar com a conta bloqueada | and | unitário (JUnit, adaptador do Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C02 Entrar com a conta bloqueada | and | mockado (Compose com Robolectric, módulo da conta) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth012Test.kt` | Local (Gradle, Linux) | E4 | passou |
| C02 Entrar com a conta bloqueada | ios | unidade (sessão do Cognito) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Entrar com a conta bloqueada | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C02 Entrar com a conta bloqueada | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/BlockedAccountScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Família bloqueada | and | unitário (JUnit, cliente HTTP) | `codigo/apps/app-android/core/networking/src/test/kotlin/com/myfamilypal/core/networking/MfpHttpClientTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C03 Família bloqueada | and | mockado (Compose com Robolectric, módulo da conta) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth012Test.kt` | Local (Gradle, Linux) | E4 | passou |
| C03 Família bloqueada | ios | unidade (cliente HTTP) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNetworkingTests/BlockedAccountTests.swift` | Local (swift test, macOS) | E5 | passou |
| C03 Família bloqueada | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Falar com o suporte | and | mockado (Compose com Robolectric, módulo da conta) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth012Test.kt` | Local (Gradle, Linux) | E4 | passou |
| C04 Falar com o suporte | and | screenshot (Roborazzi, comparado com o protótipo) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/capturas/AccountScreenshotTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C04 Falar com o suporte | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C04 Falar com o suporte | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/BlockedAccountScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C04 Falar com o suporte | ios | screenshot (swift-snapshot-testing, comparado com o protótipo) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountSnapshotTests.swift` | Local (simulador, macOS) | E7 | passou |
| C05 Voltar para o login | and | mockado (Compose com Robolectric, app inteiro) | `codigo/apps/app-android/app/src/testMock/kotlin/com/myfamilypal/app/ui/BlockedAccountMockedTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C05 Voltar para o login | ios | unidade (navegação) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNavigationTests/AppRouterTests.swift` | Local (swift test, macOS) | E5 | passou |
| C05 Voltar para o login | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C05 Voltar para o login | ios | mockado (tela com ViewInspector) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/BlockedAccountScreenTests.swift` | Local (swift test, macOS) | E6 | passou |
| C06 Depois do desbloqueio | and | unitário (JUnit, adaptador do Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C06 Depois do desbloqueio | and | mockado (Compose com Robolectric, módulo da conta) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfAuth012Test.kt` | Local (Gradle, Linux) | E4 | passou |
| C06 Depois do desbloqueio | ios | unidade (sessão do Cognito) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E5 | passou |
| C06 Depois do desbloqueio | ios | unidade (modelo da tela) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/RfIdfAuth012Tests.swift` | Local (swift test, macOS) | E5 | passou |
| C07 Outras recusas não mostram esta tela | and | unitário (JUnit, cliente HTTP) | `codigo/apps/app-android/core/networking/src/test/kotlin/com/myfamilypal/core/networking/MfpHttpClientTest.kt` | Local (Gradle, Linux) | E4 | passou |
| C07 Outras recusas não mostram esta tela | ios | unidade (cliente HTTP) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNetworkingTests/BlockedAccountTests.swift` | Local (swift test, macOS) | E5 | passou |
| C07 Outras recusas não mostram esta tela | ios | unidade (sessão do Cognito) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `7567bf194c` | Local (Linux, nuvem): Vitest (shell 156, web-auth 27, serviço identidade query-side 135) e seis capturas do web a 100% do protótipo | passou | PR titsch-guilherme/my-family-pal#619 |
| E2 | 2026-12-25 | `6243567424` | Local (Linux, nuvem): suítes unitárias e de Compose do Android, Lint e 12 capturas de 99,1% a 99,8% do protótipo | passou | PR titsch-guilherme/my-family-pal#662 |
| E3 | 2026-12-25 | `d619c775c` | dev (web publicado): conta de teste bloqueada pelo comando do backoffice; a tela apareceu pelo uso e pelo login com e-mail e senha, e a conta entrou de novo depois do desbloqueio | passou | PR titsch-guilherme/my-family-pal#662 |
| E4 | 2026-12-26 | `14709dfa7` | Local (Linux, nuvem): suíte JVM e capturas do Android | passou | PR titsch-guilherme/my-family-pal#858 (DIV-2143); 2921 testes, nenhum falhou, e 12 capturas de 99,1% a 99,8% do protótipo; o teste novo foi visto falhar sem a correção. Jornadas Maestro do 01 em `b39886b3f`: 5 de 5 (DEC-2046) |
| E5 | 2026-12-27 | `ed5a53787` | Local (swift test, macOS) | passou | PR do cardápio e da conta no iPhone (branch `claude/project-thread-ys3azg`); Core 152, conta 50, Treinos 272. A reautenticação com outra conta bloqueada mantém a sessão (`DIV-2143`). Capturas `conta-bloqueada` e `conta-bloqueada-copiado` na rodada do PR |
| E6 | 2026-12-27 | `d9223c8d0` | Local macOS: `swift test` e app Mock no simulador | passou | PR titsch-guilherme/my-family-pal#913; Core 173, conta 54, Treinos 568 e `BlockedAccountAppTests` 1, nenhum falhou |
| E7 | 2026-12-27 | `e40f1be03` | Local macOS: snapshots no simulador, comparados com o protótipo | passou | PR titsch-guilherme/my-family-pal#913; 42 testes de snapshot do módulo, nenhum falhou. `conta-bloqueada` e `conta-bloqueada-copiado` em três larguras e dois temas: 12 capturas de 98,7% a 99,5% do protótipo |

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

- O login com o Google de uma conta bloqueada não foi visto em dev, porque pede uma conta Google real bloqueada (E3).
- No Android, sem um app de e-mail instalado, "Escrever para o suporte" copia o endereço.
- O token handler do serviço de identidade distingue a recusa: `servico-identidade-familia/query-side/tests/rf-idf-auth-012.test.ts`.
