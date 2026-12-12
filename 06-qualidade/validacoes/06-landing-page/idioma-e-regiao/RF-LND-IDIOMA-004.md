---
id: VAL-RF-LND-IDIOMA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao/historias-de-usuario]
afeta: [landing-page]
rf: RF-LND-IDIOMA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-08
---

# Validação — RF-LND-IDIOMA-004 Endereço por idioma e indicação aos buscadores

Requisito: [RF-LND-IDIOMA-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao/historias-de-usuario/README.md#rf-lnd-idioma-004--endereço-por-idioma-e-indicação-aos-buscadores) · capacidade `idioma-e-regiao` · matriz: [RF-LND-IDIOMA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-IDIOMA-004` | `a4083e2d60216267` | E1 |
| Cenário | `Um endereço por idioma` | `6507edaca96c5fc5` | E1 |
| Cenário | `Indicação das versões` | `68ae99ab5dda4ab1` | E1 |
| Cenário | `Endereços que não têm idioma` | `3092959cf6bf3032` | E1 |
| Cenário | `Sitemap` | `c6112750e5759562` | E1 |
| RN | `RN-LND-IDIOMA-002` | `864c6b1532b5aaea` | E1 |
| RN | `RN-LND-IDIOMA-003` | `edb874832f6e035d` | E1 |
| Tela | `landing-page/LandingInicio` | `31f9e42945d3774f` | E1 |
| Componente | `Accordion` | `630532d0a271b2d3` | E1 |
| Componente | `ActionDock` | `8b6041c420c15255` | E1 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `b02205848c0fef54` | E1 |
| Componente | `ChatBubble` | `67acb76a2d00f116` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `Chip` | `e8dd6477845bc4e8` | E1 |
| Componente | `Composer` | `87b07821f778a31d` | E1 |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | E1 |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | E1 |
| Componente | `Field` | `d0756c9fa4bfc5eb` | E1 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E1 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E1 |
| Componente | `SiteFooter` | `71263947a27618fc` | E1 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E1 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E1 |
| Fluxo | `landing-page/02-cookies-e-idioma` | `297cd5582911f113` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-IDIOMA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Um endereço por idioma | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Indicação das versões | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Endereços que não têm idioma | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Sitemap | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |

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
| V1 | 2026-12-08 | validação inicial | C01, C02, C03, C04 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
