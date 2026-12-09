---
id: VAL-RF-LND-LEGAL-001
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario]
afeta: [landing-page, web-app, app-android, app-ios]
rf: RF-LND-LEGAL-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-08
---

# Validação — RF-LND-LEGAL-001 Política de privacidade pública

Requisito: [RF-LND-LEGAL-001](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-001--política-de-privacidade-pública) · capacidade `conteudo-legal` · matriz: [RF-LND-LEGAL-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-LEGAL-001` | `8c73272371fe58fd` | — |
| Cenário | `Página pública` | `6e066d3cd08b6307` | — |
| Cenário | `Seção sobre dependentes` | `0ea2e60db52755f9` | — |
| Cenário | `Idiomas` | `e50d95c600398e9f` | — |
| Cenário | `Mesmo comportamento em todos os ambientes` | `a46e1f99353ab011` | — |
| Cenário | `Texto provisório identificado` | `e5d0412e22352a90` | — |
| RN | `RN-LND-LEGAL-001` | `2461e043000e6d44` | — |
| RN | `RN-LND-LEGAL-002` | `02cfdaab2c3711b5` | — |
| RN | `RN-LND-LEGAL-003` | `2518ec70b2b3c721` | — |
| RN | `RN-LND-LEGAL-007` | `c9f0b351242ca079` | — |
| Tela | `landing-page/LandingPrivacidade` | `4b8f05e92d4adf3d` | — |
| Componente | `Accordion` | `630532d0a271b2d3` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | — |
| Componente | `SiteFooter` | `71263947a27618fc` | — |
| Componente | `SiteHeader` | `562c1669c8022c4b` | — |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-LEGAL-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Página pública | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Página pública | web, and, ios |  |  |  |  |  |
| C02 Seção sobre dependentes | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Seção sobre dependentes | web, and, ios |  |  |  |  |  |
| C03 Idiomas | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Idiomas | web, and, ios |  |  |  |  |  |
| C04 Mesmo comportamento em todos os ambientes | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Mesmo comportamento em todos os ambientes | web, and, ios |  |  |  |  |  |
| C05 Texto provisório identificado | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Texto provisório identificado | web, and, ios |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |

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
