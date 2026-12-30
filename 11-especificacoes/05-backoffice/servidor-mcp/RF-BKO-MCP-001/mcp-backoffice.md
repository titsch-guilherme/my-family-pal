---
id: ESP-RF-BKO-MCP-001-mcp-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-MCP-001
componente: mcp-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [mcp-backoffice]
base: 99b0631cbcebaa91
atualizado: 2026-12-28
---

# RF-BKO-MCP-001 · mcp-backoffice — Conectar um cliente MCP com o login do operador

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-MCP-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-001--conectar-um-cliente-mcp-com-o-login-do-operador) · capacidade `servidor-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-backoffice.md](../../_por-componente/mcp-backoffice.md)

> Como operadora, quero conectar o Claude Code ao backoffice com o meu login, para pedir as ações em linguagem natural.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-20 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-backoffice/`; rota `/mcp`.
- **Ferramentas:** uma por contrato de `codigo/contratos/*/admin`, geradas (`pnpm generate:tools`). A regra é da API de gestão: o servidor repassa o token do operador e não decide papel, motivo nem confirmação ([ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md)).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-backoffice](../../../../03-arquitetura/02-por-componente/mcp-backoffice/README.md) · [04-componentes/mcp-backoffice](../../../../04-componentes/mcp-backoffice/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetMyOperator` | ferramenta consulta | [AdminGetMyOperator.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `QRY-AdminListConnectedClients` | ferramenta consulta | [AdminListConnectedClients.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-MCP-001` | **Login:** o servidor é um recurso protegido OAuth; publica os metadados do recurso protegido (com o emissor do pool do backoffice) e aceita só tokens desse pool, emitidos para ele (audiência própria), obtidos pelo login do operador com PKCE. Só clientes MCP cadastrados no pool se autorizam; cadastro dinâmico de clientes desconhecidos não é aceito. O token nunca é repassado a terceiros. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPBKO-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-MANUT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conectar | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C02 Sem token | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C03 Cliente não cadastrado | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C04 Token de outro lugar | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-MCP-001] <título do cenário>`, para `grep -r RF-BKO-MCP-001 codigo/` achar todos.

- **Níveis:** unidade (ferramentas geradas, erros, limite) e servidor com o cliente MCP oficial e a API de gestão simulada (token, papéis, duas etapas, paridade). Onde roda: CI ci-mcp-backoffice · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-backoffice run "/^(typecheck|test|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-MCP-001.md](../../../../06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-MCP-001 --componentes mcp`. Cada componente preenche as próprias linhas (`Componente` = `mcp`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-MCP-001` | `094222d789228d08` |
| Cenário | `Cliente não cadastrado` | `a410521e09cf073f` |
| Cenário | `Conectar` | `e19e092fbba31ac5` |
| Cenário | `Sem token` | `eaf8d0f950079f12` |
| Cenário | `Token de outro lugar` | `ece98ec180351f09` |
| RN | `RN-BKO-MCP-001` | `f5754ca4b61965b4` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json` | `f4570cad435f61e3` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json` | `460ee2468ed7cbae` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/backoffice/admin/queries/AdminListConnectedClients.v1.json` (dbe70ef3→460ee246) |
| 2026-12-28 | status a atualizar → implementada |  |
