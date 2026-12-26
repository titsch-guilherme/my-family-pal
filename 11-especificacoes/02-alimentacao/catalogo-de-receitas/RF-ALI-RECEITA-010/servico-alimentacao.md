---
id: ESP-RF-ALI-RECEITA-010-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-RECEITA-010
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 72c2c3e98280f830
atualizado: 2026-12-24
---

# RF-ALI-RECEITA-010 · servico-alimentacao — Ver as receitas do app e adicionar à família

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-010--ver-as-receitas-do-app-e-adicionar-à-família) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero escolher receitas prontas do app e trazê-las para a família, para montar o cardápio sem cadastrar tudo do zero.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r19 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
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
| `QRY-SearchBaseRecipes` | responde no `query-side` (projeção) | [SearchBaseRecipes.v1.json](../../../../codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetBaseRecipe` | responde no `query-side` (projeção) | [GetBaseRecipe.v1.json](../../../../codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-AddRecipeToFamily` | trata no `command-side` (handler + agregado + outbox) | [AddRecipeToFamily.v1.json](../../../../codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-RecipeCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RecipeCreated.v1.json](../../../../codigo/contratos/nutrition/events/RecipeCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-011` | **Receitas do app (catálogo base de receitas):** mantidas só pela equipe do produto; para as famílias são somente leitura, como o catálogo base de alimentos (`RN-ALI-ALIMENTO-001`). Cada receita tem só **nome genérico do prato** (sem marca), **rendimento**, **refeições em que se aplica** e **ingredientes com quantidade**, cada um ligado a um alimento do catálogo base; sem modo de preparo, tempo nem foto (DEC-521). O endereço da receita original é um dado interno, que nunca aparece no app nem no assistente. Valores por porção calculados como numa receita da família (`RN-ALI-RECEITA-010`). As receitas do app **não entram no cardápio** enquanto não forem adicionadas à família (`RN-ALI-CARDAPIO-006`) e aparecem em Receitas no filtro "Do app", com o mesmo filtro de refeição. |
| `RN-ALI-RECEITA-012` | **Adicionar à família:** qualquer membro adulto copia uma receita do app para a família: nome, rendimento, refeições e ingredientes (os ingredientes continuam apontando para os alimentos do catálogo base, como numa receita da família, `RN-ALI-RECEITA-003`). A cópia é uma receita da família como as outras: pode ser editada e excluída, e mudanças na receita do app depois não a alteram. A família guarda de qual receita do app veio a cópia: a receita do app mostra "Na família" e "Adicionar à família" vira "Ver na família"; excluir a cópia libera adicionar de novo. Dependente com conta só vê. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ver as receitas do app | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` |
| C02 Ver uma receita do app | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` |
| C03 Adicionar à família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` |
| C04 A cópia é da família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` |
| C05 Receita do app fora do cardápio | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-010] <título do cenário>`, para `grep -r RF-ALI-RECEITA-010 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-010.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-010 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-010` | `4aa29e1acf96e391` |
| Cenário | `A cópia é da família` | `edfd64c009225c48` |
| Cenário | `Adicionar à família` | `21632c0b7f0a094b` |
| Cenário | `Receita do app fora do cardápio` | `b50dfcffba2dd837` |
| Cenário | `Ver as receitas do app` | `9a030bff55bfeb80` |
| Cenário | `Ver uma receita do app` | `a1cd7f2bd0c0ae30` |
| RN | `RN-ALI-RECEITA-011` | `e891117b37373a08` |
| RN | `RN-ALI-RECEITA-012` | `80836bf87e9d21a7` |
| Contrato | `codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json` | `e3c6e789a718ab26` |
| Contrato | `codigo/contratos/nutrition/events/RecipeCreated.v1.json` | `23987f975eb68651` |
| Contrato | `codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json` | `7f48d623f5a95c13` |
| Contrato | `codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json` | `706531866e2fc4ae` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/AddRecipeToFamily.v1.json` (novo); Contrato `codigo/contratos/nutrition/events/RecipeCreated.v1.json` (novo); Contrato `codigo/contratos/nutrition/queries/GetBaseRecipe.v1.json` (novo); Contrato `codigo/contratos/nutrition/queries/SearchBaseRecipes.v1.json` (novo) |
| 2026-12-24 | status a fazer → implementada |  |
