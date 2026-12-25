---
id: HU-ALI-DIARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
---

# historias-de-usuario — diario-alimentar

Todos os requisitos tratam **dado de saúde** (e de dependente): ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Os nomes das refeições seguem `RN-INI-RESUMO-003`. Toda a capacidade depende de (decidido em 2026-12-12, ALI-P-21).

### RF-ALI-DIARIO-001 — Ver o diário do dia

**Como** membro, **quero** ver o que comi hoje em cada refeição e quanto falta para a minha meta, **para** decidir o que comer no resto do dia.

- Origem: referência Lifesum (diário); (decidido em 2026-12-12, ALI-P-21). Regras: `RN-ALI-DIARIO-001` a `-004`. Fluxo: `FL-ALI-DIARIO-01`.

```gherkin
Cenário: Dia com registros e meta completa
  Dado que "Marina" tem a meta de 1.800 kcal com proteína 110 g, carboidrato 200 g e gordura 62 g
  E registrou hoje 420 kcal no café da manhã e 650 kcal no almoço
  Quando abre o diário de hoje
  Então vê "Consumido 1.070 kcal" e "Restam 730 kcal"
  E vê, para cada macro, os gramas consumidos sobre a meta
  E vê as refeições "Café da manhã", "Almoço", "Lanche da tarde", "Jantar" e "Lanche da noite", cada uma com os itens e o total em kcal

Cenário: Acima da meta
  Dado que "Marina" já registrou 1.950 kcal hoje
  Quando abre o diário
  Então vê "Acima" com "+150 kcal" no lugar de "Restam"

Cenário: Membro sem meta
  Dado que "Lia" não tem meta de macros
  Quando abre o diário de hoje
  Então vê só os totais consumidos, sem "Restam"
  E vê o atalho "Definir meta"

Cenário: Dia vazio
  Dado que "Marina" não registrou nada hoje
  Quando abre o diário
  Então cada refeição mostra "Adicionar" e o total do dia é 0 kcal
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Dia com registros e meta completa | ali | — | and, ios, web | and, ios, web |
| C02 Acima da meta | ali | — | and, ios, web | and, ios, web |
| C03 Membro sem meta | ali | — | and, ios, web | and, ios, web |
| C04 Dia vazio | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-002 — Navegar entre dias

**Como** membro, **quero** voltar a dias anteriores e ver os próximos, **para** registrar o que esqueci, conferir o que comi e saber quanto vou comer se seguir o cardápio.

- Origem: referência Lifesum (setas e calendário no topo do diário); (decidido em 2026-12-12, revisão r01 do 02), ALI-P-31; deslizar (decidido em 2026-12-16, DEC-526, feedback ALI-02). Regras: `RN-ALI-DIARIO-005`.

```gherkin
Cenário: Dia anterior pelas setas
  Dado que "Marina" está no diário de hoje
  Quando toca na seta para trás
  Então vê o diário de ontem, com o título "Ontem"

Cenário: Escolher a data no calendário
  Quando toca na data no topo e escolhe um dia do mês passado
  Então vê o diário daquele dia
  E o botão "Hoje" volta para o dia atual

Cenário: Dia futuro mostra o planejado
  Dado que o cardápio aprovado de amanhã tem almoço e jantar para "Marina"
  Quando ela toca na seta para frente
  Então vê o diário de amanhã com as refeições do cardápio, cada uma com a porção dela e a marca "Planejado"
  E o topo mostra "Planejado no cardápio. Consumo estimado se seguir o planejado." e o estimado contra a meta dela
  E não há "Adicionar alimento" nesse dia

Cenário: Planejado não conta como consumido
  Dado que hoje "Marina" ainda não registrou o jantar planejado
  Então o jantar não entra no consumido de hoje até ela tocar em "Comi o planejado"

Cenário: Dia futuro sem cardápio
  Dado que não há cardápio para a semana que vem
  Quando "Marina" abre um dia da semana que vem
  Então vê "Ainda não há cardápio para este dia." com o atalho para o cardápio

