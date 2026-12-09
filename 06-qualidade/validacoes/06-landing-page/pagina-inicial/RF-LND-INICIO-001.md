---
id: VAL-RF-LND-INICIO-001
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-INICIO-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-08
---

# Validação — RF-LND-INICIO-001 Cabeçalho: logotipo, navegação, idioma e "Entrar"

Requisito: [RF-LND-INICIO-001](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario/README.md#rf-lnd-inicio-001--cabeçalho-logotipo-navegação-idioma-e-entrar) · capacidade `pagina-inicial` · matriz: [RF-LND-INICIO-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-INICIO-001` | `14bd0d8fe01874a9` | — |
| Cenário | `Itens do cabeçalho` | `022c673d54ae9892` | — |
| Cenário | `Logotipo leva à página inicial` | `f82915b742b5e161` | — |
| Cenário | `Entrar leva ao web-app` | `e080f8ddb5b76605` | — |
| Cenário | `Entrar no ambiente dev` | `243d51b0e1a774e8` | — |
| Cenário | `Atalho de seção` | `cf163fdfc0be3486` | — |
| Cenário | `Tela pequena` | `3e7bbeb676da3859` | — |
| RN | `RN-LND-INICIO-001` | `40f02435a241243b` | — |
| RN | `RN-LND-INICIO-002` | `c4ff6452e4a8a527` | — |
| RN | `RN-LND-INICIO-006` | `cbb96afb712489a0` | — |
| RN | `RN-LND-INICIO-015` | `d886d7e5b2c58224` | — |
| Tela | `landing-page/LandingInicio` | `31f9e42945d3774f` | — |
| Tela | `landing-page/LandingRecursos` | `41ddf95fb745f0e9` | — |
| Componente | `Accordion` | `630532d0a271b2d3` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `ChatBubble` | `67acb76a2d00f116` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
| Componente | `Composer` | `87b07821f778a31d` | — |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | — |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | — |
| Componente | `Field` | `d0756c9fa4bfc5eb` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ListItem` | `e28783b7588ad6d2` | — |
| Componente | `MealCard` | `9641d3c1801d0c47` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SiteFooter` | `71263947a27618fc` | — |
| Componente | `SiteHeader` | `562c1669c8022c4b` | — |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | — |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-INICIO-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Itens do cabeçalho | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Itens do cabeçalho | web |  |  |  |  |  |
| C02 Logotipo leva à página inicial | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Logotipo leva à página inicial | web |  |  |  |  |  |
| C03 Entrar leva ao web-app | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Entrar leva ao web-app | web |  |  |  |  |  |
| C04 Entrar no ambiente dev | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Entrar no ambiente dev | web |  |  |  |  |  |
| C05 Atalho de seção | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Atalho de seção | web |  |  |  |  |  |
| C06 Tela pequena | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Tela pequena | web |  |  |  |  |  |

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
