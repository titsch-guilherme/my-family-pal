---
id: HU-ALI-ALIMENTO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-26
---

# historias-de-usuario — catalogo-de-alimentos

## Busca

### RF-ALI-ALIMENTO-001 — Buscar alimento por nome

**Como** membro adulto, **quero** buscar um alimento digitando o nome, **para** usá-lo em uma receita ou conferir seus valores.

- Origem: pedido (iteração 1), protótipo `Alimento.dc.html` ("Buscar pelo nome"); favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742, `DIV-321`). Regras: `RN-ALI-ALIMENTO-007`. Fluxo: `FL-ALI-ALIMENTO-03`.

```gherkin
Cenário: Busca encontra itens do catálogo base e da família
  Dado que existem "Iogurte natural integral" no catálogo base e "Iogurte grego da casa" no catálogo da família
  Quando o usuário busca por "iogurte"
  Então a lista mostra os dois, cada um com a origem ("Catálogo base" ou "Da família")
  E os itens da família aparecem antes dos do catálogo base

Cenário: Busca sem resultado
  Dado que nenhum alimento corresponde a "xyzw"
  Quando o usuário busca por "xyzw"
  Então vê "Nada encontrado para “xyzw”" e a opção "Cadastrar alimento" (RF-ALI-ALIMENTO-005)

Cenário: Busca curta demais
  Quando o usuário digita só 1 caractere
  Então a busca não é executada

Cenário: Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)
  Dado que "Iogurte natural integral" é favorito da família
  Quando ela busca por "iogurte" no Adicionar alimento do diário
  Então, em cada grupo da lista, os favoritos aparecem antes dos outros itens
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Busca encontra itens do catálogo base e da família | ali | — | and, ios, web | and, ios, web |
| C02 Busca sem resultado | — | — | and, ios, web | and, ios, web |
| C03 Busca curta demais | ali | — | — | and, ios, web |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | and, ios, web | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-002 — Buscar alimento por código de barras

**Como** membro adulto, **quero** apontar a câmera para o código de barras de uma embalagem, ou digitá-lo, **para** encontrar o alimento sem digitar nome e valores.

- Origem: pedido (iteração 1: "banco de dados de alimentos pre cadastrados com busca por codigo de barras"), protótipo `Alimento.dc.html`. Regras: `RN-ALI-ALIMENTO-006`, `RN-ALI-ALIMENTO-008`. Fluxo: `FL-ALI-ALIMENTO-01`.

```gherkin
Cenário: Produto encontrado pela câmera
  Dado que o usuário abriu a tela de adicionar alimento e concedeu acesso à câmera
  Quando ele aponta a câmera para o código 7891234567895
  Então o app mostra "Produto encontrado · código 7891234567895" com nome e valores por 100 g (RF-ALI-ALIMENTO-003)

Cenário: Código digitado
  Dado que o usuário tocou em "Digitar o código"
  Quando informa um código válido e confirma
  Então o resultado é o mesmo da leitura pela câmera

Cenário: Acesso à câmera negado
  Dado que o usuário negou o acesso à câmera
  Quando abre o leitor
  Então o app explica o motivo e oferece "Digitar o código" e "Buscar pelo nome"

Cenário: Código inválido
  Quando o usuário digita um código com letras ou fora de 8 a 14 dígitos
  Então vê a mensagem de código inválido e nada é buscado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Produto encontrado pela câmera | — | — | and, ios | — | câmera fora do E2E; o código digitado (C02) cobre a busca |
| C02 Código digitado | — | web | web | and, ios, web | no web só se digita o código (ADR-0048, DEC-741) |
| C03 Acesso à câmera negado | — | — | — | and, ios | o E2E nega a permissão da câmera no aparelho (DEC-340) |
| C04 Código inválido | ali | web | and, ios, web | and, ios, web | — |

## Consulta e catálogo da família

### RF-ALI-ALIMENTO-003 — Ver detalhes do alimento

**Como** membro, **quero** ver nome, marca, origem, valores por 100 g e porção padrão, **para** decidir se uso o alimento.

- Origem: protótipo `Alimento.dc.html` (cartão do produto: kcal, proteína, carboidrato, gordura; porção padrão). Regras: `RN-ALI-ALIMENTO-004`.

