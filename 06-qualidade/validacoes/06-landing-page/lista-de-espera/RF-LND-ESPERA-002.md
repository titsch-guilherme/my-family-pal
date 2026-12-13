---
id: VAL-RF-LND-ESPERA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario]
afeta: [landing-page, servico-lista-de-espera]
rf: RF-LND-ESPERA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-LND-ESPERA-002 Inscrever o e-mail

Requisito: [RF-LND-ESPERA-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-002--inscrever-o-e-mail) · capacidade `lista-de-espera` · matriz: [RF-LND-ESPERA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-ESPERA-002` | `2cee9a18ecc23918` | E1 |
| Cenário | `Inscrição enviada` | `e41c6af6a0e9e3c4` | E1 |
| Cenário | `E-mail inválido` | `b63ddf36ad198005` | E1 |
| Cenário | `E-mail já inscrito` | `0af77f99e11e01dc` | E1 |
| Cenário | `Falha ao enviar` | `3a4df64933c942b0` | E1 |
| Cenário | `Funciona sem consentimento de cookies` | `178749a662d8f728` | E1 |
| RN | `RN-LND-ESPERA-003` | `cb9a1cec4ed05ff3` | E1 |
| RN | `RN-LND-ESPERA-005` | `fe3198fb72ecaab7` | E1 |
| RN | `RN-LND-ESPERA-009` | `3bda6ab83f4dd288` | E1 |
| Contrato | `codigo/contratos/waitlist/commands/JoinWaitlist.v1.json` | `0174eefb880ff7a7` | E1 |
| Contrato | `codigo/contratos/waitlist/events/WaitlistSignupRequested.v1.json` | `593cc21066cdf2b4` | E1 |
| Tela | `landing-page/LandingInicio` | `31f9e42945d3774f` | E1 |
| Tela | `landing-page/LandingListaDeEspera` | `64871ea4ea77c7f1` | E1 |
| Tela | `landing-page/LandingRecursos` | `41ddf95fb745f0e9` | E1 |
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
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E1 |
| Fluxo | `landing-page/03-lista-de-espera` | `7db37ef3d05c6532` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-ESPERA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Inscrição enviada | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Inscrição enviada | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |
| C02 E-mail inválido | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C02 E-mail inválido | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |
| C03 E-mail já inscrito | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C03 E-mail já inscrito | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |
| C04 Falha ao enviar | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Funciona sem consentimento de cookies | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-13 | `d89dd74` | Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes) | passou (servico-lista-de-espera) | [PR 76](https://github.com/titsch-guilherme/my-family-pal/pull/76) |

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
