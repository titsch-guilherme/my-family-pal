---
id: ESP-RF-SAU-EXECUCAO-017-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude, thread Conduzir o treino pelo assistente
rf: RF-SAU-EXECUCAO-017
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 6603ee6c45fbf632
atualizado: 2027-01-01
---

# RF-SAU-EXECUCAO-017 · servico-saude — Atualizar o treino pelo resumo de um treino já salvo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-017](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-017--atualizar-o-treino-pelo-resumo-de-um-treino-já-salvo) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero abrir o resumo do treino que concluí pelo assistente e levar as mudanças do dia para o treino, para não perder o que ajustei só porque o treino já foi salvo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r46 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-39, SAU-P-44, SAU-P-60 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateWorkoutFromSession` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutFromSession.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetWorkoutSessionSummary` | responde no `query-side` (projeção) | [GetWorkoutSessionSummary.v1.json](../../../../codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutUpdated.v1.json](../../../../codigo/contratos/health/events/WorkoutUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutCreated.v1.json](../../../../codigo/contratos/health/events/WorkoutCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-018` | **Resumo de um treino já salvo:** quem conclui pelo assistente abre o resumo depois de salvar (`RF-IA-TREINO-007`). Ele mostra os mesmos números, mapa e exercícios do resumo, só para leitura: não salva, não descarta e não corrige séries. Se o treino tem nota geral, ela aparece depois dos exercícios; sem nota, nada aparece no lugar (decidido em 2027-01-01, SAU-P-60). As opções da `RN-SAU-EXECUCAO-006` aparecem desmarcadas, com as mesmas linhas do que muda (decidido em 2026-12-31, SAU-P-44), num cartão "Levar para o treino", com o botão "Atualizar treino" ("Salvar treino novo" no treino livre), ligado só com uma opção marcada. Elas só aparecem quando há o que levar **e** o treino não mudou depois que a sessão começou: atualizar não pode desfazer uma edição mais nova, nem a feita durante o treino (SAU-P-39). Depois de atualizar, somem. A sessão salva não muda. Sem conexão, as opções esperam o envio da sessão. O único caminho para este resumo é "Abrir resumo"; "voltar" continua sem reabrir um treino salvo (`RF-SAU-EXECUCAO-008` C06). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0038](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0038-armazenamento-local-nos-apps.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Abrir o resumo do treino salvo | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C02 Levar as mudanças para o treino | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C03 Usar as cargas de hoje | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C04 Nenhuma opção marcada | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C05 Nada a levar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C06 O treino mudou depois | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C07 Treino livre | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C08 Resumo de um dependente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |
| C09 Linhas do que muda no treino salvo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-017.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-017] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-017 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-017.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-017.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-017 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-017` | `f11bbb988b44ba98` |
| Cenário | `Abrir o resumo do treino salvo` | `fefb007e89e7ccf6` |
| Cenário | `Levar as mudanças para o treino` | `9ad528f3b7644db3` |
| Cenário | `Linhas do que muda no treino salvo` | `a45f8b400bac59f9` |
| Cenário | `Nada a levar` | `4aafb0bddb2ec49c` |
| Cenário | `Nenhuma opção marcada` | `3efb002a1fc53dfe` |
| Cenário | `O treino mudou depois` | `d875730c2fb52ecd` |
| Cenário | `Resumo de um dependente` | `3de4b68fff92e3fb` |
| Cenário | `Treino livre` | `3facaa3715135349` |
| Cenário | `Usar as cargas de hoje` | `d4669b856235f2c7` |
| RN | `RN-SAU-EXECUCAO-018` | `cf581a2366c10f1c` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` | `6ffaf81b0c8cbc9e` |
| Contrato | `codigo/contratos/health/events/WorkoutCreated.v1.json` | `0bbd9f08658010e3` |
| Contrato | `codigo/contratos/health/events/WorkoutUpdated.v1.json` | `9b541b3c6ea7d0a9` |
| Contrato | `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` | `6bd0b1161e66d3b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada | Claude, thread Conduzir o treino pelo assistente |
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (14b4cd5d→4bb5e470) |
| 2026-12-28 | base alterada | Cenário `O treino mudou depois` (d270f426→d875730c); Contrato `codigo/contratos/health/commands/UpdateWorkoutFromSession.v1.json` (ff07e123→6ffaf81b); Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (4bb5e470→db14dfc5); RN `RN-SAU-EXECUCAO-018` (c8e2ee06→58e46de0) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetWorkoutSessionSummary.v1.json` (db14dfc5→6bd0b116) |
| 2026-12-31 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Abrir o resumo do treino salvo` (9b1787e0→fefb007e); Cenário `Linhas do que muda no treino salvo` (novo); RN `RN-SAU-EXECUCAO-018` (58e46de0→cf581a23) |
