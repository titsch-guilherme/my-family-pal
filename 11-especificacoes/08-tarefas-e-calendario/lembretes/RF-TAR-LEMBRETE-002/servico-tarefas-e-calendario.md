---
id: ESP-RF-TAR-LEMBRETE-002-servico-tarefas-e-calendario
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-LEMBRETE-002
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 8e7f6e280d792779
atualizado: 2026-12-24
---

# RF-TAR-LEMBRETE-002 · servico-tarefas-e-calendario — Lembrar de uma tarefa doméstica com hora

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-002--lembrar-de-uma-tarefa-doméstica-com-hora) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como responsável pela tarefa, quero ser lembrado na hora, para não esquecer o que tem horário.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (ainda não gerado: `node scripts/new-service.ts servico-tarefas-e-calendario planner` em `codigo/servicos/servicos-cqrs` (ADR-0033)); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateChore` | trata no `command-side` (handler + agregado + outbox) | [CreateChore.v1.json](../../../../codigo/contratos/planner/commands/CreateChore.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-UpdateTask` | trata no `command-side` (handler + agregado + outbox) | [UpdateTask.v1.json](../../../../codigo/contratos/planner/commands/UpdateTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ReminderScheduled` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ReminderScheduled.v1.json](../../../../codigo/contratos/planner/events/ReminderScheduled.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ReminderCancelled` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ReminderCancelled.v1.json](../../../../codigo/contratos/planner/events/ReminderCancelled.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-003` | Um lembrete vai para **quem é responsável** pela tarefa ou participa do evento, desde que tenha conta e lembretes ligados. Se for de membro sem conta, vai para os adultos que participam ou, sem nenhum, para quem criou. |
| `RN-TAR-LEMBRETE-004` | A tarefa doméstica com hora tem um lembrete, na hora marcada, ligado por padrão. Sem hora não há lembrete. Rotina nunca tem lembrete (`RN-TAR-ROTINA-005`). |
| `RN-TAR-LEMBRETE-005` | O lembrete acompanha o item: feita, pulada, excluída ou com hora mudada, o anterior deixa de valer. O instante é guardado em UTC. Numa repetição com hora, a hora local continua a mesma depois da mudança do horário de verão (decidido em 2026-12-24, TAR-P-19). |
| `RN-TAR-LEMBRETE-006` | O lembrete de uma tarefa livre vai para todos os adultos com lembretes ligados; de uma já pega, só para quem pegou. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DISP-010](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-I18N-011](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado), [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lembrete na hora | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-002.test.ts` |
| C02 Já foi feita | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-002.test.ts` |
| C03 Mudou de hora | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-002.test.ts` |
| C04 Tarefa livre | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-002.test.ts` |
| C05 Rotina não tem lembrete | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-002] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-002 --componentes tar,notif,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-002` | `c94c4fc116dcee5b` |
| Cenário | `Já foi feita` | `1acec33011d99b4a` |
| Cenário | `Lembrete na hora` | `428329299fc6fea3` |
| Cenário | `Mudou de hora` | `61182650a6b428b5` |
| Cenário | `Rotina não tem lembrete` | `0ca66318e2a3d157` |
| Cenário | `Tarefa livre` | `943cdfe06cb285cd` |
| RN | `RN-TAR-LEMBRETE-003` | `980d3f5f8693ea54` |
| RN | `RN-TAR-LEMBRETE-004` | `cb129773f593dda4` |
| RN | `RN-TAR-LEMBRETE-005` | `edbc7d8b6e456526` |
| RN | `RN-TAR-LEMBRETE-006` | `26c2030f7794f842` |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `fe64695f38cfbdfe` |
| Contrato | `codigo/contratos/planner/commands/UpdateTask.v1.json` | `4ef71bc35bbea6a6` |
| Contrato | `codigo/contratos/planner/events/ReminderCancelled.v1.json` | `bf8b081d1b0fc7a5` |
| Contrato | `codigo/contratos/planner/events/ReminderScheduled.v1.json` | `f5cb53406a16c2b2` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
