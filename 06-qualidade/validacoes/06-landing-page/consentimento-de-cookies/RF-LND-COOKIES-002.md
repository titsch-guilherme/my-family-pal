---
id: VAL-RF-LND-COOKIES-002
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies/historias-de-usuario]
afeta: [landing-page]
rf: RF-LND-COOKIES-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-23
---

# Validação — RF-LND-COOKIES-002 Aceitar ou recusar com o mesmo esforço

Requisito: [RF-LND-COOKIES-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies/historias-de-usuario/README.md#rf-lnd-cookies-002--aceitar-ou-recusar-com-o-mesmo-esforço) · capacidade `consentimento-de-cookies` · matriz: [RF-LND-COOKIES-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-COOKIES-002` | `ce6a1f7166bdf3ab` | E1 |
| Cenário | `Opções do aviso` | `5cc93338cbb0b531` | E1 |
| Cenário | `Recusar` | `40adab1424f514c2` | E1 |
| Cenário | `Aceitar` | `7a6400a4d093325a` | E1 |
| Cenário | `Fechar sem escolher` | `a2a0566f60c945a5` | E1 |
| RN | `RN-LND-COOKIES-001` | `4b090dbc9177bacd` | E1 |
| RN | `RN-LND-COOKIES-003` | `0f6bb443f4ef4a68` | E1 |
| RN | `RN-LND-COOKIES-004` | `a4cbeb0d63a9d4bd` | E1 |
| Tela | `landing-page/LandingInicio` | `2ac458f5ac019a5d` | E2 |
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
| Componente | `SiteHeader` | `562c1669c8022c4b` | E1 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E1 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E1 |
| Fluxo | `landing-page/02-cookies-e-idioma` | `8c37a4cf99e7b123` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-COOKIES-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Opções do aviso | land | mockado | `codigo/apps/landing-page/tests/rf-lnd-cookies.test.tsx` | Local (Vitest) | E2 | passou |
| C01 Opções do aviso | land | unitário | `codigo/pacotes/ui-web/tests/site.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Recusar | land | mockado | `codigo/apps/landing-page/tests/rf-lnd-cookies.test.tsx` | Local (Vitest) | E2 | passou |
| C02 Recusar | land | unitário | `codigo/pacotes/web-consent/tests/consent.test.ts` | Local (Vitest) | E2 | passou |
| C03 Aceitar | land | mockado | `codigo/apps/landing-page/tests/rf-lnd-cookies.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Fechar sem escolher | land | mockado | `codigo/apps/landing-page/tests/rf-lnd-cookies.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Fechar sem escolher | land | unitário | `codigo/pacotes/web-consent/tests/consent.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-23 | `a5688859f` | Nuvem (Linux), Vitest e Playwright (Chromium) | passou (landing-page, web-consent, ui-web) | branch `claude/project-thread-u1c1oo`; DIV-541: "Aceitar" e "Recusar" com o mesmo botão; capturas `inicio-consentimento`, `inicio-recusado`, `inicio-aceito` e `recursos-consentimento` |
| E3 | 2026-12-23 | `2ade6a272` | dev, Playwright (Chromium), jornada `06-landing-page/01-visitar-a-landing` | passou (landing-page) | branch `claude/project-thread-u1c1oo`; C01, C02 e C04: "Aceitar" e "Recusar" com a mesma aparência (DIV-541, conferida também em `/app/`); sair sem responder não grava escolha nem mede nada, e o aviso volta na página seguinte. O aviso aprovado não tem botão de fechar (DIV-542) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-08 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-23 | Tela `landing-page/LandingInicio` 31f9e429→2ac458f5; Componente `Accordion` 630532d0→ceea928c; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Card` b0220584→45548f54; Componente `Chip` e8dd6477→7b4bc821; Componente `ConsentBanner` 96b2177a→c85a1a1f; Componente `Field` d0756c9f→d52ff7b1; Fluxo `landing-page/02-cookies-e-idioma` 297cd558→8c37a4cf | C01, C02, C03, C04 | — | E2 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
