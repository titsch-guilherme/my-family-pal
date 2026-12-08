---
id: HU-ALI-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-07
---

# historias-de-usuario — catalogo-de-receitas

### RF-ALI-RECEITA-001 — Listar e buscar receitas da família

**Como** membro, **quero** ver as receitas da família e filtrá-las por categoria ou nome, **para** achar o que cozinhar.

- Origem: protótipo `Receitas.dc.html` (campo "Buscar receita", chips Todas / Café da manhã / Almoço e jantar / Lanche). Regras: `RN-ALI-RECEITA-008`. Fluxo: `FL-ALI-RECEITA-01`.

```gherkin
Cenário: Lista com filtro
  Dado que a família tem 6 receitas, 2 de "Café da manhã"
  Quando o usuário toca no chip "Café da manhã"
  Então vê só as 2 receitas, cada uma com categoria, tempo, porções e "420 kcal · P 28 g · C 32 g · G 20 g" por porção

Cenário: Busca por nome
  Quando o usuário digita "frango"
  Então a lista mostra as receitas cujo nome contém "frango", sem diferenciar acentos e maiúsculas

Cenário: Catálogo vazio
  Dado que a família não tem receitas
  Então o app mostra "Nenhuma receita ainda" e o botão "Nova receita" (adultos)
```

### RF-ALI-RECEITA-002 — Ver receita

**Como** membro, **quero** abrir uma receita e ver ingredientes, modo de preparo e macros, **para** cozinhá-la.

- Origem: protótipo `Receitas.dc.html`. Regras: `RN-ALI-RECEITA-002`, `-004`.

```gherkin
Cenário: Detalhe
  Dado que o usuário abre "Frango grelhado, arroz e feijão"
  Então vê categoria, tempo de preparo, porções, a lista de ingredientes com quantidades e o modo de preparo
  E vê calorias e macros por porção (RF-ALI-RECEITA-006)

Cenário: Dependente com conta vinculada
  Então ele vê a receita, sem as ações de editar e excluir (decidido em 2026-12-07, PQ-026)
```

### RF-ALI-RECEITA-003 — Criar receita

**Como** membro adulto, **quero** cadastrar uma receita da família, **para** que ela entre no planejamento do cardápio.

- Origem: pedido (iteração 1: "cadastro de receitas"), protótipo `Receitas.dc.html` ("Nova receita"). Regras: `RN-ALI-RECEITA-001` a `-004`, `-007`. Fluxo: `FL-ALI-RECEITA-02`.

```gherkin
Cenário: Receita válida
  Dado que o usuário preencheu nome "Panqueca de banana e aveia", categoria "Café da manhã", tempo 20 min, 3 porções
  E adicionou ingredientes escolhidos nos catálogos (ex.: "Banana", 240 g)
  Quando toca em "Salvar"
  Então a receita é criada no catálogo da família
  E calorias e macros por porção são calculados e exibidos

Cenário: Sem ingredientes
  Quando o usuário tenta salvar sem nenhum ingrediente
  Então o app recusa e pede ao menos um ingrediente

Cenário: Ingrediente inexistente
  Dado que o ingrediente desejado não está nos catálogos
  Quando o usuário busca e não encontra
  Então o app oferece "Cadastrar alimento" sem perder a receita em edição (RF-ALI-ALIMENTO-005)

Cenário: Sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então "Nova receita" não é oferecido
```

### RF-ALI-RECEITA-004 — Editar receita

**Como** membro adulto, **quero** alterar uma receita, **para** corrigi-la ou adaptá-la.

- Origem: derivado; [sugestão ALI-P-10]. Regras: `RN-ALI-RECEITA-006`. Fluxo: `FL-ALI-RECEITA-03`.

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

### RF-ALI-RECEITA-005 — Excluir receita

**Como** membro adulto, **quero** excluir uma receita que a família não faz mais, **para** que ela não seja planejada.

- Origem: derivado; [sugestão ALI-P-10]. Regras: `RN-ALI-RECEITA-006`. Fluxo: `FL-ALI-RECEITA-03`.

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