```gherkin
Cenário: Detalhes
  Dado que o usuário seleciona "Iogurte natural integral"
  Então vê "Valores por 100 g": 61 kcal, 3,5 g de proteína, 4,7 g de carboidrato, 3,3 g de gordura
  E vê a porção padrão em gramas, a origem e o código de barras, se houver

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada (decidido em 2026-12-07, PQ-026)
  Então ele pode ver os detalhes, mas não vê ações de cadastro, edição ou exclusão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhes | ali | — | and, ios, web | and, ios, web |
| C02 Dependente com conta vinculada | ali | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-004 — Adicionar alimento do catálogo base ao catálogo da família

**Como** membro adulto, **quero** adicionar um alimento do catálogo base ao catálogo da família, **para** tê-lo à mão nas receitas.

- Origem: protótipo `Alimento.dc.html` (botão "Adicionar ao catálogo da família", campo "Porção padrão (g)"); (decidido em 2026-12-12, ALI-P-13). Regras: `RN-ALI-ALIMENTO-003`. Fluxo: `FL-ALI-ALIMENTO-01`.

```gherkin
Cenário: Adicionar
  Dado que o usuário vê "Iogurte natural integral" do catálogo base
  Quando toca em "Adicionar ao catálogo da família"
  Então existe um alimento da família com os valores e a porção padrão copiados do base
  E o item passa a aparecer como "Da família" nas buscas

Cenário: Já adicionado
  Dado que o alimento já foi adicionado ao catálogo da família
  Então a ação não é oferecida e o app mostra "Já está no catálogo da família"

Cenário: Porção inválida
  Dado que "Iogurte natural integral" já é da família
  Quando o usuário adiciona a ele uma medida com quantidade zero ou negativa
  Então o app recusa e pede um valor maior que 0
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adicionar | — | — | and, ios, web | and, ios, web |
| C02 Já adicionado | — | — | and, ios, web | and, ios, web |
| C03 Porção inválida | ali | — | — | and, ios, web |

## Alimentos próprios

### RF-ALI-ALIMENTO-005 — Cadastrar alimento próprio

**Como** membro adulto, **quero** cadastrar um alimento que não existe no catálogo base, **para** usá-lo nas receitas da família.

- Origem: pedido (iteração 1: "cadastro de alimentos"). Regras: `RN-ALI-ALIMENTO-002`, `-004`, `-005`. Fluxo: `FL-ALI-ALIMENTO-02`.

```gherkin
Cenário: Cadastro válido
  Quando o usuário informa nome "Pão da padaria da esquina", proteína 8 g, carboidrato 50 g, gordura 3 g (por 100 g) e porção padrão 50 g
  Então o alimento é criado no catálogo da família
  E as calorias são calculadas a partir dos macros, pois não foram informadas

Cenário: Dados obrigatórios ausentes
  Quando o usuário deixa o nome ou um dos macros em branco
  Então o app mostra o campo com erro e não salva

Cenário: Valores impossíveis
  Quando proteína, carboidrato e gordura somam mais de 100 g por 100 g
  Então o app recusa e explica o limite
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cadastro válido | ali | — | — | and, ios, web |
| C02 Dados obrigatórios ausentes | ali | — | and, ios, web | and, ios, web |
| C03 Valores impossíveis | ali | — | — | and, ios, web |

### RF-ALI-ALIMENTO-006 — Editar alimento próprio

**Como** membro adulto, **quero** corrigir um alimento próprio, **para** manter os valores certos.

- Origem: derivado. Regras: `RN-ALI-ALIMENTO-009`, `RN-ALI-RECEITA-005`.

```gherkin
Cenário: Edição propaga para receitas
  Dado que o alimento "Pão da padaria" é ingrediente de duas receitas
  Quando o usuário altera a gordura de 3 g para 4 g
  Então os macros das duas receitas são recalculados
  E cardápios já gerados não mudam (RN-ALI-RECEITA-006)

Cenário: Item do catálogo base
  Quando o usuário tenta editar um alimento do catálogo base
  Então a edição não é oferecida (RF-ALI-ALIMENTO-009)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Edição propaga para receitas | ali | — | — | and, ios, web |
| C02 Item do catálogo base | — | — | — | and, ios, web |

### RF-ALI-ALIMENTO-007 — Excluir alimento próprio

**Como** membro adulto, **quero** excluir um alimento próprio que não uso mais, **para** manter o catálogo limpo.

- Origem: derivado. Regras: `RN-ALI-ALIMENTO-010`.

