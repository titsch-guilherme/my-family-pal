---
id: ESP-RF-TAR-LEMBRETE-003-servico-tarefas-e-calendario
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-LEMBRETE-003
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 3b7a4ae298ebc077
atualizado: 2026-12-24
---

# RF-TAR-LEMBRETE-003 · servico-tarefas-e-calendario — Lembrar de um evento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-LEMBRETE-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/historias-de-usuario/README.md#rf-tar-lembrete-003--lembrar-de-um-evento) · capacidade `lembretes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como participante de um evento, quero ser avisado antes de ele começar, para chegar a tempo.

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
| `CMD-CreateEvent` | trata no `command-side` (handler + agregado + outbox) | [CreateEvent.v1.json](../../../../codigo/contratos/planner/commands/CreateEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-UpdateEvent` | trata no `command-side` (handler + agregado + outbox) | [UpdateEvent.v1.json](../../../../codigo/contratos/planner/commands/UpdateEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ReminderScheduled` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ReminderScheduled.v1.json](../../../../codigo/contratos/planner/events/ReminderScheduled.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ReminderCancelled` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ReminderCancelled.v1.json](../../../../codigo/contratos/planner/events/ReminderCancelled.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-LEMBRETE-003` | Um lembrete vai para **quem é responsável** pela tarefa ou participa do evento, desde que tenha conta e lembretes ligados. Se for de membro sem conta, vai para os adultos que participam ou, sem nenhum, para quem criou. |
| `RN-TAR-LEMBRETE-005` | O lembrete acompanha o item: feita, pulada, excluída ou com hora mudada, o anterior deixa de valer. O instante é guardado em UTC. Numa repetição com hora, a hora local continua a mesma depois da mudança do horário de verão (decidido em 2026-12-24, TAR-P-19). |
| `RN-TAR-LEMBRETE-007` | Um evento tem até 2 lembretes: na hora, 10 minutos, 30 minutos, 1 hora ou 1 dia antes. O padrão é 30 minutos; em evento de dia inteiro, 9h do dia anterior. Eventos de agendas conectadas não têm lembrete, porque o app de origem já avisa. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DISP-010](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md), [RNF-I18N-011](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0088](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (aprovado), [ADR-0089](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Antes do evento | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-003.test.ts` |
| C02 Participante sem conta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-003.test.ts` |
| C03 Evento cancelado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-003.test.ts` |
| C04 Agenda conectada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-lembrete-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-LEMBRETE-003] <título do cenário>`, para `grep -r RF-TAR-LEMBRETE-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/lembretes/RF-TAR-LEMBRETE-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-LEMBRETE-003 --componentes tar,notif,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-LEMBRETE-003` | `cf17b6e167ee0bee` |
| Cenário | `Agenda conectada` | `de0e2eb60985ea7c` |
| Cenário | `Antes do evento` | `725bbaf27851bf4a` |
| Cenário | `Evento cancelado` | `d5f660f7d1f2ba20` |
| Cenário | `Participante sem conta` | `7bc483df9f236684` |
| RN | `RN-TAR-LEMBRETE-003` | `980d3f5f8693ea54` |
| RN | `RN-TAR-LEMBRETE-005` | `edbc7d8b6e456526` |
| RN | `RN-TAR-LEMBRETE-007` | `d984dc16f8ce7993` |
| Contrato | `codigo/contratos/planner/commands/CreateEvent.v1.json` | `ecc27dc1e10d75de` |
| Contrato | `codigo/contratos/planner/commands/UpdateEvent.v1.json` | `1b45cfbb09a08712` |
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