Cenário: Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526)
  Dado que "Marina" está no diário de hoje, numa tela de toque
  Quando desliza o diário da direita para a esquerda
  Então vê o diário de amanhã, como pela seta para frente
  E, deslizando da esquerda para a direita, volta para hoje
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Dia anterior pelas setas | — | — | and, ios, web | and, ios, web |
| C02 Escolher a data no calendário | — | — | and, ios, web | and, ios, web |
| C03 Dia futuro mostra o planejado | ali | — | and, ios, web | and, ios, web |
| C04 Planejado não conta como consumido | ali | — | — | and, ios, web |
| C05 Dia futuro sem cardápio | — | — | and, ios, web | and, ios, web |
| C06 Deslizar para mudar o dia (decidido em 2026-12-16, DEC-526) | — | — | — | and, ios |

### RF-ALI-DIARIO-003 — Registrar um alimento numa refeição

**Como** membro, **quero** registrar um alimento com a quantidade que comi, **para** que o diário some as calorias e os macros.

- Origem: referência Lifesum (detalhe do alimento com quantidade, medida, refeição e "Track"); (decidido em 2026-12-12, ALI-P-21). Regras: `RN-ALI-DIARIO-001`, `-002`, `-006`, `-012`; `RN-ALI-ALIMENTO-013`. Fluxo: `FL-ALI-DIARIO-01`.

```gherkin
Cenário: Registro com a medida do alimento
  Dado que são 8h e "Marina" está no diário de hoje
  Quando busca "pão italiano", abre o alimento e informa 2 "fatias"
  Então o app já mostra a refeição "Café da manhã" escolhida pela janela do horário
  E mostra as calorias e os macros de 2 fatias, atualizados enquanto ela muda a quantidade
  Quando toca em "Registrar"
  Então o item entra no café da manhã de hoje e o total do dia é recalculado

Cenário: Trocar a medida
  Dado o detalhe de um alimento com as medidas "fatia" e "gramas"
  Quando "Marina" escolhe "gramas" em "Quanto?" e informa 80
  Então as calorias passam a ser as de 80 g

Cenário: Escolher outra refeição
  Quando "Marina" troca a refeição para "Lanche da tarde" antes de registrar
  Então o item entra no lanche da tarde

Cenário: Cadastrar a partir da busca
  Quando "Marina" toca em "Cadastrar" em "Adicionar alimento"
  Então o app pergunta o que cadastrar: "Novo alimento" (RF-ALI-ALIMENTO-005) ou "Nova receita" (RF-ALI-RECEITA-003)
  E ao salvar volta para a busca com o item novo na lista

Cenário: Quantidade inválida
  Quando informa 0 ou deixa a quantidade em branco
  Então "Registrar" fica desativado

Cenário: Alimento com restrição do membro
  Dado que "Lia" tem alergia a amendoim
  Quando o responsável registra para ela um alimento marcado com amendoim
  Então o app mostra o aviso "Contém amendoim, que está nas alergias de Lia"
  E deixa registrar mesmo assim (RN-ALI-DIARIO-012)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registro com a medida do alimento | ali | — | and, ios, web | and, ios, web |
| C02 Trocar a medida | ali | — | — | and, ios, web |
| C03 Escolher outra refeição | ali | — | — | and, ios, web |
| C04 Cadastrar a partir da busca | ali | — | and, ios, web | and, ios, web |
| C05 Quantidade inválida | ali | — | — | and, ios, web |
| C06 Alimento com restrição do membro | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-004 — Registrar pelo leitor de código de barras

**Como** membro, **quero** ler o código da embalagem a partir do diário, **para** registrar um produto sem digitar o nome.

- Origem: referência Lifesum (leitor com "Scan barcode here", digitar o código, lanterna); `RF-ALI-ALIMENTO-002` e `-008`. Regras: `RN-ALI-ALIMENTO-006`, `-008`; `RN-ALI-DIARIO-006`.

```gherkin
Cenário: Produto encontrado
  Dado que "Marina" está registrando no jantar
  Quando toca em "Código de barras" e aponta a câmera para o código de um produto do catálogo
  Então o app abre o detalhe do produto já com a refeição "Jantar"
  E ela registra com "Registrar"

Cenário: Pouca luz
  Quando o ambiente está escuro
  Então o leitor oferece ligar a lanterna

