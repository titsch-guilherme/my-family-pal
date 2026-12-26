---
id: HU-ALI-COMPRAS
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-26
---

# historias-de-usuario — lista-de-compras

Os números dos cenários partem da receita de exemplo "Frango ao curry com arroz" (4 porções: 500 g de peito de frango, 185 g de arroz branco cru, 1 cebola grande) e do cardápio de 14 a 20 de dezembro, em que ela aparece na terça e no sábado, com 1,5 porção para Guilherme, 1 para Marina e 1 para Lia: 7 porções na semana.

### RF-ALI-COMPRAS-001 — Ver a lista de compras da família

**Como** membro da família, **quero** abrir uma lista única com o que falta comprar, **para** saber o que pegar sem perguntar a ninguém.

- Origem: pedido do responsável (2026-12-24): lista automática a partir do cardápio, simples como a nota de lista do Google Keep. Entrada pelo Cardápio: (decidido em 2026-12-23, ALI-P-47). Regras: `RN-ALI-COMPRAS-001`, `-013`, `-014`, `-015`. Fluxo: `FL-ALI-COMPRAS-01`, `-02`. Telas: `ListaDeCompras` (estados `lista`, `vazia`, `carregando`, `semConexao`) e `Cardapio` (ícone no topo).

```gherkin
Cenário: Abrir a lista pelo Cardápio
  Dado que a lista tem "Parmesão" e "Peito de frango" a comprar e 4 itens comprados
  Quando "Marina" toca no ícone "Lista de compras" no topo do Cardápio
  Então vê "Parmesão" e "Peito de frango", cada um com a caixa desmarcada
  E vê "4 comprados" recolhido no fim da lista

Cenário: A mesma lista para todos
  Dado que "Guilherme" adicionou "Papel-toalha"
  Quando "Marina" abre a lista
  Então vê "Papel-toalha"

Cenário: Lista vazia
  Dado que não há nada a comprar nem comprado
  Quando "Guilherme" abre a lista
  Então vê "Nada para comprar", a explicação de que os ingredientes aparecem ao aprovar o cardápio, e "Adicionar item"

Cenário: Dependente com conta usa a lista
  Dado que "Lia" é dependente com conta vinculada
  Quando "Lia" abre a lista e adiciona "Maçã"
  Então "Maçã" entra na lista da família

Cenário: Sem conexão
  Dado que o aparelho está sem conexão e a lista já foi aberta antes
  Quando "Guilherme" abre a lista
  Então vê a lista guardada com o aviso "Sem conexão, mostrando dados de {hora}"
  E não consegue marcar, adicionar nem remover

Cenário: Quem não é da família
  Dado que "Paulo" não é da família de "Guilherme"
  Quando "Paulo" pede a lista dessa família
  Então o acesso é negado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir a lista pelo Cardápio | — | — | and, ios, web | and, ios, web |
| C02 A mesma lista para todos | ali | — | — | and, ios, web |
| C03 Lista vazia | — | — | and, ios, web | and, ios, web |
| C04 Dependente com conta usa a lista | ali | — | — | and, ios, web |
| C05 Sem conexão | — | and, ios, web | and, ios, web | — |
| C06 Quem não é da família | ali | ali | — | — |

### RF-ALI-COMPRAS-002 — Receber na lista os ingredientes do cardápio aprovado

**Como** membro adulto, **quero** que os ingredientes do cardápio entrem na lista quando eu o aprovo, **para** não montar a lista de cabeça nem somar receita por receita.

- Origem: pedido do responsável (2026-12-24); entrada na aprovação: (decidido em 2026-12-23, ALI-P-42); alimentos do dia a dia fora: (decidido em 2026-12-23, ALI-P-45). Regras: `RN-ALI-COMPRAS-002` a `-006`, `-011`; `RN-ALI-CARDAPIO-004`, `-017`. Fluxo: `FL-ALI-COMPRAS-01`. Telas: `ListaDeCompras` (estado `lista`) e `Cardapio` (estado `aprovado`, com "Ver lista").

```gherkin
Cenário: Aprovar o cardápio preenche a lista
  Dado o rascunho de 14 a 20 de dezembro, em que só "Frango ao curry com arroz" usa peito de frango, arroz branco cru e cebola
  E que a lista tem só "Parmesão"
  Quando "Guilherme" aprova o cardápio e toca em "Ver lista"
  Então a lista mostra "Parmesão" primeiro
  E depois, nesta ordem, "Cebola" com 2 grandes, "Arroz branco cru" com 325 g e "Peito de frango" com 875 g

