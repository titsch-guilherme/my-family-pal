---
id: ESP-RF-IA-MCP-003-mcp-membros
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-003
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: e6d705b313d51249
atualizado: 2026-12-28
---

# RF-IA-MCP-003 · mcp-membros — Aviso e aceite antes de conectar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-003--aviso-e-aceite-antes-de-conectar) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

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

- **Componente:** `codigo/servicos/mcp-membros/` (código existente); rota `/mcp`.
- **Ferramentas:** geradas dos contratos com `x-assistant.exposed`, as mesmas do [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). Cada chamada confere antes a liberação e o aceite, e fala com os serviços só com o token derivado (ADR-0084).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-membros](../../../../03-arquitetura/02-por-componente/mcp-membros/README.md) · [04-componentes/mcp-membros](../../../../04-componentes/mcp-membros/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | ferramenta consulta | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-AcceptMcpNotice` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [AcceptMcpNotice.v1.json](../../../../codigo/contratos/family/commands/AcceptMcpNotice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `CMD-WithdrawMcpNotice` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [WithdrawMcpNotice.v1.json](../../../../codigo/contratos/family/commands/WithdrawMcpNotice.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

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
| C01 Aviso | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-003.test.ts` |
| C02 Sem aceite não funciona | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-003.test.ts` |
| C03 Aceite registrado | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-003.test.ts` |
| C04 Voltar atrás | cobre se o pedido vier pelo assistente | Unitário, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-003.test.ts` |
| C05 Texto novo | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-003] <título do cenário>`, para `grep -r RF-IA-MCP-003 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI ci-mcp-membros · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-membros run "/^(typecheck|test)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-003.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-003 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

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
| 2026-12-28 | status a fazer → em implementação |  |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/family/commands/AcceptMcpNotice.v1.json` (e665d22e→8d20bfce); Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (77420748→206063dc) |
