---
id: ESP-RF-IA-TREINO-007-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-TREINO-007
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: a2e343fa29a46e84
atualizado: 2026-12-24
---

# RF-IA-TREINO-007 · api-agente — Concluir ou descartar o treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-TREINO-007](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-007--concluir-ou-descartar-o-treino) · capacidade `acompanhamento-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero terminar o treino pelo assistente e ver o resumo, para fechar tudo sem sair da conversa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SendMessage` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `finish_workout_session` | command |  |  | simples quando há séries por fazer |
| `discard_workout_session` | command |  |  | simples |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-TREINO-012` | **Concluir e descartar** seguem o módulo 03 (`RN-SAU-EXECUCAO-006`, `-008`). Concluir pelo painel com todas as séries feitas não pede confirmação. Concluir com séries por fazer e descartar pedem confirmação simples, por botão. As opções "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo" ficam na tela de resumo, desmarcadas; o assistente não as marca. |
| `RN-IA-TREINO-013` | **Resumo:** o cartão "Treino concluído" é montado pelo sistema com a resposta do serviço: duração, volume, séries e recordes (`RN-SAU-EXECUCAO-007`, `-008`). Sem conexão, o cartão é montado com os dados do aparelho e traz a marca "Não sincronizado" até o envio. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-USAB-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Todas as séries feitas | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |
| C02 Concluir pelo painel | cobre se o pedido vier pelo assistente | Unitário | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |
| C03 Concluir com séries por fazer | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |
| C04 Descartar | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |
| C05 Sem conexão ao concluir | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |
| C06 Opções de atualizar o treino | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-treino-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-TREINO-007] <título do cenário>`, para `grep -r RF-IA-TREINO-007 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-TREINO-007.md](../../../../06-qualidade/validacoes/04-assistente-ia/acompanhamento-de-treino/RF-IA-TREINO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-TREINO-007 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-TREINO-007` | `64f1c0e6084b42fc` |
| Cenário | `Concluir com séries por fazer` | `8e4655ccf062b1df` |
| Cenário | `Concluir pelo painel` | `2a9d9bbc03817bb5` |
| Cenário | `Descartar` | `d1a1f0fa2a3d09ef` |
| Cenário | `Opções de atualizar o treino` | `528917e4d34fb077` |
| Cenário | `Sem conexão ao concluir` | `293c8c2dcde2a985` |
| Cenário | `Todas as séries feitas` | `5d74f8ca1a5bded9` |
| RN | `RN-IA-TREINO-012` | `8388e10a3358b53f` |
| RN | `RN-IA-TREINO-013` | `7321457b09fb5641` |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` |
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `669d94faef930cf4` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Ferramenta | `discard_workout_session` | `ef0c6587ba46e185` |
| Ferramenta | `finish_workout_session` | `300c48959eb6d3ff` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (2a13c608→e8af92d6); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-24 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/commands/SendMessage.v1.json` (e8af92d6→669d94fa); Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
| 2026-12-24 | status a atualizar → em implementação |  |
