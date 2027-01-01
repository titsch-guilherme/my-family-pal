---
id: ESP-RF-TAR-AGENDA-003-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Finalizar os RFs de Tarefas
rf: RF-TAR-AGENDA-003
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 428f149ca7a21a27
atualizado: 2027-01-01
---

# RF-TAR-AGENDA-003 · servico-tarefas-e-calendario — Escolher agendas, donos e o que mostrar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-AGENDA-003](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/historias-de-usuario/README.md#rf-tar-agenda-003--escolher-agendas-donos-e-o-que-mostrar-decidido-em-2026-12-24-tar-p-11) · capacidade `agendas-externas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero escolher quais agendas entram e o que a família vê de cada uma, para não expor o meu trabalho nem encher o calendário.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-11 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateExternalCalendar` | trata no `command-side` (handler + agregado + outbox) | [UpdateExternalCalendar.v1.json](../../../../codigo/contratos/planner/commands/UpdateExternalCalendar.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-ListCalendarConnections` | responde no `query-side` (projeção) | [ListCalendarConnections.v1.json](../../../../codigo/contratos/planner/queries/ListCalendarConnections.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-ExternalCalendarUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ExternalCalendarUpdated.v1.json](../../../../codigo/contratos/planner/events/ExternalCalendarUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-AGENDA-006` | Cada agenda ligada tem um dono (um membro ou a família toda), um nome e um nível de detalhe: **Tudo** ou **Só ocupado**. A agenda do Google começa em "Só ocupado", e a agenda por link, em "Tudo"; quem conectou muda quando quiser. |
| `RN-TAR-AGENDA-007` | Em **Só ocupado**, o serviço descarta título, local, notas e convidados antes de guardar: fica só o horário. Em **Tudo**, guarda título, horário, local e notas; convidados e anexos nunca são guardados. |
| `RN-TAR-AGENDA-008` | Só quem conectou muda o detalhe, liga e desliga agendas ou reconecta. Os outros adultos veem quais existem e podem escondê-las no próprio aparelho. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-018](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0088](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0088-agendas-externas-somente-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ligar uma agenda | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-003.test.ts` |
| C02 Mostrar só "Ocupado" | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-003.test.ts` |
| C03 De quem é a agenda | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-003.test.ts` |
| C04 Só quem conectou muda | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-agenda-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-AGENDA-003] <título do cenário>`, para `grep -r RF-TAR-AGENDA-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-AGENDA-003.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/agendas-externas/RF-TAR-AGENDA-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-AGENDA-003 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-AGENDA-003` | `c17ec294e6b09701` |
| Cenário | `De quem é a agenda` | `6a5587bbe1242620` |
| Cenário | `Ligar uma agenda` | `95486d4817bce9e9` |
| Cenário | `Mostrar só "Ocupado"` | `b0d4318b2bf0ab87` |
| Cenário | `Só quem conectou muda` | `b63e04dfc465abd9` |
| RN | `RN-TAR-AGENDA-006` | `8f244fd5f7c79173` |
| RN | `RN-TAR-AGENDA-007` | `d4fd957607074891` |
| RN | `RN-TAR-AGENDA-008` | `c6efcaa07a1e15f5` |
| Contrato | `codigo/contratos/planner/commands/UpdateExternalCalendar.v1.json` | `dc91eaf517831e9a` |
| Contrato | `codigo/contratos/planner/events/ExternalCalendarUpdated.v1.json` | `277c1a1293627a89` |
| Contrato | `codigo/contratos/planner/queries/ListCalendarConnections.v1.json` | `2662408a165caedf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-31 | status a fazer → em implementação | Finalizar os RFs de Tarefas |
| 2027-01-01 | base alterada; status em implementação → a atualizar | RN `RN-TAR-AGENDA-006` (0a07d2de→8f244fd5) |
| 2027-01-01 | status a atualizar → em implementação |  |
