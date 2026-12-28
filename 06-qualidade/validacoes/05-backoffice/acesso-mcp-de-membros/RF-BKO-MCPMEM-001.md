---
id: VAL-RF-BKO-MCPMEM-001
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia, mcp-backoffice, web-admin-app]
rf: RF-BKO-MCPMEM-001
status_teste: verificado em dev   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-28
---

# Validação — RF-BKO-MCPMEM-001 Liberar o MCP para um membro

Requisito: [RF-BKO-MCPMEM-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario/README.md#rf-bko-mcpmem-001--liberar-o-mcp-para-um-membro) · capacidade `acesso-mcp-de-membros` · matriz: [RF-BKO-MCPMEM-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-MCPMEM-001` | `e2b9783355826f60` | E5 |
| Cenário | `Liberar` | `dd1cb5417200d0cb` | E5 |
| Cenário | `Só aquele membro` | `090c36655d142589` | E5 |
| Cenário | `Sem liberação em grupo` | `df4f890219347a1e` | E5 |
| Cenário | `Dependente` | `f119b8962bc05bb2` | E5 |
| Cenário | `Suporte não libera` | `fa59fdf62ebd20e9` | E5 |
| Cenário | `Trilha` | `95b82f15a707b573` | E5 |
| RN | `RN-BKO-MCPMEM-001` | `f1a62cdcaeb1189a` | E5 |
| RN | `RN-BKO-MCPMEM-002` | `6484b3c81c2ec67b` | E5 |
| RN | `RN-BKO-MCPMEM-003` | `7943ec2017bb5895` | E5 |
| RN | `RN-BKO-MCPMEM-005` | `c82a874f6f2a3b18` | E5 |
| Contrato | `codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json` | `b8d31b323a66533c` | E5 |
| Contrato | `codigo/contratos/family/admin/queries/AdminListMemberMcpAccess.v1.json` | `053b40a46cb3219a` | E5 |
| Tela | `backoffice/FichaUsuario` | `58b42902e2722ce9` | E5 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E5 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E5 |
| Componente | `Banner` | `ccded58ba9b878c6` | E5 |
| Componente | `Button` | `14619664fcc3d575` | E5 |
| Componente | `Card` | `45548f5420e11dbb` | E5 |
| Componente | `Chip` | `7b4bc821aeb40fc0` | E5 |
| Componente | `DataTable` | `37cd167958beaa19` | E5 |
| Componente | `Field` | `d52ff7b13a7cc200` | E5 |
| Componente | `InlineConfirm` | `77a0f4211b0b008b` | E5 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E5 |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` | E5 |
| Componente | `Snackbar` | `4043294fb5739ed8` | E5 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-MCPMEM-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Liberar | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Liberar | admin | screenshot (Chromium, captura `bko-ficha-usuario-liberar-mcp`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C02 Só aquele membro | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Sem liberação em grupo | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Sem liberação em grupo | admin | screenshot (Chromium, captura `bko-ficha-usuario-liberar-mcp`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C04 Dependente | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Dependente | admin | screenshot (Chromium, captura `bko-ficha-usuario-mcp-dependente`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C05 Suporte não libera | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C05 Suporte não libera | admin | screenshot (Chromium, captura `bko-ficha-usuario-mcp-suporte`) | `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C06 Trilha | admin | mockado | `codigo/apps/web-admin-app/tests/mcp-access.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Sem liberação em grupo | id-fam | N/A | N/A — a API não tem operação por família: `AdminGrantMemberMcpAccess` exige um `memberId` |  |  |  |
| C01 Liberar | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` | Local (Vitest) | E5 | passou |
| C02 Só aquele membro | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` | Local (Vitest) | E5 | passou |
| C04 Dependente | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` | Local (Vitest) | E5 | passou |
| C05 Suporte não libera | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` | Local (Vitest) | E5 | passou |
| C06 Trilha | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` | Local (Vitest) | E5 | passou |
| C01 Liberar | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/member-mcp-access.test.ts` | Local (Vitest) | E5 | passou |
| C04 Dependente | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/member-mcp-access.test.ts` | Local (Vitest) | E5 | passou |
| C05 Suporte não libera | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/member-mcp-access.test.ts` | Local (Vitest) | E5 | passou |
| C01 Liberar | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E6 | passou |
| C02 Só aquele membro | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E6 | passou |
| C05 Suporte não libera | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E6 | passou |
| C06 Trilha | admin | E2E | `codigo/e2e-web/journeys/05-backoffice/08-liberar-o-mcp-a-um-membro.spec.mjs` | dev (Playwright) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-28 | `268b1910` | Local (Vitest) | passou | PR do serviço da liberação do MCP; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E2 | 2026-12-28 | `a591de51a` | Local (Vitest e capturas do painel) | passou | PR do painel da liberação do MCP; capturas e anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E3 | 2026-12-28 | `0c8ac16841c86a980542aa35e95fcfe0833da6df` | dev (Playwright, deploy de `932a1b0af`) | passou | PR da jornada do cliente MCP: `08-liberar-o-mcp-a-um-membro`, com o Cognito real; cobre C01, C02, C05 e C06 |
| E4 | 2026-12-28 | `19da5e92c2e469762321fbe4af734aa0b349b50e` | Local (Vitest) | passou | PR do motivo que atravessa a passkey (`DIV-1473`) |
| E5 | 2026-12-28 | `84a06b742c61cc12425d003aec51c46caa195752` | Local (Vitest e Chromium) | passou | PR do fechamento do MCP do backoffice: todos os casos fora do E2E; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |
| E6 | 2026-12-28 | `8375844da03536b45f21021e77778202eae72862` | dev (Playwright, deploy de `8f6a74e71`) | passou | PR do fechamento do MCP do backoffice: `08-liberar-o-mcp-a-um-membro`, com o Cognito real; cobre C01, C02, C05 e C06 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-28 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- Até o PR da `DIV-1473`, a ficha pedia de novo o motivo de abertura depois da passkey. Com o painel corrigido em `dev`, a jornada 08 já não responde a essa pergunta (E6).
