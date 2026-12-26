---
id: ESP-RF-ALI-ALIMENTO-017-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread Coordenar o primeiro round de melhorias)
rf: RF-ALI-ALIMENTO-017
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 5caf37f5a798e7c6
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-017 · servico-alimentacao — Gerar o catálogo inicial de alimentos e aplicá-lo no deploy

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-017](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-017--gerar-o-catálogo-inicial-de-alimentos-e-aplicá-lo-no-deploy) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como equipe do produto, quero gerar uma vez um artefato com o catálogo inicial de alimentos, para que a primeira versão do app já tenha alimentos para buscar e ler pelo código de barras, sem depender do backoffice pronto.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-14-r15 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-019` | **Carga inicial do catálogo base (uma vez só):** na primeira implementação, um script gera o artefato `catalogo-inicial-de-alimentos` a partir do USDA FoodData Central (Foundation e SR Legacy para os genéricos; Branded Foods com GTIN para o leitor) e do Open Food Facts (partição separada sob a ODbL, ADR-0046). Cada item já vem em 100 g ou 100 mL, com os nutrientes do `ART-NUTRIENTES`, a categoria do `ART-CATEGORIAS-ALIMENTOS`, a fonte e a versão da fonte, e sem o selo "Verificado". Cada item tem o nome em inglês da fonte e o nome em pt-BR por tradução automática, marcado como automático até a revisão por amostra (ADR-0075, `DEC-346`). O artefato é aplicado pelo deploy de forma idempotente (ADR-0074): a mesma versão não grava nada; uma versão nova grava só o que mudou, inativa o que saiu sem apagar e nunca sobrescreve um item corrigido no backoffice. O mesmo artefato vai para `dev` e `prod`; o gerador roda fora do pipeline. Importações e correções item a item são feitas no backoffice (`gestao-de-catalogo-base`) quando ele existir. |
| `RN-ALI-ALIMENTO-022` | **Produtos de marca do Open Food Facts:** (a) **o que entra:** produtos vendidos nos EUA com nome, código de barras válido (`RN-ALI-ALIMENTO-006`), calorias, proteína, carboidrato e gordura; ficam fora os de valores impossíveis (mais de 900 kcal ou macros somando mais de 100 g, por 100 g) e, de cada código repetido na fonte, fica o mais recente. (b) **Código nas duas fontes:** o código é único dentro de cada fonte; quando existe no USDA e no Open Food Facts ficam os dois itens, sem misturar campos, e o leitor abre o do USDA. (c) **Nome:** o da fonte, com a marca à parte, sem tradução automática; em pt-BR vale o nome em português da própria fonte, se houver (decidido em 2026-12-24, ALI-P-53). É a exceção à tradução da `RN-ALI-ALIMENTO-019`. (d) **Alérgenos:** os que a fonte declara, incluindo os de "pode conter" (decidido em 2026-12-24, ALI-P-54); sem declaração, o item fica "Alérgenos não informados" (`RN-ALI-RESTRICAO-003`). (e) **Busca por nome:** entram na busca, depois dos genéricos de mesma relevância; com a marca escrita na busca, os produtos dela vêm primeiro (decidido em 2026-12-24, ALI-P-52). (f) **Fonte à mostra:** o detalhe diz "Fonte: Open Food Facts (ODbL).", com ", conferido pela equipe" quando o item tem o selo Verificado; a cópia da família guarda e mostra a mesma fonte, mesmo depois de editada. O **selo de dieta** ("Vegano", "Vegetariano") não aparece num produto de marca nem na cópia da família, porque a fonte muitas vezes não diz se o produto serve à dieta e o app não separa esse silêncio do que a família marcou; o que a família marcar continua valendo para os avisos e para o cardápio (decidido em 2026-12-25, ALI-P-56). (g) **Cópia aberta:** a partição adaptada é oferecida sob a ODbL antes de os itens chegarem a `prod` (decidido em 2026-12-24, ALI-P-55). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Gerar o artefato | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |
| C02 Open Food Facts em partição separada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |
| C03 Carga aplicada no deploy | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |
| C04 Deploy com a mesma versão do artefato | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |
| C05 Versão nova do artefato | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |
| C06 Item corrigido no backoffice | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-017.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-017] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-017 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-017.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-017.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-017 --componentes ali`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-017` | `0b940d40053e983f` |
| Cenário | `Carga aplicada no deploy` | `cce3920e6a8cfd3e` |
| Cenário | `Deploy com a mesma versão do artefato` | `fd6b1dfbb0e7fa07` |
| Cenário | `Gerar o artefato` | `3ad9d70eac9a4f33` |
| Cenário | `Item corrigido no backoffice` | `f768ac19e540f72e` |
| Cenário | `Open Food Facts em partição separada` | `63e9a394f3392b03` |
| Cenário | `Versão nova do artefato` | `1657694bdd9fd1ae` |
| RN | `RN-ALI-ALIMENTO-019` | `4f711f5f32bb6d5b` |
| RN | `RN-ALI-ALIMENTO-022` | `5995b58bb4b777bd` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Cenário `Carga aplicada no deploy` (novo); Cenário `Carga no serviço` (removido); Cenário `Deploy com a mesma versão do artefato` (novo); Cenário `Depois da carga inicial` (removido); Cenário `Item corrigido no backoffice` (novo); Cenário `Versão nova do artefato` (novo); RF `RF-ALI-ALIMENTO-017` (f670b51f→0b940d40) |
| 2026-12-14 | status a fazer → em implementação | Claude (thread Coordenar o primeiro round de melhorias) |
| 2026-12-25 | base alterada; status em implementação → a atualizar | RN `RN-ALI-ALIMENTO-019` (novo); RN `RN-ALI-ALIMENTO-022` (novo) |
| 2026-12-25 | status a atualizar → em implementação |  |
| 2026-12-25 | status em implementação → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | RN `RN-ALI-ALIMENTO-022` (9a1fa3c2→5995b58b) |
| 2026-12-26 | status a atualizar → implementada |  |
