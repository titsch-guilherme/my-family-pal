---
id: VAL-RF-LND-LEGAL-002
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario]
afeta: [landing-page, web-app, app-android, app-ios]
rf: RF-LND-LEGAL-002
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-LND-LEGAL-002 Termos de uso públicos

Requisito: [RF-LND-LEGAL-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-002--termos-de-uso-públicos) · capacidade `conteudo-legal` · matriz: [RF-LND-LEGAL-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-LEGAL-002` | `7a0b25a0327684b9` | E2 |
| Cenário | `Página pública` | `9d99aff137e10efd` | E2 |
| Cenário | `Link do aceite no primeiro acesso` | `43263ff79cb0533e` | E2 |
| RN | `RN-LND-LEGAL-001` | `2461e043000e6d44` | E2 |
| RN | `RN-LND-LEGAL-002` | `02cfdaab2c3711b5` | E2 |
| RN | `RN-LND-LEGAL-003` | `2518ec70b2b3c721` | E2 |
| Tela | `landing-page/LandingPrivacidade` | `4b8f05e92d4adf3d` | E2 |
| Componente | `Accordion` | `630532d0a271b2d3` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | E2 |
| Componente | `SiteFooter` | `71263947a27618fc` | E2 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E2 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-LEGAL-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Página pública | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Página pública | web | — | N/A — a página é servida pela landing (coberta na linha land); o app só abre o endereço público | — | E2 | N/A |
| C01 Página pública | and | — | N/A — a página é servida pela landing (coberta na linha land); o app só abre o endereço público | — | E2 | N/A |
| C01 Página pública | ios | — | N/A — a página é servida pela landing (coberta na linha land); o app só abre o endereço público | — | E2 | N/A |
| C02 Link do aceite no primeiro acesso | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Link do aceite no primeiro acesso | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/account/tests/rf-idf-auth.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Link do aceite no primeiro acesso | and | unidade (ViewModel) | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/AccountTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Link do aceite no primeiro acesso | and | unidade (ViewModel) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/InvitesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C02 Link do aceite no primeiro acesso | ios | unidade (swift test) | `codigo/apps/app-ios/Packages/Features/Account/Tests/MFPFeatureAccountTests/AccountTests.swift` | Local (swift test, macOS) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-09 | `8996395` | Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
