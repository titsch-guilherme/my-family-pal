---
id: ESP-RF-ALI-RESTRICAO-001-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-RESTRICAO-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 7cf5d66b4b654c01
atualizado: 2026-12-25
---

# RF-ALI-RESTRICAO-001 · servico-alimentacao — Definir a dieta do membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RESTRICAO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-001--definir-a-dieta-do-membro) · capacidade `preferencias-e-restricoes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero dizer que sou vegetariano, para que o cardápio e os avisos considerem isso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r07 (2026-12-13) |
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
| `CMD-SetDietaryRestrictions` | trata no `command-side` (handler + agregado + outbox) | [SetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/commands/SetDietaryRestrictions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetDietaryRestrictions` | responde no `query-side` (projeção) | [GetDietaryRestrictions.v1.json](../../../../codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-DietaryRestrictionsSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [DietaryRestrictionsSet.v1.json](../../../../codigo/contratos/nutrition/events/DietaryRestrictionsSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RESTRICAO-001` | As **restrições** de um membro são: no máximo **uma dieta** e **zero ou mais alergias e intolerâncias**, sempre escolhidas do artefato `_artefatos/catalogo-de-restricoes-alimentares` (sem texto livre nesta fase). |
| `RN-ALI-RESTRICAO-002` | Cada dieta do catálogo diz o que exclui (por exemplo, vegetariana exclui carnes, aves, peixes e frutos do mar). Uma alergia ou intolerância aponta para um ou mais alérgenos (intolerância à lactose → leite; doença celíaca ou intolerância ao glúten → trigo, centeio e cevada). |
| `RN-ALI-RESTRICAO-007` | **Quem vê e altera:** o próprio membro adulto; outro adulto (regra de adultos, decidida em 2026-12-07); o responsável (qualquer adulto da família (decidido em 2026-12-12, revisão r01 do 02)), no caso de dependente; dependente com conta vinculada vê e altera as próprias (mesma regra da meta, `RN-ALI-MACRO-003`). A primeira abertura mostra o aviso de saúde. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Escolher uma dieta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-001.test.ts` |
| C02 Uma dieta por vez | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-001.test.ts` |
| C03 Sem dieta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RESTRICAO-001] <título do cenário>`, para `grep -r RF-ALI-RESTRICAO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RESTRICAO-001.md](../../../../06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RESTRICAO-001 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RESTRICAO-001` | `4b5edcf8c7d0f7af` |
| Cenário | `Escolher uma dieta` | `f5fe1ff700474f38` |
| Cenário | `Sem dieta` | `3cedef10717ccc27` |
| Cenário | `Uma dieta por vez` | `0674fa499340c9ea` |
| RN | `RN-ALI-RESTRICAO-001` | `fe03be968454af33` |
| RN | `RN-ALI-RESTRICAO-002` | `56907ebd36cc55fd` |
| RN | `RN-ALI-RESTRICAO-007` | `4d0ad4cb3200d9d3` |
| Contrato | `codigo/contratos/nutrition/commands/SetDietaryRestrictions.v1.json` | `f75b9fceb963dc73` |
| Contrato | `codigo/contratos/nutrition/events/DietaryRestrictionsSet.v1.json` | `cfb19f52fd0ef4f3` |
| Contrato | `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` | `38ee4e6a564e0a3f` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Cenário `Sem dieta` (06bc5d76→3cedef10) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-23 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` (7f323bbd→38ee4e6a) |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetDietaryRestrictions.v1.json` (7f323bbd→38ee4e6a) |
| 2026-12-25 | status a atualizar → implementada |  |
