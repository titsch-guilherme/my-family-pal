---
id: VAL-RF-IDF-TESTE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-IDF-TESTE-002 Entrar com e-mail e senha na build de dev

Requisito: [RF-IDF-TESTE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-002--entrar-com-e-mail-e-senha-na-build-de-dev) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-002` | `c5e747b9e30223fd` | E7 |
| Cenário | `Mesmo formulário do produto` | `4a10377f77995745` | E7 |
| Cenário | `Entrar com a conta de teste` | `e7b2118b73773354` | E7 |
| Cenário | `Sessão igual à de qualquer conta` | `a60f1f99c27c3696` | E7 |
| RN | `RN-IDF-TESTE-005` | `78d987e2758a273e` | E1 |
| RN | `RN-IDF-TESTE-006` | `3d8d95de68bb2a74` | E7 |
| RN | `RN-IDF-TESTE-007` | `9810d6e15676504d` | E7 |
| Tela | `identidade-e-familia/Login` | `fd5a2eef860b04b9` | E6 |
| Tela | `identidade-e-familia/LoginComSenha` | `6cfbfc6483c9ad4b` | E6 |
| Componente | `Banner` | `ccded58ba9b878c6` | E6 |
| Componente | `Button` | `14619664fcc3d575` | E6 |
| Componente | `Field` | `d52ff7b13a7cc200` | E6 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mesmo formulário do produto | e2e | E2E caixa preta (Maestro e Playwright) | N/A — a jornada E2E troca o formulário de teste pelo do produto no PR de interface (ADR-0071, seção 7) | — | — | pendente |
| C02 Entrar com a conta de teste | web | componente (React Testing Library) | `codigo/apps/web-app/shell/tests/rf-idf-teste-002.test.tsx` | Local (Vitest) | E4 | passou |
| C02 Entrar com a conta de teste | web | unidade (adaptador de sessão) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E4 | passou |
| C02 Entrar com a conta de teste | and | unidade (provedor de sessão) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C02 Entrar com a conta de teste | ios | unidade (modelo) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/IntroTests.swift` | Local (swift test, macOS) | E6 | passou |
| C02 Entrar com a conta de teste | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Sessão igual à de qualquer conta | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E7 | passou |
| C03 Sessão igual à de qualquer conta | id-fam | mockado (HTTP, handlers com o diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E7 | passou |
| C03 Sessão igual à de qualquer conta | web | unidade (adaptador de sessão) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E4 | passou |
| C03 Sessão igual à de qualquer conta | and | unidade (provedor de sessão) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E5 | passou |
| C03 Sessão igual à de qualquer conta | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E6 | passou |
| C03 Sessão igual à de qualquer conta | dev | — | N/A — só se prova ponta a ponta contra dev; entra na jornada E2E do módulo depois da publicação (ADR-0066, seção Transição) | — | — | pendente |
| C01 Mesmo formulário do produto | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-teste-002.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Mesmo formulário do produto | and | unidade (ViewModel, Robolectric Compose ou JVM) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/PasswordScreensTest.kt` | Local (JVM, Gradle) | E8 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f13a3464` | Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-n2oaao`; PR do login de teste. Sem execução em dev: o caminho só existe lá depois do merge e da publicação pela esteira |
| E2 | 2026-12-13 | `e02ef589` | Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes) | passou | branch `claude/project-thread-n2oaao`; PR dos casos de teste do login de teste, só serviço |
| E3 | 2026-12-19 | `5cd996321` | Local (Vitest) | passou | branch `claude/modulo-03-unidades`, PR 375 (https://github.com/titsch-guilherme/my-family-pal/pull/375); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |
| E4 | 2026-12-26 | `ee67a33826` | Local Linux (nuvem): Vitest (web-app) e capturas no Chromium | passou | PR titsch-guilherme/my-family-pal#879; web: conta 40, família 223, shell 212, web-auth 63 |
| E5 | 2026-12-26 | `59538cff1` | CI `ci-app-android` (JVM, app inteiro) | passou | [execução 51957471283](https://github.com/titsch-guilherme/my-family-pal/actions/runs/51957471283), na `main`; PR titsch-guilherme/my-family-pal#879 não muda o Android |
| E6 | 2026-12-25 | `6dbcc1250` | Local macOS (swift test) | passou | suítes `account` e `core` do iPhone; PR titsch-guilherme/my-family-pal#879 não muda o iPhone |
| E7 | 2026-12-26 | `118ea2497` | Local Linux (nuvem): Vitest (servico-identidade-familia) | passou | comandos 246 testes; PR titsch-guilherme/my-family-pal#879 não muda o serviço |
| E8 | 2026-12-27 | `3fc015dcbc` | Local (JVM, Gradle) | passou | PR titsch-guilherme/my-family-pal#940; anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` novo | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V3 | 2026-12-26 | só web: RF `RF-IDF-TESTE-002` dfab439c→c5e747b9; Cenário `Mesmo formulário do produto` novo; Cenário `Entrar com a conta de teste` f907cb37→e7b2118b; Cenário `Sessão igual à de qualquer conta` novo; Cenário `Formulário visível na build de dev com o toggle ligado` retirado; Cenário `Sessão igual à do login com Google` retirado; Cenário `E-mail ou senha incorretos` retirado; Cenário `Campos vazios` retirado; Cenário `Toggle desligado` retirado; Cenário `Build de prod` retirado; RN `RN-IDF-TESTE-006` ac29e516→3d8d95de; RN `RN-IDF-TESTE-007` b838dabc→9810d6e1; Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` retirado; Tela `identidade-e-familia/Login` novo; Tela `identidade-e-familia/LoginComSenha` novo; Componente `Banner` novo; Componente `Button` novo; Componente `Field` novo | C01, C02, C03 | — | E4 |
| V4 | 2026-12-26 | só and: RF `RF-IDF-TESTE-002` falta em and, dev, e2e, id-fam, ios; Cenário `Mesmo formulário do produto` falta em and, dev, e2e, id-fam, ios; Cenário `Entrar com a conta de teste` falta em and, dev, e2e, id-fam, ios; Cenário `Sessão igual à de qualquer conta` falta em and, dev, e2e, id-fam, ios; RN `RN-IDF-TESTE-006` falta em and, dev, e2e, id-fam, ios; RN `RN-IDF-TESTE-007` falta em and, dev, e2e, id-fam, ios; Tela `identidade-e-familia/Login` falta em and, ios; Tela `identidade-e-familia/LoginComSenha` falta em and, ios; Componente `Banner` falta em and, ios; Componente `Button` falta em and, ios; Componente `Field` falta em and, ios | C02, C03 | — | E5 |
| V5 | 2026-12-26 | só ios: RF `RF-IDF-TESTE-002` falta em dev, e2e, id-fam, ios; Cenário `Mesmo formulário do produto` falta em dev, e2e, id-fam, ios; Cenário `Entrar com a conta de teste` falta em dev, e2e, id-fam, ios; Cenário `Sessão igual à de qualquer conta` falta em dev, e2e, id-fam, ios; RN `RN-IDF-TESTE-006` falta em dev, e2e, id-fam, ios; RN `RN-IDF-TESTE-007` falta em dev, e2e, id-fam, ios; Tela `identidade-e-familia/Login` falta em ios; Tela `identidade-e-familia/LoginComSenha` falta em ios; Componente `Banner` falta em ios; Componente `Button` falta em ios; Componente `Field` falta em ios | C02, C03 | — | E6 |
| V6 | 2026-12-26 | só id-fam: RF `RF-IDF-TESTE-002` falta em dev, e2e, id-fam; Cenário `Mesmo formulário do produto` falta em dev, e2e, id-fam; Cenário `Entrar com a conta de teste` falta em dev, e2e, id-fam; Cenário `Sessão igual à de qualquer conta` falta em dev, e2e, id-fam; RN `RN-IDF-TESTE-006` falta em dev, e2e, id-fam; RN `RN-IDF-TESTE-007` falta em dev, e2e, id-fam | C03 | — | E7 |
| V7 | 2026-12-26 | só dev, e2e: RF `RF-IDF-TESTE-002` falta em dev, e2e; Cenário `Mesmo formulário do produto` falta em dev, e2e; Cenário `Entrar com a conta de teste` falta em dev, e2e; Cenário `Sessão igual à de qualquer conta` falta em dev, e2e; RN `RN-IDF-TESTE-006` falta em dev, e2e; RN `RN-IDF-TESTE-007` falta em dev, e2e | — | C01: esta linha é N/A, porque a jornada só roda contra dev depois do merge; C02: esta linha é N/A, porque a jornada só roda contra dev depois do merge; C03: esta linha é N/A, porque a jornada só roda contra dev depois do merge | E7 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| Formulário visível na build de dev com o toggle ligado | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |
| E-mail ou senha incorretos | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |
| Campos vazios | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |
| Toggle desligado | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |
| Build de prod | 2026-12-14 | r24 do módulo 01 (DEC-350, ADR-0071): coberto agora por `RF-IDF-SENHA-*` | E1 | passou |

## 6. Desvios e observações

- O RF está `proposto` (rodada de revisão do módulo 01 aberta); a implementação veio antes da aprovação por pedido do responsável (2026-12-13).
- A prova ponta a ponta contra dev (login real no Cognito com senha, AppConfig, Remote Config) fica para as jornadas E2E, depois da publicação em dev.
- No Android, o formulário de teste (`TestSignInTest`) deu lugar ao do produto (`RF-IDF-SENHA-003`): a linha dele saiu da tabela 1, e o `C02` continua provado pelo provedor de sessão e pela jornada 01/01.
