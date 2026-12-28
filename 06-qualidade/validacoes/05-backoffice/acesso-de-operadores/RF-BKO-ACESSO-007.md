---
id: VAL-RF-BKO-ACESSO-007
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario]
afeta: [web-admin-app]
rf: RF-BKO-ACESSO-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-ACESSO-007 Papel limita o que aparece e o que executa

Requisito: [RF-BKO-ACESSO-007](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-007--papel-limita-o-que-aparece-e-o-que-executa) · capacidade `acesso-de-operadores` · matriz: [RF-BKO-ACESSO-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-ACESSO-007` | `d8fc66d4618bcec8` | — |
| Cenário | `Frontend esconde o que o papel não permite` | `efaa55907b31c98f` | — |
| Cenário | `API recusa mesmo sem a tela` | `e68441fc4c81e50c` | — |
| Cenário | `MCP lista só as ferramentas do papel` | `ae2bdc5f1135f99d` | — |
| RN | `RN-BKO-ACESSO-007` | `2c720306100b940d` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminChangeOperatorRoles.v1.json` | `d6fd3080a07c4bf8` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` | — |
| Tela | `backoffice/Busca` | `2a8912e30a57ce52` | — |
| Tela | `backoffice/Operadores` | `6bb4d88ee2f47abd` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Checkbox` | `ea5728feccf3b51b` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-ACESSO-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Frontend esconde o que o papel não permite | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Frontend esconde o que o papel não permite | admin | screenshot (Chromium, captura `bko-operadores-sem-permissao`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 API recusa mesmo sem a tela | admin | mockado | `codigo/apps/web-admin-app/tests/operators.test.tsx` | Local (Vitest) | E1 | passou |
| C02 API recusa mesmo sem a tela | admin | screenshot (Chromium, captura `bko-operadores-sem-permissao`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E1 | passou |
| C02 API recusa mesmo sem a tela | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E2 | passou |
| C03 MCP lista só as ferramentas do papel | admin | — | N/A — a lista de ferramentas é do servidor MCP (DEC-1203) | — | — | — |
| C03 MCP lista só as ferramentas do papel | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/04-cliente-mcp.spec.mjs` | dev (Playwright) | E2 | passou |
| C01 Frontend esconde o que o papel não permite | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/06-atender-uma-familia.spec.mjs` | dev (Playwright) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `be4516f3c` | Local (Vitest e Chromium) | passou | PR titsch-guilherme/my-family-pal#502; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-28 | `17a748f1443ee6cae3cbb6c8efb56aaa63a8a707` | dev (Playwright, deploy de `7ef8f29bb`) | passou | PR da jornada do cliente MCP: `04-cliente-mcp`, com o cliente oficial do MCP e o Cognito real; cobre C02 e C03 |
| E3 | 2026-12-28 | `8375844da03536b45f21021e77778202eae72862` | dev (Playwright, deploy de `8f6a74e71`) | passou | PR do fechamento do MCP do backoffice: `06-atender-uma-familia`, com o Cognito real; cobre C01 |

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

Só as áreas que já existem no painel estão no menu. C01 na jornada `06-atender-uma-familia`; C02 e C03 em `dev` pela jornada `04-cliente-mcp` (E2), com o papel Suporte.