Cenário: Digitar o código
  Quando "Marina" toca em "Digitar o código" e informa o número
  Então o app procura o produto como na leitura pela câmera

Cenário: Produto não encontrado
  Quando o código não existe nos catálogos
  Então o app oferece "Cadastrar com este código" com o código preenchido (RF-ALI-ALIMENTO-008)
  E, depois de cadastrado, volta para registrar o produto na refeição

Cenário: Dependente com conta
  Dado que "Lia" é dependente com conta vinculada
  Quando lê um código no próprio diário
  Então o app registra o produto encontrado
  E, se o produto não existe, explica que só um adulto cadastra alimentos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Produto encontrado | ali | — | — | — | câmera fora do E2E; o código digitado (C03) cobre o registro |
| C02 Pouca luz | — | — | — | — | não automatizado: a leitura do código pela câmera fica fora do E2E (DEC-340) |
| C03 Digitar o código | — | web | web | and, ios, web | no web só se digita o código (ADR-0048, DEC-741) |
| C04 Produto não encontrado | ali | web | web | and, ios, web | — |
| C05 Dependente com conta | ali | — | — | and, ios | — |

### RF-ALI-DIARIO-005 — Registrar uma receita da família

**Como** membro, **quero** registrar uma receita da família pelo número de porções, **para** não registrar ingrediente por ingrediente.

- Origem: referência Lifesum (refeição salva com "1 Serving" e "Track"); receitas na busca (decidido em 2026-12-12, revisão r02 do módulo 02). Regras: `RN-ALI-DIARIO-001`, `-006`; `RN-ALI-RECEITA-004`.

```gherkin
Cenário: Registrar porções de uma receita
  Dado a receita "Strogonoff leve de frango" com 520 kcal por porção
  Quando "Guilherme" a registra no almoço com 1,5 porção
  Então o almoço ganha "Strogonoff leve de frango · 1,5 porção · 780 kcal"

Cenário: Receita na lista de busca, com adição rápida
  Dado a receita da família "Frango ao curry com arroz" com 620 kcal por porção
  Quando "Guilherme" busca "frango" em "Adicionar alimento"
  Então a receita aparece na mesma lista dos alimentos, com o selo "Receita" e "1 porção · 620 kcal"
  E o botão "+" a escolhe com 1 porção, como um alimento, para registrar junto com os outros escolhidos (RF-ALI-DIARIO-017)
  E tocar no nome abre a receita para mudar as porções

Cenário: A receita muda depois
  Dado que "Guilherme" registrou a receita ontem
  Quando alguém edita a receita hoje
  Então o registro de ontem mantém os valores do momento em que foi feito (RN-ALI-DIARIO-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Registrar porções de uma receita | ali | — | — | and, ios, web |
| C02 Receita na lista de busca, com adição rápida | ali | — | and, ios, web | and, ios, web |
| C03 A receita muda depois | ali | — | — | and, ios, web |

### RF-ALI-DIARIO-006 — Registrar a refeição planejada no cardápio ("Comi o planejado")

**Como** membro, **quero** registrar o que estava no cardápio conferindo item por item, **para** registrar a refeição da família sem procurar cada receita e sem levar o que não comi.

- Origem: derivado do cardápio único da família (`RF-ALI-CARDAPIO-011`); não existe no Lifesum, que não planeja para a família. Folha com os itens e "Registrar tudo", troca de um item (decidido em 2026-12-16, DEC-526, feedbacks ALI-07 e ALI-08). Regras: `RN-ALI-DIARIO-007`, `RN-ALI-DIARIO-020`; `RN-ALI-CARDAPIO-004`.

```gherkin
Cenário: Comi o planejado
  Dado que o cardápio de hoje tem no jantar "Omelete de legumes" e "Salada de grão-de-bico"
  E a porção de "Guilherme" nessa refeição é 1,25
  Quando "Guilherme" toca em "Comi o planejado" no jantar do diário
  Então abre a folha "Registrar jantar" com os dois itens marcados, cada um com 1,25 porção
  E, ao tocar em "Registrar tudo", o jantar ganha um registro por item, cada um com a marca "do cardápio"