```gherkin
Cenário: Exclusão de alimento sem uso
  Dado que o alimento não é ingrediente de nenhuma receita
  Quando o usuário confirma a exclusão
  Então o alimento é removido do catálogo da família

Cenário: Alimento em uso
  Dado que o alimento é ingrediente da receita "Panqueca de banana e aveia"
  Quando o usuário tenta excluí-lo
  Então o app recusa e lista as receitas que o usam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Exclusão de alimento sem uso | ali | — | — | and, ios, web |
| C02 Alimento em uso | ali | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-008 — Código de barras não encontrado

**Como** membro adulto, **quero** cadastrar o produto quando o código não é encontrado, **para** não perder a leitura que acabei de fazer.

- Origem: derivado de RF-ALI-ALIMENTO-002; [sugestão ALI-P-12] para sugerir ao catálogo base. Regras: `RN-ALI-ALIMENTO-006`, `-008`. Fluxo: `FL-ALI-ALIMENTO-02`.

```gherkin
Cenário: Código desconhecido
  Dado que o código 7890000000017 não existe nos catálogos
  Quando o usuário o lê ou digita
  Então o app mostra "Não encontramos o código 7890000000017" e oferece "Cadastrar com este código"
  E o formulário de RF-ALI-ALIMENTO-005 abre com o código preenchido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Código desconhecido | — | web | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-009 — Catálogo base somente leitura para a família

**Como** equipe do produto, **quero** que as famílias só leiam o catálogo base, **para** garantir uma fonte confiável e única.

- Origem: derivado (curadoria no backoffice); (decidido em 2026-12-12, ALI-P-13). Regras: `RN-ALI-ALIMENTO-001`.

```gherkin
Cenário: Tentativa de alterar item do base
  Dado que um membro adulto tem um item do catálogo base aberto
  Então não há ações de editar ou excluir
  E uma chamada direta ao serviço para alterá-lo é recusada

Cenário: Item desativado no catálogo base
  Dado que um operador desativou um alimento do base
  Quando o usuário busca por ele
  Então ele não aparece, mas continua válido onde já foi usado (RN-ALI-ALIMENTO-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tentativa de alterar item do base | ali | — | — | — |
| C02 Item desativado no catálogo base | ali | — | — | — |

### RF-ALI-ALIMENTO-010 — Medidas do alimento ("Quanto?")

**Como** membro, **quero** usar a medida que conheço (fatia, colher de sopa, unidade), **para** não ter que pesar o que vou usar ou comer.

- Origem: referência Lifesum (seletor "How much?" com a porção do produto e "Gram"; ingredientes em "0.5 Tablespoon (15 ml)", "0.25 medium (114 g)", "standard serving"); artefato `_artefatos/catalogo-de-medidas-de-porcao`; (decidido em 2026-12-12, ALI-P-28). Muda a sugestão `ALI-P-09` (medidas caseiras fora). Regras: `RN-ALI-ALIMENTO-013`.

```gherkin
Cenário: Escolher a medida
  Dado o alimento "Pão italiano" com as medidas "fatia (32 g)" e "gramas"
  Quando "Marina" toca em "Quanto?"
  Então vê as duas medidas, com a porção padrão do alimento marcada
  E, ao escolher "fatia" com quantidade 2, o app calcula 64 g

Cenário: Medida de volume do catálogo
  Dado o alimento líquido "Molho de tomate" com 1,05 g por mL
  Quando "Marina" escolhe "colher de sopa (15 mL)" com quantidade 2
  Então o app usa 30 mL para o cálculo

Cenário: Adicionar uma medida a um alimento da família
  Quando "Marina" edita "Pão da padaria" e adiciona a medida "fatia" com 40 g
  Então "fatia (40 g)" passa a aparecer em "Quanto?" para esse alimento
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Escolher a medida | ali | — | and, ios, web | and, ios, web |
| C02 Medida de volume do catálogo | ali | — | — | and, ios, web |
| C03 Adicionar uma medida a um alimento da família | — | — | — | and, ios, web |

### RF-ALI-ALIMENTO-011 — Alimento líquido em mililitros

**Como** membro adulto, **quero** cadastrar uma bebida em mililitros, **para** usar a medida do rótulo.

- Origem: referência Lifesum (conteúdo por porção em "grams (g)" ou "milliliter (ml)"). Regras: `RN-ALI-ALIMENTO-004`, `-011`, `-013`.

