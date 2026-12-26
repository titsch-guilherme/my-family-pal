---
id: VAL-RF-IDF-AUTH-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
rf: RF-IDF-AUTH-006
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-IDF-AUTH-006 Sessão mantida entre aberturas

Requisito: [RF-IDF-AUTH-006](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-006--sessão-mantida-entre-aberturas) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-006` | `b5012c289dcab3b2` | E3 |
| Cenário | `Reabrir o app com sessão válida` | `6ff087149d13f9eb` | E2 |
| Cenário | `Sessão expirada ou revogada` | `011ccef8da137a05` | E2 |
| Cenário | `Abrir um endereço do web-app com sessão válida` | `3e96c4a7c49d0749` | E3 |
| RN | `RN-IDF-AUTH-006` | `1fd1206297267fc0` | E2 |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | E11 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E11 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Reabrir o app com sessão válida | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C01 Reabrir o app com sessão válida | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E12 | passou |
| C01 Reabrir o app com sessão válida | ios | mockado (integração: CognitoSessionProvider e HTTPTokenEndpoint reais, /oauth2/token simulado em URLProtocol) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/SessionAcrossLaunchesTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Sessão expirada ou revogada | and | unitário (JVM puro, destino de abertura) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpLaunchTest.kt` | Local (JVM, Gradle) | E10 | passou |
| C02 Sessão expirada ou revogada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Sessão expirada ou revogada | ios | mockado (integração: CognitoSessionProvider e HTTPTokenEndpoint reais, /oauth2/token simulado em URLProtocol) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/SessionAcrossLaunchesTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Sessão expirada ou revogada | ios | unidade (AppSession sobre o CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E12 | passou |
| C02 Sessão expirada ou revogada | ios | integração (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/PersonChangeTests.swift` | Local (simulador iPhone, macOS) | E12 | passou |
| C01 Reabrir o app com sessão válida | web | unidade (Vitest, adaptador Cognito com o token handler) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest, macOS) | E11 | passou |
| C01 Reabrir o app com sessão válida | id-fam | unidade (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest, macOS) | E3 | passou |
| C02 Sessão expirada ou revogada | web | unidade (Vitest, adaptador Cognito com o token handler) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest, macOS) | E11 | passou |
| C02 Sessão expirada ou revogada | id-fam | unidade (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest, macOS) | E3 | passou |
| C03 Abrir um endereço do web-app com sessão válida | web | unidade (Vitest, `initialize()` restaura a sessão pelo cookie) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest, macOS) | E11 | passou |
| C01 Reabrir o app com sessão válida | web | E2E (Playwright caixa preta contra dev: recarga e aba nova) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E11 | passou |
| C03 Abrir um endereço do web-app com sessão válida | web | E2E (Playwright caixa preta contra dev: aba nova, recarga e login com `returnTo`) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E11 | passou |
| C03 Abrir um endereço do web-app com sessão válida | and | N/A | N/A — cenário só do web-app (endereço de `{domínio do ambiente}/app`); no app nativo vale o C01 | — | — | — |
| C03 Abrir um endereço do web-app com sessão válida | ios | N/A | N/A — cenário só do web-app (endereço de `{domínio do ambiente}/app`); no app nativo vale o C01 | — | — | — |
| C03 Abrir um endereço do web-app com sessão válida | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E3 | 2026-12-14 | `a8e455fb` | Local macOS: Vitest (web-auth 18, serviço identidade query 56, web-config 9, web-runtime 7, web-app shell 67, infra 80) | passou | PR titsch-guilherme/my-family-pal#107 (branch `claude/project-thread-bmkxwn`); token handler da PQ-062 (DEC-300 a DEC-304) |
| E4 | 2026-12-14 | `2003d0c2` | dev (`https://dev.my-family-pal.com/app/`): Playwright, jornada 01 do módulo 01, depois do deploy-dev dos PRs 110 e 111 | passou | Passos de sessão (aba nova, recarga, login com `returnTo`, sair e entrar de novo) passaram nas 4 execuções; 3 de 4 passaram inteiras, a que falhou parou depois, no passo "excluir conta" (perfil não abriu após recriar a família), fora do RF-IDF-AUTH-006 |
| E5 | 2026-12-13 | `ad0e3656` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#113; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E6 | 2026-12-14 | `01aa1b8c` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#113: unit-jvm do Android, 729 passaram; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E7 | 2026-12-14 | `5a894116` | Local (swift test, macOS) | passou | PR titsch-guilherme/my-family-pal#113: pacote Account do iOS, 28 testes passaram |
| E8 | 2026-12-14 | `2003d0c2` | prod (`https://my-family-pal.com/app/`), depois do deploy-prod 49197444371: teste manual do Guilherme com a conta dele, C03 web (link direto `/app/workouts/new?ex=back-squat` numa aba nova, logado, abre sem o login) | passou | Confirmado pelo Guilherme no chat do projeto em 2026-12-14 02:44 UTC ("testado e ok"); config com `tokenHandlerPath` e `/api/auth/v1/refresh` conferidos por curl |
| E9 | 2026-12-26 | `48ebd3224` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#805; a renovação recusada encerra a sessão e volta à introdução (`DIV-2100`): Core 135, Account 30, Family 248, capturas 130 |
| E10 | 2026-12-26 | `ae789bd29` | Local (JVM, Gradle) | passou | main, sem mudança do Android no PR titsch-guilherme/my-family-pal#805; unit-jvm do módulo 01, 2.913 testes, nenhuma falha |
| E11 | 2026-12-26 | `ae789bd29` | Local (Vitest) e dev (Playwright, jornada 01 do módulo 01) | passou | main, sem mudança do web no PR titsch-guilherme/my-family-pal#805; web-auth 30, casca 157 e a jornada 01 contra dev, sem conferir em que SHA dev estava |
| E12 | 2026-12-26 | `b90174b65` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#805, com as correções da revisão: só 400 e 401 encerram a sessão, e o Início esquece a pessoa anterior (`DIV-2100`); Core 136, conta 31, família 248, Início 62, Treinos 269, capturas 130 do módulo 01 e 11 do Início, Core no simulador 32, app montado 3 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-11 | validação inicial | C01, C02 | — | E2 |
| V2 | 2026-12-13 | RF `RF-IDF-AUTH-006` 44970350→b5012c28; Cenário `Abrir um endereço do web-app com sessão válida` novo | C01, C02, C03 | — | E3 |
| V3 | 2026-12-24 | Tela `identidade-e-familia/Login` 56718548→c782f768 | — | C01: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e o estado sessao, que este critério usa, não mudou; C02: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e o estado sessao, que este critério usa, não mudou; C03: só saiu da Login o estado bloqueada (r33, DIV-1660), que nenhum app desenhava, e o estado sessao, que este critério usa, não mudou | E3 |
| V4 | 2026-12-25 | só ios: Tela `identidade-e-familia/Login` c782f768→fd5a2eef; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | C01, C02 | C03: cenário só do web-app, sem teste no iPhone | E9 |
| V5 | 2026-12-25 | só and: Tela `identidade-e-familia/Login` falta em and, web; Fluxo `identidade-e-familia/01-entrada` falta em and, web | C01, C02 | C03: cenário só do web-app, sem teste no Android | E10 |
| V6 | 2026-12-25 | só web: Tela `identidade-e-familia/Login` falta em web; Fluxo `identidade-e-familia/01-entrada` falta em web | C01, C02, C03 | — | E11 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
