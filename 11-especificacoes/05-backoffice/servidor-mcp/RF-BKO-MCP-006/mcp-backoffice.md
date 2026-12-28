---
id: ESP-RF-BKO-MCP-006-mcp-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-MCP-006
componente: mcp-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [mcp-backoffice]
base: a5aaac624208ba45
atualizado: 2026-12-28
---

# RF-BKO-MCP-006 · mcp-backoffice — Lotes e resultados longos pelo MCP

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-MCP-006](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-006--lotes-e-resultados-longos-pelo-mcp) · capacidade `servidor-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-backoffice.md](../../_por-componente/mcp-backoffice.md)

> Como curador, quero enviar um lote do catálogo pelo MCP e receber o relatório, para fazer a atualização trimestral numa conversa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-backoffice/`; rota `/mcp`.
- **Ferramentas:** uma por contrato de `codigo/contratos/*/admin`, geradas (`pnpm generate:tools`). A regra é da API de gestão: o servidor repassa o token do operador e não decide papel, motivo nem confirmação ([ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md)).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-backoffice](../../../../03-arquitetura/02-por-componente/mcp-backoffice/README.md) · [04-componentes/mcp-backoffice](../../../../04-componentes/mcp-backoffice/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetUserDataExport` | ferramenta consulta | [AdminGetUserDataExport.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminSubmitCatalogBatch` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AdminSubmitCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminGetCatalogBatch` | ferramenta consulta | [AdminGetCatalogBatch.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminExportAuditLog` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AdminExportAuditLog.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-MCP-006` | **Respostas longas:** listas paginadas com até 100 itens por chamada e cursor; relatórios de lote e exportações voltam como recurso para baixar, com o resumo no texto. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPBKO-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-MANUT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Enviar o lote | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C02 Relatório como recurso | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C03 Resposta grande demais | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-MCP-006] <título do cenário>`, para `grep -r RF-BKO-MCP-006 codigo/` achar todos.

- **Níveis:** unidade (ferramentas geradas, erros, limite) e servidor com o cliente MCP oficial e a API de gestão simulada (token, papéis, duas etapas, paridade). Onde roda: CI ci-mcp-backoffice · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-backoffice run "/^(typecheck|test|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-MCP-006.md](../../../../06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-MCP-006 --componentes mcp`. Cada componente preenche as próprias linhas (`Componente` = `mcp`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-MCP-006` | `90fd4fe6461fcb11` |
| Cenário | `Enviar o lote` | `1fd2144c81958f2b` |
| Cenário | `Relatório como recurso` | `b5a5636178557c80` |
| Cenário | `Resposta grande demais` | `829a157eb2d97742` |
| RN | `RN-BKO-MCP-006` | `bf44a08502cac509` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` | `8efabb3c1ed7585d` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json` | `6da6b7d27ba3e213` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` | `5540cf1cdf59ed0a` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` | `6c0d910a1630c9d3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (be8e6b1d→b29195bc) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` (6e969458→e07bbdb8); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b29195bc→b18c4d70) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetCatalogBatch.v1.json` (b18c4d70→6c0d910a) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` (2a72b1b6→8efabb3c) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` (e07bbdb8→c5488d29) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json` (c5488d29→5540cf1c) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/family/admin/queries/AdminGetUserDataExport.v1.json` (e8dc587e→6da6b7d2) |
| 2026-12-28 | status a atualizar → implementada |  |
