---
id: ESP-RF-TAR-HABITO-002-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-HABITO-002
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: 7e5a9e9e694b8364
atualizado: 2026-12-24
---

# RF-TAR-HABITO-002 · servico-tarefas-e-calendario — Sequência e recorde

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-HABITO-002](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/historias-de-usuario/README.md#rf-tar-habito-002--sequência-e-recorde-decidido-em-2026-12-24-tar-p-23) · capacidade `habitos-e-cronometro` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero ver quantas vezes seguidas fiz a rotina, para ter vontade de continuar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetHabitProgress` | responde no `query-side` (projeção) | [GetHabitProgress.v1.json](../../../../codigo/contratos/planner/queries/GetHabitProgress.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-HABITO-003` | A **sequência** conta as ocorrências previstas feitas em seguida. Um dia não previsto não conta. Rotina com mais de uma parte do dia soma quando todas as partes do dia foram feitas. |
| `RN-TAR-HABITO-004` | Hoje só soma depois de feito e só interrompe depois que o dia acaba. Dia pulado não soma nem interrompe. Corrigir um dos últimos 7 dias refaz a conta. |
| `RN-TAR-HABITO-005` | O **recorde** é a maior sequência dos últimos 12 meses. Quando a sequência termina, o app não avisa nem lamenta. Esta sequência é da rotina e é diferente da sequência de dias completos do Início (`RN-INI-PAINEL-009`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-I18N-011](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0087](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) (aprovado), [ADR-0090](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Sequência em andamento | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito-002.test.ts` |
| C02 Hoje ainda por fazer | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito-002.test.ts` |
| C03 Dia em branco | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito-002.test.ts` |
| C04 Sem cobrança | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito-002.test.ts` |
| C05 Dia pulado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/query-side/tests/rf-tar-habito-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-HABITO-002] <título do cenário>`, para `grep -r RF-TAR-HABITO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-HABITO-002.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/habitos-e-cronometro/RF-TAR-HABITO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-HABITO-002 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-HABITO-002` | `b5f7b8ae9faf42e0` |
| Cenário | `Dia em branco` | `3d6b0675353e648e` |
| Cenário | `Dia pulado` | `fcb9c35a4b2a296c` |
| Cenário | `Hoje ainda por fazer` | `7cd32043c8398d88` |
| Cenário | `Sem cobrança` | `7f286aeb91f9b00c` |
| Cenário | `Sequência em andamento` | `75262b1a2bb982aa` |
| RN | `RN-TAR-HABITO-003` | `42ca7985678ba97d` |
| RN | `RN-TAR-HABITO-004` | `5a06c473ad939a71` |
| RN | `RN-TAR-HABITO-005` | `f5a5ffeb69ec5a68` |
| Contrato | `codigo/contratos/planner/queries/GetHabitProgress.v1.json` | `fb96a7f7e617d804` |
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