```gherkin
Cenário: Cadastrar em mL
  Quando "Marina" cadastra "Suco de laranja integral" com conteúdo em mililitros e porção de 200 mL
  Então os valores do alimento ficam por 100 mL
  E as medidas oferecidas são de volume (mL, xícara, colher)

Cenário: Unidade imperial
  Dado que o app está configurado com oz e fl oz
  Então a porção aparece como "6,8 fl oz" (RN-ALI-ALIMENTO-011)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cadastrar em mL | ali | — | — | and, ios, web |
| C02 Unidade imperial | — | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-012 — Categoria do alimento

**Como** membro adulto, **quero** dar uma categoria ao alimento, **para** filtrar a busca e excluir categorias ao gerar o cardápio.

- Origem: referência Lifesum ("Category" ao criar alimento); artefato `_artefatos/catalogo-de-categorias-de-alimentos`; será usada pelos pedidos pontuais da geração (`BL-ALI-CARDAPIO-01`). Regras: `RN-ALI-ALIMENTO-015`.

```gherkin
Cenário: Escolher a categoria
  Quando "Marina" cadastra "Filé de frango" e escolhe a categoria "Aves"
  Então o alimento fica na categoria "Aves"

Cenário: Filtrar a busca
  Quando "Marina" busca "filé" com o filtro "Aves"
  Então vê só os alimentos da categoria "Aves"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Escolher a categoria | — | — | — | and, ios, web |
| C02 Filtrar a busca | ali | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-013 — Informação nutricional completa

**Como** membro, **quero** ver fibras, açúcares, gorduras saturadas e sódio do alimento, **para** escolher melhor.

- Origem: referência Lifesum ("Nutritional information": calorias; carboidrato com fibras e açúcares; proteína; gordura com saturada e insaturada; colesterol, sódio e potássio); artefato `_artefatos/catalogo-de-nutrientes`; (decidido em 2026-12-12, ALI-P-27). Muda a sugestão `ALI-P-14`. Regras: `RN-ALI-ALIMENTO-014`.

```gherkin
Cenário: Detalhe com nutrientes
  Dado o alimento "Pão italiano" com fibras 2 g e açúcares 1 g por fatia
  Quando "Marina" abre o detalhe com 1 fatia
  Então vê calorias, carboidrato com fibras e açúcares logo abaixo, proteína, gordura com saturada e insaturada, e os demais nutrientes informados

Cenário: Nutriente não informado
  Dado que o alimento não informa sódio
  Então o sódio não aparece na lista (não aparece como 0)

Cenário: Cadastrar nutrientes opcionais
  Quando "Marina" cadastra um alimento próprio
  Então pode informar os nutrientes do catálogo além dos macros, todos opcionais
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhe com nutrientes | ali | — | and, ios, web | and, ios, web |
| C02 Nutriente não informado | — | — | and, ios, web | and, ios, web |
| C03 Cadastrar nutrientes opcionais | ali | — | — | and, ios, web |

### RF-ALI-ALIMENTO-014 — Distribuição das calorias por macro

**Como** membro, **quero** ver quanto das calorias do alimento vem de carboidrato, proteína e gordura, **para** comparar alimentos rapidamente.

- Origem: referência Lifesum (anéis "81% Carbs", "12% Protein", "7% Fat" no detalhe). Regras: `RN-ALI-ALIMENTO-016`.

```gherkin
Cenário: Distribuição no detalhe
  Dado um alimento com carboidrato 26 g, proteína 4 g e gordura 1 g por porção
  Quando "Marina" abre o detalhe
  Então vê carboidrato 81%, proteína 13% e gordura 7%, com os gramas de cada um
  E os % somam 100% depois do arredondamento

Cenário: Alimento sem calorias de macros
  Dado um alimento com 0 g nos três macros
  Então o detalhe não mostra a distribuição
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Distribuição no detalhe | ali | — | and, ios, web | and, ios, web |
| C02 Alimento sem calorias de macros | ali | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-015 — Selo de alimento verificado

**Como** membro, **quero** saber quais valores foram conferidos pela equipe, **para** confiar mais neles.

- Origem: referência Lifesum ("Verified by Lifesum"); (decidido em 2026-12-12, ALI-P-32). Regras: `RN-ALI-ALIMENTO-017`.

