---
id: ESP-RF-SAU-PROGRESSO-008-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-008
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 7ad72d1a329dd646
atualizado: 2026-12-28
---

# RF-SAU-PROGRESSO-008 · servico-saude — Gordura corporal estimada pelas dobras

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-008--gordura-corporal-estimada-pelas-dobras) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero ver a estimativa da minha gordura corporal a partir das dobras, para não depender de outra ferramenta para fazer a conta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r13 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-25 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-RecordBodyAssessment` | trata no `command-side` (handler + agregado + outbox) | [RecordBodyAssessment.v1.json](../../../../codigo/contratos/health/commands/RecordBodyAssessment.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `EVT-BodyAssessmentRecorded` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [BodyAssessmentRecorded.v1.json](../../../../codigo/contratos/health/events/BodyAssessmentRecorded.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `QRY-ListBodyAssessments` | responde no `query-side` (projeção) | [ListBodyAssessments.v1.json](../../../../codigo/contratos/health/queries/ListBodyAssessments.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-PROGRESSO-010` | **Gordura corporal estimada** (decidido em 2026-12-10, SAU-P-25): ao salvar uma avaliação de 3 ou 7 dobras de um **adulto** (18 anos ou mais), o app calcula a densidade corporal pelas equações de Jackson e Pollock (conforme o protocolo e o sexo) e a gordura pela equação de Siri (495 ÷ densidade − 450), arredondada a 0,1%. Precisa de sexo e idade, que vêm do **perfil de saúde** do membro (`RN-SAU-PROGRESSO-011`): antes de calcular, a avaliação mostra o sexo e a data de nascimento do perfil para conferir ou alterar, ou pede os dois se faltarem, e guarda o que for informado no perfil de saúde (revisto em 2026-12-13, DIV-012; antes: só para o cálculo, sem guardar). O resultado é registrado em "Gordura corporal (%)" com a origem "estimado pelas dobras" e é sempre exibido com a palavra "estimado". Dependentes: sem estimativa (as equações são de adultos). Sem interpretação nem recomendação de saúde. |
| `RN-SAU-PROGRESSO-011` | **Perfil de saúde do membro** (casa única; decidido em 2026-12-12, ALI-P-25, revisão r01 do 02; aplicado em 2026-12-13, DIV-012): dados **opcionais** de um membro adulto usados só em contas: sexo para as equações (feminino ou masculino), data de nascimento, altura, nível de atividade física semanal (catálogo `_artefatos/catalogo-de-objetivos-nutricionais`) e gasto em repouso informado. Nenhum campo é pedido no cadastro nem fora de uma conta que precise dele: a gordura estimada (`RF-SAU-PROGRESSO-008`: sexo e data de nascimento) e a meta sugerida do módulo 02 (`RN-ALI-MACRO-013` e `-015`). Cada conta mostra os valores guardados para conferir ou alterar e grava no perfil o que a pessoa informar. A idade é calculada na data da conta. Dependentes não têm perfil de saúde (nenhuma dessas contas é feita para eles). A data de nascimento nunca muda o tipo do membro (`RN-IDF-MEMBRO-009`). Quem vê e altera: as mesmas pessoas que veem e alteram os dados de saúde do membro (`RN-IDF-MEMBRO-012`: o próprio adulto e os outros adultos). O perfil sai com os demais dados do membro ao sair da família ou excluir a conta (`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Estimativa a partir de 3 dobras | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C02 Falta sexo ou data de nascimento | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C03 Perfil de saúde já preenchido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C04 Dependente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C05 Sempre estimado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-008] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-008.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-008 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-008` | `441d7c1e50a49c66` |
| Cenário | `Dependente` | `d89bd6d5e86d1fd1` |
| Cenário | `Estimativa a partir de 3 dobras` | `04e3e1440115326d` |
| Cenário | `Falta sexo ou data de nascimento` | `daee692a9bc23af6` |
| Cenário | `Perfil de saúde já preenchido` | `916f1af1cb4efdb1` |
| Cenário | `Sempre estimado` | `e4b3582a3728a9be` |
| RN | `RN-SAU-PROGRESSO-010` | `8c4410a91105cbbf` |
| RN | `RN-SAU-PROGRESSO-011` | `8c0ea96abfe8a4c8` |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `5cb28cdfcd3a8242` |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `cdef55538c246456` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (bfe5ef46→be690fc3); Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` (novo) |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (be690fc3→29744d43) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Cenário `Falta sexo ou data de nascimento` (novo); Cenário `Falta sexo ou idade` (removido); Cenário `Perfil de saúde já preenchido` (novo); RF `RF-SAU-PROGRESSO-008` (50e014ef→441d7c1e); RN `RN-SAU-PROGRESSO-010` (2d9d1716→8c4410a9); RN `RN-SAU-PROGRESSO-011` (novo) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` (29744d43→5cb28cdf) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-20 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/ListBodyAssessments.v1.json` (2f1e69fa→cdef5553) |
| 2026-12-28 | status a atualizar → implementada |  |
