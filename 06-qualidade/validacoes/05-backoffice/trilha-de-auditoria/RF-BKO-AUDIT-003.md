---
id: VAL-RF-BKO-AUDIT-003
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario]
afeta: [servico-alimentacao, servico-identidade-familia, servico-saude, mcp-backoffice]
rf: RF-BKO-AUDIT-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-BKO-AUDIT-003 Trilha imutável e com retenção definida

Requisito: [RF-BKO-AUDIT-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario/README.md#rf-bko-audit-003--trilha-imutável-e-com-retenção-definida) · capacidade `trilha-de-auditoria` · matriz: [RF-BKO-AUDIT-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-BKO-AUDIT-003` | `dcda29c7a24c24cf` | — |
| Cenário | `Sem alteração` | `5c8f63b53b0ebce5` | — |
| Cenário | `Retenção` | `0efa9acb8c7f3ba7` | — |
| RN | `RN-BKO-AUDIT-004` | `2bab2dbec2667691` | — |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` | `8efabb3c1ed7585d` | — |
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

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-BKO-AUDIT-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Sem alteração | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sem alteração | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sem alteração | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sem alteração | mcp | unitário | `codigo/servicos/mcp-backoffice/tests/domain.test.ts` | Local (Vitest) | E1 | passou |
| C01 Sem alteração | admin | — | N/A — o painel só lê e exporta a trilha; quem grava é o serviço | — | — | — |
| C02 Retenção | ali | unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Retenção | id-fam | unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Retenção | sau | unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-bko-audit-003.test.ts` | Local (Vitest) | E1 | passou |
| C02 Retenção | mcp | — | N/A — o servidor MCP não grava na trilha; quem grava é a API que ele chama | — | — | — |
| C02 Retenção | admin | — | N/A — o painel não guarda a trilha | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-25 | `5038f700d` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#PRNUM; anexos em `06-qualidade/auditorias-de-desenvolvimento/05-backoffice/_local/` |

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

A cópia sem alteração nem exclusão fica na conta de segurança (`DEC-1212`) e é da infraestrutura: os testes dela são `codigo/infra/test/audit-archiver.test.ts` (a função que copia) e `codigo/infra/test/org.test.ts` (o bucket, o prazo e a política). Ela nasce desligada: falta implantar a `mfp-security-audit`, ligar em dev e provar que uma versão gravada não pode ser apagada ([operação §3.6](../../../../07-devops/operacao/README.md)).
