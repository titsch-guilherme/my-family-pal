---
id: ESP-RF-IA-MCP-010-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-010
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-identidade-familia]
base: 9767857b8a60289d
atualizado: 2026-12-28
---

# RF-IA-MCP-010 · servico-identidade-familia — Permitir cada cliente de IA na primeira conexão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-010](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-010--permitir-cada-cliente-de-ia-na-primeira-conexão) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como membro liberado, quero confirmar no app cada cliente de IA novo, sem que a primeira conexão trave, para que um cliente que eu não reconheço não continue com o meu acesso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-28-r27 (2026-12-28) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | responde no `query-side` (projeção) | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AllowMcpClient` | trata no `command-side` (handler + agregado + outbox) | [AllowMcpClient.v1.json](../../../../codigo/contratos/family/commands/AllowMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-RefuseMcpClient` | trata no `command-side` (handler + agregado + outbox) | [RefuseMcpClient.v1.json](../../../../codigo/contratos/family/commands/RefuseMcpClient.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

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
| C01 Primeira conexão sem atrito | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C02 Aviso no Início | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C03 Período terminado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C04 Permitir | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C05 Recusar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C06 Só na primeira vez | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |
| C07 Pedido vencido | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-010] <título do cenário>`, para `grep -r RF-IA-MCP-010 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-010.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-010 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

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
