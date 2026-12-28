---
id: VAL-RF-BKO-USOIA-007
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario]
afeta: [web-admin-app, api-agente]
rf: RF-BKO-USOIA-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-USOIA-007 Pausar e retomar o assistente de uma pessoa ou de uma família

Requisito: [RF-BKO-USOIA-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-007--pausar-e-retomar-o-assistente-de-uma-pessoa-ou-de-uma-família) · capacidade `uso-do-assistente` · matriz: [RF-BKO-USOIA-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-USOIA-007` | `28a5f261751e0c3d` | — |
| Cenário | `Pausar uma família com prazo` | `ea1a989c65ec8771` | — |
| Cenário | `Pausar só uma pessoa` | `cfcbc8aadeebf04e` | — |
| Cenário | `Retomar antes do prazo` | `19c858ea241e2eaa` | — |
| Cenário | `Fim do prazo` | `d7ba2ebace4dc14b` | — |
| Cenário | `Vindo de um alerta` | `ec27be116029b9c8` | — |
| Cenário | `Suporte não pausa` | `c80ab15d24f67cc6` | — |
| RN | `RN-BKO-USOIA-009` | `f0be9da6f794305c` | — |
| Contrato | `codigo/contratos/agent/admin/queries/AdminListAssistantControls.v1.json` | `2f3fe1e00a27d33a` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminResumeAssistant.v1.json` | `c14ce522ccc6de6b` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSuspendAssistant.v1.json` | `5f4ea2c53394dd74` | — |
| Tela | `backoffice/FichaFamilia` | `734932175d52b998` | — |
| Tela | `backoffice/UsoDoAssistente` | `278cf7be323029c7` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-USOIA-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Pausar uma família com prazo | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Pausar uma família com prazo | admin | screenshot (Chromium, captura `bko-ficha-familia-pausar-assistente`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Pausar uma família com prazo | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C01 Pausar uma família com prazo | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E2 | passou |
| C02 Pausar só uma pessoa | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Pausar só uma pessoa | admin | screenshot (Chromium, captura `bko-ficha-familia-pausa-pessoa`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Pausar só uma pessoa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C02 Pausar só uma pessoa | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E2 | passou |
| C03 Retomar antes do prazo | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Retomar antes do prazo | admin | screenshot (Chromium, captura `bko-ficha-familia-retomar-assistente`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Retomar antes do prazo | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C03 Retomar antes do prazo | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E2 | passou |
| C04 Fim do prazo | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C04 Fim do prazo | admin | — | N/A — a pausa acaba no serviço, na data final; o painel só deixa de recebê-la | — | — | — |
| C05 Vindo de um alerta | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Vindo de um alerta | admin | screenshot (Chromium, captura `bko-uso-do-assistente-alerta`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C06 Suporte não pausa | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C06 Suporte não pausa | admin | screenshot (Chromium, captura `bko-ficha-familia-pausa-suporte`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C06 Suporte não pausa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C01 Pausar uma família com prazo | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/09-pausar-o-assistente.spec.mjs` | dev (Playwright) | E4 | passou |
| C02 Pausar só uma pessoa | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/09-pausar-o-assistente.spec.mjs` | dev (Playwright) | E4 | passou |
| C03 Retomar antes do prazo | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/09-pausar-o-assistente.spec.mjs` | dev (Playwright) | E4 | passou |
| C06 Suporte não pausa | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/09-pausar-o-assistente.spec.mjs` | dev (Playwright) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `453da5a1e` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#648 |
| E2 | 2026-12-25 | `453da5a1e` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#648 |
| E3 | 2026-12-28 | `19da5e92c2e469762321fbe4af734aa0b349b50e` | Local (Vitest) | passou | PR do motivo que atravessa a passkey (`DIV-1473`) |
| E4 | 2026-12-28 | `8375844da03536b45f21021e77778202eae72862` | dev (Playwright, deploy de `8f6a74e71`) | passou | PR do fechamento do MCP do backoffice: `09-pausar-o-assistente`, com o Cognito real; cobre C01, C02, C03 e C06 |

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

A `api-agente` prova a pausa no pedido seguinte e o fim dela na data final. Falta escrever na trilha o fim por data como ação do sistema (C04), que vem num PR próprio, com a autoria "Sistema" na trilha, e o alerta de conteúdo de terceiros (`SIN-IA-04`), que o serviço ainda não detecta. A jornada `09-pausar-o-assistente` prova em `dev` C01, C02, C03 e C06, com o aviso no app dos dois adultos da família.
