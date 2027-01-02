---
id: VAL-RF-IDF-AUTH-006
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
rf: RF-IDF-AUTH-006
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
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
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | E7 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | E7 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Reabrir o app com sessão válida | and | unitário (JVM, provedor de sessão Cognito) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Reabrir o app com sessão válida | and | unitário (JVM, respostas HTTP da renovação) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/TokenRefreshFailureTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C01 Reabrir o app com sessão válida | and | unidade (ViewModel + gateway em memória) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Reabrir o app com sessão válida | and | unidade (ViewModel + dados guardados em memória) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/DataAndConnectionTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C01 Reabrir o app com sessão válida | and | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/01-primeiro-acesso.yaml` | dev | E33 | passou |
| C01 Reabrir o app com sessão válida | ios | E2E caixa preta (Maestro, contra dev) | `codigo/e2e-mobile/flows/01-identidade-e-familia/01-primeiro-acesso.yaml` | dev | E32 | passou |
| C01 Reabrir o app com sessão válida | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E31 | passou |
| C01 Reabrir o app com sessão válida | ios | mockado (integração: CognitoSessionProvider e HTTPTokenEndpoint reais, /oauth2/token simulado em URLProtocol) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/SessionAcrossLaunchesTests.swift` | Local (swift test, macOS) | E31 | passou |
| C01 Reabrir o app com sessão válida | ios | unidade (cabeçalhos do pedido, com a sessão em memória) | `codigo/apps/app-ios/Packages/Core/Tests/MFPNetworkingTests/MiddlewareTests.swift` | Local (swift test, macOS) | E31 | passou |
| C02 Sessão expirada ou revogada | and | unitário (JVM puro, destino de abertura) | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpLaunchTest.kt` | Local (JVM, Gradle) | E19 | passou |
| C02 Sessão expirada ou revogada | and | unitário (JVM, respostas HTTP da renovação) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/TokenRefreshFailureTest.kt` | Local (JVM, Gradle) | E23 | passou |
| C02 Sessão expirada ou revogada | ios | unidade (modelo + gateway em memória) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E31 | passou |
| C02 Sessão expirada ou revogada | ios | mockado (integração: CognitoSessionProvider e HTTPTokenEndpoint reais, /oauth2/token simulado em URLProtocol) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/SessionAcrossLaunchesTests.swift` | Local (swift test, macOS) | E31 | passou |
| C02 Sessão expirada ou revogada | ios | unidade (AppSession sobre o CognitoSessionProvider, com o /oauth2/token simulado) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E31 | passou |
| C02 Sessão expirada ou revogada | ios | integração (app montado, adaptadores em memória, no simulador) | `codigo/apps/app-ios/MyFamilyPalMockTests/PersonChangeTests.swift` | Local (simulador iPhone, macOS) | E26 | passou |
| C01 Reabrir o app com sessão válida | web | unidade (Vitest, adaptador Cognito com o token handler) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E22 | passou |
| C01 Reabrir o app com sessão válida | id-fam | unidade (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E21 | passou |
| C02 Sessão expirada ou revogada | web | unidade (Vitest, adaptador Cognito com o token handler) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E22 | passou |
| C02 Sessão expirada ou revogada | id-fam | unidade (Vitest, token handler) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E21 | passou |
| C03 Abrir um endereço do web-app com sessão válida | web | unidade (Vitest, `initialize()` restaura a sessão pelo cookie) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E22 | passou |
| C01 Reabrir o app com sessão válida | web | E2E (Playwright caixa preta contra dev: recarga e aba nova) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E11 | passou |
| C03 Abrir um endereço do web-app com sessão válida | web | E2E (Playwright caixa preta contra dev: aba nova, recarga e login com `returnTo`) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E11 | passou |
| C03 Abrir um endereço do web-app com sessão válida | and | N/A | N/A — cenário só do web-app (endereço de `{domínio do ambiente}/app`); no app nativo vale o C01 | — | — | — |
| C03 Abrir um endereço do web-app com sessão válida | ios | N/A | N/A — cenário só do web-app (endereço de `{domínio do ambiente}/app`); no app nativo vale o C01 | — | — | — |
| C03 Abrir um endereço do web-app com sessão válida | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest) | E21 | passou |
| C01 Reabrir o app com sessão válida | web | unidade (Vitest, cliente HTTP sem poder renovar a sessão) | `codigo/pacotes/web-networking/tests/http-client.test.ts` | Local (Vitest) | E22 | passou |
| C01 Reabrir o app com sessão válida | web | unidade + UI (jsdom, rota pública das chaves do login) | `codigo/pacotes/web-runtime/tests/runtime.test.tsx` | Local (Vitest) | E22 | passou |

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
| E9 | 2026-12-26 | `65975755e` | Local Linux (nuvem): Gradle JVM (Android) | passou | PR titsch-guilherme/my-family-pal#827 (branch `claude/reautenticar-conta-atual-android`), DIV-2140 e DIV-2142; Android: core/auth 25, família 369 e conta 61; os testes novos foram vistos falhar sem a correção |
| E10 | 2026-12-26 | `52c01b119` | Local Linux (nuvem): Vitest (serviço, web), suíte de teclado e capturas do web | passou | PR titsch-guilherme/my-family-pal#830 (branch `claude/reautenticar-a-mesma-conta`), DIV-2141 e DIV-2143; serviço 242 command-side e 162 query-side, web-auth 37, família 203, conta 24, shell 160 e teclado 16; os testes novos foram vistos falhar sem a correção |
| E11 | 2026-12-26 | `13bfc96c3` | dev (`https://dev.my-family-pal.com/app/`): Playwright, jornadas web 01 do módulo 01, depois do deploy-dev 51897257268 | passou | PR titsch-guilherme/my-family-pal#830; a jornada 01 passou inteira, antes da mudança deste PR chegar a dev |
| E12 | 2026-12-26 | `cd8d0cea8` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#827; suíte JVM do app inteira, 2920 testes, nenhum falhou; capturas `login`, `perfil-proprio` e `excluir-conta` refeitas |
| E13 | 2026-12-26 | `48ebd3224` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#805; a renovação recusada encerra a sessão e volta à introdução (`DIV-2100`): Core 135, Account 30, Family 248, capturas 130 |
| E14 | 2026-12-26 | `ae789bd29` | Local (JVM, Gradle) | passou | main, sem mudança do Android no PR titsch-guilherme/my-family-pal#805; unit-jvm do módulo 01, 2.913 testes, nenhuma falha |
| E15 | 2026-12-26 | `ae789bd29` | Local (Vitest) e dev (Playwright, jornada 01 do módulo 01) | passou | main, sem mudança do web no PR titsch-guilherme/my-family-pal#805; web-auth 30, casca 157 e a jornada 01 contra dev, sem conferir em que SHA dev estava |
| E16 | 2026-12-26 | `b90174b65` | Local (swift test e simulador iPhone, macOS) | passou | PR titsch-guilherme/my-family-pal#805, com as correções da revisão: só 400 e 401 encerram a sessão, e o Início esquece a pessoa anterior (`DIV-2100`); Core 136, conta 31, família 248, Início 62, Treinos 269, capturas 130 do módulo 01 e 11 do Início, Core no simulador 32, app montado 3 |
| E17 | 2026-12-27 | `0f73274866` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#897 (branch `claude/sair-sem-conexao-android`), DIV-2165, DIV-2166 e DIV-2210; suíte JVM do app inteira, 3.580 testes, nenhum falhou; capturas `login`, `termos`, `perfil-proprio`, `sair-conta` e `criar-familia` refeitas, todas em 95% ou mais do protótipo. Prova no aparelho na E18 |
| E18 | 2026-12-27 | `74e5f51939` | dev (Maestro, emulador Android; app `dev` desse commit) | passou | PR titsch-guilherme/my-family-pal#897; jornadas `01/08-sair-sem-conexao` (nova: sai em modo avião e entra com outra conta), `01/01-primeiro-acesso`, `01/07-o-que-o-dependente-com-conta-faz` e `00/01-navegacao-e-dados`, 4 de 4. No mesmo commit, a suíte JVM do app inteira: 3.582 testes, nenhum falhou |
| E19 | 2026-12-27 | `34e708b06d` | Local Linux (nuvem): Gradle JVM e Roborazzi (Android) | passou | PR titsch-guilherme/my-family-pal#925 (branch `claude/excluir-conta-senha-android`), DIV-2213: quem acaba de criar ou de entrar numa família abre o app sem conexão, sem os dados da família anterior; suíte JVM do módulo 01 no app, 3.614 testes, nenhum falhou |
| E20 | 2026-12-27 | `3672382991` | dev (Maestro, emulador Android; app `dev` do commit `3672382991`) | passou | PR titsch-guilherme/my-family-pal#925; jornada `01/01-primeiro-acesso`, que fecha e reabre o app com a sessão |
| E21 | 2027-01-01 | `b24cf60a9d` | Local Linux (nuvem): Vitest (serviço, web) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#1196 (branch `claude/project-thread-27960d`), DIV-2784: só a recusa do Cognito encerra a sessão; serviço 311 command-side e 220 query-side, web-auth 89, família 240, shell 257; os testes novos foram vistos falhar sem a correção |
| E22 | 2027-01-01 | `a1cbe1487d` | Local Linux (nuvem): Vitest (web) e capturas no Chromium | passou | [PR 1209](https://github.com/titsch-guilherme/my-family-pal/pull/1209), `DIV-2786`: sem conseguir renovar a sessão agora, o pedido conta como falha de rede, e as rotas públicas seguem abrindo; web-auth 90, web-networking 64, web-runtime 8, família 241, conta 49, shell 257 e teclado 70, sem falha; capturas do login, da conta e do convite refeitas, 99,6% ou mais |
| E23 | 2027-01-01 | `9065f64a6c` | Local Linux (nuvem): Gradle JVM (Android) | passou | PR titsch-guilherme/my-family-pal#1202 (branch `claude/falha-do-gatilho-de-token-android-1798819644`), DIV-2785, Android: a falha do gatilho de token mantém a sessão, e a recusa de propósito a encerra; `core/auth` inteiro; 38 testes; o da falha do gatilho foi visto falhar sem a correção |
| E24 | 2027-01-01 | `73146c044f` | dev (Maestro, emulador Android) | passou | [PR 1202](https://github.com/titsch-guilherme/my-family-pal/pull/1202); jornada 01/01 do Android, com o app de dev desse commit |
| E25 | 2027-01-01 | `5f9b2111ce` | dev (Maestro, emulador Android) | passou | [PR 1207](https://github.com/titsch-guilherme/my-family-pal/pull/1207); jornada 01/01 do Android, com o app de dev desse commit |
| E26 | 2027-01-01 | `a4d4db8486` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221), `DIV-2785` no iPhone: só a resposta sobre o token encerra a sessão, e outra falha do login a mantém; Core 214, sem falha; conta 57 e, no simulador, PersonChangeTests |
| E27 | 2027-01-01 | `a4d4db8486` | dev (Maestro, simulador de iPhone) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); jornada 01/01 do iPhone, com o app de dev desse commit, o do lote `lote/ios-2027-01-01-11` |
| E28 | 2027-01-01 | `427a0c97ae` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221) com a main trazida; Core 213 e 89 no simulador, sem falha, e as capturas dos módulos 00 (88) e 01 (190) rodadas de novo; o código do app deste PR é o mesmo de `a4d4db8486` |
| E29 | 2027-01-01 | `0aac8c03db` | Local (swift test e simulador de iPhone, MacBook Air) | passou | PR da DIV-2778 e da DIV-2617, em cima do [PR 1221](https://github.com/titsch-guilherme/my-family-pal/pull/1221); com a sessão aberta e sem token, o pedido não sai e falha como de rede, e a renovação que responde depois da saída é descartada; Core 217 e 89 no simulador, conta 58, família 271 e capturas do módulo 190, sem falha; capturas `login` de 96,6% a 98,6% do protótipo |
| E30 | 2027-01-01 | `0aac8c03db` | dev (Maestro, simulador de iPhone) | passou | PR da DIV-2778 e da DIV-2617; jornadas 01/01 e 01/03 do iPhone, com o app de dev desse commit |
| E31 | 2027-01-01 | `fa9598f973` | Local (swift test e simulador de iPhone, MacBook Air) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); `DIV-2617`: a saída em andamento conta como fim da sessão, e a falha de uma renovação não desfaz outra que deu certo; core 219, família 275, conta 65, core no simulador 89 e capturas 191, sem falha |
| E32 | 2027-01-01 | `fa9598f973` | dev (Maestro, simulador de iPhone) | passou | [PR 1261](https://github.com/titsch-guilherme/my-family-pal/pull/1261); jornada `01-primeiro-acesso`, passou na primeira tentativa, com o app de dev desse commit |
| E33 | 2027-01-02 | `29a1b1620b` | dev (Maestro, emulador Android) | passou | PR titsch-guilherme/my-family-pal#1263; jornada 01/01 do Android, com o app de dev do lote `lote/ios-2027-01-02-2`, que contém o código deste PR. Na nuvem, a suíte do módulo passou em `76684e4d9f`, 5.497 testes; na primeira execução um teste do assistente (`PhotoMessageTest`, RF-IA-CONVERSA-014 C02) falhou na medida da tela e passou nas seis repetições e na suíte inteira |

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
| V4 | 2026-12-26 | Tela `identidade-e-familia/Login` c782f768→fd5a2eef; Fluxo `identidade-e-familia/01-entrada` 478aeb6d→4ce18475 | — | C01: só mudaram o README da Login e o do fluxo 01-entrada (r34, DEC-1662, lista de telas e requisitos), e o desenho da tela é o mesmo; C02: só mudaram o README da Login e o do fluxo 01-entrada (r34, DEC-1662, lista de telas e requisitos), e o desenho da tela é o mesmo; C03: só mudaram o README da Login e o do fluxo 01-entrada (r34, DEC-1662, lista de telas e requisitos), e o desenho da tela é o mesmo | E7 |
| V5 | 2026-12-26 | só web: código do web e do serviço (DIV-2141, DIV-2143); nenhum artefato do carimbo mudou | C01, C02, C03 | — | E10 |
| V6 | 2026-12-26 | só and: código do Android (DIV-2140, DIV-2142); nenhum artefato do carimbo mudou | C01, C02 | C03: cenário só do web-app | E12 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