```gherkin
Cenário: Item curado do catálogo base
  Dado um item do catálogo base marcado como verificado pelo operador
  Então o detalhe e a busca mostram o selo "Verificado"

Cenário: Alimento da família
  Dado um alimento cadastrado pela família
  Então ele não mostra o selo
  E um alimento adicionado do base e depois editado perde o selo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Item curado do catálogo base | ali | — | and, ios, web | and, ios, web |
| C02 Alimento da família | — | — | and, ios, web | and, ios, web |

### RF-ALI-ALIMENTO-016 — Cadastrar alimento com os valores de uma porção do rótulo

**Como** membro adulto, **quero** copiar os valores do rótulo como estão, por porção, **para** não fazer a conta para 100 g.

- Origem: referência Lifesum ("Create food" em três etapas: título, marca, categoria e código de barras; porção padrão ou personalizada, nome da porção, "1 Serving = … g"; depois os valores); (decidido em 2026-12-12, ALI-P-28). Regras: `RN-ALI-ALIMENTO-005`, `-013`, `-018`. Fluxo: `FL-ALI-ALIMENTO-02`.

```gherkin
Cenário: Valores por porção
  Quando "Marina" cadastra "Biscoito de aveia" com a porção "3 biscoitos" = 30 g
  E informa os valores do rótulo para a porção: 135 kcal, proteína 3 g, carboidrato 20 g, gordura 5 g
  Então o app guarda os valores por 100 g (450 kcal, proteína 10 g, carboidrato 66,7 g, gordura 16,7 g)
  E "3 biscoitos (30 g)" vira a medida padrão do alimento

Cenário: Cadastro numa página
  Quando "Marina" toca em "Cadastrar alimento"
  Então uma página só pede o nome, a forma de informar os valores (por 100 g, por porção do rótulo ou pelos ingredientes) e os valores
  E salva tudo de uma vez

Cenário: Porção personalizada sem nome
  Dado que "Marina" escolheu porção personalizada
  Quando informa a quantidade e deixa o nome da porção em branco
  Então o alimento é salvo com a quantidade informada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Valores por porção | ali | — | and, ios, web | and, ios, web |
| C02 Cadastro numa página | — | — | — | and, ios, web |
| C03 Porção personalizada sem nome | ali | — | — | and, ios, web |

### RF-ALI-ALIMENTO-017 — Gerar o catálogo inicial de alimentos e aplicá-lo no deploy

**Como** equipe do produto, **quero** gerar uma vez um artefato com o catálogo inicial de alimentos, **para** que a primeira versão do app já tenha alimentos para buscar e ler pelo código de barras, sem depender do backoffice pronto.

- Origem: (decidido em 2026-12-12, revisão r02 do módulo 02, ADR-0046): "Fazer um requisito 1-off para gerar um artefato com o catálogo inicial de alimentos na primeira implementação, a gestão posterior será no backoffice". Regras: `RN-ALI-ALIMENTO-019`, `-001`, `-017`. Revisto em 2026-12-14 (primeiro round de melhorias, `BL-ALI-CARGA-01`, ADR-0074): a carga é um artefato aplicado pelo deploy, e versões novas podem ser aplicadas enquanto o backoffice não existe.

```gherkin
Cenário: Gerar o artefato
  Dado as versões baixadas do USDA FoodData Central e do Open Food Facts
  Quando a equipe roda o script de carga inicial
  Então o artefato "catalogo-inicial-de-alimentos" é gerado com os itens em 100 g ou 100 mL
  E cada item tem nutrientes do ART-NUTRIENTES, categoria do ART-CATEGORIAS-ALIMENTOS, fonte e versão da fonte
  E nenhum item vem marcado como "Verificado"

Cenário: Open Food Facts em partição separada
  Quando o artefato é gerado
  Então os itens do Open Food Facts ficam na partição "open-food-facts", com a atribuição da ODbL
  E nenhum item mistura campos das duas fontes

Cenário: Carga aplicada no deploy
  Dado o artefato gerado e conferido, com o manifesto no repositório
  Quando o deploy do serviço de alimentação roda num ambiente (dev no merge; prod com a aprovação do responsável)
  Então o catálogo base é carregado a partir do artefato, depois de conferido o hash do manifesto
  E a busca por "banana" e a leitura de um GTIN do Branded Foods encontram itens

Cenário: Deploy com a mesma versão do artefato
  Dado que a versão do artefato já foi aplicada no ambiente
  Quando o deploy roda de novo
  Então nenhum item do catálogo base é gravado

Cenário: Versão nova do artefato
  Dado que um item do catálogo base saiu da versão nova do artefato
  Quando o deploy aplica a versão nova
  Então o item fica inativo e sai da busca, sem ser apagado
  E os registros do diário e as receitas que apontam para ele continuam como estão

Cenário: Item corrigido no backoffice
  Dado que um item do catálogo base foi corrigido no backoffice (RF-BKO-CATBASE-*)
  Quando o deploy aplica uma versão nova do artefato que também muda esse item
  Então a correção do backoffice é mantida e o conflito vai para o relatório da carga
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Gerar o artefato | ali | — | — | — |
| C02 Open Food Facts em partição separada | ali | — | — | — |
| C03 Carga aplicada no deploy | ali | — | — | — |
| C04 Deploy com a mesma versão do artefato | ali | — | — | — |
| C05 Versão nova do artefato | ali | — | — | — |
| C06 Item corrigido no backoffice | ali | — | — | — |

### RF-ALI-ALIMENTO-018 — Cadastrar alimento composto

**Como** membro adulto, **quero** montar um alimento a partir de outros alimentos, **para** registrar de uma vez o que preparo sempre igual (o café com leite, a vitamina) sem fazer a conta dos valores.

- Origem: feedback ALI-06 (alimentos fora das refeições); macros pelos ingredientes, na busca do diário e no cardápio pela mesma regra do alimento avulso do dia a dia (decidido em 2026-12-19, resposta 3A da rodada r18). Regras: `RN-ALI-ALIMENTO-020`, `RN-ALI-ALIMENTO-021`, `RN-ALI-ALIMENTO-018`, `RN-ALI-MACRO-017`. Tela: `Alimentos` (estado `criarComposto`, com as refeições do cardápio). Na rodada r19 o Guilherme pediu que o café com leite sirva para o café da manhã e os lanches na geração do cardápio.

```gherkin
Cenário: Valores pelos ingredientes
  Quando "Marina" cadastra o alimento composto "Café com leite" com 150 mL de "Café coado", 50 mL de "Leite integral" e 10 g de "Açúcar"
  E dá à porção o nome "1 xícara"
  Então a porção "1 xícara (210 g)" tem 73 kcal, a soma dos ingredientes
  E "1 xícara" vira a medida padrão do alimento

