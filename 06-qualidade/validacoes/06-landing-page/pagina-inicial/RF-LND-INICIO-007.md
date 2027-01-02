---
id: VAL-RF-LND-INICIO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario]
afeta: [landing-page]
rf: RF-LND-INICIO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-LND-INICIO-007 Privacidade e dependentes

Requisito: [RF-LND-INICIO-007](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario/README.md#rf-lnd-inicio-007--privacidade-e-dependentes) · capacidade `pagina-inicial` · matriz: [RF-LND-INICIO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-INICIO-007` | `86949687893060b7` | E1 |
| Cenário | `Conteúdo da seção` | `52fc306a57edf64a` | E1 |
| Cenário | `Afirmação sem respaldo na política` | `2b2e046c143c2039` | E1 |
| RN | `RN-LND-INICIO-012` | `638f069641a376d5` | E1 |
| Tela | `landing-page/LandingInicio` | `24e819f0ae05d244` | E2 |
| Componente | `Accordion` | `ceea928c8d42482f` | E2 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E2 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `45548f5420e11dbb` | E2 |
| Componente | `ChatBubble` | `67acb76a2d00f116` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E2 |
| Componente | `Composer` | `87b07821f778a31d` | E1 |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | E1 |
| Componente | `ConsentBanner` | `c85a1a1f676141c0` | E2 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `SiteFooter` | `71263947a27618fc` | E1 |
| Componente | `SiteHeader` | `7b9c7d9bd837e0f7` | E2 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E1 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-INICIO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conteúdo da seção | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Conteúdo da seção | land | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/06-landing-page/01-visitar-a-landing.spec.mjs` | dev | E3 | passou |
| C02 Afirmação sem respaldo na política | land | — | N/A — sem teste automatizado na landing | — | E1 | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2027-01-02 | `e5bd8f1ae2` | Local Linux (nuvem), Node 22: Vitest | passou | [PR 1287](https://github.com/titsch-guilherme/my-family-pal/pull/1287): 200 testes da landing |
| E3 | 2027-01-02 | `36e1627961` | dev, Chromium (Playwright), a partir da nuvem | 3 passou / 0 falhou / 0 pulou: suíte do módulo, jornada `01-visitar-a-landing`, com o PR 1287 publicado em dev no 00e9346073 | [PR 1299](https://github.com/titsch-guilherme/my-family-pal/pull/1299) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-08 | validação inicial | C01, C02 | — | E1 |
| V2 | 2027-01-02 | Tela `landing-page/LandingInicio` 31f9e429→24e819f0; Componente `Accordion` 630532d0→ceea928c; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Card` b0220584→45548f54; Componente `Chip` e8dd6477→7b4bc821; Componente `ConsentBanner` 96b2177a→c85a1a1f; Componente `Field` d0756c9f→d52ff7b1; Componente `SiteHeader` 562c1669→7b9c7d9b | C01, C02 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
