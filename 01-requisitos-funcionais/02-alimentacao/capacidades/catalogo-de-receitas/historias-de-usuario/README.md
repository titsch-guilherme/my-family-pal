---
id: HU-ALI-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
---

# historias-de-usuario — catalogo-de-receitas

### RF-ALI-RECEITA-001 — Listar e buscar receitas da família

**Como** membro, **quero** ver as receitas da família e filtrá-las por refeição ou nome, **para** achar o que cozinhar.

- Origem: protótipo `Receitas.dc.html` (campo "Buscar receita", chips Todas / Café da manhã / Almoço e jantar / Lanches). Regras: `RN-ALI-RECEITA-008`. Fluxo: `FL-ALI-RECEITA-01`.

```gherkin
Cenário: Lista com filtro
  Dado que a família tem 6 receitas, 2 de "Café da manhã"
  Quando o usuário toca no chip "Café da manhã"
  Então vê só as 2 receitas, cada uma com as refeições em que se aplica, tempo, porções e "420 kcal · P 28 g · C 32 g · G 20 g" por porção

Cenário: Busca por nome
  Quando o usuário digita "frango"
  Então a lista mostra as receitas cujo nome contém "frango", sem diferenciar acentos e maiúsculas

Cenário: Catálogo vazio
  Dado que a família não tem receitas
  Então o app mostra "Nenhuma receita ainda" e o botão "Nova receita" (adultos)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista com filtro | ali | and, ios, web | and, ios, web | and, ios, web |
| C02 Busca por nome | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Catálogo vazio | — | and, ios, web | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-002 — Ver receita

**Como** membro, **quero** abrir uma receita e ver ingredientes, modo de preparo e macros, **para** cozinhá-la.

- Origem: protótipo `Receitas.dc.html`. Regras: `RN-ALI-RECEITA-002`, `-004`.

```gherkin
Cenário: Detalhe
  Dado que o usuário abre "Frango grelhado, arroz e feijão"
  Então vê as refeições em que se aplica, tempo de preparo, porções, a lista de ingredientes com quantidades e o modo de preparo
  E vê calorias e macros por porção (RF-ALI-RECEITA-006)

Cenário: Dependente com conta vinculada
  Então ele vê a receita, sem as ações de editar e excluir (decidido em 2026-12-07, PQ-026)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhe | ali | and, ios, web | and, ios, web | and, ios, web |
| C02 Dependente com conta vinculada | ali | and, ios, web | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-003 — Criar receita

**Como** membro adulto, **quero** cadastrar uma receita da família, **para** que ela entre no planejamento do cardápio.

- Origem: pedido (iteração 1: "cadastro de receitas"), protótipo `Receitas.dc.html` ("Nova receita"). Regras: `RN-ALI-RECEITA-001` a `-004`, `-007`. Fluxo: `FL-ALI-RECEITA-02`.

```gherkin
Cenário: Receita válida
  Dado que o usuário preencheu nome "Panqueca de banana e aveia", tempo 20 min, 3 porções
  E marcou as refeições "Café da manhã" e "Lanches"
  E adicionou ingredientes escolhidos nos catálogos (ex.: "Banana", 240 g)
  Quando toca em "Salvar"
  Então a receita é criada no catálogo da família
  E calorias e macros por porção são calculados e exibidos

Cenário: Sem ingredientes
  Quando o usuário tenta salvar sem nenhum ingrediente
  Então o app recusa e pede ao menos um ingrediente

Cenário: Sem refeição marcada
  Quando o usuário tenta salvar sem marcar nenhuma refeição
  Então o app pede "Marque ao menos uma refeição" (RN-ALI-RECEITA-002)

Cenário: Receita em mais de uma refeição
  Dado que "Frango ao curry com arroz" se aplica a "Almoço e jantar"
  E "Panqueca de banana e aveia" se aplica a "Café da manhã" e "Lanches"
  Quando o cardápio é gerado
  Então a panqueca pode entrar no café da manhã, no lanche da tarde ou no lanche da noite, e o curry só no almoço e no jantar (RN-ALI-CARDAPIO-003)

Cenário: Ingrediente inexistente
  Dado que o ingrediente desejado não está nos catálogos
  Quando o usuário busca e não encontra
  Então o app oferece "Cadastrar alimento" sem perder a receita em edição (RF-ALI-ALIMENTO-005)

Cenário: Sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então "Nova receita" não é oferecido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Receita válida | ali | and, ios, web | — | and, ios, web |
| C02 Sem ingredientes | ali | and, ios, web | — | and, ios, web |
| C03 Sem refeição marcada | ali | and, ios, web | — | and, ios, web |
| C04 Receita em mais de uma refeição | — | and, ios, web | — | and, ios, web |
| C05 Ingrediente inexistente | — | and, ios, web | — | and, ios, web |
| C06 Sem permissão | ali | and, ios, web | — | and, ios, web |

### RF-ALI-RECEITA-004 — Editar receita

**Como** membro adulto, **quero** alterar uma receita, **para** corrigi-la ou adaptá-la.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-10). Regras: `RN-ALI-RECEITA-006`. Fluxo: `FL-ALI-RECEITA-03`.

```gherkin
Cenário: Alterar ingrediente
  Dado que a receita "Strogonoff leve de carne" está salva
  Quando o usuário troca a quantidade de creme de leite de 100 g para 60 g e salva
  Então os macros por porção são recalculados