Cenário: Rascunho não mexe na lista
  Dado que a semana não tem cardápio aprovado
  Quando "Guilherme" gera o cardápio e o deixa em rascunho
  Então a lista não muda

Cenário: O mesmo alimento em duas receitas
  Dado que o cardápio pede 875 g de peito de frango no curry e 525 g em "Arroz com frango grelhado"
  Quando "Guilherme" aprova o cardápio
  Então a lista tem uma linha só, "Peito de frango" com 1,4 kg

Cenário: Aprovar no meio da semana
  Dado que hoje é quarta, 16 de dezembro, e o curry está na terça e no sábado
  Quando "Guilherme" aprova o cardápio da semana
  Então a lista pede só o frango do sábado, 440 g

Cenário: Ingrediente flexível ajustado
  Dado que o cardápio ajustou o arroz do almoço para 60 g para "Guilherme", 60 g para "Marina" e 46 g para "Lia"
  Quando o cardápio é aprovado
  Então esse almoço conta 166 g de arroz na lista, e não a quantidade da receita

Cenário: Unidade configurada no app
  Dado que "Marina" usa oz e fl oz no app
  Quando ela abre a lista
  Então vê o peito de frango em oz, e "Guilherme" continua vendo em g
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aprovar o cardápio preenche a lista | ali | — | and, ios, web | and, ios, web |
| C02 Rascunho não mexe na lista | ali | — | — | and, ios, web |
| C03 O mesmo alimento em duas receitas | ali | — | — | and, ios, web |
| C04 Aprovar no meio da semana | ali | — | — | — |
| C05 Ingrediente flexível ajustado | ali | — | — | — |
| C06 Unidade configurada no app | — | and, ios, web | — | and, ios, web |

### RF-ALI-COMPRAS-003 — Manter a lista em dia quando o cardápio muda

**Como** membro da família, **quero** que a lista acompanhe as mudanças do cardápio sem desfazer o que já marquei, **para** não comprar de mais nem de menos.

- Origem: derivado do pedido (2026-12-24). Regras: `RN-ALI-COMPRAS-007`, `-008`, `-009`. Fluxo: `FL-ALI-COMPRAS-01`. Tela: `ListaDeCompras` (estado `lista`).

```gherkin
Cenário: Tirar uma refeição do cardápio
  Dado o cardápio aprovado com o curry na terça e no sábado e "Peito de frango" com 875 g a comprar
  Quando "Marina" troca o curry de sábado por uma receita sem frango
  Então "Peito de frango" passa para 440 g, no mesmo lugar da lista

Cenário: Precisa de mais depois de comprado
  Dado que "Guilherme" já marcou "Peito de frango", 875 g, como comprado
  Quando um ajuste no cardápio aprovado passa a pedir 1.375 g
  Então entra uma linha "Peito de frango" com 500 g
  E o comprado continua com 875 g

Cenário: Precisa de menos depois de comprado
  Dado que "Guilherme" já marcou "Peito de frango", 875 g, como comprado
  Quando um ajuste no cardápio aprovado passa a pedir 440 g
  Então a lista não muda

Cenário: Item removido não volta na mesma semana
  Dado que "Marina" removeu "Arroz branco cru" porque já tem em casa
  Quando alguém ajusta uma refeição da mesma semana
  Então "Arroz branco cru" não volta para a lista
  E volta a entrar quando o cardápio da semana seguinte for aprovado

Cenário: Gerar o cardápio de novo
  Dado o cardápio aprovado e a lista preenchida
  Quando "Guilherme" gera o cardápio de novo, sem aprovar
  Então a lista continua como estava
  E é recalculada quando ele aprova o novo cardápio

Cenário: A semana termina
  Dado que "Leite de coco", pedido só pelo cardápio de 14 a 20 de dezembro, não foi comprado
  E que "Papel-toalha" foi escrito por "Guilherme"
  Quando começa a segunda, 21 de dezembro
  Então "Leite de coco" sai da lista e "Papel-toalha" continua
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tirar uma refeição do cardápio | ali | — | — | and, ios, web |
| C02 Precisa de mais depois de comprado | ali | — | — | and, ios, web |
| C03 Precisa de menos depois de comprado | ali | — | — | — |
| C04 Item removido não volta na mesma semana | ali | — | — | and, ios, web |
| C05 Gerar o cardápio de novo | ali | — | — | and, ios, web |
| C06 A semana termina | ali | — | — | — |

### RF-ALI-COMPRAS-004 — Adicionar, editar e remover um item

**Como** membro da família, **quero** escrever, corrigir e apagar itens direto na lista, **para** anotar qualquer coisa da casa, não só o que vem do cardápio.

- Origem: pedido do responsável (2026-12-24): nota de lista do Google Keep. Regras: `RN-ALI-COMPRAS-002`, `-008`, `-016`. Fluxo: `FL-ALI-COMPRAS-02`. Tela: `ListaDeCompras` (estados `adicionar`, `editar`, `removido`).

```gherkin
Cenário: Adicionar vários itens seguidos
  Dado a lista aberta
  Quando "Guilherme" toca em "Adicionar item", escreve "Papel-toalha" e confirma
  Então "Papel-toalha" entra no fim de "a comprar"
  E o campo continua aberto e vazio para o próximo item