Cenário: Aparece na busca do diário
  Dado o alimento composto "Café com leite" da família
  Quando "Guilherme" busca "café" para registrar no diário
  Então "Café com leite" aparece entre os alimentos da família, com a medida "1 xícara"

Cenário: Entra no cardápio no café da manhã e nos lanches
  Dado o alimento composto "Café com leite", marcado para "Café da manhã" e "Lanches"
  Quando a família gera o cardápio da semana
  Então "Café com leite" pode aparecer no café da manhã, no lanche da tarde e no lanche da noite
  E nunca no almoço nem no jantar (RN-ALI-ALIMENTO-021)

Cenário: Entra no cardápio como alimento do dia a dia
  Dado o alimento composto "Café com leite"
  Quando "Guilherme" o marca nos alimentos do dia a dia
  Então o cardápio desconta as calorias dele da meta de "Guilherme" (RN-ALI-CARDAPIO-016)

Cenário: Ingrediente editado
  Dado "Café com leite" com "Leite integral"
  Quando "Marina" corrige os valores de "Leite integral"
  Então os valores de "Café com leite" são recalculados
  E os registros do diário já feitos ficam como estavam

Cenário: Sem ingredientes
  Dado que "Marina" está cadastrando um alimento composto
  Quando ela ainda não adicionou ingredientes
  Então "Salvar" fica desativado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Valores pelos ingredientes | ali | — | and, ios, web | and, ios, web |
| C02 Aparece na busca do diário | ali | — | — | and, ios, web |
| C03 Entra no cardápio no café da manhã e nos lanches | ali | — | and, ios, web | and, ios, web |
| C04 Entra no cardápio como alimento do dia a dia | ali | — | — | and, ios, web |
| C05 Ingrediente editado | ali | — | — | and, ios, web |
| C06 Sem ingredientes | — | — | — | and, ios, web |

### RF-ALI-ALIMENTO-019 — Refeições em que o alimento entra no cardápio

**Como** membro adulto, **quero** dizer em quais refeições um alimento pode entrar quando o cardápio é gerado, **para** o cardápio sugerir o café com leite no café da manhã e nos lanches, e não só receitas.

- Origem: rodada r19 do módulo 02 (2026-12-19), feedback do Guilherme: "falta adicionar em quais refeições um alimento pode ser adicionado no cardápio, tanto para alimentos pre cadastrados quanto alimentos da família, e alimentos compostos". Regras: `RN-ALI-ALIMENTO-021`, `RN-ALI-CARDAPIO-006`, `RN-ALI-CARDAPIO-003`. Tela: `Alimentos` (estados `detalheBase`, `detalheFamilia`, `refeicoes` e `criarComposto`).

