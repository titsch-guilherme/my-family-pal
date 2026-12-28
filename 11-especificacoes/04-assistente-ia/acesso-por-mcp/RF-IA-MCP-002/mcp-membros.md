---
id: ESP-RF-IA-MCP-002-mcp-membros
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-MCP-002
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: d5121eb7269b3b96
atualizado: 2026-12-28
---

# RF-IA-MCP-002 · mcp-membros — Conectar um cliente de IA com a conta do app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-002--conectar-um-cliente-de-ia-com-a-conta-do-app) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

> Como membro liberado, quero conectar o meu cliente de IA com a conta que já uso no app, para não criar outra senha nem copiar chaves.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-28-r26 (2026-12-28) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-33 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-membros/` (código existente); rota `/mcp`.
- **Ferramentas:** geradas dos contratos com `x-assistant.exposed`, as mesmas do [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). Cada chamada confere antes a liberação e o aceite, e fala com os serviços só com o token derivado (ADR-0084).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/mcp-membros](../../../../03-arquitetura/02-por-componente/mcp-membros/README.md) · [04-componentes/mcp-membros](../../../../04-componentes/mcp-membros/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMyMcpAccess` | ferramenta consulta | [GetMyMcpAccess.v1.json](../../../../codigo/contratos/family/queries/GetMyMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-MCP-003` | **Login:** o cliente se conecta com o login do app, no navegador, e age como a pessoa que entrou. Qualquer cliente de IA se conecta, com cadastro automático: não há lista de clientes aceitos. O que protege os dados é o login da pessoa e a permissão que ela dá a cada cliente (`RN-IA-MCP-013`). O token serve só para este servidor: não abre `/api`, `/agent` nem o backoffice, e tokens desses lugares não abrem o servidor. **Sem dados pessoais:** o token fica com o cliente de IA, então leva só o identificador da pessoa e o acesso a este servidor; não leva e-mail, nome, foto, famílias nem papel, nem depois de renovado. O servidor busca no serviço o que precisar, a cada chamada. **Conta Google:** a página de login mostra também e-mail e senha, porque o provedor não deixa esconder, mas a conta que só tem senha é recusada. Ela conecta ao entrar com o Google do mesmo e-mail, que fica ligado à conta (`RN-IDF-SENHA-009`); com o Google ligado, a pessoa entra pelos dois. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-SEG-003](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-PRIV-002](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conectar | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C02 Endereço à mão no app | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C03 Quem não foi liberado não vê a opção | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C04 Sem login | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C05 Qualquer cliente de IA | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C06 Token de outro lugar | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C07 O token do cliente não abre o resto | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C08 O token não leva dados pessoais | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |
| C09 Conta de e-mail e senha | cobre se o pedido vier pelo assistente | Mockado | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-002] <título do cenário>`, para `grep -r RF-IA-MCP-002 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI ci-mcp-membros · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/mcp-membros run "/^(typecheck|test)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-MCP-002.md](../../../../06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-002 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-002` | `b9adf236502930df` |
| Cenário | `Conectar` | `3357eb2b6673ae14` |
| Cenário | `Conta de e-mail e senha` | `4e9a31d2719876d5` |
| Cenário | `Endereço à mão no app` | `78d622f125c71465` |
| Cenário | `O token do cliente não abre o resto` | `2724e66d5f2276e2` |
| Cenário | `O token não leva dados pessoais` | `c76dd31cfec9e4cf` |
| Cenário | `Qualquer cliente de IA` | `de2a669f32e64ae4` |
| Cenário | `Quem não foi liberado não vê a opção` | `9e1a67778c9a8a8e` |
| Cenário | `Sem login` | `eb03a4b97eef7bcc` |
| Cenário | `Token de outro lugar` | `9202bbd39444e290` |
| RN | `RN-IA-MCP-003` | `057b39699e64a8a6` |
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
| 2026-12-22 | base alterada | Cenário `Conta de e-mail e senha` (novo); Cenário `O token não leva dados pessoais` (novo); RN `RN-IA-MCP-003` (8ad844ee→3b9589c6) |
| 2026-12-22 | base alterada | RN `RN-IA-MCP-003` (3b9589c6→2b554bcb) |
| 2026-12-22 | base alterada | RN `RN-IA-MCP-003` (2b554bcb→3b9589c6) |
| 2026-12-28 | status a fazer → em implementação |  |
| 2026-12-28 | base alterada; status em implementação → a atualizar | Cenário `Cliente fora da lista` (removido); Cenário `Qualquer cliente de IA` (novo); Contrato `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` (77420748→206063dc); RN `RN-IA-MCP-003` (3b9589c6→0a8a12c7) |
| 2026-12-28 | base alterada | RN `RN-IA-MCP-003` (0a8a12c7→057b3969) |
| 2026-12-28 | status a atualizar → implementada |  |
