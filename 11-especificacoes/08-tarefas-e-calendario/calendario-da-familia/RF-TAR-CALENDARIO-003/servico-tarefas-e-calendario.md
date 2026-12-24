---
id: ESP-RF-TAR-CALENDARIO-003-servico-tarefas-e-calendario
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-TAR-CALENDARIO-003
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 4bc68e9344b2bfb8
atualizado: 2026-12-24
---

# RF-TAR-CALENDARIO-003 · servico-tarefas-e-calendario — Editar e excluir um evento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-CALENDARIO-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/historias-de-usuario/README.md#rf-tar-calendario-003--editar-e-excluir-um-evento) · capacidade `calendario-da-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero mudar ou cancelar um compromisso, para o calendário refletir o que vai acontecer.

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
| `CMD-UpdateEvent` | trata no `command-side` (handler + agregado + outbox) | [UpdateEvent.v1.json](../../../../codigo/contratos/planner/commands/UpdateEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-DeleteEvent` | trata no `command-side` (handler + agregado + outbox) | [DeleteEvent.v1.json](../../../../codigo/contratos/planner/commands/DeleteEvent.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-CalendarEventUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CalendarEventUpdated.v1.json](../../../../codigo/contratos/planner/events/CalendarEventUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-CalendarEventDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [CalendarEventDeleted.v1.json](../../../../codigo/contratos/planner/events/CalendarEventDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-CALENDARIO-005` | A repetição é diária, semanal (com dias da semana), mensal ou anual, a cada N, com fim opcional. |
| `RN-TAR-CALENDARIO-006` | Os participantes são membros da família; sem ninguém escolhido, o evento é **da família toda**. O autor fica registrado. Conflito de horário de um participante é avisado e não impede salvar. |
| `RN-TAR-CALENDARIO-007` | Editar ou excluir evento que se repete pergunta o alcance: só este, este e os próximos ou todos. Evento de agenda conectada só pode ser mudado na agenda de origem. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mudar só uma vez | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario-003.test.ts` |
| C02 Excluir os próximos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario-003.test.ts` |
| C03 Evento de agenda conectada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-calendario-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-CALENDARIO-003] <título do cenário>`, para `grep -r RF-TAR-CALENDARIO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/08-tarefas-e-calendario/calendario-da-familia/RF-TAR-CALENDARIO-003.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-CALENDARIO-003 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` e `indice 08-tarefas-e-calendario --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-CALENDARIO-003` | `e5cf017486d9c557` |
| Cenário | `Evento de agenda conectada` | `5be80e3f87786131` |
| Cenário | `Excluir os próximos` | `f9fc897e5ece2062` |
| Cenário | `Mudar só uma vez` | `ab14b51f9698546e` |
| RN | `RN-TAR-CALENDARIO-005` | `094929a8e2db4a3d` |
| RN | `RN-TAR-CALENDARIO-006` | `940d02e4201e8d8f` |
| RN | `RN-TAR-CALENDARIO-007` | `7c06c9b996adf341` |
| Contrato | `codigo/contratos/planner/commands/DeleteEvent.v1.json` | `afd2d065762c94ac` |
| Contrato | `codigo/contratos/planner/commands/UpdateEvent.v1.json` | `1b45cfbb09a08712` |
| Contrato | `codigo/contratos/planner/events/CalendarEventDeleted.v1.json` | `adfe5604ce23b48d` |
| Contrato | `codigo/contratos/planner/events/CalendarEventUpdated.v1.json` | `1080fed2d7b0ae34` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
