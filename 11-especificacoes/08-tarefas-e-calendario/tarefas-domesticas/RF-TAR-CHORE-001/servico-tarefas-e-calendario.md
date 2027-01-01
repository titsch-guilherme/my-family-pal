---
id: ESP-RF-TAR-CHORE-001-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-CHORE-001
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: ed846263170a7d04
atualizado: 2027-01-01
---

# RF-TAR-CHORE-001 · servico-tarefas-e-calendario — Criar uma tarefa doméstica

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-CHORE-001](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/historias-de-usuario/README.md#rf-tar-chore-001--criar-uma-tarefa-doméstica) · capacidade `tarefas-domesticas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero registrar algo que precisa ser feito, com data e responsável, para nada ficar só na cabeça de alguém.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-31-r09 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-29 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateChore` | trata no `command-side` (handler + agregado + outbox) | [CreateChore.v1.json](../../../../codigo/contratos/planner/commands/CreateChore.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskCreated.v1.json](../../../../codigo/contratos/planner/events/TaskCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-CHORE-001` | Uma tarefa doméstica tem título (1 a 60 caracteres), ícone, descrição opcional (até 500), a quem cabe (um ou mais membros, revezamento ou livre), data, hora, repetição e lembrete. O título e a quem cabe são obrigatórios. |
| `RN-TAR-CHORE-002` | A **data** é opcional e a **hora** só existe com data. Sem data, a tarefa aparece todos os dias em "Sem data", até ser feita, e não vira atrasada. |
| `RN-TAR-CHORE-003` | A repetição **pela data** é a cada N dias (1 a 30), semanas (1 a 12, com dias da semana), meses (1 a 12, pela semana e o dia da semana ou pelo número do dia, `RN-TAR-CHORE-016`) ou anos (1 a 5), com fim opcional. |
| `RN-TAR-CHORE-004` | Tarefa que se repete precisa de data; ao ligar a repetição, a data vira hoje e pode ser mudada. |
| `RN-TAR-CHORE-016` | A repetição **por mês** tem dois jeitos. **Pela semana**: primeira, segunda, terceira, penúltima ou última vez de um dia da semana no mês ("toda última terça-feira do mês"). **Pelo número do dia**: "todo dia 10"; mês sem esse dia usa o último. O formulário já vem com o jeito da semana, tirado da data: a primeira, a segunda ou a terceira vez; a quarta vira a última, ou a penúltima num mês com cinco. A pessoa pode trocar tudo. Se a data não é um dos dias da repetição, a primeira vez é o próximo dia que é. Vale para tarefas, modelos e eventos. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-013](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0086](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0086-servico-de-tarefas-e-calendario.md) (aprovado), [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Com data | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C02 Com hora | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C03 Sem data | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C04 Toda semana | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C05 Campos obrigatórios | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C06 Repetição exige data | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C07 Todo mês, pela semana | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |
| C08 Todo mês, pelo número do dia | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-chore-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-CHORE-001] <título do cenário>`, para `grep -r RF-TAR-CHORE-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-CHORE-001.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/tarefas-domesticas/RF-TAR-CHORE-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-CHORE-001 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-CHORE-001` | `f38337ea82134e15` |
| Cenário | `Campos obrigatórios` | `f629018170fab5be` |
| Cenário | `Com data` | `9eb20ec5998cacca` |
| Cenário | `Com hora` | `e8fd954eab3c20d4` |
| Cenário | `Repetição exige data` | `4edd1b0bbed49ffd` |
| Cenário | `Sem data` | `4127e26b88968ed8` |
| Cenário | `Toda semana` | `1905b94fdc311d97` |
| Cenário | `Todo mês, pela semana` | `73c49971c77f8d71` |
| Cenário | `Todo mês, pelo número do dia` | `480866b3053beced` |
| RN | `RN-TAR-CHORE-001` | `26cedc0a79578414` |
| RN | `RN-TAR-CHORE-002` | `05360338006ed2e1` |
| RN | `RN-TAR-CHORE-003` | `7cfe4f888cc51199` |
| RN | `RN-TAR-CHORE-004` | `d75c54cc4c00ed6f` |
| RN | `RN-TAR-CHORE-016` | `33bb62b0dd577617` |
| Contrato | `codigo/contratos/planner/commands/CreateChore.v1.json` | `efc1be83671188cd` |
| Contrato | `codigo/contratos/planner/events/TaskCreated.v1.json` | `64f1bc5d2b521951` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Cenário `Todo mês, pela semana` (novo); Cenário `Todo mês, pelo número do dia` (novo); Contrato `codigo/contratos/planner/commands/CreateChore.v1.json` (fe64695f→efc1be83); RF `RF-TAR-CHORE-001` (d705637a→f38337ea); RN `RN-TAR-CHORE-003` (4fcf5f00→7cfe4f88); RN `RN-TAR-CHORE-016` (novo) |
| 2027-01-01 | status a atualizar → em implementação |  |
