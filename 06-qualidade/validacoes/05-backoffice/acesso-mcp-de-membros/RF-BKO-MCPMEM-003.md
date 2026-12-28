---
id: VAL-RF-BKO-MCPMEM-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, mcp-backoffice, web-admin-app]
rf: RF-BKO-MCPMEM-003
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCPMEM-003 Ver quem tem acesso ao MCP

Requisito: [RF-BKO-MCPMEM-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario/README.md#rf-bko-mcpmem-003--ver-quem-tem-acesso-ao-mcp) · capacidade `acesso-mcp-de-membros` · matriz: [RF-BKO-MCPMEM-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCPMEM-003` | `2c2a2b3f61a1b762` | E4 |
| Cenário | `Lista` | `c085ced740b76ade` | E4 |
| Cenário | `Sem conteúdo` | `c16f62825cad9d46` | E4 |
| Cenário | `Histórico de um membro` | `2ad51aa8149278cf` | E4 |
| Cenário | `Ninguém liberado` | `5347b5548141583f` | E4 |
| RN | `RN-BKO-MCPMEM-002` | `6484b3c81c2ec67b` | E4 |
| RN | `RN-BKO-MCPMEM-005` | `c82a874f6f2a3b18` | E4 |
| Contrato | `codigo/contratos/family/admin/queries/AdminListMemberMcpAccess.v1.json` | `053b40a46cb3219a` | E4 |
| Tela | `backoffice/UsoDoAssistente` | `278cf7be323029c7` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E4 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E4 |
| Componente | `Banner` | `ccded58ba9b878c6` | E4 |
| Componente | `Button` | `14619664fcc3d575` | E4 |
| Componente | `Card` | `45548f5420e11dbb` | E4 |
| Componente | `DataTable` | `37cd167958beaa19` | E4 |
| Componente | `Field` | `d52ff7b13a7cc200` | E4 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E4 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E4 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E4 |
| Componente | `StatGroup` | `cc5cce7564c42049` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCPMEM-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Lista | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Lista | admin | screenshot (Chromium, captura `bko-uso-do-assistente-mcp`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C02 Sem conteúdo | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Histórico de um membro | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Histórico de um membro | admin | screenshot (Chromium, captura `bko-uso-do-assistente-mcp-historico`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C04 Ninguém liberado | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C04 Ninguém liberado | admin | screenshot (Chromium, captura `bko-uso-do-assistente-mcp-vazio`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C01 Lista | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-mcpmem-003.test.ts` | Local (Vitest) | E4 | passou |
| C02 Sem conteúdo | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-mcpmem-003.test.ts` | Local (Vitest) | E4 | passou |
| C03 Histórico de um membro | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-mcpmem-003.test.ts` | Local (Vitest) | E4 | passou |
| C04 Ninguém liberado | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-mcpmem-003.test.ts` | Local (Vitest) | E4 | passou |
| C01 Lista | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/member-mcp-access.test.ts` | Local (Vitest) | E4 | passou |
| C01 Lista | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E5 | passou |
| C03 Histórico de um membro | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `268b1910` | Local (Vitest) | passou | PR do serviço da liberação do MCP; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-28 | `a591de51a` | Local (Vitest e capturas do painel) | passou | PR do painel da liberação do MCP; capturas e anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-28 | `0c8ac16841c86a980542aa35e95fcfe0833da6df` | dev (Playwright, deploy de `932a1b0af`) | passou | PR da jornada do cliente MCP: `08-liberar-o-mcp-a-um-membro`, com o Cognito real; cobre C01 e C03 |
| E4 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest e Chromium) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E5 | 2026-12-28 | `8375844da03536b45f21021e77778202eae72862` | dev (Playwright, deploy de `8f6a74e71`) | passou | PR do fechamento do MCP do backoffice: `08-liberar-o-mcp-a-um-membro`, com o Cognito real; cobre C01 e C03 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