Cenário: Comi diferente
  Dado a folha "Registrar jantar" aberta
  Quando "Guilherme" desmarca "Salada de grão-de-bico" e muda a porção da omelete para 1
  E toca em "Registrar tudo"
  Então o jantar ganha só a omelete, com 1 porção e a marca "do cardápio"

Cenário: Sem cardápio para a refeição
  Dado que o cardápio de hoje não tem almoço
  Então o almoço do diário não mostra "Comi o planejado"

Cenário: Membro sem meta
  Dado que "Lia" não tem meta e o jantar planejado é "Omelete de legumes"
  Quando toca em "Comi o planejado"
  Então a folha traz o item com 1 porção (RN-ALI-MACRO-005)

Cenário: Trocar um item (decidido em 2026-12-16, DEC-526)
  Dado a folha "Registrar jantar" aberta
  E a "Salada de grão-de-bico" está com 1 porção (350 kcal)
  Quando "Guilherme" toca em "Trocar" na salada e escolhe "Arroz branco cozido" (115 kcal por escumadeira)
  Então o item passa a ser o arroz, com 3 escumadeiras (345 kcal), a quantidade que mais se aproxima das calorias da salada (RN-ALI-DIARIO-020)
  E ele pode mudar a quantidade antes de registrar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Comi o planejado | ali | — | — | and, ios, web |
| C02 Comi diferente | ali | — | — | and, ios, web |
| C03 Sem cardápio para a refeição | — | — | and, ios, web | and, ios, web |
| C04 Membro sem meta | ali | — | — | and, ios, web |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-007 — Registrar calorias rápidas

**Como** membro, **quero** registrar só as calorias de algo que comi fora, **para** não deixar o dia incompleto quando não acho o alimento.

- Origem: derivado. Regras: `RN-ALI-DIARIO-011`.

```gherkin
Cenário: Calorias rápidas
  Quando "Marina" escolhe "Calorias rápidas" no lanche da tarde e informa 250 kcal com a descrição "Café na padaria"
  Então o lanche da tarde ganha "Café na padaria · 250 kcal" sem macros

Cenário: Com macros
  Quando informa 250 kcal e proteína 8 g
  Então o item soma 8 g de proteína ao dia

Cenário: Valor fora do limite
  Quando informa 0 kcal ou mais de 5.000 kcal
  Então o app não registra e indica o limite
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Calorias rápidas | ali | — | — | and, ios, web |
| C02 Com macros | ali | — | — | and, ios, web |
| C03 Valor fora do limite | ali | — | — | and, ios, web |

### RF-ALI-DIARIO-008 — Editar e remover um registro

**Como** membro, **quero** corrigir a quantidade, a refeição ou apagar um item, **para** que o diário fique certo.

- Origem: referência Lifesum. Regras: `RN-ALI-DIARIO-006`, `-008`.

```gherkin
Cenário: Editar a quantidade
  Dado o item "Pão italiano · 2 fatias" no café da manhã
  Quando "Marina" muda para 1 fatia e salva
  Então o item e o total do dia são recalculados

Cenário: Mover para outra refeição
  Quando "Marina" muda a refeição do item para "Lanche da tarde"
  Então o item sai do café da manhã e entra no lanche da tarde

Cenário: Remover
  Quando "Marina" remove o item
  Então o item some sem pedir confirmação e o app oferece "Desfazer" por alguns segundos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Editar a quantidade | ali | — | — | and, ios, web |
| C02 Mover para outra refeição | ali | — | — | and, ios, web |
| C03 Remover | — | — | — | and, ios, web |

### RF-ALI-DIARIO-009 — Favoritos e recentes

**Como** membro, **quero** achar rápido o que eu como sempre, **para** registrar em poucos toques.

- Origem: referência Lifesum (coração no detalhe do alimento). Regras: `RN-ALI-DIARIO-009`.

