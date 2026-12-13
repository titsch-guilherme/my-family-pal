---
id: VAL-RF-LND-ESPERA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario]
afeta: [landing-page, servico-lista-de-espera]
rf: RF-LND-ESPERA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-LND-ESPERA-004 Confirmar o e-mail

Requisito: [RF-LND-ESPERA-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-004--confirmar-o-e-mail) · capacidade `lista-de-espera` · matriz: [RF-LND-ESPERA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-ESPERA-004` | `408c19458d4d69a1` | E1 |
| Cenário | `Confirmar pelo link` | `05ac5262a3ba7488` | E1 |
| Cenário | `Link vencido` | `f837358e4c933137` | E1 |
| Cenário | `Sem confirmação` | `6e82aac08b1368d0` | E1 |
| RN | `RN-LND-ESPERA-005` | `fe3198fb72ecaab7` | E1 |
| Contrato | `codigo/contratos/waitlist/commands/ConfirmWaitlistEmail.v1.json` | `5a5bdbac2ef5ac8a` | E1 |
| Contrato | `codigo/contratos/waitlist/events/WaitlistSignupConfirmed.v1.json` | `efd304fa0e07c537` | E1 |
| Contrato | `codigo/contratos/waitlist/events/WaitlistSignupRequested.v1.json` | `593cc21066cdf2b4` | E1 |
| Tela | `landing-page/EmailListaDeEspera` | `0f671f11572e631d` | E1 |
| Tela | `landing-page/LandingListaDeEspera` | `64871ea4ea77c7f1` | E1 |
| Componente | `ActionDock` | `8b6041c420c15255` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Banner` | `ccded58ba9b878c6` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E1 |
| Componente | `ConsentBanner` | `96b2177a2d454a24` | E1 |
| Componente | `Field` | `d0756c9fa4bfc5eb` | E1 |
| Componente | `SiteFooter` | `71263947a27618fc` | E1 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E1 |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` | E1 |
| Fluxo | `landing-page/03-lista-de-espera` | `7db37ef3d05c6532` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-ESPERA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Confirmar pelo link | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Confirmar pelo link | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |
| C02 Link vencido | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Link vencido | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |
| C03 Sem confirmação | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem confirmação | servico-lista-de-espera | integração HTTP (Fastify inject, tabela e e-mail em memória) | `codigo/servicos/servicos-cqrs/servico-lista-de-espera/command-side/tests/waitlist.test.ts` | Local (Vitest) | E2 | passou |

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
| V1 | 2026-12-08 | validação inicial | C01, C02, C03 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
