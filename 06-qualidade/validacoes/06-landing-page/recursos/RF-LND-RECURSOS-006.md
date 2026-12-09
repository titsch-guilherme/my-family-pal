---
id: VAL-RF-LND-RECURSOS-006
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-RECURSOS-006
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-08
---

# Validação — RF-LND-RECURSOS-006 Chamada para obter o app no fim da página

Requisito: [RF-LND-RECURSOS-006](../../../../01-requisitos-funcionais/06-landing-page/capacidades/recursos/historias-de-usuario/README.md#rf-lnd-recursos-006--chamada-para-obter-o-app-no-fim-da-página) · capacidade `recursos` · matriz: [RF-LND-RECURSOS-006](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-RECURSOS-006` | `243779516a29092d` | — |
| Cenário | `Chamada no modo lançamento` | `f10ec2b346f98bbf` | — |
| Cenário | `Chamada no modo lista de espera` | `c9f7d96c5b9d41c5` | — |
| RN | `RN-LND-RECURSOS-006` | `00d30a1987d61ad3` | — |
| Tela | `landing-page/LandingRecursos` | `41ddf95fb745f0e9` | — |
| Componente | `ActionDock` | `8b6041c420c15255` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `b02205848c0fef54` | — |
| Componente | `ChatBubble` | `67acb76a2d00f116` | — |
| Componente | `Chip` | `e8dd6477845bc4e8` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-RECURSOS-006` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Chamada no modo lançamento | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-recursos.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Chamada no modo lançamento | web |  |  |  |  |  |
| C02 Chamada no modo lista de espera | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-recursos.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Chamada no modo lista de espera | web |  |  |  |  |  |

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
