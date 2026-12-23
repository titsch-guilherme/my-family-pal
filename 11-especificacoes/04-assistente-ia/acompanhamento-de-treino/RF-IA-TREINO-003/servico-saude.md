---
id: ESP-RF-IA-TREINO-003-servico-saude
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-TREINO-003
componente: servico-saude
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-saude]
base: 1dff646be1c1f468
atualizado: 2026-12-14
---

# RF-IA-TREINO-003 · servico-saude — Registrar a série por toque, por fala ou por texto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-TREINO-003](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-003--registrar-a-série-por-toque-por-fala-ou-por-texto) · capacidade `acompanhamento-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero registrar a série do jeito mais rápido no momento, para não perder o ritmo do treino.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Casos de teste com camada: aprovado em 2026-12-13-r04 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 5, Mockado 5, Screenshot 2, E2E 5); ADRs aprovados: ADR-0085 (proposto) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-22 |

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
| `QRY-GetConversation` | responde no `query-side` (projeção) | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-TREINO-005` | **Registrar pelo painel** é ação do app sobre a sessão, com as regras do módulo 03 (`RN-SAU-EXECUCAO-003`, `-004`). Não envia pedido ao assistente, funciona sem conexão nos apps e não conta no limite de uso. |
| `RN-IA-TREINO-006` | **Registrar pela conversa** (fala ou texto): o assistente registra na série atual do exercício atual, a não ser que a pessoa diga outra. Valor que a pessoa não disse vem do painel, e a resposta mostra os valores usados. Sem sessão em andamento, não registra e pergunta. Valores fora dos limites do módulo 03 (`RN-SAU-TREINO-003`) são recusados com a mensagem da regra. Toda série registrada pela conversa traz "Desfazer" por 10 minutos (`RN-IA-CONVERSA-006`). |
| `RN-IA-TREINO-007` | **Sessão que mudou no meio:** se a sessão foi alterada pelo painel entre o envio do pedido e a resposta, o pedido da conversa não é aplicado e a pessoa é avisada. Nunca são registradas duas séries por um pedido só. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-USAB-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (proposto).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Um toque | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C02 Ajustar antes de registrar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C03 Por fala ou texto | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C04 Valor que falta | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C05 Sem sessão em andamento | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C06 Fora dos limites | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C07 Desfazer | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C08 O toque não chama o modelo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |
| C09 O treino mudou enquanto o assistente respondia | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-ia-treino-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-TREINO-003] <título do cenário>`, para `grep -r RF-IA-TREINO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/acompanhamento-de-treino/RF-IA-TREINO-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-TREINO-003 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-TREINO-003` | `9689a16704e1b017` |
| Cenário | `Ajustar antes de registrar` | `1593aae836927b96` |
| Cenário | `Desfazer` | `878bcc6bf3178e2f` |
| Cenário | `Fora dos limites` | `944323c2230f001f` |
| Cenário | `O toque não chama o modelo` | `2c864bde37f0b21d` |
| Cenário | `O treino mudou enquanto o assistente respondia` | `67525d060bd1c468` |
| Cenário | `Por fala ou texto` | `59ea2f2c573a1efa` |
| Cenário | `Sem sessão em andamento` | `97ead07d6b5e20d2` |
| Cenário | `Um toque` | `ab06e52b2066e87e` |
| Cenário | `Valor que falta` | `f29a0ab50e693cc7` |
| RN | `RN-IA-TREINO-005` | `41cb8111ddbe8578` |
| RN | `RN-IA-TREINO-006` | `af290976049f3be6` |
| RN | `RN-IA-TREINO-007` | `88626607f9a60039` |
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
