---
id: VAL-RF-LND-LEGAL-004
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario]
afeta: [landing-page, web-app]
rf: RF-LND-LEGAL-004
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-26
---

# Validação — RF-LND-LEGAL-004 Página pública de exclusão de conta

Requisito: [RF-LND-LEGAL-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-004--página-pública-de-exclusão-de-conta) · capacidade `conteudo-legal` · matriz: [RF-LND-LEGAL-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-LND-LEGAL-004` | `559264a04a3d4c40` | E3 |
| Cenário | `Conteúdo da página` | `37d3b1f15fd3da80` | E3 |
| Cenário | `Excluir pelo navegador` | `d01f94d01244d216` | E3 |
| Cenário | `A página não exclui nada` | `5e2e8f950279b7c9` | E2 |
| Cenário | `Perfil de dependente` | `04c9fa99490cb752` | E2 |
| Cenário | `Sem acesso à conta` | `e7dde437b6117e28` | E3 |
| RN | `RN-LND-LEGAL-005` | `989f578b00b4e5f5` | E2 |
| RN | `RN-LND-LEGAL-006` | `7a338e9d89ed2470` | E2 |
| RN | `RN-LND-LEGAL-008` | `43a7e91d8023d6d7` | E2 |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` | E2 |
| Tela | `landing-page/LandingExcluirConta` | `d742c52dc0333069` | E3 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E3 |
| Componente | `Banner` | `ccded58ba9b878c6` | E2 |
| Componente | `Button` | `14619664fcc3d575` | E2 |
| Componente | `Card` | `45548f5420e11dbb` | E3 |
| Componente | `Checkbox` | `ea5728feccf3b51b` | E2 |
| Componente | `ConsentBanner` | `c85a1a1f676141c0` | E3 |
| Componente | `SiteFooter` | `71263947a27618fc` | E2 |
| Componente | `SiteHeader` | `562c1669c8022c4b` | E2 |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` | E2 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-LND-LEGAL-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conteúdo da página | land | unitário | `codigo/apps/landing-page/tests/delete-account.test.ts` | Local (Vitest) | E3 | passou |
| C01 Conteúdo da página | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Conteúdo da página | web | — | N/A — conteúdo da página informativa da landing | — | E2 | N/A |
| C02 Excluir pelo navegador | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Excluir pelo navegador | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/rf-lnd-web-app.test.tsx` | Local (Vitest) | E3 | passou |
| C03 A página não exclui nada | land | unitário | `codigo/apps/landing-page/tests/delete-account.test.ts` | Local (Vitest) | E3 | passou |
| C03 A página não exclui nada | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E3 | passou |
| C03 A página não exclui nada | web | — | N/A — a página é da landing; o web-app só recebe em /app/ | — | E2 | N/A |
| C04 Perfil de dependente | land | unitário | `codigo/apps/landing-page/tests/delete-account.test.ts` | Local (Vitest) | E3 | passou |
| C04 Perfil de dependente | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Perfil de dependente | web | — | N/A — conteúdo da página da landing | — | E2 | N/A |
| C05 Sem acesso à conta | land | unitário | `codigo/apps/landing-page/tests/delete-account.test.ts` | Local (Vitest) | E3 | passou |
| C05 Sem acesso à conta | land | unidade + UI (jsdom) | `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` | Local (Vitest) | E3 | passou |
| C05 Sem acesso à conta | web | — | N/A — conteúdo da página da landing | — | E2 | N/A |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-08 | `e2b9264` | Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`) | passou (landing-page) | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-09 | `8996395` | Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E3 | 2026-12-26 | `cab51dabba` | Local (nuvem), Node 26: Vitest da landing (183 testes) e `rf-lnd-web-app.test.tsx` do web-app; capturas compact e large em 100% do protótipo | passou | [PR 892](https://github.com/titsch-guilherme/my-family-pal/pull/892) |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03, C04, C05 | — | E2 |
| V2 | 2026-12-26 | RF `RF-LND-LEGAL-004` 4bfe1616→559264a0; Cenário `Conteúdo da página` 0619d077→37d3b1f1; Cenário `Excluir pelo navegador` 86b5991e→d01f94d0; Cenário `Sem acesso à conta` novo; Cenário `Sem acesso à conta Google` retirado; Tela `landing-page/LandingExcluirConta` df3d19e2→d742c52d; Componente `ActionDock` 8b6041c4→d67f7589; Componente `Card` b0220584→45548f54; Componente `ConsentBanner` 96b2177a→c85a1a1f | C01, C02, C03, C04, C05 | — | E3 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