Cenário: Texto vazio
  Dado o campo "Adicionar item" aberto e vazio
  Quando "Guilherme" confirma
  Então nada é adicionado e o campo fecha

Cenário: Editar um item escrito
  Dado o item "Leite"
  Quando "Marina" toca no texto, muda para "Leite 2 L" e confirma
  Então a lista mostra "Leite 2 L", no mesmo lugar

Cenário: Editar um item do cardápio
  Dado "Peito de frango" com 875 g, vindo do cardápio
  Quando "Marina" toca no texto, muda para "Sobrecoxa 1 kg" e confirma
  Então a linha vira o item escrito "Sobrecoxa 1 kg"
  E o app não traz "Peito de frango" de novo nessa semana

Cenário: Remover e desfazer
  Dado o item "Parmesão"
  Quando "Guilherme" toca no texto e depois em "Remover"
  Então "Parmesão" sai da lista e aparece "Parmesão removido." com "Desfazer"
  E, ao tocar em "Desfazer", ele volta ao mesmo lugar

Cenário: Lista no limite
  Dado que a lista tem 300 itens a comprar
  Quando "Guilherme" tenta adicionar outro
  Então o item não entra e o app pede para marcar ou remover algum
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adicionar vários itens seguidos | ali | — | and, ios, web | and, ios, web |
| C02 Texto vazio | — | and, ios, web | — | and, ios, web |
| C03 Editar um item escrito | ali | — | and, ios, web | and, ios, web |
| C04 Editar um item do cardápio | ali | — | — | and, ios, web |
| C05 Remover e desfazer | — | — | and, ios, web | and, ios, web |
| C06 Lista no limite | ali | and, ios, web | — | — |

### RF-ALI-COMPRAS-005 — Marcar como comprado e desmarcar

**Como** membro da família no mercado, **quero** marcar com um toque o que já peguei, **para** ver só o que falta.

- Origem: pedido do responsável (2026-12-24): nota de lista do Google Keep. Regras: `RN-ALI-COMPRAS-010`, `-014`. Fluxo: `FL-ALI-COMPRAS-01`. Tela: `ListaDeCompras` (estados `lista`, `comprados`).

```gherkin
Cenário: Marcar um item
  Dado "Parmesão" a comprar e "4 comprados"
  Quando "Guilherme" toca na caixa de "Parmesão"
  Então "Parmesão" sai de "a comprar" e a contagem passa a "5 comprados"

Cenário: Ver os comprados
  Dado "4 comprados" recolhido
  Quando "Guilherme" toca em "4 comprados"
  Então vê os quatro itens riscados, do marcado por último ao mais antigo

Cenário: Desmarcar
  Dado "Parmesão" em comprados
  Quando "Guilherme" toca na caixa dele
  Então "Parmesão" volta ao fim de "a comprar"

Cenário: Duas pessoas marcando ao mesmo tempo
  Dado "Guilherme" e "Marina" com a lista aberta em aparelhos diferentes
  Quando ele marca "Parmesão" e ela marca "Cebola"
  Então, ao atualizar a tela, os dois veem os dois itens em comprados
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar um item | ali | — | — | and, ios, web |
| C02 Ver os comprados | — | — | and, ios, web | and, ios, web |
| C03 Desmarcar | ali | — | — | and, ios, web |
| C04 Duas pessoas marcando ao mesmo tempo | ali | — | — | and, ios, web |

### RF-ALI-COMPRAS-006 — Mudar a ordem dos itens

**Como** membro da família, **quero** arrastar os itens para a ordem que eu quiser, **para** seguir o caminho que faço no mercado.

- Origem: pedido do responsável (2026-12-24): nota de lista do Google Keep. Regras: `RN-ALI-COMPRAS-011`. Tela: `ListaDeCompras` (estados `arrastar`, `mover`).

```gherkin
Cenário: Arrastar um item
  Dado "Parmesão" em primeiro e "Cebola" em terceiro
  Quando "Marina" arrasta "Cebola" pela alça até o topo
  Então a lista mostra "Cebola" em primeiro para toda a família

