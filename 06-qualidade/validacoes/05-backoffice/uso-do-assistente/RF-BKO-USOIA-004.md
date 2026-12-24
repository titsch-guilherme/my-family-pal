---
id: VAL-RF-BKO-USOIA-004
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario]
afeta: [web-admin-app, api-agente]
rf: RF-BKO-USOIA-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-USOIA-004 Alterar os limites por pedido do agente

Requisito: [RF-BKO-USOIA-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-004--alterar-os-limites-por-pedido-do-agente) · capacidade `uso-do-assistente` · matriz: [RF-BKO-USOIA-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-USOIA-004` | `cf9d28954269f29d` | — |
| Cenário | `Ajustar um limite` | `1c9e348e5420bdaa` | — |
| Cenário | `Faixa permitida` | `a04e34e9caaef021` | — |
| Cenário | `Erro de permissão continua sem repetição` | `0347a509c507982d` | — |
| RN | `RN-BKO-USOIA-001` | `b36b5a34cf4063fd` | — |
| RN | `RN-BKO-USOIA-002` | `2a13f45b57d8815b` | — |
| RN | `RN-BKO-USOIA-005` | `183897208056deee` | — |
| RN | `RN-BKO-USOIA-007` | `2396660f0dce2edb` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantRequestLimits.v1.json` | `feabb072a6282f19` | — |
| Tela | `backoffice/UsoDoAssistente` | `f7a03c02ce994bed` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `StatGroup` | `cc5cce7564c42049` | — |
| Fluxo | `backoffice/03-calibrar-assistente` | `ae4d284c15d9bfd5` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-USOIA-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ajustar um limite | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Ajustar um limite | admin | screenshot (Chromium, captura `bko-uso-do-assistente-impacto-limite`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Ajustar um limite | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C01 Ajustar um limite | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E3 | passou |
| C02 Faixa permitida | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Faixa permitida | admin | screenshot (Chromium, captura `bko-uso-do-assistente-fora-da-faixa`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Faixa permitida | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C02 Faixa permitida | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E3 | passou |
| C03 Erro de permissão continua sem repetição | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Erro de permissão continua sem repetição | admin | screenshot (Chromium, captura `bko-uso-do-assistente-config`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Erro de permissão continua sem repetição | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C03 Erro de permissão continua sem repetição | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `d4caee5e3` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#517; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `c44985021` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#585 |
| E3 | 2026-12-24 | `48ec66989` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |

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

O painel prova a prévia com os cortes e a faixa com a API simulada; a `api-agente` prova o limite no pedido seguinte. O limite `corrections` passa a ter efeito com as propostas do assistente. Faltam a prova em dev e a jornada E2E.
