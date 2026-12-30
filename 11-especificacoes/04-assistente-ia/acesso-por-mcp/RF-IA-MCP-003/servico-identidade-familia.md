---
id: ESP-RF-IA-MCP-003-servico-identidade-familia
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-003
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-identidade-familia]
base: e6d705b313d51249
atualizado: 2026-12-28
---

# RF-IA-MCP-003 · servico-identidade-familia — Aviso e aceite antes de conectar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-003--aviso-e-aceite-antes-de-conectar) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como membro liberado, quero saber que dados saem do My Family Pal quando conecto um cliente de IA, para decidir se quero isso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r09 (2026-12-22) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-30 |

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
| `CMD-AcceptMcpNotice` | trata no `command-side` (handler + agregado + outbox) | [AcceptMcpNotice.v1.json](../../../../codigo/contratos/family/commands/AcceptMcpNotice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-WithdrawMcpNotice` | trata no `command-side` (handler + agregado + outbox) | [WithdrawMcpNotice.v1.json](../../../../codigo/contratos/family/commands/WithdrawMcpNotice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-004` | **Aviso e aceite:** antes de qualquer chamada, a pessoa aceita no app o aviso de que os dados consultados, inclusive os de saúde e os dos dependentes, vão para o cliente escolhido. O aceite guarda a data e a versão do texto; versão nova pede novo aceite; retirar o aceite desconecta todos os clientes. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-MCPMEM-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Aviso | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-003.test.ts` |
| C02 Sem aceite não funciona | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-003.test.ts` |
| C03 Aceite registrado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-003.test.ts` |
| C04 Voltar atrás | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-003.test.ts` |
| C05 Texto novo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-mcp-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-003] <título do cenário>`, para `grep -r RF-IA-MCP-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-003.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-003 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-003` | `e3228999b11da54b` |
| Cenário | `Aceite registrado` | `9de05a2a14e0b482` |
| Cenário | `Aviso` | `d399f8f55c1f7fea` |
| Cenário | `Sem aceite não funciona` | `43567bcb95d9052f` |
| Cenário | `Texto novo` | `8fa0b49733eb3612` |
| Cenário | `Voltar atrás` | `d9341582bb855d7f` |
| RN | `RN-IA-MCP-004` | `80a595eb550193da` |
| Contrato | `codigo/contratos/family/commands/AcceptMcpNotice.v1.json` | `8d20bfce1a1ac76e` |
| Contrato | `codigo/contratos/family/commands/WithdrawMcpNotice.v1.json` | `666132ef965217cd` |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `206063dced22f3fa` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | RF `RF-IA-MCP-003` (e4497d10→e3228999) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/family/commands/AcceptMcpNotice.v1.json` (novo); Contrato `codigo/contratos/family/commands/WithdrawMcpNotice.v1.json` (novo); Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (novo) |
| 2026-12-28 | status a fazer → em implementação |  |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/commands/AcceptMcpNotice.v1.json` (e665d22e→8d20bfce); Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (77420748→206063dc) |
