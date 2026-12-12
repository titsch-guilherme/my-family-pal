---
id: VAL-RF-LND-INICIO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-INICIO-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-LND-INICIO-003 Obter o app conforme o dispositivo

Requisito: [RF-LND-INICIO-003](../../../../01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/historias-de-usuario/README.md#rf-lnd-inicio-003--obter-o-app-conforme-o-dispositivo) · capacidade `pagina-inicial` · matriz: [RF-LND-INICIO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-INICIO-003` | `8d14d056f42e2608` | E2 |
| Cenário | `Celular Android` | `f49b4e50ef9a7b19` | E2 |
| Cenário | `iPhone ou iPad` | `7d88fa7c4bdab373` | E2 |
| Cenário | `Computador` | `147d4ae8a8c404f4` | E2 |
| Cenário | `Selo leva à ficha da loja` | `57399affcf0c3d4e` | E2 |
| Cenário | `Usar no navegador` | `50b803dc16d464d8` | E2 |
| Cenário | `Dispositivo não identificado` | `436f067e73394d7a` | E2 |
| Cenário | `Modo lista de espera` | `5ddd50bc0aa80d6f` | E2 |
| RN | `RN-LND-INICIO-002` | `c4ff6452e4a8a527` | E2 |
| RN | `RN-LND-INICIO-004` | `59fb37e5a0e05bfa` | E2 |
| RN | `RN-LND-INICIO-005` | `4b3a518972cce43d` | E2 |
| Tela | `landing-page/LandingInicio` | `31f9e42945d3774f` | E2 |
| Componente | `Accordion` | `630532d0a271b2d3` | E2 |
| Componente | `ActionDock` | `8b6041c420c15255` | E2 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E2 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E2 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `b02205848c0fef54` | E2 |
| Componente | `ChatBubble` | `67acb76a2d00f116` | E2 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `Chip` | `e8dd6477845bc4e8` | E2 |
| Componente | `Composer` | `87b07821f778a31d` | E2 |
| Componente | `ConfirmCard` | `ea39d622ca63897c` | E2 |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | E2 |
| Componente | `Field` | `d0756c9fa4bfc5eb` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E2 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E2 |
| Componente | `MealCard` | `9641d3c1801d0c47` | E2 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E2 |
| Componente | `SiteFooter` | `71263947a27618fc` | E2 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E2 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E2 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-INICIO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Celular Android | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Celular Android | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |
| C02 iPhone ou iPad | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C02 iPhone ou iPad | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |
| C03 Computador | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Computador | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |
| C04 Selo leva à ficha da loja | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Selo leva à ficha da loja | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |
| C05 Usar no navegador | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Usar no navegador | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-lnd-web-app.test.tsx` | Local (Vitest) | E2 | passou |
| C06 Dispositivo não identificado | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Dispositivo não identificado | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |
| C07 Modo lista de espera | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-inicio.test.tsx` | Local (Vitest) | E1 | passou |
| C07 Modo lista de espera | web | — | N/A — escolha de selos por aparelho é da landing | — | E2 | N/A |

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
| V1 | 2026-12-09 | validação inicial | C01, C02, C03, C04, C05, C06, C07 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
