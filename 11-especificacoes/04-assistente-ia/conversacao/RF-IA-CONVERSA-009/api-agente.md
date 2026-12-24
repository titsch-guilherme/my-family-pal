---
id: ESP-RF-IA-CONVERSA-009-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o módulo do assistente
rf: RF-IA-CONVERSA-009
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: c1f281606f18c5ea
atualizado: 2026-12-24
---

# RF-IA-CONVERSA-009 · api-agente — Histórico de conversas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-CONVERSA-009](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/historias-de-usuario/README.md#rf-ia-conversa-009--histórico-de-conversas-decidido-em-2026-12-07-pq-039) · capacidade `conversacao` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero ver minhas conversas anteriores e apagar as que não quero guardar, para retomar um pedido e cuidar da minha privacidade.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-01 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListConversations` | ferramenta consulta | [ListConversations.v1.json](../../../../codigo/contratos/agent/queries/ListConversations.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-DeleteConversation` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [DeleteConversation.v1.json](../../../../codigo/contratos/agent/commands/DeleteConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-DeleteAllConversations` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [DeleteAllConversations.v1.json](../../../../codigo/contratos/agent/commands/DeleteAllConversations.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-CONVERSA-010` | O histórico de conversa é privado de cada usuário; nenhum outro membro o vê. O usuário pode apagar uma conversa ou todas a qualquer momento; retenção de 90 dias sem mensagens novas (`RNF-PRIV-007`). Excluir a conta apaga o histórico (`RN-IDF-AUTH-010`). Apagar a conversa não desfaz ações nem apaga o registro de auditoria (`RN-IA-LIMITES-010`). |
| `RN-IA-CONVERSA-012` | O título da conversa é o começo do primeiro pedido (até 60 caracteres), definido pelo sistema. Ao reabrir uma conversa, confirmações e propostas pendentes aparecem como encerradas: nada antigo pode ser confirmado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-PRIV-007](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0014](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lista de conversas | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C02 Histórico privado | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C03 Retomar uma conversa | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C04 Nova conversa | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C05 Apagar uma conversa | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C06 Apagar todas as conversas | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |
| C07 Retenção | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-conversa-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-CONVERSA-009] <título do cenário>`, para `grep -r RF-IA-CONVERSA-009 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-CONVERSA-009.md](../../../../06-qualidade/validacoes/04-assistente-ia/conversacao/RF-IA-CONVERSA-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-CONVERSA-009 --componentes agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-CONVERSA-009` | `68cabb9ff29d7dbd` |
| Cenário | `Apagar todas as conversas` | `79c92b103d0bc08b` |
| Cenário | `Apagar uma conversa` | `6b54205534c6ee8a` |
| Cenário | `Histórico privado` | `a021747d00ea9881` |
| Cenário | `Lista de conversas` | `58b5e6daf66ce16f` |
| Cenário | `Nova conversa` | `3b1d17ddfaba8a1b` |
| Cenário | `Retenção` | `923a0fb7ebbd626b` |
| Cenário | `Retomar uma conversa` | `d44e0d652121afd7` |
| RN | `RN-IA-CONVERSA-010` | `09c6925c0e6f7070` |
| RN | `RN-IA-CONVERSA-012` | `f378bb0f316ec9cb` |
| Contrato | `codigo/contratos/agent/commands/DeleteAllConversations.v1.json` | `276bb02d600f27a3` |
| Contrato | `codigo/contratos/agent/commands/DeleteConversation.v1.json` | `61b4bff585f360e2` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/agent/queries/ListConversations.v1.json` | `824af32d7973bf2e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-23 | status a fazer → em implementação | Implementar o módulo do assistente |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
| 2026-12-24 | status a atualizar → em implementação |  |
