---
id: HU-ALI-RESTRICAO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-31
---

# historias-de-usuario — preferencias-e-restricoes

Alergia e intolerância são **dado de saúde**: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Toda a capacidade depende de (decidido em 2026-12-12, ALI-P-26). Dietas e alérgenos: `_artefatos/catalogo-de-restricoes-alimentares`.

### RF-ALI-RESTRICAO-001 — Definir a dieta do membro

**Como** membro adulto, **quero** dizer que sou vegetariano, **para** que o cardápio e os avisos considerem isso.

- Origem: referência Lifesum ("Food preferences": Vegan, Vegetarian, Pescatarian); artefato `_artefatos/catalogo-de-restricoes-alimentares`; (decidido em 2026-12-12, ALI-P-26). Regras: `RN-ALI-RESTRICAO-001`, `-002`, `-007`. Fluxo: `FL-ALI-RESTRICAO-01`.

```gherkin
Cenário: Escolher uma dieta
  Dado que "Marina" não tem dieta definida
  Quando abre "Dieta e alergias" no perfil, escolhe "Vegetariana" e salva
  Então a dieta dela passa a ser "Vegetariana"

Cenário: Uma dieta por vez
  Dado que "Marina" é "Vegetariana"
  Quando escolhe "Vegana"
  Então a dieta passa a ser "Vegana" e "Vegetariana" deixa de estar marcada

Cenário: Sem dieta
  Quando "Marina" escolhe "Sem dieta específica" e salva
  Então ela volta a não ter dieta
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Escolher uma dieta | ali | — | — | and, ios, web |
| C02 Uma dieta por vez | — | — | — | and, ios, web |
| C03 Sem dieta | ali | — | — | and, ios, web |

### RF-ALI-RESTRICAO-002 — Definir alergias e intolerâncias do membro

**Como** membro adulto, **quero** marcar que sou intolerante à lactose, **para** ser avisado e não receber receitas com leite no cardápio.

- Origem: referência Lifesum ("Allergies": nuts, fish, shellfish, egg, milk, lactose, gluten, wheat); artefato `_artefatos/catalogo-de-restricoes-alimentares` (alérgenos principais dos EUA); (decidido em 2026-12-12, ALI-P-26). Regras: `RN-ALI-RESTRICAO-001`, `-002`, `-007`.

```gherkin
Cenário: Marcar alergias
  Quando "Guilherme" liga "Intolerância à lactose" e "Alergia a amendoim" e salva
  Então as duas ficam nas restrições dele

Cenário: Salvar só quando muda
  Dado que nada mudou na tela
  Então "Salvar" fica desativado

Cenário: Aviso de saúde
  Quando "Guilherme" abre "Dieta e alergias" pela primeira vez
  Então o app avisa que os avisos dependem dos dados dos alimentos e não substituem orientação médica
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar alergias | ali | — | — | and, ios, web |
| C02 Salvar só quando muda | ali | — | and, ios, web | and, ios, web |
| C03 Aviso de saúde | — | — | and, ios, web | and, ios, web |

### RF-ALI-RESTRICAO-003 — Restrições de um dependente

**Como** responsável, **quero** marcar a alergia a amendoim da minha filha, **para** que a família toda planeje sem amendoim nas refeições dela.

- Origem: contexto familiar; `RN-IDF-MEMBRO-005`. Regras: `RN-ALI-RESTRICAO-007`.

```gherkin
Cenário: Responsável define
  Dado que "Guilherme" é responsável por "Lia"
  Quando abre "Dieta e alergias" no perfil da Lia e liga "Alergia a amendoim"
  Então a alergia fica nas restrições da Lia

Cenário: Outro adulto da família
  Dado que "Marina" é adulta sem papel de administrador
  Então ela também vê e altera as alergias da Lia (decidido em 2026-12-12, revisão r01 do 02)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Responsável define | ali | — | — | and, ios, web |
| C02 Outro adulto da família | ali | — | and, ios, web | and, ios, web |

### RF-ALI-RESTRICAO-004 — Cardápio respeita as restrições de quem come

**Como** quem planeja o cardápio, **quero** que o app não proponha receitas que alguém da família não pode comer, **para** não ter que conferir cada refeição.

- Origem: derivado do cardápio único da família; (decidido em 2026-12-12, ALI-P-26). Regras: `RN-ALI-RESTRICAO-004`, `-005`; `RN-ALI-CARDAPIO-007`.

```gherkin
Cenário: Receita com alérgeno fica de fora
  Dado que "Lia" tem alergia a amendoim
  E a receita "Frango xadrez com amendoim" tem amendoim
  Quando a família gera o cardápio da semana
  Então "Frango xadrez com amendoim" não entra em nenhuma refeição

