---
id: ESP-RF-SAU-TREINO-001-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-TREINO-001
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: d806f7bdec0bbbd2
atualizado: 2027-01-02
---

# RF-SAU-TREINO-001 · servico-saude — Listar os treinos do membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-TREINO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/historias-de-usuario/README.md#rf-sau-treino-001--listar-os-treinos-do-membro) · capacidade `treinos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero ver a lista dos meus treinos, para escolher qual fazer ou editar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r48 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-63 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-ListWorkouts` | responde no `query-side` (projeção) | [ListWorkouts.v1.json](../../../../codigo/contratos/health/queries/ListWorkouts.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-TREINO-001` | Um **treino** pertence a **um membro**. Tem nome (1 a 60 caracteres, obrigatório; ex.: "Treino A — Peito e tríceps"), duração estimada em minutos (opcional, 1 a 300) e uma lista ordenada de exercícios (1 a 50). |
| `RN-SAU-TREINO-002` | **Quem vê e altera:** o próprio membro adulto; o responsável, no caso de dependente (autonomia total, `RN-IDF-MEMBRO-005`). Dependente com conta vinculada vê, cria, edita e exclui os próprios treinos e registra sessões (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08, revisão r01). Todo adulto (administrador ou membro) vê e altera os treinos de outro adulto, sem delegação (decidido em 2026-12-07, PQ-028 e PQ-144). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-AGENTE-SEG-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Lista | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-001.test.ts` |
| C02 Sem treinos | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-001.test.ts` |
| C03 Outro adulto | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-001.test.ts` |
| C04 Abrir sem conexão e sem nada guardado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-treino-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-TREINO-001] <título do cenário>`, para `grep -r RF-SAU-TREINO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-TREINO-001.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/treinos/RF-SAU-TREINO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-TREINO-001 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-TREINO-001` | `b5b57f6d2417275c` |
| Cenário | `Abrir sem conexão e sem nada guardado` | `be7bf29ddf58e48d` |
| Cenário | `Lista` | `c5c2a1479b5ca836` |
| Cenário | `Outro adulto` | `7b76e6d774946310` |
| Cenário | `Sem treinos` | `320f24b7574cd192` |
| RN | `RN-SAU-TREINO-001` | `e685180e084c1b63` |
| RN | `RN-SAU-TREINO-002` | `410fd4833ab72c1b` |
| Contrato | `codigo/contratos/health/queries/ListWorkouts.v1.json` | `7eb3bb681f21bbe8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-20 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/ListWorkouts.v1.json` (e97b21aa→7eb3bb68) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2027-01-02 | base alterada; status implementada → a atualizar | Cenário `Abrir sem conexão e sem nada guardado` (novo) |
