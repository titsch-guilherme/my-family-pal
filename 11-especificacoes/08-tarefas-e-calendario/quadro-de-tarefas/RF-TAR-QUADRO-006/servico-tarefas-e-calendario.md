---
id: ESP-RF-TAR-QUADRO-006-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-QUADRO-006
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 1728aba78ca52ed5
atualizado: 2026-12-24
---

# RF-TAR-QUADRO-006 · servico-tarefas-e-calendario — Pular uma vez

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-QUADRO-006](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/historias-de-usuario/README.md#rf-tar-quadro-006--pular-uma-vez) · capacidade `quadro-de-tarefas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro adulto, quero pular uma tarefa só desta vez, para não ver como pendente algo que hoje não faz sentido.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SkipTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [SkipTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/SkipTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-UnskipTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [UnskipTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/UnskipTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskOccurrenceSkipped` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskOccurrenceSkipped.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceSkipped.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-TaskOccurrenceUnskipped` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [TaskOccurrenceUnskipped.v1.json](../../../../codigo/contratos/planner/events/TaskOccurrenceUnskipped.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-QUADRO-012` | Todo **adulto** da família vê, cria, edita, pula, exclui e marca tarefas de qualquer membro, e o autor fica registrado (`RNF-PRIV-017`). |
| `RN-TAR-QUADRO-014` | **Pular** vale para uma ocorrência de tarefa que se repete, rotina ou tarefa doméstica. Ela sai do total do dia, não vira pendência e pode ser desfeita enquanto não começar outra. Tarefa que não se repete não é pulada: muda-se a data ou exclui-se. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pular | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-006.test.ts` |
| C02 Desfazer | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-006.test.ts` |
| C03 Tarefa que não se repete | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-quadro-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-QUADRO-006] <título do cenário>`, para `grep -r RF-TAR-QUADRO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-QUADRO-006.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/quadro-de-tarefas/RF-TAR-QUADRO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-QUADRO-006 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-QUADRO-006` | `9c1af9e0ece4fc12` |
| Cenário | `Desfazer` | `b8955de80e454884` |
| Cenário | `Pular` | `85c6c5ad3b6a9b65` |
| Cenário | `Tarefa que não se repete` | `49e2965ade89d9d8` |
| RN | `RN-TAR-QUADRO-012` | `4546c39752440606` |
| RN | `RN-TAR-QUADRO-014` | `3faa1a4cf3c9976e` |
| Contrato | `codigo/contratos/planner/commands/SkipTaskOccurrence.v1.json` | `294695353adc8f83` |
| Contrato | `codigo/contratos/planner/commands/UnskipTaskOccurrence.v1.json` | `a4b2e1ce3385fd75` |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceSkipped.v1.json` | `e5a52c53e5b62c85` |
| Contrato | `codigo/contratos/planner/events/TaskOccurrenceUnskipped.v1.json` | `2736fdff7e142519` |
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
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/planner/commands/UnskipTaskOccurrence.v1.json` (e77269fd→a4b2e1ce) |
| 2026-12-24 | status a atualizar → em implementação |  |
