---
id: VAL-RF-BKO-USOIA-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario]
afeta: [web-admin-app, api-agente]
rf: RF-BKO-USOIA-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-USOIA-003 Definir uma exceção de teto para uma família

Requisito: [RF-BKO-USOIA-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/uso-do-assistente/historias-de-usuario/README.md#rf-bko-usoia-003--definir-uma-exceção-de-teto-para-uma-família) · capacidade `uso-do-assistente` · matriz: [RF-BKO-USOIA-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-USOIA-003` | `98f374e600edd6b7` | — |
| Cenário | `Exceção com prazo` | `43dff36dec19c07e` | — |
| Cenário | `Fim da exceção` | `4979f9dd57d718f7` | — |
| Cenário | `Remover antes do prazo` | `d7b033462faeb8cc` | — |
| Cenário | `Suporte não define exceção` | `1b2ffca3abfe38a8` | — |
| RN | `RN-BKO-USOIA-002` | `2a13f45b57d8815b` | — |
| RN | `RN-BKO-USOIA-003` | `ba582380244ed880` | — |
| RN | `RN-BKO-USOIA-004` | `a74d777d24208e17` | — |
| RN | `RN-BKO-USOIA-005` | `183897208056deee` | — |
| RN | `RN-BKO-USOIA-006` | `c2140d7d1f1df8e2` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminRemoveFamilyAssistantCapException.v1.json` | `f97faeda9c3a22e4` | — |
| Contrato | `codigo/contratos/agent/admin/commands/AdminSetFamilyAssistantCapException.v1.json` | `93a24d437d0d9fd4` | — |
| Tela | `backoffice/FichaFamilia` | `734932175d52b998` | — |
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
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |
| Fluxo | `backoffice/03-calibrar-assistente` | `ae4d284c15d9bfd5` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-USOIA-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Exceção com prazo | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Exceção com prazo | admin | screenshot (Chromium, captura `bko-ficha-familia-excecao-teto`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C01 Exceção com prazo | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C01 Exceção com prazo | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E2 | passou |
| C02 Fim da exceção | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Fim da exceção | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C02 Fim da exceção | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/assistant-usage.test.ts` | Local (Vitest) | E2 | passou |
| C03 Remover antes do prazo | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Remover antes do prazo | admin | screenshot (Chromium, captura `bko-ficha-familia-remover-excecao`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C03 Remover antes do prazo | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |
| C04 Suporte não define exceção | admin | mockado | `codigo/apps/web-admin-app/tests/assistant-family-card.test.tsx` | Local (Vitest) | E1 | passou |
| C04 Suporte não define exceção | admin | screenshot (Chromium, captura `bko-ficha-familia-pausa-suporte`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C04 Suporte não define exceção | agente | unitário | `codigo/servicos/api-agente/tests/admin/rf-bko-usoia-controls.test.ts` | Local (Vitest) | E1 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `8ca4aa726` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |
| E2 | 2026-12-24 | `c953d9521` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PR_E1 |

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

A `api-agente` prova o teto no pedido seguinte e a volta ao padrão no dia depois da data final. Falta escrever na trilha o fim por data como ação do sistema (C02), que vem num PR próprio, com a autoria "Sistema" na trilha. Faltam a prova em dev e a jornada E2E.
