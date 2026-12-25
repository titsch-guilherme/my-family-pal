---
id: VAL-RF-BKO-AUDIT-001
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario]
afeta: []
rf: RF-BKO-AUDIT-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-BKO-AUDIT-001 Registrar leituras e ações de todos os canais

Requisito: [RF-BKO-AUDIT-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario/README.md#rf-bko-audit-001--registrar-leituras-e-ações-de-todos-os-canais) · capacidade `trilha-de-auditoria` · matriz: [RF-BKO-AUDIT-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-AUDIT-001` | `96c72fcf824cf74f` | — |
| Cenário | `Ação pelo frontend` | `92bfe65fb7317fec` | — |
| Cenário | `Leitura pelo MCP` | `d80b0e76e57c161c` | — |
| Cenário | `Revelação` | `5cbaa50f87dedebf` | — |
| Cenário | `Falha também é registrada` | `de3392094e9353c3` | — |
| RN | `RN-BKO-AUDIT-001` | `b0d42645eef87fa0` | — |
| RN | `RN-BKO-AUDIT-002` | `84207ca86d10c70f` | — |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` | — |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` | — |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminSearchAuditLog.v1.json` | `70962c862bb78e81` | — |
| Tela | `backoffice/Trilha` | `126142d777f65deb` | — |
| Componente | `Avatar` | `6401c9f0d21fa338` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `Card` | `45548f5420e11dbb` | — |
| Componente | `Chip` | `7b4bc821aeb40fc0` | — |
| Componente | `DataTable` | `37cd167958beaa19` | — |
| Componente | `Field` | `d52ff7b13a7cc200` | — |
| Componente | `NavigationRail` | `6018bfc482d1154d` | — |
| Componente | `Sheet` | `3bc0c698c67722db` | — |
| Fluxo | `backoffice/01-atender-suporte` | `03634ee6ec36aab4` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-AUDIT-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Ação pelo frontend | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ação pelo frontend | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Ação pelo frontend | admin | mockado | `codigo/apps/web-admin-app/tests/audit.test.tsx` | Local (Vitest) | E1 | passou |
| C01 Ação pelo frontend | mcp | — | N/A — quem grava é a API que o MCP chama; o que o MCP envia está em C02 e C04 | — | — | — |
| C01 Ação pelo frontend | ali | — | N/A — a ação sobre a conta é da identidade; o registro comum vem do `@mfp/admin-kit` | — | — | — |
| C01 Ação pelo frontend | sau | — | N/A — a ação sobre a conta é da identidade; o registro comum vem do `@mfp/admin-kit` | — | — | — |
| C02 Leitura pelo MCP | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-bko-api-002.test.ts` | Local (Vitest) | E1 | passou |
| C02 Leitura pelo MCP | mcp | mockado | `codigo/servicos/mcp-backoffice/tests/mcp.test.ts` | Local (Vitest) | E1 | passou |
| C02 Leitura pelo MCP | admin | — | N/A — a leitura é do cliente MCP, não do painel | — | — | — |
| C02 Leitura pelo MCP | ali | — | N/A — a ficha da família é lida na identidade; o canal vem do `@mfp/admin-kit` | — | — | — |
| C02 Leitura pelo MCP | sau | — | N/A — a ficha da família é lida na identidade; o canal vem do `@mfp/admin-kit` | — | — | — |
| C03 Revelação | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Revelação | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Revelação | admin | mockado | `codigo/apps/web-admin-app/tests/audit.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Revelação | mcp | — | N/A — quem grava é a API que o MCP chama; o que o MCP envia está em C02 e C04 | — | — | — |
| C03 Revelação | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Revelação | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-visao-004.test.ts` | Local (Vitest) | E1 | passou |
| C03 Revelação | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-visao-005.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | ali | mockado | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-api-004.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-001.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | id-fam | mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-001.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | sau | mockado | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-bko-api-009.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E1 | passou |
| C04 Falha também é registrada | admin | — | N/A — quem grava a recusa é o serviço; mostrá-la na Trilha é do `RF-BKO-AUDIT-002` | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `a03b087a0` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#783; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

- As ações numa conta não guardavam a família; corrigido no PR 783 (`DIV-1408`). Registros gravados antes não mudam.
- Os grupos revelados e a marca de dado de dependente são gravados pela identidade, que recebe o pedido, Em C03, a alimentação e a saúde provam que a leitura do dado revelado não leva os valores para a trilha.
- Recusa por papel guarda quem tentou, a operação e o código, sem a família: o papel é conferido antes de ler o pedido.
- C01 em dev espera uma jornada com ação sobre conta ou família, que depende dos botões do `RF-BKO-ACAO`.