Cenário: Dieta de um membro
  Dado que "Marina" é vegetariana
  Quando a família gera o cardápio
  Então todas as refeições do cardápio são compatíveis com a dieta vegetariana

Cenário: Poucas receitas compatíveis
  Dado que as restrições deixam menos receitas compatíveis do que o cardápio precisa
  Quando a família gera o cardápio
  Então o app gera o que dá e avisa "Poucas receitas compatíveis com as restrições da família" (RN-ALI-CARDAPIO-007)
  E lista as restrições que mais limitaram

Cenário: Troca manual de receita
  Dado um cardápio gerado
  Quando alguém troca uma receita por outra que tem amendoim
  Então o app avisa que "Lia" tem alergia a amendoim e pede confirmação antes de trocar

Cenário: Restrições de alguém não lidas na página da refeição
  Dado que o app não conseguiu ler as restrições de "Lia"
  E que o almoço tem leite, e "Guilherme" é intolerante à lactose
  Quando o usuário abre o almoço no cardápio
  Então vê "Não foi possível ler as restrições de Lia.", com "Tentar de novo"
  E continua vendo o aviso do leite para "Guilherme"

Cenário: Trocar a receita sem ler as restrições de alguém
  Dado que o app não conseguiu ler as restrições de "Lia"
  E que "Strogonoff leve de frango" tem leite, e "Guilherme" é intolerante à lactose
  Quando o usuário escolhe "Strogonoff leve de frango" para o almoço
  Então o app pede confirmação, avisa do leite para "Guilherme" e diz que não leu as restrições de "Lia"
  E pede a confirmação também quando a receita não tem conflito com quem foi lido

Cenário: Trocar sem ler a lista de membros
  Dado que o app não conseguiu ler a lista de membros da família
  Quando o usuário escolhe "Sopa de lentilha" para o almoço
  Então o app pede confirmação e diz "Não foi possível ler as restrições de todos."
  E "Usar mesmo assim" faz a troca
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Receita com alérgeno fica de fora | ali | — | — | and, ios, web |
| C02 Dieta de um membro | ali | — | — | and, ios, web |
| C03 Poucas receitas compatíveis | ali | — | and, ios, web | and, ios, web |
| C04 Troca manual de receita | ali | — | — | and, ios, web |
| C05 Restrições de alguém não lidas na página da refeição | and, ios, web | — | and, ios, web | — |
| C06 Trocar a receita sem ler as restrições de alguém | and, ios, web | — | and, ios, web | — |
| C07 Trocar sem ler a lista de membros | and, ios, web | — | and, ios, web | — |

### RF-ALI-RESTRICAO-005 — Avisos de restrição no alimento, na receita e no diário

**Como** membro, **quero** ver o aviso quando um alimento tem algo que eu não posso comer, **para** decidir antes de usar.

- Origem: derivado. Regras: `RN-ALI-RESTRICAO-003`, `-006`; `RN-ALI-DIARIO-012`.

```gherkin
Cenário: Detalhe do alimento
  Dado que "Guilherme" é intolerante à lactose
  Quando abre o detalhe de "Iogurte natural integral", marcado com leite
  Então vê o aviso "Contém leite: atenção à intolerância à lactose de Guilherme"

Cenário: Receita
  Quando "Guilherme" abre uma receita com um ingrediente marcado com leite
  Então a receita mostra o aviso com o ingrediente e o membro afetado

Cenário: Alimento sem informação
  Dado um alimento da família sem alérgenos informados
  Então o detalhe mostra "Alérgenos não informados" e nenhum aviso
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Detalhe do alimento | ali | — | and, ios, web | and, ios, web |
| C02 Receita | — | — | and, ios, web | and, ios, web |
| C03 Alimento sem informação | ali | — | and, ios, web | and, ios, web |

### RF-ALI-RESTRICAO-006 — Marcar alérgenos e dietas de um alimento da família

**Como** membro adulto, **quero** marcar que o pão da padaria tem trigo e ovo, **para** que os avisos e o cardápio funcionem com os alimentos que cadastro.

- Origem: derivado. Regras: `RN-ALI-RESTRICAO-003`, `-006`; `RN-ALI-ALIMENTO-005`.

```gherkin
Cenário: Marcar depois de cadastrar
  Dado que "Marina" cadastrou "Pão da padaria"
  Quando abre "Alérgenos e dietas" do alimento e marca "Trigo" e "Ovo"
  Então o alimento guarda os dois alérgenos

Cenário: Alimento do catálogo base
  Dado um item do catálogo base com alérgenos informados pela fonte
  Quando é adicionado ao catálogo da família
  Então os alérgenos são copiados com os valores (RN-ALI-ALIMENTO-003)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar depois de cadastrar | — | — | — | and, ios, web |
| C02 Alimento do catálogo base | ali | — | — | and, ios, web |