```gherkin
Cenário: Marcar favorito
  Quando "Marina" toca no coração no detalhe de "Iogurte natural integral"
  Então o alimento entra nos favoritos da família
  E aparece na aba "Favoritos" ao registrar

Cenário: Recentes
  Dado que "Marina" registrou "Banana" ontem
  Quando abre "Adicionar" em qualquer refeição
  Então "Banana" aparece em "Recentes" com a última quantidade usada

Cenário: Favoritos são da família
  Dado que "Marina" favoritou o iogurte
  Então o iogurte aparece também nos favoritos de "Guilherme"
  E quando "Guilherme" o tira dos favoritos, ele sai para os dois
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar favorito | ali | — | and, ios, web | and, ios, web |
| C02 Recentes | ali | — | and, ios, web | and, ios, web |
| C03 Favoritos são da família | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-010 — Copiar uma refeição de outro dia

**Como** membro, **quero** repetir o café da manhã de ontem, **para** não registrar tudo de novo.

- Origem: derivado (comer o mesmo café da manhã é comum). Regras: `RN-ALI-DIARIO-010`.

```gherkin
Cenário: Copiar o café da manhã de ontem
  Dado que ontem "Marina" registrou iogurte e banana no café da manhã
  Quando, no café da manhã de hoje, escolhe "Copiar de outro dia" e "Ontem"
  Então os dois itens entram no café da manhã de hoje com as mesmas quantidades

Cenário: Refeição de destino já tem itens
  Dado que o café da manhã de hoje já tem um item
  Quando copia o de ontem
  Então os itens copiados se somam aos que já estavam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Copiar o café da manhã de ontem | ali | — | — | and, ios, web |
| C02 Refeição de destino já tem itens | ali | — | — | and, ios, web |

### RF-ALI-DIARIO-011 — Diário de outro membro (adulto e dependente)

**Como** responsável, **quero** registrar o que o meu filho comeu, **para** acompanhar a alimentação dele; **como** adulto, **quero** ver o diário do meu cônjuge, **para** planejar juntos.

- Origem: contexto familiar; regra de adultos (decidido em 2026-12-07: adultos veem e editam as informações uns dos outros) aplicada ao diário (decidido em 2026-12-12, ALI-P-22). Regras: `RN-ALI-DIARIO-008`; `RN-IDF-MEMBRO-005`, `-012`.

```gherkin
Cenário: Responsável registra para o dependente
  Dado que "Guilherme" é responsável por "Lia"
  Quando troca o membro do diário para "Lia" e registra o almoço dela
  Então o item entra no diário da Lia com o autor "Guilherme"

Cenário: Adulto vê o diário de outro adulto
  Dado que "Marina" e "Guilherme" são adultos da mesma família
  Quando "Guilherme" escolhe "Marina" no seletor de membro do diário
  Então vê e pode editar o diário dela

Cenário: Dependente com conta vê só o próprio
  Dado que "Lia" é dependente com conta vinculada
  Então o seletor de membro do diário não aparece para ela
  E ela registra e edita só o próprio diário

Cenário: Outro adulto da família
  Dado que "Marina" é adulta sem papel de administrador
  Então "Lia" aparece no seletor de membro do diário dela, porque todo adulto é responsável pelos dependentes (decidido em 2026-12-12, revisão r01 do 02)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável registra para o dependente | ali | — | — | and, ios, web |
| C02 Adulto vê o diário de outro adulto | — | — | and, ios, web | and, ios, web |
| C03 Dependente com conta vê só o próprio | ali | — | and, ios, web | and, ios, web |
| C04 Outro adulto da família | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-012 — Nutrientes do dia

**Como** membro, **quero** ver fibras, açúcares e sódio do que comi no dia, **para** acompanhar mais do que calorias.

- Origem: referência Lifesum (informação nutricional do alimento e da refeição); artefato `_artefatos/catalogo-de-nutrientes`; (decidido em 2026-12-12, ALI-P-27). Regras: `RN-ALI-DIARIO-013`; `RN-ALI-ALIMENTO-014`.

```gherkin
Cenário: Nutrientes somados
  Dado que os alimentos registrados hoje têm fibras e sódio informados
  Quando "Marina" abre "Nutrientes de hoje"
  Então vê a soma de cada nutriente do catálogo, na ordem do catálogo

Cenário: Nutriente com dado parcial
  Dado que um dos itens de hoje não informa sódio
  Então o sódio aparece com a nota "* Parcial: 1 item sem este dado"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Nutrientes somados | ali | — | and, ios, web | and, ios, web |
