---
id: ESP-RF-IA-TREINO-007-servico-saude
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-TREINO-007
componente: servico-saude
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-saude]
base: f115c6783119fa7e
atualizado: 2026-12-14
---

# RF-IA-TREINO-007 · servico-saude — Concluir ou descartar o treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-TREINO-007](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-007--concluir-ou-descartar-o-treino) · capacidade `acompanhamento-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero terminar o treino pelo assistente e ver o resumo, para fechar tudo sem sair da conversa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 2, Mockado 4, Screenshot 4, E2E 3); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SendMessage` | trata no `command-side` (handler + agregado + outbox) | [SendMessage.v1.json](../../../../codigo/contratos/agent/commands/SendMessage.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | trata no `command-side` (handler + agregado + outbox) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `QRY-GetConversation` | responde no `query-side` (projeção) | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-TREINO-012` | **Concluir e descartar** seguem o módulo 03 (`RN-SAU-EXECUCAO-006`, `-008`). Concluir pelo painel com todas as séries feitas não pede confirmação. Concluir com séries por fazer e descartar pedem confirmação simples, por botão. As opções "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo" ficam na tela de resumo, desmarcadas; o assistente não as marca. |
| `RN-IA-TREINO-013` | **Resumo:** o cartão "Treino concluído" é montado pelo sistema com a resposta do serviço: duração, volume, séries e recordes (`RN-SAU-EXECUCAO-007`, `-008`). Sem conexão, o cartão é montado com os dados do aparelho e traz a marca "Não sincronizado" até o envio. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-USAB-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Todas as séries feitas | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |
| C02 Concluir pelo painel | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |
| C03 Concluir com séries por fazer | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |
| C04 Descartar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |
| C05 Sem conexão ao concluir | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |
| C06 Opções de atualizar o treino | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-TREINO-007] <título do cenário>`, para `grep -r RF-IA-TREINO-007 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acompanhamento-de-treino/RF-IA-TREINO-007.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-TREINO-007 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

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
| Contrato | `codigo/contratos/agent/commands/SendMessage.v1.json` | `e8af92d60ec628d3` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `6081e6d66b13e00f` |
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
