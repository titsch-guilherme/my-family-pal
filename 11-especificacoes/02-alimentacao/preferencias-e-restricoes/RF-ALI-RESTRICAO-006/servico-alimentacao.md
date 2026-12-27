---
id: ESP-RF-ALI-RESTRICAO-006-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-RESTRICAO-006
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 9a8f264573691278
atualizado: 2026-12-26
---

# RF-ALI-RESTRICAO-006 · servico-alimentacao — Marcar alérgenos e dietas de um alimento da família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RESTRICAO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-006--marcar-alérgenos-e-dietas-de-um-alimento-da-família) · capacidade `preferencias-e-restricoes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero marcar que o pão da padaria tem trigo e ovo, para que os avisos e o cardápio funcionem com os alimentos que cadastro.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r27 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateFood` | trata no `command-side` (handler + agregado + outbox) | [CreateFood.v1.json](../../../../codigo/contratos/nutrition/commands/CreateFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-SetFoodAllergens` | trata no `command-side` (handler + agregado + outbox) | [SetFoodAllergens.v1.json](../../../../codigo/contratos/nutrition/commands/SetFoodAllergens.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-FoodUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FoodUpdated.v1.json](../../../../codigo/contratos/nutrition/events/FoodUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RESTRICAO-003` | Um alimento guarda os **alérgenos que contém** e as **dietas com que é compatível**, ambos do catálogo, e o estado "não informado" quando ninguém informou. Uma receita **herda** os alérgenos dos ingredientes e só é compatível com uma dieta se todos os ingredientes forem. Ingrediente "não informado" deixa a receita "parcialmente informada". |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar depois de cadastrar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-006.test.ts` |
| C02 Alimento do catálogo base | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RESTRICAO-006] <título do cenário>`, para `grep -r RF-ALI-RESTRICAO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RESTRICAO-006.md](../../../../06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RESTRICAO-006 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RESTRICAO-006` | `cac64fbc226c0762` |
| Cenário | `Alimento do catálogo base` | `b5dd108bee4e2857` |
| Cenário | `Marcar depois de cadastrar` | `724802bb5ecde258` |
| RN | `RN-ALI-RESTRICAO-003` | `e32d3dc0a386967a` |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `12c4c7e39baab125` |
| Contrato | `codigo/contratos/nutrition/commands/SetFoodAllergens.v1.json` | `c7f06da8f081d202` |
| Contrato | `codigo/contratos/nutrition/events/FoodUpdated.v1.json` | `a087d11024ea4bf7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateFood.v1.json` (afa92dcb→12c4c7e3) |
| 2026-12-13 | status a atualizar → em implementação | thread Implementar módulo de alimentação |
| 2026-12-25 | status em implementação → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Cenário `Marcar ao cadastrar` (removido); Cenário `Marcar depois de cadastrar` (novo); RF `RF-ALI-RESTRICAO-006` (4ecf6a1c→cac64fbc) |
| 2026-12-26 | status a atualizar → implementada |  |
