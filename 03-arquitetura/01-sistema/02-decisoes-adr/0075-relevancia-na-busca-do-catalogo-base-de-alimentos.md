---
id: ADR-0075
status: aprovado
deriva_de: [98-prompt/2026-12-15-001-melhorar-busca-de-alimentos.md, ADR-0074, ADR-0046, ADR-0005, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos (RF-ALI-ALIMENTO-001, RN-ALI-ALIMENTO-007, RF-ALI-ALIMENTO-017)]
afeta: [servico-alimentacao (query-side), codigo/ferramentas-de-carga/alimentos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
atualizado: 2026-12-18
aprovado_em: 2026-12-15   # responsável na thread "Melhorar a busca de alimentos" ("Vamos com a solução G + D", 02:05 UTC)
---

# ADR-0075 — Relevância na busca do catálogo base de alimentos

Complementa o item 5 do [ADR-0074](0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (índice FTS5 da busca por nome), que diz **quais** itens respondem a uma busca mas não **em que ordem**.

## Contexto

- O responsável testou a busca em `dev` (2026-12-14, prints na thread "Melhorar a busca de alimentos") e achou muito difícil achar o que procura.
- **Causa:** o índice (`query-side/src/adapters/outbound/sqlite/base-index.ts`) grava as linhas em ordem alfabética do nome e responde `ORDER BY rowid`. A busca usa o FTS5 só como filtro; a ordem é **alfabética**, sem nenhuma noção de relevância. Como o USDA nomeia muitos itens prontos com prefixo ("Babyfood, …", "APPLEBEE'S, …", "Candies, …", "Archway …"), esses vêm antes do alimento básico.
- O catálogo atual tem 8.157 itens USDA (364 Foundation e 7.793 SR Legacy), nomes **só em inglês** e no estilo invertido do USDA ("Oil, olive, salad or cooking", "Egg, whole, raw, fresh"). O ADR-0074 previa nomes en-US **e pt-BR** no índice; o pt-BR ainda não existe.
- A família continua vendo primeiro os próprios alimentos (`RN-ALI-ALIMENTO-007`); dentro deles a ordem também é alfabética.
- Restrições: sem custo fixo (ADR-0005; OpenSearch já descartado no ADR-0074), busca na Lambda com SQLite no bundle, mesmo artefato em `dev` e `prod`.

### Como a busca ordena hoje (dados reais do artefato, 5 primeiros)

| Busca | Hoje | Com a proposta (protótipo, opção B sem a lista curada) |
|---|---|---|
| egg (109) | Babyfood, cereal, egg yolks and bacon · Babyfood, cereal, with egg yolks · … · Bagels, egg | Egg, whole, dried · Egg, yolk, raw, fresh · Egg, white, raw, fresh · Egg, whole, raw, fresh |
| butter (161) | Almond butter · Archway Cookies, Peanut Butter · Babyfood, butternut squash · Biscuits, buttermilk | Butter, salted · Butter, without salt · Almond butter · Butter oil · Peanut butter |
| olive oil (4) | Anchovies, canned in olive oil · Mayonnaise, with olive oil · Oil, corn, peanut, and olive · Oil, olive | **Oil, olive, salad or cooking** · Anchovies… · Oil, corn, peanut, and olive · Mayonnaise… |
| banana (61) | Babyfood, apple-banana juice · Babyfood, banana apple dessert · … | Bananas, raw · Bananas, overripe, raw · Bananas, ripe, raw · … |
| peanut butter (47) | Archway Cookies · Candies, … (4×) | Peanut butter, creamy · Peanut butter, reduced sodium · … |
| chicken (398) | APPLEBEE'S chicken tenders · Babyfood, dinner, … | Chicken, ground, raw · Chicken spread · Chicken, skin, raw · … |
| milk (237) | Almond milk · Babyfood, cereal, … with whole milk | Sweetened condensed milk · Milk, buttermilk · Milk, dry, whole · … (ainda ruim: falta "Milk, whole, 3.25%") |
| rice (146) | Alcoholic beverage, rice (sake) · Babyfood, … | Wild rice, raw · Rice, black, raw · Rice bran · … (ainda ruim: falta "Rice, white, cooked") |

A heurística sozinha resolve a maioria, mas **milk** e **rice** mostram o limite: sem saber qual é o item "comum", ela escolhe por forma do nome.

## Opções

### A. Ordenar pelo `bm25` do FTS5
Trocar `ORDER BY rowid` por `ORDER BY bm25(food_fts)`. Uma linha de código. **Não resolve:** o bm25 favorece nomes curtos com a palavra, mas não sabe que "Butter, salted" é o alimento e "Butterbur, canned" não; e prefixo (`"egg"*`) casa "Eggplant" e "Eggnog" com o mesmo peso de "Egg".

### B. Pontuação de relevância por regras, calculada no índice (recomendada como base)
O gerador do índice (no build da Lambda) grava, por item, colunas auxiliares; a consulta soma uma pontuação e ordena por ela, com o nome como desempate. Regras, em ordem de peso:
1. **Nome-cabeça:** a palavra buscada no **primeiro trecho** do nome (antes da primeira vírgula) vale mais que no meio; os dois primeiros trechos contam juntos, para que "olive oil" ache "Oil, olive" (nome invertido do USDA).
2. **Palavra inteira antes de prefixo:** "egg" casa "Egg" e "Eggs" (plural simples) antes de "Eggplant". O prefixo continua valendo para quem está digitando ("feij" acha "Feijão").
3. **Categoria:** `prepared-meals` (que hoje junta Baby Foods, Fast Foods, Restaurant Foods e Meals) e, mais leve, doces e snacks descem. Para isso, o gerador passa a guardar a **categoria de origem do USDA** (`sourceGroup`), porque "Babyfood" e "Restaurant" não se distinguem dentro de `prepared-meals`.
4. **Forma básica:** leve bônus para `raw`, `whole`, `plain`, `fresh` e para a fonte **Foundation** (os 364 itens que o USDA curou como alimentos básicos).
5. **Nome mais curto e com menos trechos** antes; `bm25` como último desempate.
Os pesos ficam num só lugar do código, cobertos por um **conjunto de buscas de referência** (ver Testes).

### C. B + lista curada de "alimentos comuns"
Um arquivo no git, ao lado do gerador (`codigo/ferramentas-de-carga/alimentos/comuns.json`), com algumas centenas de ids USDA marcados como o item típico de cada alimento ("Milk, whole, 3.25%", "Rice, white, long-grain, cooked", "Egg, whole, raw, fresh"). Item marcado ganha um bônus forte. Resolve os casos em que a forma do nome não basta (milk, rice). Vai no artefato como campo `common: true`, então muda a versão da carga (ADR-0074, aplicação idempotente). Custo: curar a lista uma vez (proposta inicial gerada por script e revisada pelo responsável numa rodada).

### D. C + nomes e sinônimos em pt-BR e en-US
Coluna `aliases` no índice: nome em pt-BR ("Ovo inteiro cru", "Azeite de oliva") e sinônimos em inglês ("olive oil" → "Oil, olive"). Cumpre o que o ADR-0074 já previa. A busca procura em nome, marca e aliases. Custo maior: tradução de 8 mil nomes (automática marcada + revisão, mesma pergunta do PQ-355 dos exercícios). Pode começar só pelos itens da lista curada (C).

### G. Motor de busca embarcado na Lambda (Orama ou MiniSearch)
Pedido do responsável em 2026-12-15 ("algo mais elaborado como o Elasticsearch"). Um motor de busca em JavaScript, carregado na memória da Lambda, com o índice gerado no build (como o SQLite de hoje). Traz o que o Elasticsearch daria para este caso (pontuação BM25, peso por campo, prefixo, **tolerância a erro de digitação**, reforço por documento) sem servidor nem custo fixo. Avaliados com o artefato real (8.157 itens), Node 22, MiniSearch 7.2.0 e Orama 3.1.18, os dois com o mesmo documento (`name`, `head` = dois primeiros trechos do nome, com peso 3):

| | MiniSearch | Orama |
|---|---|---|
| Índice serializado | 1,1 MB (0,2 MB gzip) | 5,7 MB (1,1 MB gzip) |
| Montar o índice / carregar o serializado | 74 ms / 24 ms | 217 ms / 76 ms |
| Tempo por busca | 0,23 ms | 0,51 ms |
| Erro de digitação ("buter", "chiken brest") | acha Butter e Chicken breast | acha |
| Plural ("banana" → "Bananas, raw") | com `processTerm` simples | com o stemmer inglês embutido |
| Ruído de prefixo e de tolerância | baixo (prefixo e erro valem menos que a palavra inteira, por peso configurável) | alto: "egg" → Eggnog, Eggplant; "butter" → Butterfish, Butterbur; "bread" → Breadfruit; "olive oil" → "Owl, horned" |
| Reforço por item (categoria, alimento comum) | `boostDocument` nativo | só reordenando depois da busca |
| Outros recursos | — | facetas, busca vetorial/híbrida, stemmers de vários idiomas (inclui português) |

Melhores 5 resultados do MiniSearch ajustado (peso 3 no nome-cabeça, plural, erro de digitação só em palavras com mais de 4 letras, categoria `prepared-meals` com peso 0,35, doces e snacks 0,7):

| Busca | MiniSearch ajustado |
|---|---|
| egg | Egg, whole, dried · Egg, white, dried · Egg, yolk, dried · Egg, whole, raw, fresh |
| milk | Milk, whole, 3.25% milkfat (3×) · Milk, lowfat, 1% · Milk, buttermilk |
| chicken | Chicken, ground, raw · Chicken, roasting, giblets, raw · … |
| banana | Bananas, raw · Bananas, overripe, raw · Pepper, banana, raw · … |
| peanut butter | Peanut butter, creamy (2×) · Peanut butter, smooth, reduced fat · … |
| chiken brest | Chicken, breast, boneless, skinless, raw · … |
| butter, olive oil | bons **sem** o bônus de "forma básica" (Butter, salted; Oil, olive); com ele, "butter" sobe Peanut butter — por isso o bônus forte vem só da lista curada (C) |
| rice | Flour, rice · Rice, white, puffed · … (ainda ruim sem a lista curada) |

**Leitura:** o MiniSearch ganhou em qualidade, tamanho e tempo; o Orama traz recursos que não usamos hoje e mais ruído de prefixo nesta base. Nenhum dos dois resolve sozinho "rice" (falta saber qual é o arroz comum): a lista curada (C) continua necessária. Para o catálogo grande (Branded Foods, Open Food Facts, centenas de milhares de itens), o índice em memória cresce na mesma proporção (estimativa: dezenas de MB) e precisa ser medido antes contra a memória da Lambda; se não couber, aí sim se reavalia E.

### E. Serviço gerenciado de busca (OpenSearch, Algolia, Typesense Cloud)
Relevância pronta, tolerância a erro de digitação. **Descartada:** custo fixo (ADR-0005, ADR-0074) e dado saindo da AWS (Algolia). Fica como reavaliação se o catálogo crescer com Branded Foods e Open Food Facts e a heurística não aguentar.

### F. Aprender com o uso (mais escolhidos pela família e por todos)
Os alimentos que a família mais lança aparecem primeiro; depois, popularidade agregada. Bom complemento, mas depende de dados de uso que ainda não existem em volume e de cuidado com privacidade (`RNF-PRIV-004`). Fica no backlog.

## Decisão

Escolha do responsável em 2026-12-15: **G + D**.

1. **G, MiniSearch embarcado.** O índice MiniSearch substitui o SQLite/FTS5 no bundle de consulta do `servico-alimentacao`, gerado no build como hoje, com as regras de B (peso do nome-cabeça, palavra inteira antes de prefixo e de erro de digitação, plural, erro de digitação só em palavras com mais de 4 letras, `prepared-meals`, doces e snacks rebaixados). O contrato da API não muda: a resposta continua paginada, só muda a ordem e passa a tolerar erro de digitação.
2. **D, nomes em pt-BR.** Cada item do catálogo base ganha o nome em pt-BR, gerado pelo gerador da carga e gravado no artefato (nova versão, ADR-0074). O índice procura nos nomes en-US e pt-BR, de modo que "ovo" ache "Egg" e "azeite" ache "Oil, olive", com o mesmo peso de nome-cabeça. A forma de gerar a tradução é decidida à parte (cartão na thread, 2026-12-15) e registrada aqui: **tradução automática** (responsável, 2026-12-18, `DEC-346`), pelo mesmo caminho dos exercícios (PQ-355): Translation da Apple no aparelho (`exercicios/traduzir.swift`), cache determinístico em `codigo/ferramentas-de-carga/alimentos/traducoes.pt-BR.json`, item marcado `translation: machine` e revisão posterior por amostra. O nome é traduzido inteiro (as vírgulas do USDA dão contexto; traduzido por partes, "Beef, ground" virava "carne bovina, chão"). No artefato, o item ganha `names: {"pt-BR": …}`; `name` continua o do USDA (en-US). `SearchFoods` e `GetFood` aceitam `locale` (como `GetExercise`): em pt-BR a busca procura primeiro no nome traduzido, com o nome em inglês como sinônimo (peso 0,5), e responde com o nome traduzido; em en-US ou sem `locale`, como antes.
3. **Papinhas, fast food e restaurante descem na lista, não somem** (proposta mantida; o responsável pode mudar).
4. **C (lista curada) e F (uso da família) vão ao backlog** (`BL-ALI-BUSCA-01`, `BL-ALI-BUSCA-02`; o trabalho de G + D é o `BL-ALI-BUSCA-00`). Sem C, buscas como "rice" continuam com o item comum fora dos primeiros; reavaliar depois de D em uso.
5. **A mesma pontuação vale para os alimentos da família** dentro do bloco deles (a família continua primeiro, `RN-ALI-ALIMENTO-007`).
6. **Requisito:** acrescentar ao `RN-ALI-ALIMENTO-007` a ordem por relevância e a tolerância a erro de digitação, e ao catálogo o nome pt-BR, com aprovação na revisão do módulo 02.

## Testes

- **Buscas de referência** (`query-side/tests/busca-relevancia.test.ts`), contra o artefato real: para cada busca, o item esperado entre os 3 primeiros e nenhum item de `Baby Foods`/`Restaurant Foods` entre os 5 primeiros quando houver alternativa básica. Começa com: egg, butter, olive oil, banana, peanut butter, chicken, bread, oats; com C, também milk e rice.
- Testes de unidade das regras (cabeça, plural, prefixo, categoria) com itens sintéticos, como os de `rf-ali-alimento-017.test.ts`.
- Medir o tempo da busca mais ampla (ex.: "ch") antes e depois, contra `RNF-DESEMP-*`.

## Consequências

- **Positivas:** o item que a pessoa procura aparece no topo na maioria das buscas; nenhum custo novo; a ordem fica testada e não regride sem o teste falhar.
- **Negativas:** pesos heurísticos precisam de ajuste quando o catálogo crescer (Branded, Open Food Facts); a lista curada (C) é manutenção manual; o artefato ganha campos (`sourceGroup`, `common`) e uma versão nova.

## Status

Proposto em 2026-12-15; opção G acrescentada no mesmo dia, a pedido do responsável. Aprovado em 2026-12-15 com G + D.
