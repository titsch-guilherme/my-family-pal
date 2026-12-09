---
id: VAL-RF-LND-INEXISTENTE-002
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-INEXISTENTE-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-LND-INEXISTENTE-002 Endereços reservados não usam o 404 da landing

Requisito: [RF-LND-INEXISTENTE-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada/historias-de-usuario/README.md#rf-lnd-inexistente-002--endereços-reservados-não-usam-o-404-da-landing) · capacidade `pagina-nao-encontrada` · matriz: [RF-LND-INEXISTENTE-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-INEXISTENTE-002` | `7b1b2461ec2aa68d` | — |
| Cenário | `Link de convite` | `9bad6af9822af254` | — |
| Cenário | `Endereço do app` | `a8be50195de50ec1` | — |
| RN | `RN-LND-INEXISTENTE-003` | `099c3ad1bea32b76` | — |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` | — |
| Tela | `landing-page/Landing404` | `d19552daa664503c` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | — |
| Componente | `SiteFooter` | `71263947a27618fc` | — |
| Componente | `SiteHeader` | `562c1669c8022c4b` | — |
| Fluxo | `landing-page/02-cookies-e-idioma` | `297cd5582911f113` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-INEXISTENTE-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Link de convite | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inexistente.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Link de convite | web |  |  |  |  |  |
| C02 Endereço do app | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inexistente.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Endereço do app | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-lnd-web-app.test.tsx` | Local (Vitest) | E2 | passou |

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

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
