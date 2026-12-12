---
id: VAL-RF-LND-IDIOMA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao/historias-de-usuario]
afeta: [landing-page]
rf: RF-LND-IDIOMA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-08
---

# Validação — RF-LND-IDIOMA-002 Idioma da primeira visita

Requisito: [RF-LND-IDIOMA-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao/historias-de-usuario/README.md#rf-lnd-idioma-002--idioma-da-primeira-visita) · capacidade `idioma-e-regiao` · matriz: [RF-LND-IDIOMA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-IDIOMA-002` | `a22ff1bede066c3d` | E1 |
| Cenário | `Endereço sem idioma, navegador em inglês` | `1cea5c65a8e47b41` | E1 |
| Cenário | `Endereço sem idioma, navegador em português` | `a609bf283d57eb31` | E1 |
| Cenário | `Escolha anterior` | `baeffdd8e375ab86` | E1 |
| Cenário | `Endereço com idioma explícito` | `3fb7bcbcf8d5d75b` | E1 |
| Cenário | `Outro idioma no navegador` | `3edccc56abd2446a` | E1 |
| RN | `RN-LND-IDIOMA-001` | `61030b3ac2a66959` | E1 |
| RN | `RN-LND-IDIOMA-004` | `fd7571da904b491a` | E1 |
| RN | `RN-LND-IDIOMA-005` | `a1a91b0c2cc9bb9b` | E1 |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-IDIOMA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Endereço sem idioma, navegador em inglês | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Endereço sem idioma, navegador em português | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Escolha anterior | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Endereço com idioma explícito | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Outro idioma no navegador | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-idioma.test.tsx` | Local (Vitest) | E1 | passou |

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
| V1 | 2026-12-08 | validação inicial | C01, C02, C03, C04, C05 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
