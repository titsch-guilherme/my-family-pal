---
id: VAL-RF-LND-LEGAL-005
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario]
afeta: [landing-page, web-app, app-android, app-ios]
rf: RF-LND-LEGAL-005
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-LND-LEGAL-005 Endereços legais estáveis para apps e lojas

Requisito: [RF-LND-LEGAL-005](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-005--endereços-legais-estáveis-para-apps-e-lojas) · capacidade `conteudo-legal` · matriz: [RF-LND-LEGAL-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-LEGAL-005` | `7d024158082fdde8` | E2 |
| Cenário | `Endereços publicados` | `57706086966c2f02` | E2 |
| Cenário | `Endereço mudou` | `99a9734ae681bd52` | E2 |
| Cenário | `Indexação` | `1bbd087126e73380` | E2 |
| RN | `RN-LND-LEGAL-006` | `7a338e9d89ed2470` | E2 |
| Tela | `landing-page/LandingExcluirConta` | `df3d19e240f7468b` | E2 |
| Tela | `landing-page/LandingPrivacidade` | `4b8f05e92d4adf3d` | E2 |
| Componente | `Accordion` | `630532d0a271b2d3` | E2 |
| Componente | `ActionDock` | `8b6041c420c15255` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `b02205848c0fef54` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | E2 |
| Componente | `SiteFooter` | `71263947a27618fc` | E2 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E2 |
| Fluxo | `landing-page/02-cookies-e-idioma` | `297cd5582911f113` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-LEGAL-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Endereços publicados | land | — | N/A — endereços fixos são cobertos por tests/prerender.test.tsx e rf-lnd-legal.test.tsx ("Link do aceite"); o redirecionamento 301 de endereço antigo é regra da CloudFront (codigo/infra), sem endereço mudado ainda | — | E1 | N/A |
| C01 Endereços publicados | web | unidade + UI (jsdom) | `codigo/pacotes/web-navigation/tests/site-locale.test.ts` | Local (Vitest) | E2 | passou |
| C01 Endereços publicados | and | — | N/A — o app monta o mesmo endereço do ambiente (AccountTest, RF-LND-LEGAL-002) | — | E2 | N/A |
| C01 Endereços publicados | ios | — | N/A — o app monta o mesmo endereço do ambiente (AccountTests, RF-LND-LEGAL-002) | — | E2 | N/A |
| C02 Endereço mudou | land | — | N/A — nenhum endereço legal mudou; o 301 fica na CloudFront Function (codigo/infra) quando acontecer | — | E1 | N/A |
| C02 Endereço mudou | web | — | N/A — nenhum endereço legal mudou; o 301 fica na CloudFront (codigo/infra) e o app segue o redirecionamento | — | E2 | N/A |
| C02 Endereço mudou | and | — | N/A — nenhum endereço legal mudou; o 301 fica na CloudFront (codigo/infra) e o app segue o redirecionamento | — | E2 | N/A |
| C02 Endereço mudou | ios | — | N/A — nenhum endereço legal mudou; o 301 fica na CloudFront (codigo/infra) e o app segue o redirecionamento | — | E2 | N/A |
| C03 Indexação | land | — | N/A — coberto pelo sitemap e pelo canonical (tests/rf-lnd-idioma.test.tsx "Sitemap", "Indicação das versões") | — | E1 | N/A |
| C03 Indexação | web | — | N/A — indexação é da landing (sitemap e canonical) | — | E2 | N/A |
| C03 Indexação | and | — | N/A — indexação é da landing (sitemap e canonical) | — | E2 | N/A |
| C03 Indexação | ios | — | N/A — indexação é da landing (sitemap e canonical) | — | E2 | N/A |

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
| V1 | 2026-12-09 | validação inicial | C01, C02, C03 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
