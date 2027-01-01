---
id: HU-ALI-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-26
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
  Então o app mostra "Nenhuma receita ainda" e o botão "Criar receita" (adultos)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lista com filtro | ali | — | and, ios, web | and, ios, web |
| C02 Busca por nome | — | — | and, ios, web | and, ios, web |
| C03 Catálogo vazio | — | — | and, ios, web | and, ios, web |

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
| C01 Detalhe | ali | — | and, ios, web | and, ios, web |
| C02 Dependente com conta vinculada | ali | — | and, ios, web | and, ios, web |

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
| C01 Receita válida | ali | — | — | and, ios, web |
| C02 Sem ingredientes | ali | — | — | and, ios, web |
| C03 Sem refeição marcada | ali | — | — | and, ios, web |
| C04 Receita em mais de uma refeição | — | — | — | and, ios, web |
| C05 Ingrediente inexistente | — | — | — | and, ios, web |
| C06 Sem permissão | ali | — | — | and, ios, web |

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
| C01 Alterar ingrediente | ali | — | — | and, ios, web |
| C02 Cardápios existentes | — | — | — | and, ios, web |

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
| C01 Exclusão confirmada | ali | — | — | and, ios, web |
| C02 Receita em cardápio vigente | ali | — | and, ios, web | and, ios, web |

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
| C01 Ingrediente em colher de sopa | ali | — | and, ios, web | and, ios, web |
| C02 Medida que o alimento não tem | — | — | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-009 — Valores por ingrediente e nutrientes por porção

**Como** membro, **quero** ver quanto cada ingrediente pesa nas calorias da receita, **para** saber o que mudar para deixá-la mais leve.

- Origem: referência Lifesum ("Meal content (per serving)" com kcal e macros de cada ingrediente; "Nutritional information (per serving)"); (decidido em 2026-12-12, ALI-P-27). Regras: `RN-ALI-RECEITA-004`, `-010`; `RN-ALI-ALIMENTO-016`.

```gherkin
Cenário: Conteúdo por porção
  Dado a receita "Strogonoff leve de frango" com 4 porções
  Quando "Marina" abre a receita
  Então vê, para cada ingrediente, a quantidade por porção, as kcal e os gramas de carboidrato, proteína e gordura
  E vê a distribuição das calorias por macro da porção

Cenário: Nutrientes por porção
  Quando "Marina" abre "Informação nutricional"
  Então vê a soma dos nutrientes dos ingredientes por porção, marcada como parcial se algum ingrediente não informa o nutriente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo por porção | ali | — | and, ios, web | and, ios, web |
| C02 Nutrientes por porção | ali | — | and, ios, web | and, ios, web |

### RF-ALI-RECEITA-010 — Ver as receitas do app e adicionar à família

**Como** membro adulto, **quero** escolher receitas prontas do app e trazê-las para a família, **para** montar o cardápio sem cadastrar tudo do zero.

- Origem: feedback CAR-04 da primeira rodada de feedbacks (catálogo base de receitas, `BL-ALI-CARGA-02`); só ingredientes e quantidades (DEC-521). Regras: `RN-ALI-RECEITA-011`, `RN-ALI-RECEITA-012`. Tela: `Receitas` (estados `catalogoBase` e `detalheBase`). O passo de receitas do guia do cardápio abre Receitas, onde o filtro "Do app" fica à mão (`RF-ALI-CARDAPIO-013`).

```gherkin
Cenário: Ver as receitas do app
  Quando "Guilherme" abre Receitas e toca em "Do app"
  Então vê as receitas do app com rendimento, calorias por porção, refeições e macros
  E, com o filtro "Café da manhã", só as do app que servem no café da manhã

Cenário: Ver uma receita do app
  Quando "Guilherme" abre "Feijão caseiro" do app
  Então vê os ingredientes com as quantidades e os valores por porção
  E não vê modo de preparo nem endereço de outro site
  E não pode editar a receita

Cenário: Adicionar à família
  Quando "Guilherme" toca em "Adicionar à família" em "Feijão caseiro"
  Então "Feijão caseiro" passa a ser uma receita da família, que o cardápio pode usar
  E a receita do app mostra "Na família"

Cenário: A cópia é da família
  Dado que a família adicionou "Feijão caseiro"
  Quando "Marina" muda a quantidade de feijão na receita da família
  Então a receita do app continua como era

