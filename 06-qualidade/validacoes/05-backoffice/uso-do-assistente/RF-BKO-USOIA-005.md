---
id: VAL-RF-BKO-USOIA-005
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario]
afeta: [web-admin-app, api-agente]
rf: RF-BKO-USOIA-005
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-USOIA-005 Ver o consumo do assistente por família

Requisito: [RF-BKO-USOIA-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-005--ver-o-consumo-do-assistente-por-família) · capacidade `uso-do-assistente` · matriz: [RF-BKO-USOIA-005](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-USOIA-005` | `431cda98011a153b` | — |
| Cenário | `Na ficha da família` | `560b785d67716054` | — |
| Cenário | `Famílias perto do teto` | `03b0ef806cd44562` | — |
| Cenário | `Sem conteúdo de conversa` | `dfbe489e0c2b15e4` | — |
| RN | `RN-BKO-USOIA-008` | `ce5d128e27436698` | — |
| Contrato | `codigo/contratos/agent/admin/queries/AdminGetAssistantUsage.v1.json` | `9a4c39e3bbf2a85f` | — |
| Tela | `backoffice/FichaFamilia` | `734932175d52b998` | — |
| Tela | `backoffice/UsoDoAssistente` | `f7a03c02ce994bed` | — |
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
| Fluxo | `backoffice/03-calibrar-assistente` | `ae4d284c15d9bfd5` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-USOIA-005` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Na ficha da família | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Na ficha da família | admin | screenshot (Chromium, captura `bko-ficha-familia-ficha`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C01 Na ficha da família | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C01 Na ficha da família | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E4 | passou |
| C02 Famílias perto do teto | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Famílias perto do teto | admin | screenshot (Chromium, captura `bko-uso-do-assistente-painel`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Famílias perto do teto | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C02 Famílias perto do teto | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E4 | passou |
| C03 Sem conteúdo de conversa | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Sem conteúdo de conversa | admin | screenshot (Chromium, captura `bko-uso-do-assistente-painel`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Sem conteúdo de conversa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C03 Sem conteúdo de conversa | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `d4caee5e3` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#517; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `c44985021` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#585 |
| E3 | 2026-12-24 | `48ec66989` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |
| E4 | 2026-12-24 | `48ec66989` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |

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

O painel prova a visão do mês e o cartão da ficha da família com a API simulada. Faltam a prova em dev e a jornada E2E.
