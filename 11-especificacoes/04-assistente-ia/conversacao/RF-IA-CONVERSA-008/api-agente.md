---
id: ESP-RF-IA-CONVERSA-008-api-agente
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o módulo do assistente
rf: RF-IA-CONVERSA-008
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 3d7c40080ed61df5
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-008 · api-agente — Falha ao executar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-008](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-008--falha-ao-executar) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero saber quando uma ação não deu certo, para não achar que algo foi feito quando não foi.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-SendMessage` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-009` | O assistente só afirma sucesso quando a ferramenta confirma sucesso. Em falha, o sistema mostra a mensagem de erro do catálogo e o que foi e o que não foi concluído; "Tentar de novo" repete só o que falhou. Se a tentativa não fez nada, a nova toma o lugar dela na conversa; se fez algo, a anterior fica com os cartões, e o novo pedido entra embaixo. A repetição automática de uma chamada usa a mesma chave de idempotência; uma tentativa nova usa outra. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-DISP-005](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0007](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Erro do serviço | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-008.test.ts` |
| C02 Pedido com várias ações e falha parcial | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-008.test.ts` |
| C03 O assistente não afirma o que não aconteceu | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-008] <título do cenário>`, para `grep -r RF-IA-CONVERSA-008 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-CONVERSA-008.md](../../../../06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-008 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-008` | `ea3e6f2c9e511b21` |
| Cenário | `Erro do serviço` | `3d38af123f14ffce` |
| Cenário | `O assistente não afirma o que não aconteceu` | `e9e488ccb82f01d1` |
| Cenário | `Pedido com várias ações e falha parcial` | `dbee64b0ea7be87d` |
| RN | `RN-IA-CONVERSA-009` | `e2b8b1339163c0b7` |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `669d94faef930cf4` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (7de30e2c→93f190a9); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (93f190a9→2a13c608); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-CONVERSA-008` (c08e697f→ea3e6f2c) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (2a13c608→e8af92d6); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-23 | status a fazer → em implementação | Implementar o módulo do assistente |
| 2026-12-24 | base alterada; status em implementação → a atualizar | RN `RN-IA-CONVERSA-009` (f4541b50→e2b8b133) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (e8af92d6→669d94fa); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