```gherkin
Cenário: Marcar as refeições de um alimento da família
  Dado o alimento da família "Pão de queijo da vó"
  Quando "Marina" marca "Café da manhã" e "Lanches" em "Usar ao gerar o cardápio"
  Então o alimento mostra "Café da manhã · Lanches" em "No cardápio"

Cenário: Marcar um alimento do catálogo base
  Dado o alimento do catálogo base "Banana prata"
  Quando "Guilherme" marca "Lanches" em "Usar ao gerar o cardápio"
  Então o cardápio da família pode usar "Banana prata" nos lanches
  E o alimento continua no catálogo base, sem cópia na família

Cenário: O cardápio usa o alimento nas refeições marcadas
  Dado "Café com leite" marcado para "Café da manhã" e "Lanches"
  Quando a família gera o cardápio da semana
  Então "Café com leite" pode aparecer no café da manhã e nos lanches, em "1 xícara" por porção
  E as porções de cada membro com meta são calculadas como as de uma receita

Cenário: Alimento sem refeição marcada
  Dado que "Arroz branco cozido" não tem refeição marcada
  Quando a família gera o cardápio
  Então "Arroz branco cozido" não aparece sozinho em nenhuma refeição

Cenário: Alimento com restrição de um membro
  Dado "Pão de queijo da vó", que contém leite, marcado para "Café da manhã"
  E "Guilherme" com intolerância à lactose
  Quando a família gera o cardápio
  Então o cardápio trata "Pão de queijo da vó" como trata uma receita com leite (RN-ALI-RESTRICAO-003)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar as refeições de um alimento da família | ali | — | and, ios, web | and, ios, web |
| C02 Marcar um alimento do catálogo base | ali | — | and, ios, web | and, ios, web |
| C03 O cardápio usa o alimento nas refeições marcadas | ali | — | — | and, ios, web |
| C04 Alimento sem refeição marcada | ali | — | — | — |
| C05 Alimento com restrição de um membro | ali | — | — | — |

### RF-ALI-ALIMENTO-020 — Usar um produto de marca do Open Food Facts

**Como** membro adulto, **quero** achar pelo código de barras ou pelo nome um produto de marca que o USDA não traz, sabendo de onde vêm os dados, **para** registrar o que está na embalagem sem digitar o rótulo.

- Origem: feedback CAR-02 da primeira rodada (produtos de marca com código de barras); completa a carga do `RF-ALI-ALIMENTO-017` (cenário "Open Food Facts em partição separada") com o que a pessoa vê; ADR-0046 (atribuição no detalhe do alimento). Regras: `RN-ALI-ALIMENTO-022`, `-006`, `-007`, `-013`, `-019`; `RN-ALI-RESTRICAO-003`. Telas: `Alimentos` e `AdicionarAlimento` (estado `detalheMarca`).

```gherkin
Cenário: Fonte do produto no detalhe
  Dado o produto "Honey oat granola bar", da marca "Green Field", carregado do Open Food Facts com o código 0078000000016
  Quando o usuário lê ou digita esse código
  Então vê o nome, a marca, o código, a porção do rótulo e os valores por 100 g
  E vê "Fonte: Open Food Facts (ODbL)." no lugar da fonte do USDA

Cenário: A cópia da família mantém a fonte
  Quando o usuário adiciona "Honey oat granola bar" ao catálogo da família
  Então o alimento da família continua mostrando "Fonte: Open Food Facts (ODbL)."

Cenário: Alérgenos que a fonte não informa
  Dado que o Open Food Facts não traz alérgenos para "Honey oat granola bar"
  Quando o usuário abre o detalhe
  Então vê "Alérgenos não informados", e nunca que o produto não tem alérgenos

Cenário: Alimento genérico antes do produto de marca
  Dado que o catálogo base tem "Granola" do USDA e produtos de marca com "granola" no nome
  Quando o usuário busca "granola"
  Então o alimento genérico aparece antes dos produtos de marca
  E a busca por "green field granola" traz primeiro os produtos dessa marca

Cenário: Mesmo código nas duas fontes
  Dado um código de barras que existe no USDA e no Open Food Facts
  Quando o usuário lê esse código
  Então o app abre o item do USDA

Cenário: Nome do produto em português
  Dado que o app está em pt-BR
  Quando o usuário abre um produto de marca
  Então vê o nome em português que a fonte traz ou, se não houver, o nome da embalagem, sem tradução automática

Cenário: Produto com dados ruins fica fora
  Dado um produto da fonte sem nome, sem calorias ou macros, com código inválido ou com valores impossíveis
  Quando a equipe gera o artefato
  Então o produto não entra e o relatório da carga conta o motivo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Fonte do produto no detalhe | ali | — | and, ios, web | and, ios, web |
