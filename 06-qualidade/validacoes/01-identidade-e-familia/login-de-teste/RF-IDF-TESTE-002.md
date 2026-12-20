---
id: VAL-RF-IDF-TESTE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-14
---

# Validação — RF-IDF-TESTE-002 Entrar com e-mail e senha na build de dev

Requisito: [RF-IDF-TESTE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-002--entrar-com-e-mail-e-senha-na-build-de-dev) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-002` | `dfab439c25500c53` | E1 |
| Cenário | `Formulário visível na build de dev com o toggle ligado` | `b39dcbc9365f4b8c` | E1 |
| Cenário | `Entrar com a conta de teste` | `f907cb37e9c23f28` | E1 |
| Cenário | `Sessão igual à do login com Google` | `573feb152f692b36` | E1 |
| Cenário | `E-mail ou senha incorretos` | `a95a56e1696a6a8e` | E1 |
| Cenário | `Campos vazios` | `3febc9fc76e8bd7a` | E1 |
| Cenário | `Toggle desligado` | `5ecf13bcef00945f` | E1 |
| Cenário | `Build de prod` | `717b0597472c0b40` | E1 |
| RN | `RN-IDF-TESTE-005` | `78d987e2758a273e` | E1 |
| RN | `RN-IDF-TESTE-006` | `ac29e516f546c9f3` | E1 |
| RN | `RN-IDF-TESTE-007` | `b838dabc5b360ee6` | E1 |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Mesmo formulário do produto | e2e | E2E caixa preta (Maestro e Playwright) | N/A — a jornada E2E troca o formulário de teste pelo do produto no PR de interface (ADR-0071, seção 7) | — | — | pendente |
| C02 Entrar com a conta de teste | web | componente (React Testing Library) | `codigo/apps/web-app/shell/tests/rf-idf-teste-002.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Entrar com a conta de teste | web | unidade (adaptador de sessão) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E1 | passou |
| C02 Entrar com a conta de teste | and | unidade (ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/TestSignInTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Entrar com a conta de teste | and | unidade (provedor de sessão) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Entrar com a conta de teste | ios | unidade (modelo) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/IntroTests.swift` | Local (swift test, macOS) | E1 | passou |
| C02 Entrar com a conta de teste | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Sessão igual à de qualquer conta | id-fam | unidade (gatilhos do Cognito) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/cognito-triggers.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sessão igual à de qualquer conta | id-fam | mockado (HTTP, handlers com o diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E2 | passou |
| C03 Sessão igual à de qualquer conta | web | unidade (adaptador de sessão) | `codigo/pacotes/web-auth/tests/auth.test.ts` | Local (Vitest) | E1 | passou |
| C03 Sessão igual à de qualquer conta | and | unidade (provedor de sessão) | `codigo/apps/app-android/core/auth/src/test/kotlin/com/myfamilypal/core/auth/CognitoSessionProviderTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C03 Sessão igual à de qualquer conta | ios | unidade (provedor de sessão) | `codigo/apps/app-ios/Packages/Core/Tests/MFPAuthTests/CognitoSessionProviderTests.swift` | Local (swift test, macOS) | E1 | passou |
| C03 Sessão igual à de qualquer conta | dev | — | N/A — só se prova ponta a ponta contra dev; entra na jornada E2E do módulo depois da publicação (ADR-0066, seção Transição) | — | — | pendente |
| C01 Mesmo formulário do produto | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-idf-teste-002.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f13a3464` | Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-n2oaao`; PR do login de teste. Sem execução em dev: o caminho só existe lá depois do merge e da publicação pela esteira |
| E2 | 2026-12-13 | `e02ef589` | Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes) | passou | branch `claude/project-thread-n2oaao`; PR dos casos de teste do login de teste, só serviço |
| E3 | 2026-12-19 | `5cd996321` | Local (Vitest) | passou | branch `claude/modulo-03-unidades`, PR 375 (https://github.com/titsch-guilherme/my-family-pal/pull/375); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E1 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` novo | C01, C02, C03, C04, C05, C06, C07 | — | E1 |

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