Cenário: Receita do app fora do cardápio
  Dado que a família não adicionou nenhuma receita do app
  Quando a família gera o cardápio
  Então o cardápio usa só as receitas da família (RN-ALI-CARDAPIO-006)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver as receitas do app | ali | — | and, ios, web | and, ios, web |
| C02 Ver uma receita do app | — | — | and, ios, web | and, ios, web |
| C03 Adicionar à família | ali | — | — | and, ios, web |
| C04 A cópia é da família | ali | — | — | — |
| C05 Receita do app fora do cardápio | ali | — | — | — |

### RF-ALI-RECEITA-011 — Gerar o catálogo base de receitas e aplicá-lo no deploy

**Como** equipe do produto, **quero** gerar o catálogo base de receitas a partir da planilha do responsável e aplicá-lo pelo deploy, **para** as famílias terem receitas prontas desde a primeira versão.

- Origem: feedback CAR-04 (`BL-ALI-CARGA-02`); planilha "Catálogo e Planejamento Mensal PF", só nome, rendimento e ingredientes com quantidade, link interno (DEC-521); carga pelo deploy como a de alimentos (ADR-0074). Regras: `RN-ALI-RECEITA-013`, `RN-ALI-RECEITA-011`.

```gherkin
Cenário: Gerar o artefato
  Dado a planilha do responsável e o catálogo base de alimentos já carregado
  Quando a equipe roda o script de carga de receitas
  Então o artefato "catalogo-base-de-receitas" é gerado com nome, rendimento, refeições e ingredientes ligados a alimentos do catálogo base
  E nenhuma receita traz modo de preparo, tempo ou marca

Cenário: Ingrediente sem par
  Dado que "Requeijão" não casa com nenhum alimento do catálogo base
  Quando o artefato é gerado
  Então as receitas com "Requeijão" ficam na lista para revisão e não entram no artefato

Cenário: Refeições pela planilha
  Dado que "Cuscuz de milho com manteiga" aparece no café da manhã do planejamento
  Quando o artefato é gerado
  Então a receita vale para o café da manhã

Cenário: Carga aplicada no deploy
  Dado o artefato gerado e conferido
  Quando o deploy do serviço de alimentação roda (dev no merge; prod com a aprovação do responsável)
  Então as receitas do app aparecem em Receitas no filtro "Do app"
  E rodar o deploy de novo com a mesma versão não grava nada

Cenário: Versão nova sem uma receita
  Dado que uma receita do app saiu da versão nova do artefato
  Quando o deploy aplica a versão nova
  Então a receita sai do filtro "Do app", sem ser apagada
  E as cópias que as famílias já adicionaram continuam como estão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Gerar o artefato | ali | — | — | — |
| C02 Ingrediente sem par | ali | — | — | — |
| C03 Refeições pela planilha | ali | — | — | — |
| C04 Carga aplicada no deploy | ali | — | — | — |
| C05 Versão nova sem uma receita | ali | — | — | — |

### RF-ALI-RECEITA-012 — Marcar um ingrediente como flexível

**Como** membro adulto, **quero** dizer quais ingredientes de uma receita podem mudar de quantidade, **para** que o cardápio ajuste o prato à meta de cada pessoa sem descaracterizar a receita.

- Origem: feedback ALI-09 (pedido do responsável em 2026-12-22): "eu possa dizer que o arroz e a carne moída daquela receita podem ser ajustados de acordo com os macros da meta". Regras: `RN-ALI-RECEITA-014`, `RN-ALI-RECEITA-006`. Tela: `Receitas` (estados `ingrediente`, `ingredienteFlexivel` e `detalheFlexivel`). O ajuste no cardápio é o `RF-ALI-CARDAPIO-014`.

```gherkin
Cenário: Marcar como flexível
  Dado que "Marina" edita "Frango ao curry com arroz"
  Quando abre o ingrediente "Arroz branco cru", marca "Quantidade flexível" e salva a receita
  Então o arroz aparece com o selo "Flexível" na receita
  E as calorias e os macros por porção da receita continuam os mesmos

Cenário: Ingrediente novo vem fixo
  Quando "Marina" adiciona "Leite de coco" à receita
  Então "Quantidade flexível" vem desmarcada

