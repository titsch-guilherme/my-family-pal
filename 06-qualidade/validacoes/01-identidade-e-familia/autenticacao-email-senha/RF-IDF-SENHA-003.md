---
id: VAL-RF-IDF-SENHA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
rf: RF-IDF-SENHA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-IDF-SENHA-003 Entrar com e-mail e senha

Requisito: [RF-IDF-SENHA-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-003--entrar-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · matriz: [RF-IDF-SENHA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-SENHA-003` | `a71c2c91741b20e1` | — |
| Cenário | `Entrar` | `c9c86ccb1164d95b` | — |
| Cenário | `Sessão igual à do login com Google` | `dc73e1b56fab0a87` | — |
| Cenário | `E-mail ou senha incorretos` | `29e46cc92714d5ca` | — |
| Cenário | `Campos vazios` | `3febc9fc76e8bd7a` | — |
| Cenário | `Mostrar a senha` | `ad689f1b262bcf4e` | — |
| Cenário | `Gerenciador de senhas` | `e729bbc76648cc43` | — |
| Cenário | `Entrar a partir do convite` | `7f4233cdcfb48901` | — |
| Cenário | `Falha de rede` | `7b07694f55f724fe` | — |
| RN | `RN-IDF-SENHA-001` | `262e9e4836e2e7b6` | — |
| RN | `RN-IDF-SENHA-007` | `7ae2b9e691ad94e9` | — |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` | — |
| Tela | `identidade-e-familia/AceitarConvite` | `8e8304c384f8a8a0` | — |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | — |
| Tela | `identidade-e-familia/LoginComSenha` | `e28487b56b3a69eb` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Fluxo | `identidade-e-familia/01-entrada` | `4ce184758e7f2cd7` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-SENHA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Entrar | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E2 | passou |
| C01 Entrar | ios |  |  |  |  |  |
| C01 Entrar | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C02 Sessão igual à do login com Google | id-fam | mockado (Vitest, rota de sessão com Cognito simulado) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-auth-006.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Sessão igual à do login com Google | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E2 | passou |
| C02 Sessão igual à do login com Google | ios |  |  |  |  |  |
| C03 E-mail ou senha incorretos | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E2 | passou |
| C03 E-mail ou senha incorretos | ios |  |  |  |  |  |
| C03 E-mail ou senha incorretos | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C04 Campos vazios | web | E2E (Playwright contra dev, conta de teste) | `codigo/e2e-web/journeys/01-identidade-e-familia/01-primeiro-acesso.spec.mjs` | dev | E2 | passou |
| C04 Campos vazios | ios |  |  |  |  |  |
| C04 Campos vazios | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C05 Mostrar a senha | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C05 Mostrar a senha | ios |  |  |  |  |  |
| C06 Gerenciador de senhas | web | unitário (Vitest, componente no jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C06 Gerenciador de senhas | ios |  |  |  |  |  |
| C07 Entrar a partir do convite | web | mockado (Vitest, tela com a rede simulada) | `codigo/apps/web-app/shell/tests/rf-idf-senha.test.tsx` | Local (Vitest, Linux) | E3 | passou |
| C07 Entrar a partir do convite | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/01-identidade-e-familia/08-entrar-e-trocar-a-senha.spec.mjs` | dev | E6 | passou |
| C07 Entrar a partir do convite | ios |  |  |  |  |  |
| C08 Falha de rede | web | mockado (Vitest, tela com a rede simulada) | `codigo/pacotes/web-auth/tests/rf-idf-senha.test.ts` | Local (Vitest, Linux) | E3 | passou |
| C08 Falha de rede | ios |  |  |  |  |  |
| C01 Entrar | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C03 E-mail ou senha incorretos | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C04 Campos vazios | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C05 Mostrar a senha | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C06 Gerenciador de senhas | and | unitário | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C07 Entrar a partir do convite | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C08 Falha de rede | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordViewModelsTest.kt` | Local (JVM, Gradle) | E4 | passou |
| C02 Sessão igual à do login com Google | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `2e4647b14e` | Local (Linux, nuvem): Vitest do serviço (command-side 232, query-side 152) e `test-accounts` da infra (28) | passou | PR titsch-guilherme/my-family-pal#696 |
| E2 | 2026-12-25 | `2e4647b14e` | dev (web publicado): jornada `01-primeiro-acesso`, com conta de teste criada e apagada pela própria jornada | passou | PR titsch-guilherme/my-family-pal#696 |
| E3 | 2026-12-26 | `ee67a33826` | Local (Linux, nuvem): Vitest do web-app e do `web-auth`, e capturas das telas no Chromium | passou | PR titsch-guilherme/my-family-pal#879 |
| E4 | 2026-12-27 | `95e039a527` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E5 | 2026-12-27 | `3fc015dcbc` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E6 | 2027-01-02 | `36e1627961` | dev, Chromium (Playwright), a partir da nuvem | 1 passou / 0 falhou / 0 pulou: jornada `08-entrar-e-trocar-a-senha` (duas contas de teste, três navegadores) | [PR @PR@](https://github.com/titsch-guilherme/my-family-pal/pull/@PR@) |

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

- **Apps:** as telas do login com e-mail e senha existem no web desde 2026-12-26. No Android e no iPhone ainda não: as linhas deles ficam vazias até a implementação.
- As provas novas do web são de tela, com a rede simulada. Falta a jornada E2E em dev, que só pode rodar depois do merge.
- A jornada E2E provou C01 a C04 contra o Cognito real, pelo formulário das contas de teste que existia antes. O formulário novo usa a mesma rota, e a jornada repete depois do merge.
- C03 no serviço: `query-side/tests/rf-idf-auth-006.test.ts` prova que senha errada e e-mail sem conta recebem a mesma resposta.
- C02 no serviço ainda não tem o teste unitário que a tabela pede. C07 não tem jornada E2E.
- No Android e no iPhone a jornada `01-primeiro-acesso` existe, mas não rodou nesta validação.