Cenário: Cardápios existentes
  Dado que a receita está no cardápio da semana
  Quando o usuário a edita
  Então o cardápio existente mantém os valores de quando a receita foi colocada nele (RN-ALI-RECEITA-006)
  E o app informa que o cardápio pode ser regenerado para usar a versão nova
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Alterar ingrediente | ali | and, ios, web | — | and, ios, web |
| C02 Cardápios existentes | — | and, ios, web | — | and, ios, web |

### RF-ALI-RECEITA-005 — Excluir receita

**Como** membro adulto, **quero** excluir uma receita que a família não faz mais, **para** que ela não seja planejada.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-10). Regras: `RN-ALI-RECEITA-006`. Fluxo: `FL-ALI-RECEITA-03`.

```gherkin
Cenário: Exclusão confirmada
  Quando o usuário escolhe "Excluir" e confirma
  Então a receita deixa o catálogo e não é mais usada em novas gerações do cardápio

Cenário: Receita em cardápio vigente
  Dado que a receita aparece no cardápio da semana
  Quando o usuário a exclui
  Então o aviso de confirmação cita as semanas em que ela aparece
  E o cardápio já planejado continua mostrando a receita com os valores guardados
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Exclusão confirmada | ali | and, ios, web | — | and, ios, web |
| C02 Receita em cardápio vigente | ali | and, ios, web | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-006 — Macros calculados da receita

**Como** membro, **quero** que calorias e macros da receita sejam calculados dos ingredientes, **para** não digitá-los nem errar.

- Origem: pedido (iteração 1), protótipo `Receitas.dc.html`. Regras: `RN-ALI-RECEITA-004`, `-005`.

```gherkin
Cenário: Cálculo
  Dado uma receita de 4 porções com 400 g de um alimento de 100 kcal por 100 g
  Então a receita tem 100 kcal por porção vindas desse ingrediente

Cenário: Sem digitação manual
  Então o app não oferece campo para digitar os macros da receita
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cálculo | ali | — | — | — |
| C02 Sem digitação manual | ali | — | — | — |

### RF-ALI-RECEITA-008 — Ingrediente numa medida do alimento

**Como** membro adulto, **quero** informar "meia colher de sopa de molho inglês", **para** montar a receita como ela é escrita.

- Origem: referência Lifesum (ingredientes como "0.5 tablespoon (15 ml)", "0.25 medium (114 g)", "2 standard serving (120 g)"); artefato `_artefatos/catalogo-de-medidas-de-porcao`; (decidido em 2026-12-12, ALI-P-28). Regras: `RN-ALI-RECEITA-003`; `RN-ALI-ALIMENTO-013`.

```gherkin
Cenário: Ingrediente em colher de sopa
  Quando "Marina" adiciona "Molho inglês" com 0,5 "colher de sopa"
  Então o ingrediente aparece como "0,5 colher de sopa (7,5 mL)"
  E os macros da receita usam 7,5 mL

Cenário: Medida que o alimento não tem
  Dado um alimento sólido sem densidade informada
  Então "colher de sopa" não aparece entre as medidas desse ingrediente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ingrediente em colher de sopa | ali | and, ios, web | and, ios, web | and, ios, web |
| C02 Medida que o alimento não tem | — | and, ios, web | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-009 — Valores por ingrediente e nutrientes por porção

**Como** membro, **quero** ver quanto cada ingrediente pesa nas calorias da receita, **para** saber o que mudar para deixá-la mais leve.

- Origem: referência Lifesum ("Meal content (per serving)" com kcal e macros de cada ingrediente; "Nutritional information (per serving)"); (decidido em 2026-12-12, ALI-P-27). Regras: `RN-ALI-RECEITA-004`, `-010`; `RN-ALI-ALIMENTO-016`.

```gherkin
Cenário: Conteúdo por porção
  Dado a receita "Strogonoff leve de frango" com 4 porções
  Quando "Marina" abre a receita
  Então vê, para cada ingrediente, a quantidade por porção, as kcal e os gramas de carboidrato, proteína, gordura e fibras
  E vê a distribuição das calorias por macro da porção

Cenário: Nutrientes por porção
  Quando "Marina" abre "Informação nutricional"
  Então vê a soma dos nutrientes dos ingredientes por porção, marcada como parcial se algum ingrediente não informa o nutriente

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo por porção | ali | and, ios, web | and, ios, web | and, ios, web |
| C02 Nutrientes por porção | ali | and, ios, web | and, ios, web | and, ios, web |

