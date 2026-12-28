---
id: ESP-RF-BKO-MCP-008-mcp-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-MCP-008
componente: mcp-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [mcp-backoffice]
base: 8a43dae131bcd9dc
atualizado: 2026-12-28
---

# RF-BKO-MCP-008 · mcp-backoffice — Erros e limites claros para o cliente

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-MCP-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-008--erros-e-limites-claros-para-o-cliente) · capacidade `servidor-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-backoffice.md](../../_por-componente/mcp-backoffice.md)

> Como operadora, quero que o MCP explique o erro de um jeito que o modelo entenda, para que ele saiba se deve corrigir o pedido, esperar ou me perguntar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-backoffice/`; rota `/mcp`.
- **Ferramentas:** uma por contrato de `codigo/contratos/*/admin`, geradas (`pnpm generate:tools`). A regra é da API de gestão: o servidor repassa o token do operador e não decide papel, motivo nem confirmação ([ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md)).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-backoffice](../../../../03-arquitetura/02-por-componente/mcp-backoffice/README.md) · [04-componentes/mcp-backoffice](../../../../04-componentes/mcp-backoffice/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetFamily` | ferramenta consulta | [AdminGetFamily.v1.json](../../../../codigo/contratos/family/admin/queries/AdminGetFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminBlockUser` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AdminBlockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminBlockUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-MCP-008` | **Erros e conteúdo:** erros voltam com código estável e mensagem que diz o que fazer (corrigir, esperar, perguntar ao operador); limite de 20 chamadas por segundo por operador, contado em cada instância do servidor, com o limite da API por cima (DEC-1461). Textos que vêm dos dados das famílias são devolvidos como conteúdo de usuário, nunca como instrução, e nenhuma escrita acontece sem a segunda etapa. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPBKO-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-MANUT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Regra do domínio | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C02 Limite | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C03 Conteúdo vindo dos dados não é instrução | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-MCP-008] <título do cenário>`, para `grep -r RF-BKO-MCP-008 codigo/` achar todos.

- **Níveis:** unidade (ferramentas geradas, erros, limite) e servidor com o cliente MCP oficial e a API de gestão simulada (token, papéis, duas etapas, paridade). Onde roda: CI ci-mcp-backoffice · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-backoffice run "/^(typecheck|test|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-MCP-008.md](../../../../06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-MCP-008 --componentes mcp`. Cada componente preenche as próprias linhas (`Componente` = `mcp`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-MCP-008` | `d3b767fc686366b8` |
| Cenário | `Conteúdo vindo dos dados não é instrução` | `ef481dec71961473` |
| Cenário | `Limite` | `9f3376a87884f2c1` |
| Cenário | `Regra do domínio` | `052e491ddaebf543` |
| RN | `RN-BKO-MCP-008` | `6d5894cbdcd6ddc5` |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` |
| Contrato | `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` | `ff9af9b99ce8adbe` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminGetFamily.v1.json` (57b38496→ff9af9b9) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-25 | base alterada; status em implementação → a atualizar | RN `RN-BKO-MCP-008` (595170d1→6d5894cb) |
| 2026-12-28 | status a atualizar → implementada |  |
