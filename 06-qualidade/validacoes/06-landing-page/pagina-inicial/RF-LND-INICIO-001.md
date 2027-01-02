---
id: VAL-RF-LND-INICIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-INICIO-001
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-LND-INICIO-001 Cabeçalho: logotipo, navegação, idioma e "Entrar"

Requisito: [RF-LND-INICIO-001](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario/README.md#rf-lnd-inicio-001--cabeçalho-logotipo-navegação-idioma-e-entrar) · capacidade `pagina-inicial` · matriz: [RF-LND-INICIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-INICIO-001` | `14bd0d8fe01874a9` | E2 |
| Cenário | `Itens do cabeçalho` | `28b668f4ad7d436b` | E5 |
| Cenário | `Logotipo leva à página inicial` | `f82915b742b5e161` | E2 |
| Cenário | `Entrar leva ao web-app` | `e080f8ddb5b76605` | E2 |
| Cenário | `Entrar no ambiente dev` | `243d51b0e1a774e8` | E2 |
| Cenário | `Atalho de seção` | `cf163fdfc0be3486` | E2 |
| Cenário | `Tela pequena` | `3e7bbeb676da3859` | E2 |
| RN | `RN-LND-INICIO-001` | `40f02435a241243b` | E2 |
| RN | `RN-LND-INICIO-002` | `c4ff6452e4a8a527` | E2 |
| RN | `RN-LND-INICIO-006` | `ffee30a56c1a5e08` | E3 |
| RN | `RN-LND-INICIO-015` | `d886d7e5b2c58224` | E2 |
| Tela | `landing-page/LandingInicio` | `24e819f0ae05d244` | E5 |
| Tela | `landing-page/LandingRecursos` | `72a6f75322d4cb42` | E5 |
| Componente | `Accordion` | `ceea928c8d42482f` | E3 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E3 |
| Componente | `ChatBubble` | `67acb76a2d00f116` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E3 |
| Componente | `Composer` | `87b07821f778a31d` | E2 |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | E2 |
| Componente | `ConsentBanner` | `c85a1a1f676141c0` | E4 |
| Componente | `Field` | `d52ff7b13a7cc200` | E3 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SiteFooter` | `71263947a27618fc` | E2 |
| Componente | `SiteHeader` | `7b9c7d9bd837e0f7` | E5 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E2 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-INICIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Itens do cabeçalho | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Itens do cabeçalho | web | — | N/A — cabeçalho da landing | — | E5 | N/A |
| C01 Itens do cabeçalho | land | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/06-landing-page/01-visitar-a-landing.spec.mjs` | dev | E6 | passou |
| C02 Logotipo leva à página inicial | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Logotipo leva à página inicial | web | — | N/A — cabeçalho da landing | — | E5 | N/A |
| C03 Entrar leva ao web-app | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Entrar leva ao web-app | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-lnd-web-app.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Entrar no ambiente dev | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Entrar no ambiente dev | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-lnd-web-app.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Atalho de seção | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Atalho de seção | web | — | N/A — âncoras da landing | — | E5 | N/A |
| C06 Tela pequena | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E5 | passou |
| C06 Tela pequena | web | — | N/A — layout da landing | — | E5 | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-09 | `8996395` | Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E3 | 2026-12-23 | `fee95945` | Local Linux (nuvem), Vitest | passou | PR titsch-guilherme/my-family-pal#418: landing-page 176 testes e `rf-lnd-web-app.test.tsx` do shell 9 testes; o cabeçalho usa os arquivos de `05-design/marca/logotipo` (DIV-156, ADR-0080) |
| E4 | 2026-12-23 | `41503128` | Local Linux (nuvem), Vitest | passou | PR titsch-guilherme/my-family-pal#418, depois de trazer a main: landing-page 178 testes e `rf-lnd-web-app.test.tsx` do shell 9 testes; o aviso de cookies mudou de posição (DEC-1040), sem efeito no cabeçalho |
| E5 | 2027-01-02 | `e5bd8f1ae2` | Local Linux (nuvem), Node 22: Vitest e Playwright (Chromium) | passou | [PR 1287](https://github.com/titsch-guilherme/my-family-pal/pull/1287): 200 testes da landing e 9 de `rf-lnd-web-app.test.tsx` do shell; 36 capturas, todas acima de 95% do protótipo da rodada r07 |
| E6 | 2027-01-02 | `36e1627961` | dev, Chromium (Playwright), a partir da nuvem | 3 passou / 0 falhou / 0 pulou: suíte do módulo, jornada `01-visitar-a-landing`, com o PR 1287 publicado em dev no 00e9346073 | [PR 1299](https://github.com/titsch-guilherme/my-family-pal/pull/1299) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E2 |
| V2 | 2026-12-23 | RN `RN-LND-INICIO-006` cbb96afb→ffee30a5; Tela `landing-page/LandingInicio` 31f9e429→cfa6bc12; Tela `landing-page/LandingRecursos` 41ddf95f→086f2f5a; Componente `Accordion` 630532d0→ceea928c; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Card` b0220584→45548f54; Componente `Chip` e8dd6477→7b4bc821; Componente `Field` d0756c9f→d52ff7b1 | C01, C02, C03, C04, C05, C06 | — | E3 |
| V3 | 2026-12-23 | Tela `landing-page/LandingInicio` cfa6bc12→2ac458f5; Tela `landing-page/LandingRecursos` 086f2f5a→f5b1f47f; Componente `ConsentBanner` 96b2177a→c85a1a1f | C01, C02, C03, C04, C05, C06 | — | E4 |
| V4 | 2027-01-02 | Cenário `Itens do cabeçalho` 022c673d→28b668f4; Tela `landing-page/LandingInicio` 2ac458f5→24e819f0; Tela `landing-page/LandingRecursos` f5b1f47f→72a6f753; Componente `SiteHeader` 562c1669→7b9c7d9b | C01, C02, C03, C04, C05, C06 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
