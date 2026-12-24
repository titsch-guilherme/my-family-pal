---
id: VAL-RF-BKO-USOIA-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario]
afeta: [web-admin-app, api-agente]
rf: RF-BKO-USOIA-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-USOIA-002 Alterar o teto mensal padrão por família

Requisito: [RF-BKO-USOIA-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-002--alterar-o-teto-mensal-padrão-por-família) · capacidade `uso-do-assistente` · matriz: [RF-BKO-USOIA-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-USOIA-002` | `8db7d8131dadd224` | — |
| Cenário | `Aumentar o teto` | `75f962dcdc77e60c` | — |
| Cenário | `Reduzir o teto` | `7af9033ad618d19c` | — |
| Cenário | `Fora da faixa` | `dbcede1fb1eae83f` | — |
| Cenário | `A família não vê valor em dinheiro` | `eed155d16631e44a` | — |
| RN | `RN-BKO-USOIA-002` | `2a13f45b57d8815b` | — |
| RN | `RN-BKO-USOIA-003` | `ba582380244ed880` | — |
| RN | `RN-BKO-USOIA-004` | `a74d777d24208e17` | — |
| RN | `RN-BKO-USOIA-005` | `183897208056deee` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetAssistantMonthlyCap.v1.json` | `8b785f786480afd8` | — |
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

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-USOIA-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aumentar o teto | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Aumentar o teto | admin | screenshot (Chromium, captura `bko-uso-do-assistente-impacto-sobe`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Aumentar o teto | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C01 Aumentar o teto | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E3 | passou |
| C02 Reduzir o teto | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Reduzir o teto | admin | screenshot (Chromium, captura `bko-uso-do-assistente-impacto`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 Reduzir o teto | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C03 Fora da faixa | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-usage.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Fora da faixa | admin | screenshot (Chromium, captura `bko-uso-do-assistente-fora-da-faixa`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Fora da faixa | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |
| C04 A família não vê valor em dinheiro | admin | mockado | N/A — o painel não muda o app da família, que continua com o aviso do RF-IA-CONVERSA-012, provado no `web-app` | — | — | — |
| C04 A família não vê valor em dinheiro | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `d4caee5e3` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#517; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-24 | `c44985021` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#585 |
| E3 | 2026-12-24 | `c953d9521` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |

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

O painel prova a prévia, a passkey, a faixa e as falhas com a API simulada; a `api-agente` prova o efeito do teto e o aviso sem valor em dinheiro. Faltam a prova em dev e a jornada E2E.
