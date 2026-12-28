---
id: VAL-RF-BKO-MCPMEM-002
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, mcp-backoffice, web-admin-app]
rf: RF-BKO-MCPMEM-002
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCPMEM-002 Retirar o MCP de um membro

Requisito: [RF-BKO-MCPMEM-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario/README.md#rf-bko-mcpmem-002--retirar-o-mcp-de-um-membro) · capacidade `acesso-mcp-de-membros` · matriz: [RF-BKO-MCPMEM-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCPMEM-002` | `2e9375c447c312d2` | E4 |
| Cenário | `Retirar` | `a9b74965dada97a3` | E4 |
| Cenário | `Liberar de novo` | `aab52ab6d0012141` | E4 |
| Cenário | `Fim automático` | `44e009ad29d74d03` | E4 |
| RN | `RN-BKO-MCPMEM-001` | `f1a62cdcaeb1189a` | E4 |
| RN | `RN-BKO-MCPMEM-002` | `6484b3c81c2ec67b` | E4 |
| RN | `RN-BKO-MCPMEM-004` | `fc47043bb41135a8` | E4 |
| RN | `RN-BKO-MCPMEM-005` | `c82a874f6f2a3b18` | E4 |
| Contrato | `codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json` | `b8d31b323a66533c` | E4 |
| Contrato | `codigo/contratos/family/admin/commands/AdminRevokeMemberMcpAccess.v1.json` | `b86a2d7aad6b435e` | E4 |
| Tela | `backoffice/FichaUsuario` | `58b42902e2722ce9` | E4 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E4 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E4 |
| Componente | `Banner` | `ccded58ba9b878c6` | E4 |
| Componente | `Button` | `14619664fcc3d575` | E4 |
| Componente | `Card` | `45548f5420e11dbb` | E4 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E4 |
| Componente | `DataTable` | `37cd167958beaa19` | E4 |
| Componente | `Field` | `d52ff7b13a7cc200` | E4 |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | E4 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E4 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E4 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCPMEM-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Retirar | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C01 Retirar | admin | screenshot (Chromium, captura `bko-ficha-usuario-retirar-mcp`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E4 | passou |
| C02 Liberar de novo | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E4 | passou |
| C03 Fim automático | admin | N/A | N/A — regra do serviço, sem tela própria (tabela de casos de teste) |  |  |  |
| C01 Retirar | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-002.test.ts` | Local (Vitest) | E4 | passou |
| C02 Liberar de novo | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-002.test.ts` | Local (Vitest) | E4 | passou |
| C03 Fim automático | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-002.test.ts` | Local (Vitest) | E4 | passou |
| C03 Fim automático | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-mcpmem-003.test.ts` | Local (Vitest) | E4 | passou |
| C01 Retirar | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/member-mcp-access.test.ts` | Local (Vitest) | E4 | passou |
| C01 Retirar | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E5 | passou |
| C03 Fim automático | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E5 | passou |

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
| V1 | 2026-12-28 | validação inicial | C01, C02, C03 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- A jornada confere que o fim automático tira o membro da lista. A linha "Sistema" da trilha é provada nos testes do serviço, porque o operador de teste só vê o que o próprio grupo fez (`RN-BKO-AUDIT-003`).
- A recusa do cliente do membro depois de retirar o acesso é provada no MCP dos membros.
