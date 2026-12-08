---
id: HU-ALI-ALIMENTO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-07
---

# historias-de-usuario — catalogo-de-alimentos

## Busca

### RF-ALI-ALIMENTO-001 — Buscar alimento por nome

**Como** membro adulto, **quero** buscar um alimento digitando o nome, **para** usá-lo em uma receita ou conferir seus valores.

- Origem: pedido (iteração 1), protótipo `Alimento.dc.html` ("Buscar pelo nome"). Regras: `RN-ALI-ALIMENTO-007`. Fluxo: `FL-ALI-ALIMENTO-03`.

```gherkin
Cenário: Busca encontra itens do catálogo base e da família
  Dado que existem "Iogurte natural integral" no catálogo base e "Iogurte grego da casa" no catálogo da família
  Quando o usuário busca por "iogurte"
  Então a lista mostra os dois, cada um com a origem ("Catálogo base" ou "Da família")
  E os itens da família aparecem antes dos do catálogo base

Cenário: Busca sem resultado
  Dado que nenhum alimento corresponde a "xyzw"
  Quando o usuário busca por "xyzw"
  Então vê "Nenhum alimento encontrado" e a opção "Cadastrar alimento" (RF-ALI-ALIMENTO-005)

Cenário: Busca curta demais
  Quando o usuário digita só 1 caractere
  Então a busca não é executada
```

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

### RF-ALI-ALIMENTO-004 — Adicionar alimento do catálogo base ao catálogo da família

**Como** membro adulto, **quero** adicionar um alimento do catálogo base ao catálogo da família, ajustando a porção padrão, **para** tê-lo à mão nas receitas.

- Origem: protótipo `Alimento.dc.html` (botão "Adicionar ao catálogo da família", campo "Porção padrão (g)"); [sugestão ALI-P-13]. Regras: `RN-ALI-ALIMENTO-003`. Fluxo: `FL-ALI-ALIMENTO-01`.

```gherkin
Cenário: Adicionar
  Dado que o usuário vê "Iogurte natural integral" do catálogo base
  Quando altera a porção padrão para 170 g e toca em "Adicionar ao catálogo da família"
  Então existe um alimento da família com os valores copiados do base e porção padrão 170 g
  E o item passa a aparecer como "Da família" nas buscas

Cenário: Já adicionado
  Dado que o alimento já foi adicionado ao catálogo da família
  Então a ação não é oferecida e o app mostra "Já está no catálogo da família"

Cenário: Porção inválida
  Quando a porção padrão é zero ou negativa
  Então o app recusa e indica o valor mínimo
```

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

### RF-ALI-ALIMENTO-008 — Código de barras não encontrado

**Como** membro adulto, **quero** cadastrar o produto quando o código não é encontrado, **para** não perder a leitura que acabei de fazer.

- Origem: derivado de RF-ALI-ALIMENTO-002; [sugestão ALI-P-12] para sugerir ao catálogo base. Regras: `RN-ALI-ALIMENTO-006`, `-008`. Fluxo: `FL-ALI-ALIMENTO-02`.

```gherkin
Cenário: Código desconhecido
  Dado que o código 7890000000017 não existe nos catálogos
  Quando o usuário o lê ou digita
  Então o app mostra "Produto não encontrado" e oferece "Cadastrar este produto"
  E o formulário de RF-ALI-ALIMENTO-005 abre com o código preenchido
```

### RF-ALI-ALIMENTO-009 — Catálogo base somente leitura para a família

**Como** equipe do produto, **quero** que as famílias só leiam o catálogo base, **para** garantir uma fonte confiável e única.

- Origem: derivado (curadoria no backoffice); [sugestão ALI-P-13]. Regras: `RN-ALI-ALIMENTO-001`.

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