| C02 Nutriente com dado parcial | — | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-013 — Faixa recomendada de calorias por refeição

**Como** membro com meta de calorias, **quero** ver quanto é razoável comer em cada refeição, **para** distribuir a meta ao longo do dia.

- Origem: referência Lifesum ("Recommended … kcal" em cada refeição); artefato `_artefatos/catalogo-de-objetivos-nutricionais`; (decidido em 2026-12-12, ALI-P-29). Regras: `RN-ALI-DIARIO-004`.

```gherkin
Cenário: Faixa no jantar
  Dado que "Marina" tem meta de 1.800 kcal e o jantar recebe 30% da meta, com tolerância de 5 pontos
  Quando abre o diário
  Então o jantar mostra "Recomendado 450 a 630 kcal"

Cenário: Lanche da noite desligado
  Dado que a família não usa o lanche da noite no cardápio
  Então o lanche da noite do diário não mostra faixa
  E a participação dele é distribuída entre as outras refeições (RN-ALI-DIARIO-004)

Cenário: Sem meta de calorias
  Dado que "Lia" não tem meta completa
  Então nenhuma refeição mostra faixa recomendada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Faixa no jantar | ali | — | and, ios, web | and, ios, web |
| C02 Lanche da noite desligado | — | — | and, ios, web | and, ios, web |
| C03 Sem meta de calorias | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-014 — Resumo do dia: consumido, restante e por macro

**Como** membro, **quero** ver no topo do diário quanto comi, quanto falta e como estão os macros, **para** decidir a próxima refeição.

- Origem: referência Lifesum (topo do diário com "Eaten", "Remaining", meta e cartões de carboidrato, proteína e gordura; cartão "Daily intake" na busca com "Adjust macronutrients"); (decidido em 2026-12-12, ALI-P-34) (sem calorias gastas). Regras: `RN-ALI-DIARIO-003`, `RN-ALI-DIARIO-015`; `RN-ALI-MACRO-001`.

```gherkin
Cenário: Resumo com meta
  Dado que "Marina" tem meta de 1.800 kcal, 200 g de carboidrato, 110 g de proteína e 62 g de gordura
  E registrou 420 kcal hoje, com 50 g de carboidrato, 25 g de proteína e 12 g de gordura
  Quando abre o diário de hoje
  Então o topo mostra "Consumido 420", "Restam 1.380 kcal" e "Meta 1.800 kcal"
  E mostra uma barra por macro: "Carboidrato 50 / 200 g", "Proteína 25 / 110 g", "Gordura 12 / 62 g"

Cenário: Ajustar a meta pelo resumo
  Quando "Marina" toca em "Ajustar meta" no resumo
  Então o app abre a meta dela (RF-ALI-MACRO-009)

Cenário: Acima da meta
  Dado que "Marina" já registrou 1.950 kcal hoje
  Então o centro do resumo mostra só a palavra "Acima" e o número "+150 kcal", sem cor de erro

Cenário: Sem meta
  Dado que "Lia" não tem meta
  Então o topo mostra só "Consumido" e o convite "Defina uma meta para ver quanto falta."

Cenário: Resumo compacto ao adicionar
  Dado que "Guilherme" registrou 1.247 de 2.200 kcal hoje
  Quando abre "Adicionar alimento"
  Então o topo mostra o resumo compacto em uma faixa: "Restam 953 kcal", "1.247 de 2.200" e as três barras de macro, sem os números de cada macro
  E a lista de alimentos aparece logo abaixo, sem precisar rolar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Resumo com meta | ali | — | and, ios, web | and, ios, web |
| C02 Ajustar a meta pelo resumo | and, ios, web | — | — | and, ios, web |
| C03 Acima da meta | ali | — | and, ios, web | and, ios, web |
| C04 Sem meta | ali | — | and, ios, web | and, ios, web |
| C05 Resumo compacto ao adicionar | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-015 — Adicionar pelo botão principal, escolhendo a refeição

**Como** membro, **quero** um botão de adicionar sempre à mão no diário, **para** registrar sem procurar a refeição na lista.

- Origem: referência Lifesum (botão "+" que abre a escolha entre café da manhã, almoço, jantar, lanches e exercício). Regras: `RN-ALI-DIARIO-002`, `RN-ALI-DIARIO-016`; `RN-INI-RESUMO-003`.

