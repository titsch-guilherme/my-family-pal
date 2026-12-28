---
id: ESP-RF-BKO-MCP-004-mcp-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-MCP-004
componente: mcp-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [mcp-backoffice]
base: ef3e323aef0229ab
atualizado: 2026-12-28
---

# RF-BKO-MCP-004 · mcp-backoffice — Confirmação em duas etapas para o que muda dados

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-MCP-004](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/historias-de-usuario/README.md#rf-bko-mcp-004--confirmação-em-duas-etapas-para-o-que-muda-dados) · capacidade `servidor-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-backoffice.md](../../_por-componente/mcp-backoffice.md)

> Como operadora, quero ver o que vai acontecer antes de o MCP mudar alguma coisa, para que um pedido mal entendido pelo modelo não estrague dados.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r50 (2026-12-24) |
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
| `CMD-AdminBlockUser` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AdminBlockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminBlockUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminRemoveMember` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AdminRemoveMember.v1.json](../../../../codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-MCP-004` | **Duas etapas:** toda ferramenta que muda dados devolve primeiro uma prévia (efeito em linguagem simples, alvo, contagens) e um id de confirmação de uso único, válido por 5 minutos e preso aos mesmos parâmetros e ao mesmo operador; só a segunda chamada com o id executa. Ações que pedem a passkey (`RN-BKO-ACESSO-005`) também exigem uma aprovação no navegador: a confirmação devolve um link para uma página do painel, que mostra o cliente que pediu, a ação, o alvo e o efeito. A passkey dada ali libera só aquela confirmação, uma vez e até ela vencer; login recente do cliente não libera nada. As ferramentas levam as anotações de MCP de leitura, escrita e destrutiva. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/servidor-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPBKO-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md), [RNF-MCPBKO-MANUT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-backoffice/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0062](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0062-servidor-mcp-do-backoffice.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Prévia e confirmação | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C02 Confirmação vencida ou trocada | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C03 Irreversível pede a pessoa | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C04 Leitura não pede confirmação | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-backoffice/tests/` |
| C05 Aprovação recusada, vencida ou de outra pessoa | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-backoffice/tests/` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-MCP-004] <título do cenário>`, para `grep -r RF-BKO-MCP-004 codigo/` achar todos.

- **Níveis:** unidade (ferramentas geradas, erros, limite) e servidor com o cliente MCP oficial e a API de gestão simulada (token, papéis, duas etapas, paridade). Onde roda: CI ci-mcp-backoffice · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-backoffice run "/^(typecheck|test|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-MCP-004.md](../../../../06-qualidade/validacoes/05-backoffice/servidor-mcp/RF-BKO-MCP-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-MCP-004 --componentes mcp,admin`. Cada componente preenche as próprias linhas (`Componente` = `mcp`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-MCP-004` | `4c10bc361c188926` |
| Cenário | `Aprovação recusada, vencida ou de outra pessoa` | `cfb646e795819a69` |
| Cenário | `Confirmação vencida ou trocada` | `7cc6521eb1b168c6` |
| Cenário | `Irreversível pede a pessoa` | `c3d9ad608f4a7e04` |
| Cenário | `Leitura não pede confirmação` | `96339c338bb01aae` |
| Cenário | `Prévia e confirmação` | `946992c2c58d624d` |
| RN | `RN-BKO-MCP-004` | `2107245eacd044f3` |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` |
| Contrato | `codigo/contratos/family/admin/commands/AdminRemoveMember.v1.json` | `d9869123666d822e` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Cenário `Aprovação recusada, vencida ou de outra pessoa` (novo); Cenário `Irreversível pede a pessoa` (5c727285→c3d9ad60); RN `RN-BKO-MCP-004` (53f1cdc8→2107245e) |
| 2026-12-24 | status a atualizar → em implementação |  |
| 2026-12-28 | status em implementação → implementada |  |
