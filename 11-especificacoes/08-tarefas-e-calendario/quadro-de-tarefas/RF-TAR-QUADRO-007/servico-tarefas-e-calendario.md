---
id: ESP-RF-TAR-QUADRO-007-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-007
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: b5814ed7aa4e10dd
atualizado: 2027-01-01
---

# RF-TAR-QUADRO-007 · servico-tarefas-e-calendario — Editar uma tarefa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-007](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-007--editar-uma-tarefa) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero mudar uma tarefa que já existe, para ajustar a rotina da casa sem criar tudo de novo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-01-r10 (2027-01-01) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: TAR-P-28 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateTask` | trata no `command-side` (handler + agregado + outbox) | [UpdateTask.v1.json](../../../../codigo/contratos/planner/commands/UpdateTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-GetTask` | responde no `query-side` (projeção) | [GetTask.v1.json](../../../../codigo/contratos/planner/queries/GetTask.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskUpdated.v1.json](../../../../codigo/contratos/planner/events/TaskUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-QUADRO-012` | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). |
| `RN-TAR-QUADRO-015` | Editar uma tarefa que se repete pergunta o alcance: **só esta** ou **esta e as próximas**. Mudar a repetição só aceita "esta e as próximas". O que já passou nunca muda. Em tarefa de vários membros, a edição pergunta também se vale para um ou para todos. |
| `RN-TAR-QUADRO-017` | Os limites do formulário valem na criação e na edição: título de 1 a 60 caracteres e descrição de até 500. Quem salva uma tarefa que outra pessoa mudou ou excluiu é avisado e não sobrescreve sem saber. Quem salva "só esta" numa tarefa que alguém marcou enquanto isso lê "Esta tarefa já foi marcada. Nada foi salvo." (decidido em 2026-12-31, TAR-P-28). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Só esta vez | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-007.test.ts` |
| C02 Desta em diante | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-007.test.ts` |
| C03 Tarefa de vários membros | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-007.test.ts` |
| C04 Tarefa excluída enquanto era editada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-007.test.ts` |
| C05 Tarefa marcada enquanto era editada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-007.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-007] <título do cenário>`, para `grep -r RF-TAR-QUADRO-007 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-007.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-007.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-007 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-007` | `fab0f9b51d0366fe` |
| Cenário | `Desta em diante` | `648f04281df8e8ed` |
| Cenário | `Só esta vez` | `a6482798e2b51243` |
| Cenário | `Tarefa de vários membros` | `12d28351c0ec18c3` |
| Cenário | `Tarefa excluída enquanto era editada` | `6b26e5ba733200ee` |
| Cenário | `Tarefa marcada enquanto era editada` | `42c2d50574d8ac2a` |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` |
| RN | `RN-TAR-QUADRO-015` | `b555d45763131c36` |
| RN | `RN-TAR-QUADRO-017` | `e57a33533a35c682` |
| Contrato | `codigo/contratos/planner/commands/UpdateTask.v1.json` | `6e05f9f69a48331e` |
| Contrato | `codigo/contratos/planner/events/TaskUpdated.v1.json` | `d817f58fddb8b389` |
| Contrato | `codigo/contratos/planner/queries/GetTask.v1.json` | `f070dc0f2cbcbff7` |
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
| 2027-01-01 | base alterada; status em implementação → a atualizar | Cenário `Tarefa marcada enquanto era editada` (novo); Contrato `codigo/contratos/planner/commands/UpdateTask.v1.json` (4ef71bc3→6e05f9f6); Contrato `codigo/contratos/planner/queries/GetTask.v1.json` (a5c28587→f070dc0f); RN `RN-TAR-QUADRO-017` (0b8acc41→e57a3353) |
| 2027-01-01 | status a atualizar → em implementação |  |