Cenário: Mover sem arrastar
  Dado "Cebola" em terceiro
  Quando "Marina" toca na alça de "Cebola" e escolhe "Mover para cima"
  Então "Cebola" passa para o segundo lugar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Arrastar um item | ali | — | — | and, ios, web |
| C02 Mover sem arrastar | — | — | and, ios, web | and, ios, web |

### RF-ALI-COMPRAS-007 — Limpar os comprados

**Como** membro da família, **quero** apagar de uma vez o que já foi comprado, **para** a lista não acumular centenas de itens antigos.

- Origem: derivado da nota de exemplo do pedido (221 itens concluídos); 30 dias: (decidido em 2026-12-23, ALI-P-46). Regras: `RN-ALI-COMPRAS-012`. Tela: `ListaDeCompras` (estados `comprados`, `limpo`).

```gherkin
Cenário: Limpar e desfazer
  Dado 4 itens em comprados
  Quando "Guilherme" abre comprados e toca em "Limpar comprados"
  Então os 4 somem e aparece "4 comprados apagados." com "Desfazer"
  E, ao tocar em "Desfazer", os 4 voltam

Cenário: Limpar não pede tudo de novo
  Dado que "Peito de frango" da semana foi comprado e os comprados foram limpos
  Quando alguém ajusta uma refeição da semana sem mudar o total de frango
  Então "Peito de frango" não volta para a lista

Cenário: Comprado antigo some sozinho
  Dado um item marcado como comprado há 30 dias
  Quando "Guilherme" abre comprados
  Então o item não aparece mais
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Limpar e desfazer | ali | — | and, ios, web | and, ios, web |
| C02 Limpar não pede tudo de novo | ali | — | — | — |
| C03 Comprado antigo some sozinho | ali | — | — | — |

### RF-ALI-COMPRAS-008 — Abrir a lista de qualquer seção da Alimentação

**Como** membro da família, **quero** ver o ícone da lista de compras nas quatro seções da Alimentação, **para** abrir a lista de onde eu estiver, sem passar pelo Cardápio.

- Origem: pedido do responsável em 2026-12-26: "Vamos deixar o ícone de lista de compra visível em todas as telas de alimentação", completado por "As 4 principais". Amplia a entrada só pelo Cardápio (decidido em 2026-12-23, ALI-P-47) e completa o `RF-ALI-COMPRAS-001`. Regras: `RN-ALI-COMPRAS-017`, `-013`; `RN-APP-NAV-008`. Telas: `Diario`, `Cardapio`, `Receitas` e `Alimentos` (todos os estados com o seletor de seção) e `ListaDeCompras` (estado `lista`).

```gherkin
Cenário: Ícone nas quatro seções
  Dado que "Marina" abriu a Alimentação
  Quando passa por "Diário", "Cardápio", "Receitas" e "Alimentos"
  Então vê o ícone "Lista de compras" no topo das quatro, no mesmo lugar

Cenário: Abrir a lista pelo Diário
  Dado que "Marina" está no Diário e a lista tem "Parmesão" a comprar
  Quando toca no ícone "Lista de compras"
  Então vê a lista da família, com "Parmesão"

Cenário: Voltar para a seção de origem
  Dado que "Marina" abriu a lista a partir de "Receitas"
  Quando toca em "Voltar"
  Então volta para "Receitas", e não para o Cardápio

Cenário: Tela interna não mostra o ícone
  Dado que "Marina" está em "Receitas"
  Quando abre a receita "Frango ao curry com arroz"
  Então o topo mostra "Voltar" e as ações da receita, sem o ícone "Lista de compras"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ícone nas quatro seções | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Abrir a lista pelo Diário | — | and, ios, web | — | and, ios, web |
| C03 Voltar para a seção de origem | — | and, ios, web | — | and, ios, web |
| C04 Tela interna não mostra o ícone | — | and, ios, web | — | — |
