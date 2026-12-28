---
id: ESP-RF-IA-MCP-010-mcp-membros
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-010
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: 9767857b8a60289d
atualizado: 2026-12-28
---

# RF-IA-MCP-010 · mcp-membros — Permitir cada cliente de IA na primeira conexão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-010--permitir-cada-cliente-de-ia-na-primeira-conexão) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

> Como membro liberado, quero confirmar no app cada cliente de IA novo, sem que a primeira conexão trave, para que um cliente que eu não reconheço não continue com o meu acesso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-28-r27 (2026-12-28) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-membros/` (código existente); rota `/mcp`.
- **Ferramentas:** geradas dos contratos com `x-assistant.exposed`, as mesmas do [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). Cada chamada confere antes a liberação e o aceite, e fala com os serviços só com o token derivado (ADR-0084).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-membros](../../../../03-arquitetura/02-por-componente/mcp-membros/README.md) · [04-componentes/mcp-membros](../../../../04-componentes/mcp-membros/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | ferramenta consulta | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AllowMcpClient` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AllowMcpClient.v1.json](../../../../codigo/contratos/family/commands/AllowMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-RefuseMcpClient` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [RefuseMcpClient.v1.json](../../../../codigo/contratos/family/commands/RefuseMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-013` | **Permissão por cliente:** um cliente que a pessoa ainda não permitiu vira um pedido no app na primeira chamada, com o nome, o site para onde o login volta e a hora. **Período de acesso liberado:** para a primeira conexão não travar, ele funciona por 24 horas a partir do login, com as mesmas permissões e confirmações de qualquer cliente. Depois disso, para até a pessoa tocar em "Permitir". O período é um só por cliente: entrar de novo não o renova, e apps autorizados no mesmo login dividem as mesmas 24 horas. Se a primeira chamada vem depois delas, o cliente já espera a permissão. O pedido é o primeiro aviso da pilha do Início (`RN-INI-RESUMO-002`), com a ação "Ver pedido". O nome é informado pelo próprio cliente, e a tela diz isso. A permissão vale para aquele cliente até a pessoa desconectá-lo, recusá-lo, retirar o aceite ou perder a liberação; um cliente que se cadastra de novo pede de novo. Terminado o período, o pedido ainda espera resposta por 7 dias; depois vence, e a conexão é encerrada, e ficam no máximo 5 em espera por pessoa. Conexão que já existia quando a regra entrou continua valendo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0093](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0093-mcp-de-membros-aberto-a-qualquer-cliente.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Primeira conexão sem atrito | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C02 Aviso no Início | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C03 Período terminado | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C04 Permitir | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C05 Recusar | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C06 Só na primeira vez | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |
| C07 Pedido vencido | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-010] <título do cenário>`, para `grep -r RF-IA-MCP-010 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI ci-mcp-membros · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-membros run "/^(typecheck|test)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-010.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-010 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-010` | `fbfc37ca8bac7e0e` |
| Cenário | `Aviso no Início` | `11f696941771efa4` |
| Cenário | `Pedido vencido` | `4ba895d179207078` |
| Cenário | `Permitir` | `44e1c9ea89ba98f0` |
| Cenário | `Período terminado` | `a12247222021bf09` |
| Cenário | `Primeira conexão sem atrito` | `5da66dccb42e32da` |
| Cenário | `Recusar` | `f8d52e0d42fe4f8a` |
| Cenário | `Só na primeira vez` | `c99b6f931dc707f5` |
| RN | `RN-IA-MCP-013` | `d519608a2ae2671a` |
| Contrato | `codigo/contratos/family/commands/AllowMcpClient.v1.json` | `06a015a5ec8e61d9` |
| Contrato | `codigo/contratos/family/commands/RefuseMcpClient.v1.json` | `e78eb6d5d2b520a2` |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `206063dced22f3fa` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-28 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | status a fazer → implementada |  |
| 2026-12-28 | status implementada → a fazer |  |
| 2026-12-28 | base alterada | Cenário `Período terminado` (9ab49f84→a1224722); RN `RN-IA-MCP-013` (8756a7d8→d519608a) |
| 2026-12-28 | status a fazer → implementada |  |
