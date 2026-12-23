---
id: ESP-RF-IA-MCP-001-mcp-membros
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-MCP-001
componente: mcp-membros
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [mcp-membros]
base: 8ddb7e9d6f981ede
atualizado: 2026-12-22
---

# RF-IA-MCP-001 · mcp-membros — Só o membro liberado usa o MCP

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-MCP-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/historias-de-usuario/README.md#rf-ia-mcp-001--só-o-membro-liberado-usa-o-mcp) · capacidade `acesso-por-mcp` · visão do RF: [README](README.md) · fila: [_por-componente/mcp-membros.md](../../_por-componente/mcp-membros.md)

> Como responsável pelo produto, quero que cada membro só use o MCP depois de liberado, um a um, para controlar quem leva dados da família para um cliente de IA.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r09 (2026-12-22) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-22-r09 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 7, Mockado 6, E2E 5); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-26, IA-P-29, IA-P-31, IA-P-34 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Componente:** `codigo/servicos/mcp-membros/` (a criar com o primeiro RF do MCP); rota `/mcp`.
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
| `RN-IA-MCP-001` | **Liberação individual:** o acesso ao MCP é de um membro de uma família e nasce desligado. Só um operador libera ou retira, um membro por vez, no backoffice (`RN-BKO-MCPMEM-001`). Não existe liberação por família, por papel nem pelo administrador da família. A liberação é conferida em toda chamada; retirada, vale na chamada seguinte. A pausa do assistente da pessoa ou da família (`RN-BKO-USOIA-009`) para também o MCP enquanto durar, sem retirar a liberação nem desconectar os clientes. |
| `RN-IA-MCP-002` | **Quem pode ser liberado:** adulto ativo com conta. Dependente não pode, nem com conta vinculada. Sair da família, ser removido, ter a conta excluída ou bloqueada encerra o acesso, que não passa para outra família. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-MCPMEM-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Nasce desligado | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C02 Liberar um membro não libera a família | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C03 O administrador da família não libera | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C04 Acesso retirado | cobre se o pedido vier pelo assistente | Unitário, Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C05 Dependente não entra | cobre se o pedido vier pelo assistente | Mockado, E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C06 Saída da família | cobre se o pedido vier pelo assistente | E2E | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |
| C07 Assistente pausado | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/mcp-membros/tests/rf-ia-mcp-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-MCP-001] <título do cenário>`, para `grep -r RF-IA-MCP-001 codigo/` achar todos.

- **Níveis:** unidade (liberação, confirmação, limites) e servidor com os serviços simulados (token, erros, paridade das ferramentas geradas). Onde roda: CI (a criar com o código) · dev (cliente de IA real, manual) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote do mcp-membros> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acesso-por-mcp/RF-IA-MCP-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-MCP-001 --componentes id-fam,mcp-mem,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `mcp-mem`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/pull_request_template.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-MCP-001` | `59973714b3318040` |
| Cenário | `Acesso retirado` | `29ce0624a053ac2e` |
| Cenário | `Assistente pausado` | `c80a8a8d979f4fac` |
| Cenário | `Dependente não entra` | `8cc1cb856a5caba9` |
| Cenário | `Liberar um membro não libera a família` | `b6f2cb176f254275` |
| Cenário | `Nasce desligado` | `16e9c0e8724963e1` |
| Cenário | `O administrador da família não libera` | `43bf9839df350e95` |
| Cenário | `Saída da família` | `f2ab43b38d0ef76b` |
| RN | `RN-IA-MCP-001` | `33a9a732e52028c5` |
| RN | `RN-IA-MCP-002` | `4b8253c9d7014f89` |
| Contrato | `codigo/contratos/family/queries/GetMyMcpAccess.v1.json` | `77420748965e4257` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