```gherkin
Cenário: Escolher a refeição
  Dado que são 15h30 e "Marina" está no diário de hoje
  Quando toca em "Adicionar"
  Então o app mostra as refeições do dia, com "Lanche da tarde" em destaque pela janela do horário
  E a opção "Exercício"
  Quando escolhe "Almoço"
  Então abre a busca de alimentos para o almoço (RF-ALI-DIARIO-003)

Cenário: Lanche da noite desligado
  Dado que a família não usa o lanche da noite no cardápio
  Então "Lanche da noite" aparece na escolha mesmo assim, porque o diário sempre tem as cinco refeições (RN-ALI-DIARIO-002)

Cenário: Exercício
  Quando "Marina" escolhe "Exercício"
  Então o app abre o registro rápido de treino do módulo de saúde (RF-SAU-TREINO-007) para ela, na data do diário
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Escolher a refeição | — | — | and, ios, web | and, ios, web |
| C02 Lanche da noite desligado | — | — | and, ios, web | and, ios, web |
| C03 Exercício | and, ios, web | — | — | and, ios, web |

### RF-ALI-DIARIO-016 — Detalhe da refeição registrada

**Como** membro, **quero** abrir uma refeição do dia e ver o total, a faixa recomendada e os nutrientes, **para** saber se ela ficou equilibrada.

- Origem: referência Lifesum (detalhe da refeição: total, "Recommended", "Eaten", situação, distribuição de carboidrato, proteína e gordura em %, informação nutricional e "Adjust my meal"); artefato `_artefatos/catalogo-de-nutrientes`. Regras: `RN-ALI-DIARIO-004`, `RN-ALI-DIARIO-013`, `RN-ALI-DIARIO-017`; `RN-ALI-ALIMENTO-016`.

```gherkin
Cenário: Refeição abaixo da faixa
  Dado que "Marina" tem meta de 1.800 kcal e o café da manhã tem faixa recomendada de 360 a 540 kcal
  E registrou no café da manhã só 1 colher de sopa de requeijão, 64 kcal
  Quando abre o café da manhã de hoje
  Então vê os itens registrados, o "Total da refeição" de 64 kcal, "Recomendado 360 a 540 kcal" e a situação "Abaixo da faixa"
  E vê a distribuição das calorias entre carboidrato, proteína e gordura, em %
  E vê os nutrientes somados da refeição, marcados como parciais quando faltar dado

Cenário: Ajustar a refeição
  Quando toca em "Adicionar alimento" no detalhe
  Então abre a busca de alimentos para o café da manhã

Cenário: Sem meta de calorias
  Dado que "Lia" não tem meta completa
  Então o detalhe mostra o total e os nutrientes, sem faixa e sem situação
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Refeição abaixo da faixa | ali | — | and, ios, web | and, ios, web |
| C02 Ajustar a refeição | — | — | — | and, ios, web |
| C03 Sem meta de calorias | ali | — | and, ios, web | and, ios, web |

### RF-ALI-DIARIO-017 — Adicionar vários alimentos de uma vez

**Como** membro, **quero** escolher vários alimentos e registrar todos juntos, **para** montar uma refeição com menos toques.

- Origem: referência Lifesum (contador de itens escolhidos na busca, ao lado de recentes e favoritos). Regras: `RN-ALI-DIARIO-018`.

```gherkin
Cenário: Juntar e registrar
  Dado que "Marina" abriu a busca para o café da manhã
  Quando toca em "+" em "Pão italiano" e em "Manteiga" nos recentes
  Então o contador "Escolhidos" mostra 2
  Quando abre "Escolhidos", ajusta a manteiga para 1 colher de chá e toca em "Registrar 2 itens"
  Então os dois itens entram no café da manhã com as quantidades mostradas

Cenário: Desistir
  Dado que há 2 itens escolhidos
  Quando "Marina" volta ao diário sem registrar
  Então o app pergunta "Descartar 2 itens escolhidos?"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Juntar e registrar | ali | — | and, ios, web | and, ios, web |
| C02 Desistir | ali | — | — | and, ios, web |

