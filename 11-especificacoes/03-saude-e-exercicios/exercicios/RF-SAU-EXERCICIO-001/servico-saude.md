---
id: ESP-RF-SAU-EXERCICIO-001-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXERCICIO-001
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: b0a8b9a31dd1a649
atualizado: 2026-12-31
---

# RF-SAU-EXERCICIO-001 · servico-saude — Buscar e filtrar exercícios da biblioteca

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXERCICIO-001](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/historias-de-usuario/README.md#rf-sau-exercicio-001--buscar-e-filtrar-exercícios-da-biblioteca) · capacidade `exercicios` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro adulto, quero buscar exercícios por nome e filtrar por grupo muscular e equipamento, para montar e ajustar meus treinos rápido.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r31 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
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
| `QRY-SearchExercises` | responde no `query-side` (projeção) | [SearchExercises.v1.json](../../../../codigo/contratos/health/queries/SearchExercises.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXERCICIO-001` | **Origem do exercício:** **base** (catálogo do produto, definido nos requisitos em [`_artefatos/catalogo-de-exercicios`](../../../../_artefatos/catalogo-de-exercicios/README.md), igual para todas as famílias, com nome e passos traduzidos em en-US e pt-BR, ilustração estática própria, estados Ativo e Inativo) ou **personalizado** (da família, num só idioma, sem ilustração nesta fase). A busca e as sugestões trazem os dois; exercício base Inativo some da busca, mas continua nos treinos e no histórico que já o usam. |
| `RN-SAU-EXERCICIO-004` | **Busca:** por nome e sinônimos, sem diferenciar acentos e maiúsculas, no idioma do app; filtros por grupo muscular (primário ou secundário) e equipamento, combináveis, sobre a biblioteca inteira. **Com texto, a ordem é por relevância:** todas as palavras digitadas precisam aparecer no exercício, e cada uma vale mais quando casa com a palavra inteira, depois com o começo da palavra, depois com um erro de digitação (uma letra a mais, a menos ou trocada, só em palavras com 5 letras ou mais); o plural simples não conta como diferença. A primeira palavra do nome pesa mais, depois os sinônimos, depois o resto do nome. Nome ou sinônimo igual ao texto digitado fica no topo; os já usados pelo membro (×1,5) e os exercícios curados do catálogo (×3) sobem; empate pelo nome, no idioma do app. **Sem texto:** os já usados pelo membro (mais recentes primeiro), depois alfabética. A ordem é a mesma nos três apps e no assistente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).
- **Decisões adiadas a conferir antes de começar** (AGENTS.md §7.2): `ADI-006` Revisão do módulo 03: saúde e exercícios (RFs).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Buscar por nome | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C02 Filtrar por grupo muscular e equipamento | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C03 Busca no idioma do app | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C04 Nada encontrado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C05 Escolher vários para o treino | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C06 Buscar com erro de digitação | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |
| C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01) | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-sau-exercicio-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXERCICIO-001] <título do cenário>`, para `grep -r RF-SAU-EXERCICIO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXERCICIO-001.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/exercicios/RF-SAU-EXERCICIO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXERCICIO-001 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXERCICIO-001` | `390dccf08559bb2c` |
| Cenário | `Busca no idioma do app` | `9fda2640ce032131` |
| Cenário | `Buscar com erro de digitação` | `44146b2e90e19f12` |
| Cenário | `Buscar por nome` | `b2a612276a94b2aa` |
| Cenário | `Escolher vários para o treino` | `a904beca20e3c2ee` |
| Cenário | `Filtrar por grupo muscular e equipamento` | `8856be35c026cf9d` |
| Cenário | `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` | `aed21bebc558a30b` |
| Cenário | `Nada encontrado` | `c8f4a44f6e26b55f` |
| RN | `RN-SAU-EXERCICIO-001` | `ff14aa9fd5757a97` |
| RN | `RN-SAU-EXERCICIO-004` | `02ea0427918bded1` |
| Contrato | `codigo/contratos/health/queries/SearchExercises.v1.json` | `dc3dfa5dbe9c081b` |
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
| 2026-12-15 | base alterada; status implementada → a atualizar | Cenário `Buscar com erro de digitação` (novo); Cenário `Buscar por nome` (a0267280→b2a61227); Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (87ffae86→cc753e7e); RN `RN-SAU-EXERCICIO-004` (af91975c→02ea0427) |
| 2026-12-16 | status a atualizar → implementada |  |
| 2026-12-19 | base alterada; status implementada → a atualizar | Cenário `Filtros recolhidos (pedido de 2026-12-15, EXR-01)` (novo); RF `RF-SAU-EXERCICIO-001` (e64e4755→390dccf0) |
| 2026-12-20 | base alterada | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (cc753e7e→4edc440f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (4edc440f→544a27ae) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2026-12-31 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/health/queries/SearchExercises.v1.json` (544a27ae→dc3dfa5d) |
| 2026-12-31 | status a atualizar → implementada |  |
