---
id: ESP-RF-ALI-ALIMENTO-020-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread "Carregar produtos de marca do Open Food Facts"
rf: RF-ALI-ALIMENTO-020
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 130408b9b5bdae66
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-020 · servico-alimentacao — Usar um produto de marca do Open Food Facts

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-020--usar-um-produto-de-marca-do-open-food-facts) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero achar pelo código de barras ou pelo nome um produto de marca que o USDA não traz, sabendo de onde vêm os dados, para registrar o que está na embalagem sem digitar o rótulo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r27 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-52, ALI-P-53, ALI-P-54, ALI-P-56 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-LookupFoodByBarcode` | responde no `query-side` (projeção) | [LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFood` | responde no `query-side` (projeção) | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-SearchFoods` | responde no `query-side` (projeção) | [SearchFoods.v1.json](../../../../codigo/contratos/nutrition/queries/SearchFoods.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-AddFoodToFamilyCatalog` | trata no `command-side` (handler + agregado + outbox) | [AddFoodToFamilyCatalog.v1.json](../../../../codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-022` | **Produtos de marca do Open Food Facts:** (a) **o que entra:** produtos vendidos nos EUA com nome, código de barras válido (`RN-ALI-ALIMENTO-006`), calorias, proteína, carboidrato e gordura; ficam fora os de valores impossíveis (mais de 900 kcal ou macros somando mais de 100 g, por 100 g) e, de cada código repetido na fonte, fica o mais recente. (b) **Código nas duas fontes:** o código é único dentro de cada fonte; quando existe no USDA e no Open Food Facts ficam os dois itens, sem misturar campos, e o leitor abre o do USDA. (c) **Nome:** o da fonte, com a marca à parte, sem tradução automática; em pt-BR vale o nome em português da própria fonte, se houver (decidido em 2026-12-24, ALI-P-53). É a exceção à tradução da `RN-ALI-ALIMENTO-019`. (d) **Alérgenos:** os que a fonte declara, incluindo os de "pode conter" (decidido em 2026-12-24, ALI-P-54); sem declaração, o item fica "Alérgenos não informados" (`RN-ALI-RESTRICAO-003`). (e) **Busca por nome:** entram na busca, depois dos genéricos de mesma relevância; com a marca escrita na busca, os produtos dela vêm primeiro (decidido em 2026-12-24, ALI-P-52). (f) **Fonte à mostra:** o detalhe diz "Fonte: Open Food Facts (ODbL).", com ", conferido pela equipe" quando o item tem o selo Verificado; a cópia da família guarda e mostra a mesma fonte, mesmo depois de editada. O **selo de dieta** ("Vegano", "Vegetariano") não aparece num produto de marca nem na cópia da família, porque a fonte muitas vezes não diz se o produto serve à dieta e o app não separa esse silêncio do que a família marcou; o que a família marcar continua valendo para os avisos e para o cardápio (decidido em 2026-12-25, ALI-P-56). (g) **Cópia aberta:** a partição adaptada é oferecida sob a ODbL antes de os itens chegarem a `prod` (decidido em 2026-12-24, ALI-P-55). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-DESEMP-009](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0074](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (aprovado), [ADR-0075](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Fonte do produto no detalhe | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C02 A cópia da família mantém a fonte | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C03 Alérgenos que a fonte não informa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C04 Alimento genérico antes do produto de marca | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C05 Mesmo código nas duas fontes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C06 Nome do produto em português | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |
| C07 Produto com dados ruins fica fora | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-020.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-020] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-020 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-020.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-020.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-020 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-020` | `ec4c882b4c26ee21` |
| Cenário | `A cópia da família mantém a fonte` | `25b81b1e17946595` |
| Cenário | `Alimento genérico antes do produto de marca` | `2c0c4ba5d71e3fc1` |
| Cenário | `Alérgenos que a fonte não informa` | `159dc5ec05c78470` |
| Cenário | `Fonte do produto no detalhe` | `52a334718cc87cd2` |
| Cenário | `Mesmo código nas duas fontes` | `c21a826d415e156f` |
| Cenário | `Nome do produto em português` | `9ba1418ccc23d37f` |
| Cenário | `Produto com dados ruins fica fora` | `6881726b4a30b351` |
| RN | `RN-ALI-ALIMENTO-022` | `5995b58bb4b777bd` |
| Contrato | `codigo/contratos/nutrition/commands/AddFoodToFamilyCatalog.v1.json` | `c0a34c6246897d96` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | RN `RN-ALI-ALIMENTO-022` (novo) |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (73d0541b→486cb941) |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (486cb941→c549be9b) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Cenário `Fonte do produto no detalhe` (f3ec0f08→52a33471); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf); RN `RN-ALI-ALIMENTO-022` (9a1fa3c2→5995b58b) |
| 2026-12-26 | status a atualizar → implementada |  |
