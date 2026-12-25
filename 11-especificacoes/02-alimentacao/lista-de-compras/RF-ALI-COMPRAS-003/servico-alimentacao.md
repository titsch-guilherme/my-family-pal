---
id: ESP-RF-ALI-COMPRAS-003-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-COMPRAS-003
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: b0e67eb6780f221a
atualizado: 2026-12-25
---

# RF-ALI-COMPRAS-003 · servico-alimentacao — Manter a lista em dia quando o cardápio muda

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-003--manter-a-lista-em-dia-quando-o-cardápio-muda) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro da família, quero que a lista acompanhe as mudanças do cardápio sem desfazer o que já marquei, para não comprar de mais nem de menos.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r22 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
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
| `CMD-UpdateMenuMeal` | trata no `command-side` (handler + agregado + outbox) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-DuplicateMeal` | trata no `command-side` (handler + agregado + outbox) | [DuplicateMeal.v1.json](../../../../codigo/contratos/nutrition/commands/DuplicateMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-ApproveWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [ApproveWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetShoppingList` | responde no `query-side` (projeção) | [GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-WeeklyMenuUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WeeklyMenuUpdated.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-005` | **Um alimento, uma linha:** o mesmo alimento em várias refeições, ou em duas semanas aprovadas, vira uma linha com a soma. |
| `RN-ALI-COMPRAS-007` | **O que falta comprar:** para cada alimento e semana, a linha mostra o que o cardápio aprovado pede **menos** o que já foi marcado como comprado para aquela semana. Quando o cardápio aprovado muda (ajustar, replicar, ou gerar e aprovar de novo), a linha é recalculada: aumenta, diminui ou some. O que já está em comprados nunca muda; se faltar mais, entra uma linha só com a diferença. Enquanto a semana volta a rascunho, a lista fica como estava até a nova aprovação. |
| `RN-ALI-COMPRAS-008` | **O que a pessoa mexeu é dela:** o item do cardápio **removido** ("já tenho em casa") não volta naquela semana, mesmo que o cardápio mude. O item do cardápio **editado** vira item escrito, com o texto que a pessoa deixou, e o app não o altera nem traz o alimento de novo naquela semana. Na semana seguinte, o alimento volta a entrar normalmente. |
| `RN-ALI-COMPRAS-009` | **Fim da semana:** quando a semana termina, o que ela pediu e não foi comprado sai da lista. Item escrito nunca sai sozinho de "a comprar". |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Tirar uma refeição do cardápio | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |
| C02 Precisa de mais depois de comprado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |
| C03 Precisa de menos depois de comprado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |
| C04 Item removido não volta na mesma semana | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |
| C05 Gerar o cardápio de novo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |
| C06 A semana termina | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-003] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-COMPRAS-003.md](../../../../06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-003 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-003` | `9bac69d8db526706` |
| Cenário | `A semana termina` | `30531d1ccbf385a4` |
| Cenário | `Gerar o cardápio de novo` | `ef72e01046c7a856` |
| Cenário | `Item removido não volta na mesma semana` | `ba95b536f0e31816` |
| Cenário | `Precisa de mais depois de comprado` | `ff619d44d6371c77` |
| Cenário | `Precisa de menos depois de comprado` | `9d12967a25903b80` |
| Cenário | `Tirar uma refeição do cardápio` | `47c8b73467dbe8dd` |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` |
| RN | `RN-ALI-COMPRAS-007` | `11adec3b86e41ed3` |
| RN | `RN-ALI-COMPRAS-008` | `713d2d97052de5fd` |
| RN | `RN-ALI-COMPRAS-009` | `898969f399e6786a` |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` |
| Contrato | `codigo/contratos/nutrition/commands/DuplicateMeal.v1.json` | `2d15cb2914617cb5` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1bfd143954422b0b` |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuUpdated.v1.json` | `f5bce5987cfa1fcc` |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada |  |
| 2026-12-24 | status implementada → em implementação |  |
| 2026-12-25 | status em implementação → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ea8f8908→1bfd1439) |
| 2026-12-25 | status a atualizar → implementada |  |