Cenário: Desmarcar
  Dado que "Arroz branco cru" é flexível na receita
  Quando "Marina" desmarca "Quantidade flexível" e salva a receita
  Então o selo some e os próximos cardápios usam a quantidade da receita

Cenário: Ingrediente sem calorias
  Quando "Marina" abre o ingrediente "Sal"
  Então "Quantidade flexível" não aparece

Cenário: Cardápio que já existe
  Dado que a receita está no cardápio desta semana
  Quando "Marina" marca o arroz como flexível e salva a receita
  Então o cardápio desta semana não muda até ser gerado de novo (RN-ALI-RECEITA-006)

Cenário: Receita trazida do app
  Quando "Guilherme" adiciona à família a receita do app "Feijão caseiro"
  Então nenhum ingrediente da cópia vem marcado como flexível
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar como flexível | ali | — | and, ios, web | and, ios, web |
| C02 Ingrediente novo vem fixo | ali | — | and, ios, web | and, ios, web |
| C03 Desmarcar | ali | — | — | and, ios, web |
| C04 Ingrediente sem calorias | ali | — | — | and, ios, web |
| C05 Cardápio que já existe | ali | — | — | and, ios, web |
| C06 Receita trazida do app | ali | — | — | — |

### RF-ALI-RECEITA-013 — Escolher o ingrediente pelo código de barras

**Como** membro adulto, **quero** achar o ingrediente pelo código de barras da embalagem, **para** montar a receita com o produto que tenho em mãos, sem digitar o nome dele.

- Origem: pedido do responsável em 2026-12-26, com a tela do Android: "Tanto na receita quanto no criar alimento por ingredientes adicione a busca por código de barras para buscar o ingrediente". Completa o `RF-ALI-RECEITA-003` e o fluxo `FL-ALI-RECEITA-02`, que já previa a busca "nome ou código de barras". Regras: `RN-ALI-ALIMENTO-024`, `RN-ALI-ALIMENTO-006`, `RN-ALI-ALIMENTO-008`. Tela: `Receitas` (estados `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente` e `ingrediente`).

```gherkin
Cenário: Produto encontrado pela câmera
  Dado que "Marina" está montando uma receita nova e tocou em "Adicionar ingrediente"
  Quando toca em "Código de barras" e aponta a câmera para o código de "Leite de coco"
  Então o app abre a quantidade do ingrediente, com "Leite de coco" escolhido
  E, ao tocar em "Adicionar", ele entra nos ingredientes com a quantidade informada

Cenário: Código digitado
  Dado que "Marina" está em "Escolha o ingrediente"
  Quando informa o número do código em "Digitar o código" e toca em "Buscar"
  Então o resultado é o mesmo da leitura pela câmera

Cenário: Código não encontrado
  Dado que o código 7891000100103 não existe nos catálogos
  Quando "Marina" o lê ou digita em "Escolha o ingrediente"
  Então o app mostra "Não encontramos o código 7891000100103" e oferece "Cadastrar com este código" e "Buscar pelo nome"
  E, depois de cadastrar o produto, ela volta à quantidade do ingrediente, com o produto novo escolhido
  E o que já tinha preenchido continua lá

Cenário: Produto que já está na receita
  Dado que a receita já tem "Leite de coco"
  Quando "Marina" lê o código do "Leite de coco"
  Então o app avisa que o ingrediente já está na receita, como na busca pelo nome
  E o ingrediente não entra duas vezes (RN-ALI-RECEITA-003)

Cenário: Desistir do código
  Dado que "Marina" abriu o leitor ou "Digitar o código" a partir de "Escolha o ingrediente"
  Quando toca em "Voltar" ou em "Buscar pelo nome"
  Então volta a "Escolha o ingrediente"
  E nada do que já tinha preenchido se perde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Produto encontrado pela câmera | — | — | and, ios | — | câmera fora do E2E; o código digitado (C02) cobre a busca |
| C02 Código digitado | — | web | and, ios, web | and, ios, web | no web só se digita o código (ADR-0048, DEC-741) |
| C03 Código não encontrado | — | web | and, ios, web | and, ios, web | — |
| C04 Produto que já está na receita | — | and, ios, web | — | — | — |
| C05 Desistir do código | — | and, ios, web | — | and, ios, web | — |