| C02 A cópia da família mantém a fonte | ali | — | and, ios, web | and, ios, web |
| C03 Alérgenos que a fonte não informa | ali | — | and, ios, web | and, ios, web |
| C04 Alimento genérico antes do produto de marca | ali | — | — | and, ios, web |
| C05 Mesmo código nas duas fontes | ali | — | — | — |
| C06 Nome do produto em português | ali | — | — | — |
| C07 Produto com dados ruins fica fora | ali | — | — | — |

### RF-ALI-ALIMENTO-021 — Dividir o alimento composto em porções

**Como** membro adulto, **quero** dizer quantas porções rende o que preparei com os ingredientes, **para** registrar a porção que comi em vez da panela inteira.

- Origem: pedido do responsável em 2026-12-25, com as telas do Android: "adicionar um campo para definir quantas porções tem", "em vez de logar a panela, cadastrar que essa quantidade de ingredientes tem 5 porções". Completa o `RF-ALI-ALIMENTO-018`. Regras: `RN-ALI-ALIMENTO-023`, `RN-ALI-ALIMENTO-020`. Tela: `Alimentos` (estados `criarComposto`, com 1 porção, `criarCompostoPorcoes` e `criarCompostoErro`).

```gherkin
Cenário: Panela dividida em porções
  Dado que "Marina" está cadastrando "Carne moída refogada" com ingredientes que somam 613,19 g e 865 kcal
  Quando ela informa 5 em "Rende (porções)" e dá à porção o nome "1 porção"
  Então a porção "1 porção (122,64 g)" tem 173 kcal
  E "1 porção" vira a medida padrão do alimento

Cenário: Registrar uma porção no diário
  Dado o alimento composto "Carne moída refogada", que rende 5 porções
  Quando "Guilherme" registra 1 porção dele no diário
  Então o diário soma 173 kcal, e não as 865 kcal da panela inteira

Cenário: Uma porção quando nada é informado
  Quando "Marina" cadastra um alimento composto sem mexer em "Rende (porções)"
  Então o campo está com 1
  E a porção é a soma dos ingredientes

Cenário: Mudar as porções de um alimento que já existe
  Dado o alimento composto "Carne moída refogada", cadastrado com 1 porção e já registrado no diário
  Quando "Marina" edita o alimento e informa 5 em "Rende (porções)"
  Então a porção passa a ter 122,64 g e 173 kcal
  E os registros do diário já feitos ficam como estavam

Cenário: Número de porções inválido
  Dado que "Marina" está cadastrando um alimento composto
  Quando ela informa 0, 51 ou 2,5 em "Rende (porções)" e toca em "Salvar"
  Então vê "Informe de 1 a 50 porções." no campo
  E o alimento não é salvo

Cenário: Só a parte da porção na lista de compras
  Dado "Carne moída refogada", que rende 5 porções e leva 454 g de carne moída
  Quando o cardápio aprovado usa 2 porções dela
  Então a lista de compras conta dois quintos da carne moída
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Panela dividida em porções | ali | — | and, ios, web | and, ios, web |
| C02 Registrar uma porção no diário | ali | — | — | and, ios, web |
| C03 Uma porção quando nada é informado | ali | — | and, ios, web | — |
| C04 Mudar as porções de um alimento que já existe | ali | — | — | and, ios, web |
| C05 Número de porções inválido | ali | — | and, ios, web | and, ios, web |
| C06 Só a parte da porção na lista de compras | ali | — | — | — |

### RF-ALI-ALIMENTO-022 — Escolher o ingrediente do alimento composto pelo código de barras

**Como** membro adulto, **quero** achar o ingrediente pelo código de barras da embalagem, **para** montar o alimento composto com o produto que tenho em mãos, sem digitar o nome dele.

- Origem: pedido do responsável em 2026-12-26, com a tela do Android: "Tanto na receita quanto no criar alimento por ingredientes adicione a busca por código de barras para buscar o ingrediente". Completa o `RF-ALI-ALIMENTO-018`. Regras: `RN-ALI-ALIMENTO-024`, `RN-ALI-ALIMENTO-006`, `RN-ALI-ALIMENTO-008`. Tela: `Alimentos` (estados `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente` e `ingrediente`).

```gherkin
Cenário: Produto encontrado pela câmera
  Dado que "Marina" está montando o alimento composto "Café com leite" e tocou em "Adicionar ingrediente"
  Quando toca em "Código de barras" e aponta a câmera para o código de "Leite integral"
  Então o app abre a quantidade do ingrediente, com "Leite integral" escolhido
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
| C04 Desistir do código | — | and, ios, web | — | and, ios, web | — |
