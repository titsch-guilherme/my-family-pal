---
id: ESP-RF-SAU-EXECUCAO-001-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-001
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 3a2deb973e862014
atualizado: 2026-12-31
---

# RF-SAU-EXECUCAO-001 · servico-saude — Iniciar sessão guiada

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-001--iniciar-sessão-guiada) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero iniciar o treino do dia e ser guiado exercício por exercício, para não precisar lembrar de séries e cargas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-16-r23 (2026-12-16) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-StartWorkoutSession` | trata no `command-side` (handler + agregado + outbox) | [StartWorkoutSession.v1.json](../../../../codigo/contratos/health/commands/StartWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-GetActiveWorkoutSession` | responde no `query-side` (projeção) | [GetActiveWorkoutSession.v1.json](../../../../codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-WorkoutSessionStarted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WorkoutSessionStarted.v1.json](../../../../codigo/contratos/health/events/WorkoutSessionStarted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-001` | **Estados da sessão:** **em andamento** → **concluída** (salva) ou **descartada** (nada fica). Cada membro tem no máximo **uma** sessão em andamento; membros diferentes podem ter sessões simultâneas. A duração vai do início até a pessoa chegar ao resumo para salvar, **sem contar o tempo em pausa** (`RN-SAU-EXECUCAO-014`). Salva ou descartada, a sessão sai da navegação: "voltar" não a reabre (`RN-APP-NAV-011`; FB-EXE-18). |
| `RN-SAU-EXECUCAO-002` | **Início:** a partir do próximo dia do plano (`RN-SAU-TREINO-010`), de qualquer treino do membro, ou como **treino livre** (sem treino de origem). Abrir um treino ou tocar num exercício dele **não inicia** a sessão: mostra a execução parada, com "Iniciar treino", que começa no primeiro exercício (DEC-528, FB-EXE-01). Com uma sessão do mesmo treino em andamento, o toque leva a ela, no exercício tocado. Ao iniciar, a sessão guarda uma **cópia** dos exercícios, séries, alvos, descansos e supersets do treino; mudanças no treino depois disso não afetam a sessão, **exceto o superset**, que passa a valer na hora (DEC-525). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Iniciar o próximo dia do plano | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |
| C02 Iniciar outro treino | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |
| C03 Treino livre | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |
| C04 Já há uma sessão em andamento | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |
| C05 Abrir o treino sem iniciar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |
| C06 Tocar num exercício com o treino em andamento | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-001] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-001.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-001 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-001` | `77e6a6468d52e6e7` |
| Cenário | `Abrir o treino sem iniciar` | `0dd009e9a98ad5f2` |
| Cenário | `Iniciar o próximo dia do plano` | `fe356836f3a6def7` |
| Cenário | `Iniciar outro treino` | `5262cf2b15071a1c` |
| Cenário | `Já há uma sessão em andamento` | `f0d730ba9a42f488` |
| Cenário | `Tocar num exercício com o treino em andamento` | `462ff619f7545542` |
| Cenário | `Treino livre` | `49d4a0f89f8472b0` |
| RN | `RN-SAU-EXECUCAO-001` | `b06842825779a6a3` |
| RN | `RN-SAU-EXECUCAO-002` | `39d44eee8738dfa9` |
| Contrato | `codigo/contratos/health/commands/StartWorkoutSession.v1.json` | `ce795f28c836ae18` |
| Contrato | `codigo/contratos/health/events/WorkoutSessionStarted.v1.json` | `949aae72263508ea` |
| Contrato | `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` | `5b6e9f6198de7523` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` (c8f675a7→805dd7df) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` (805dd7df→eaa0a11b) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (94003f96→969fd7a4) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Abrir o treino sem iniciar` (novo); Cenário `Tocar num exercício com o treino em andamento` (novo); RN `RN-SAU-EXECUCAO-001` (91910af9→b0684282); RN `RN-SAU-EXECUCAO-002` (722e5adc→39d44eee) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` (eaa0a11b→509a342b); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (969fd7a4→e189f1fb) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (e189f1fb→6f96ab9e) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` (509a342b→e6dc7951); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6f96ab9e→b83463a6) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/commands/StartWorkoutSession.v1.json` (e6dc7951→ce795f28); Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (b83463a6→6d984d27) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/GetActiveWorkoutSession.v1.json` (6d984d27→5b6e9f61) |
| 2026-12-31 | status a atualizar → implementada |  |
