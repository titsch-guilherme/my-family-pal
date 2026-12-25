---
id: ESP-RF-TAR-ESTRELA-002-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-ESTRELA-002
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 7df4b07a906dd597
atualizado: 2026-12-24
---

# RF-TAR-ESTRELA-002 · servico-tarefas-e-calendario — Ganhar estrelas ao concluir

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-ESTRELA-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-002--ganhar-estrelas-ao-concluir-decidido-em-2026-12-24-tar-p-20) · capacidade `estrelas-e-recompensas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero ganhar as estrelas quando faço a tarefa, para ver o resultado na hora.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CompleteTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [CompleteTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-ReopenTaskOccurrence` | trata no `command-side` (handler + agregado + outbox) | [ReopenTaskOccurrence.v1.json](../../../../codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-StarsChanged` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [StarsChanged.v1.json](../../../../codigo/contratos/planner/events/StarsChanged.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-ESTRELA-003` | As estrelas entram quando a tarefa é marcada como feita e vão para **por quem ela conta**. Cada ocorrência dá estrelas uma vez só, com o valor daquele momento. |
| `RN-TAR-ESTRELA-004` | Desmarcar tira as mesmas estrelas. Se elas já foram gastas, o saldo fica negativo até a pessoa ganhar mais; o resgate não é desfeito. |
| `RN-TAR-ESTRELA-005` | Pular, passar em branco ou não fazer **nunca tira estrelas**. O app não usa estrelas como castigo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-014](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0090](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tarefa feita | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |
| C02 Desmarcar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |
| C03 Marcar duas vezes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |
| C04 Tarefa livre | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |
| C05 Pulada ou não feita | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |
| C06 Desmarcar depois de gastar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-ESTRELA-002] <título do cenário>`, para `grep -r RF-TAR-ESTRELA-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-ESTRELA-002.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/estrelas-e-recompensas/RF-TAR-ESTRELA-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-ESTRELA-002 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-ESTRELA-002` | `0dc0e7981bf804f4` |
| Cenário | `Desmarcar` | `79b1d896f7f6a805` |
| Cenário | `Desmarcar depois de gastar` | `e9873685d919ab8b` |
| Cenário | `Marcar duas vezes` | `9399e0e58c801885` |
| Cenário | `Pulada ou não feita` | `674d50a3c5515b68` |
| Cenário | `Tarefa feita` | `bfce5495d381c216` |
| Cenário | `Tarefa livre` | `ba0fd74eb2c7dd0a` |
| RN | `RN-TAR-ESTRELA-003` | `268ef0dde4ba5a00` |
| RN | `RN-TAR-ESTRELA-004` | `95de167a5d8032af` |
| RN | `RN-TAR-ESTRELA-005` | `a09b679c9f39c20c` |
| Contrato | `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` | `f9902715ccd367d0` |
| Contrato | `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` | `0f73be24b99c9645` |
| Contrato | `codigo/contratos/planner/events/StarsChanged.v1.json` | `fc2accd63338b6b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/planner/commands/CompleteTaskOccurrence.v1.json` (fc52644c→f9902715) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/planner/commands/ReopenTaskOccurrence.v1.json` (ebcad12e→0f73be24) |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
