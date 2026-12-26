---
id: ESP-RF-ALI-RECEITA-003-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-RECEITA-003
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 103204fa858f58c3
atualizado: 2026-12-25
---

# RF-ALI-RECEITA-003 · servico-alimentacao — Criar receita

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-003](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-003--criar-receita) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero cadastrar uma receita da família, para que ela entre no planejamento do cardápio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-09 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateRecipe` | trata no `command-side` (handler + agregado + outbox) | [CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-RecipeCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RecipeCreated.v1.json](../../../../codigo/contratos/nutrition/events/RecipeCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-001` | Uma receita pertence a uma família e é visível a todos os membros. Só membros adultos criam, editam e excluem. O app registra quem criou. |
| `RN-ALI-RECEITA-002` | Campos: nome (1 a 80 caracteres, obrigatório); **refeições em que se aplica** (ao menos uma, várias permitidas: Café da manhã, Almoço e jantar, Lanches; decidido em 2026-12-12, revisão r02 do módulo 02); tempo de preparo em minutos (inteiro de 1 a 600); **porções** = rendimento (inteiro de 1 a 50); ingredientes; modo de preparo (texto opcional, até 4000 caracteres). |
| `RN-ALI-RECEITA-003` | Cada **ingrediente** é um alimento (do catálogo base ou da família) com quantidade maior que 0, em gramas (ou mililitros para líquidos) como valor interno; a interface mostra e aceita a unidade configurada no app (conversão só na apresentação, `RN-ALI-ALIMENTO-011`). Mesmo alimento não aparece duas vezes na receita. Mínimo de 1 ingrediente. Medidas do alimento aceitas como entrada, convertidas para g ou mL (`RN-ALI-ALIMENTO-013`, (decidido em 2026-12-12, ALI-P-28)) (antes desta revisão: sem medidas caseiras nesta fase). |
| `RN-ALI-RECEITA-007` | Uma receita só é considerada pelo cardápio se tem ao menos 1 ingrediente e 1 porção; as **refeições em que se aplica** definem onde ela pode entrar (`RN-ALI-CARDAPIO-003`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Receita válida | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |
| C02 Sem ingredientes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |
| C03 Sem refeição marcada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |
| C04 Receita em mais de uma refeição | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |
| C05 Ingrediente inexistente | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |
| C06 Sem permissão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-003] <título do cenário>`, para `grep -r RF-ALI-RECEITA-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-003.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-003 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-003` | `c52332939ffab091` |
| Cenário | `Ingrediente inexistente` | `6d5b8bf50703233c` |
| Cenário | `Receita em mais de uma refeição` | `a412deabea9e4d8c` |
| Cenário | `Receita válida` | `a2dcd4bcbff9d69b` |
| Cenário | `Sem ingredientes` | `b8e35690b4a6ef75` |
| Cenário | `Sem permissão` | `8ce672241283a452` |
| Cenário | `Sem refeição marcada` | `ff5dffd2d4c96ee6` |
| RN | `RN-ALI-RECEITA-001` | `8cb1187259ac99f1` |
| RN | `RN-ALI-RECEITA-002` | `1736e8a53488fd98` |
| RN | `RN-ALI-RECEITA-003` | `bc6f9f5ccc756bae` |
| RN | `RN-ALI-RECEITA-007` | `4517d3a412af9bbc` |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `2e1fd4831be42988` |
| Contrato | `codigo/contratos/nutrition/events/RecipeCreated.v1.json` | `23987f975eb68651` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (7ec318fb→14214927) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (75b812f8→2e1fd483) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/events/RecipeCreated.v1.json` (bc8c2e71→23987f97) |
| 2026-12-25 | status a atualizar → implementada |  |
