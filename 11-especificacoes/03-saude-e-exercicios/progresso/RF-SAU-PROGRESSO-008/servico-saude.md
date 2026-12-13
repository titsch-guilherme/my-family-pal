---
id: ESP-RF-SAU-PROGRESSO-008-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-PROGRESSO-008
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: bfdc406ab28d717e
atualizado: 2026-12-12
---

# RF-SAU-PROGRESSO-008 · servico-saude — Gordura corporal estimada pelas dobras

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-PROGRESSO-008](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/historias-de-usuario/README.md#rf-sau-progresso-008--gordura-corporal-estimada-pelas-dobras) · capacidade `progresso` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero ver a estimativa da minha gordura corporal a partir das dobras, para não depender de outra ferramenta para fazer a conta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r03 (2026-12-10) |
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
| `RN-SAU-PROGRESSO-010` | **Gordura corporal estimada** (decidido em 2026-12-10, SAU-P-25): ao salvar uma avaliação de 3 ou 7 dobras de um **adulto** (18 anos ou mais), o app calcula a densidade corporal pelas equações de Jackson e Pollock (conforme o protocolo e o sexo) e a gordura pela equação de Siri (495 ÷ densidade − 450), arredondada a 0,1%. Precisa de sexo e idade: se o perfil não tiver, a própria avaliação pergunta (só para o cálculo). O resultado é registrado em "Gordura corporal (%)" com a origem "estimado pelas dobras" e é sempre exibido com a palavra "estimado". Dependentes: sem estimativa (as equações são de adultos). Sem interpretação nem recomendação de saúde. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Estimativa a partir de 3 dobras | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C02 Falta sexo ou idade | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C03 Dependente | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |
| C04 Sempre estimado | provável N/A | unidade + integração | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-progresso-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-PROGRESSO-008] <título do cenário>`, para `grep -r RF-SAU-PROGRESSO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-PROGRESSO-008.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/progresso/RF-SAU-PROGRESSO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-PROGRESSO-008 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-PROGRESSO-008` | `50e014efb748d799` |
| Cenário | `Dependente` | `d89bd6d5e86d1fd1` |
| Cenário | `Estimativa a partir de 3 dobras` | `04e3e1440115326d` |
| Cenário | `Falta sexo ou idade` | `19ece1363cafc16f` |
| Cenário | `Sempre estimado` | `e4b3582a3728a9be` |
| RN | `RN-SAU-PROGRESSO-010` | `2d9d1716861bcd16` |
| Contrato | `codigo/contratos/health/commands/RecordBodyAssessment.v1.json` | `29744d436887f98b` |
| Contrato | `codigo/contratos/health/events/BodyAssessmentRecorded.v1.json` | `39a1a95a1525c1fc` |
| Contrato | `codigo/contratos/health/queries/ListBodyAssessments.v1.json` | `2f1e69fa93017c72` |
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
