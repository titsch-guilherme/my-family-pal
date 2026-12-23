---
id: HU-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-22
---

# historias-de-usuario — cardapio-semanal

### RF-ALI-CARDAPIO-001 — Ver o cardápio da semana

**Como** membro da família, **quero** ver o cardápio da semana por dia, **para** saber o que será servido em cada refeição.

- Origem: protótipo `Cardapio.dc.html`; refeição pelo nome, sem horário, como no protótipo aprovado (`DIV-204`, a decidir na rodada de 2026-12-19). Regras: `RN-ALI-CARDAPIO-001`, `-003`, `-004`. Fluxo: `FL-ALI-CARDAPIO-02`.

```gherkin
Cenário: Ver um dia
  Dado que existe o cardápio da semana de 7 a 13 de dezembro
  Quando o usuário seleciona "Qua" (9)
  Então vê as refeições do dia, cada uma pelo nome (café da manhã, almoço, lanche da tarde, jantar)
  E cada refeição mostra a receita, as kcal por porção e as porções de cada membro com meta
  E vê o selo "Rascunho" ou "Aprovado"

Cenário: Semana sem cardápio
  Dado que não há cardápio para a semana
  Então o app mostra "Ainda não há cardápio para esta semana" e a ação "Gerar cardápio" (adultos)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver um dia | ali | — | and, ios, web | and, ios, web |
| C02 Semana sem cardápio | — | — | and, ios, web | and, ios, web |

### RF-ALI-CARDAPIO-002 — Gerar o cardápio da semana

**Como** membro adulto, **quero** que o app monte o cardápio da semana, **para** não planejar refeição por refeição.

- Origem: pedido (iteração 1: "um único cardápio semanal a ser planejado pelo aplicativo baseado em uma lista de receitas da família"), protótipo `Assistente.dc.html`. Regras: `RN-ALI-CARDAPIO-001` a `-007`. Fluxo: `FL-ALI-CARDAPIO-01`.

```gherkin
Cenário: Geração
  Dado que a família tem receitas elegíveis e três membros com meta
  Quando o usuário escolhe "Gerar cardápio" para a semana de 7 a 13 de dezembro
  Então o app cria um cardápio em estado Rascunho
  E usa somente receitas do catálogo da família, em refeições em que cada receita se aplica
  E define as porções de cada membro com meta para aproximar as metas
  E mostra a cobertura de cada membro (RF-ALI-CARDAPIO-003)

Cenário: Sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então "Gerar cardápio" não é oferecido

Cenário: Sem receitas
  Dado que a família não tem receitas elegíveis
  Quando o usuário tenta gerar
  Então o app explica que é preciso cadastrar receitas e leva a "Nova receita" (RF-ALI-CARDAPIO-009)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Geração | ali | — | and, ios, web | and, ios, web |
| C02 Sem permissão | ali | — | — | and, ios, web |
| C03 Sem receitas | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-003 — Ver a cobertura das metas por membro e por dia

**Como** membro adulto, **quero** ver quanto das metas de cada pessoa o cardápio atende em cada dia, **para** saber se o plano é bom.

- Origem: protótipo `Cardapio.dc.html` ("Metas atendidas no dia": Prot. 98% Carb. 97% Gord. 96% por membro); (decidido em 2026-12-12, ALI-P-03); (decidido em 2026-12-07, PQ-028). Regras: `RN-ALI-CARDAPIO-005`, `RN-ALI-MACRO-006`.

```gherkin
Cenário: Cobertura do dia
  Dado que o dia tem refeições e "Marina" tem meta de proteína 120 g
  E as porções dela somam 118 g de proteína no dia
  Então o app mostra para ela "Prot. 98%"
  E marca como atendido o que está entre 90% e 110%

Cenário: Valores da meta não aparecem
  Dado que o usuário é "Guilherme" e "Marina" é adulta
  Então ele vê a cobertura % de Marina; os gramas da meta dela também são visíveis a adultos (PQ-028)

Cenário: Membro sem meta
  Dado que "Lia" não tem meta
  Então ele aparece como "sem meta" e sem cobertura
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cobertura do dia | ali | — | and, ios, web | and, ios, web |
| C02 Valores da meta não aparecem | ali | — | and, ios, web | and, ios, web |
| C03 Membro sem meta | ali | — | and, ios, web | and, ios, web |

### RF-ALI-CARDAPIO-004 — Ajustar uma refeição

**Como** membro adulto, **quero** trocar a receita de uma refeição, remover ou ajustar porções, **para** adaptar o plano à semana.

- Origem: protótipo `Cardapio.dc.html` (rascunho, depois aprovação); (decidido em 2026-12-12, ALI-P-05); troca que mantém as calorias (decidido em 2026-12-16, DEC-526, feedback ALI-07). Regras: `RN-ALI-CARDAPIO-003`, `-004`, `-009`. Fluxo: `FL-ALI-CARDAPIO-02`.

```gherkin
Cenário: Trocar a receita
  Dado o cardápio em rascunho
  E a porção de "Guilherme" no jantar de quarta tem 620 kcal
  Quando o usuário troca o jantar de quarta por "Sopa de legumes com frango"
  Então a refeição passa a usar a receita escolhida
  E a porção sugerida para "Guilherme" é a que mais se aproxima de 620 kcal da nova receita (RN-ALI-CARDAPIO-009)
  E ele pode mudar essa porção, e a cobertura do dia é atualizada

Cenário: Ajustar porção manualmente
  Quando o usuário altera a porção de um membro para 1,5
  Então a porção fica marcada como manual e a cobertura é recalculada

Cenário: Receita de categoria incompatível
  Quando o usuário escolhe uma receita de "Lanches" para o jantar
  Então o app avisa que a categoria não combina e pede confirmação (permitido)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Trocar a receita | ali | — | — | and, ios, web |
| C02 Ajustar porção manualmente | ali | — | — | and, ios, web |
| C03 Receita de categoria incompatível | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-005 — Aprovar o cardápio

**Como** membro adulto, **quero** aprovar o cardápio, **para** que ele passe a ser o plano oficial da família.

- Origem: protótipo `Cardapio.dc.html` ("Aprovar cardápio da semana"); (decidido em 2026-12-12, ALI-P-05). Regras: `RN-ALI-CARDAPIO-002`, `-010`.

```gherkin
Cenário: Aprovação
  Dado o cardápio da semana em Rascunho
  Quando o usuário toca em "Aprovar" e confirma
  Então o estado muda para Aprovado
  E a cobertura e as metas daquele momento ficam guardadas

Cenário: Edição de cardápio aprovado
  Dado o cardápio Aprovado
  Quando o usuário ajusta uma refeição
  Então o cardápio continua Aprovado e a alteração é registrada (decidido em 2026-12-12, ALI-P-05)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aprovação | ali | — | — | and, ios, web |
| C02 Edição de cardápio aprovado | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-006 — Gerar de novo, substituindo o cardápio existente

**Como** membro adulto, **quero** gerar outro cardápio quando não gostei do atual, **para** ter alternativas.

- Origem: derivado. Regras: `RN-ALI-CARDAPIO-001`, `-002`. Fluxo: `FL-ALI-CARDAPIO-01`.

```gherkin
Cenário: Substituição com confirmação
  Dado que a semana já tem um cardápio (Rascunho ou Aprovado)
  Quando o usuário pede para gerar de novo
  Então o app avisa que o cardápio atual será substituído
  E só gera após a confirmação simples
  E o novo cardápio nasce em Rascunho

Cenário: Cancelar
  Quando o usuário cancela a confirmação
  Então o cardápio atual permanece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Substituição com confirmação | ali | — | — | and, ios, web |
| C02 Cancelar | — | — | — | and, ios, web |

### RF-ALI-CARDAPIO-008 — Navegar entre semanas e consultar semanas passadas

**Como** membro, **quero** ver outras semanas, **para** planejar adiante e consultar o que foi servido.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-20); deslizar (decidido em 2026-12-16, DEC-526, feedback ALI-02). Regras: `RN-ALI-CARDAPIO-011`.

```gherkin
Cenário: Navegação
  Quando o usuário avança para a semana seguinte
  Então vê o cardápio dela ou o estado "Ainda não há cardápio para esta semana"

Cenário: Semana passada
  Quando o usuário abre uma semana que já terminou
  Então vê o cardápio em modo somente leitura

Cenário: Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526)
  Dado o cardápio de uma semana, numa tela de toque
  Quando o usuário desliza o cardápio da direita para a esquerda
  Então vê a semana seguinte, como pela seta para frente
  E, deslizando da esquerda para a direita, volta para a semana anterior
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Navegação | — | — | and, ios, web | and, ios, web |
| C02 Semana passada | ali | — | and, ios, web | and, ios, web |
| C03 Deslizar para mudar a semana (decidido em 2026-12-16, DEC-526) | — | — | — | and, ios |

### RF-ALI-CARDAPIO-009 — Avisos quando não é possível atender as metas

**Como** membro adulto, **quero** ser avisado quando o catálogo ou as metas não permitem um bom plano, **para** saber o que fazer.

- Origem: derivado; (decidido em 2026-12-12, ALI-P-07); avisos dispensáveis e empilhados: feedback ALI-04 (`BL-ALI-CARDAPIO-02`), dispensa por membro e volta ao gerar ou ajustar (decidido em 2026-12-19, resposta 2A da rodada r18). Regras: `RN-ALI-CARDAPIO-007`, `RN-ALI-CARDAPIO-015`. Componente: `BannerStack`. Tela: `Cardapio` (estados `rascunho`, `aprovado` e `avisos`).

```gherkin
Cenário: Cobertura baixa
  Dado que, mesmo com os melhores ajustes, a proteína de "Marina" fica em 70% no dia
  Então o dia mostra o aviso "Meta de proteína de Marina não atendida"
  E sugere cadastrar receitas ou revisar a meta

Cenário: Ninguém tem meta
  Dado que nenhum membro tem meta
  Quando o usuário gera o cardápio
  Então o app gera com porção padrão, avisa que não há cobertura a calcular e leva a "Metas diárias de macros"

Cenário: Poucas receitas
  Dado que há menos receitas elegíveis do que o necessário para variar
  Então o app repete receitas acima do limite de variedade e avisa

Cenário: Vários avisos viram um
  Dado o rascunho da semana com os avisos "Meta de proteína de Marina não atendida", "Poucas receitas compatíveis com as restrições da família" e "Há poucas receitas para variar"
  Quando "Guilherme" abre o Cardápio
  Então vê só o primeiro aviso, com "Mais 2 avisos"
  E, ao tocar em "Mais 2 avisos", vê os três avisos e "Mostrar menos"

Cenário: Dispensar um aviso
  Dado o rascunho com o aviso "Meta de proteína de Marina não atendida"
  Quando "Guilherme" toca em "Fechar aviso" nesse aviso
  Então o aviso some para ele, em todos os aparelhos
  E "Marina" continua vendo o aviso

Cenário: O aviso dispensado volta quando o cardápio muda
  Dado que "Guilherme" dispensou o aviso "Meta de proteína de Marina não atendida"
  Quando alguém ajusta uma refeição da semana ou gera o cardápio de novo
  E a meta de proteína de "Marina" continua não atendida
  Então o aviso volta para "Guilherme"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cobertura baixa | ali | — | and, ios, web | and, ios, web |
| C02 Ninguém tem meta | ali | — | — | and, ios, web |
| C03 Poucas receitas | ali | — | — | and, ios, web |
| C04 Vários avisos viram um | — | — | and, ios, web | and, ios, web |
| C05 Dispensar um aviso | ali | — | — | and, ios, web |
| C06 O aviso dispensado volta quando o cardápio muda | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-010 — Replicar (duplicar) uma refeição

**Como** membro adulto, **quero** copiar a refeição de ontem (por exemplo, a janta) para outra refeição de hoje (por exemplo, o almoço), **para** cozinhar uma vez só e planejar mais rápido.

- Origem: (decidido em 2026-12-07, PQ-145). Regras: `RN-ALI-CARDAPIO-012`. Status: proposto (feature de backlog, a detalhar). Substitui o antigo tipo "sobra", que deixa de existir.

```gherkin
Cenário: Replicar uma refeição
  Dado que o jantar de segunda é "Frango ao curry com arroz integral"
  Quando o usuário escolhe "Repetir em outros dias" no jantar de segunda e seleciona o almoço de terça como destino
  Então o almoço de terça passa a ter a mesma receita e as mesmas porções, como uma refeição comum
  E a cobertura de terça é recalculada com as metas vigentes

Cenário: Cópia independente
  Dado que o almoço de terça foi replicado do jantar de segunda
  Quando o usuário altera ou remove o jantar de segunda
  Então o almoço de terça não muda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Replicar uma refeição | ali | — | — | and, ios, web |
| C02 Cópia independente | — | — | — | and, ios, web |

### RF-ALI-CARDAPIO-012 — Replicar (duplicar) um cardápio semanal anterior

**Como** membro adulto, **quero** copiar o cardápio de uma semana anterior para outra semana, **para** repetir uma semana que funcionou.

- Origem: (decidido em 2026-12-07, PQ-145). Regras: `RN-ALI-CARDAPIO-012`, `RN-ALI-CARDAPIO-011`. Status: proposto (feature de backlog, a detalhar).

```gherkin
Cenário: Replicar a semana passada
  Dado que existe cardápio da semana passada
  Quando o usuário escolhe "Repetir uma semana" e seleciona a semana atual como destino
  Então a semana atual recebe as refeições copiadas, em Rascunho, com cobertura recalculada
  E, se a semana atual já tinha cardápio, o app pede confirmação simples antes de substituí-lo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Replicar a semana passada | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-011 — Consultar o cardápio de hoje

**Como** membro da família, **quero** ver rápido o que há para cada refeição hoje, **para** seguir o plano sem abrir a semana.

- Origem: jornada `VIS-JOR-04` (consulta). Regras: `RN-ALI-CARDAPIO-001`.

```gherkin
Cenário: Hoje
  Dado que há cardápio para a semana atual
  Quando o usuário abre "hoje"
  Então vê a receita do jantar de hoje e as porções dele (se tiver meta)

Cenário: Cardápio em rascunho
  Dado que o cardápio da semana está em Rascunho
  Então o app mostra o conteúdo com o selo "Rascunho"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Hoje | ali | — | and, ios, web | and, ios, web |
| C02 Cardápio em rascunho | — | — | and, ios, web | and, ios, web |

### RF-ALI-CARDAPIO-013 — Guia de primeiro uso do cardápio

**Como** membro adulto de uma família que ainda não tem cardápio, **quero** ver os passos que deixam o cardápio consistente e quanto falta em cada um, **para** gerar o primeiro cardápio sem refeições vazias nem metas não atendidas.

- Origem: feedback ALI-01 da primeira rodada de feedbacks (`BL-ALI-GUIA-01`); substitui só a parte de alimentação dos primeiros passos do Início (decidido em 2026-12-16, relatório da rodada); quantidades de receitas por refeição (decidido em 2026-12-19, ALI-P-37). Regras: `RN-ALI-CARDAPIO-014`; `RN-ALI-MACRO-004`; `RN-ALI-RECEITA-002`. Componente: `SetupGuide`, que o Início reaproveita (`BL-INI-GUIA-01`). Tela: `Cardapio` (estado `guia`).

```gherkin
Cenário: Família sem cardápio vê o guia
  Dado que a família de "Guilherme" nunca teve cardápio
  E "Guilherme" tem meta e "Marina" não tem
  E a família tem 1 receita de café da manhã, 3 de almoço e jantar e nenhuma de lanche
  Quando "Guilherme" abre o Cardápio
  Então vê o guia "Prepare o primeiro cardápio" com 1 de 4 passos feitos
  E os passos "Meta de cada adulto" (1 de 2 adultos), "Receitas de café da manhã" (1 de 2), "Receitas de almoço e jantar" (feito) e "Receitas de lanche" (0 de 2)

Cenário: Cada passo leva à tela certa
  Dado o guia do cardápio aberto
  Quando "Guilherme" toca em "Calcular" no passo "Meta de cada adulto"
  Então abre a meta nutricional de "Marina", o primeiro adulto sem meta
  E, ao tocar em "Adicionar" num passo de receitas, abre Receitas com o filtro daquela refeição

Cenário: Passo feito fica marcado
  Dado o guia com "Receitas de lanche" em 0 de 2
  Quando a família passa a ter 2 receitas de lanche
  E "Guilherme" volta ao Cardápio
  Então o passo aparece como feito e o guia conta 2 de 4 passos

Cenário: Gerar sem terminar o guia
  Dado o guia com passos por fazer
  Quando "Guilherme" toca em "Gerar cardápio"
  Então o cardápio é gerado mesmo assim, com os avisos do melhor esforço (RN-ALI-CARDAPIO-007)

Cenário: O guia some com o primeiro cardápio
  Dado que a família gerou o primeiro cardápio
  Quando qualquer membro abre o Cardápio de uma semana sem cardápio
  Então vê "Ainda não há cardápio para esta semana" sem o guia (RF-ALI-CARDAPIO-001 C02)

Cenário: Dispensar o guia
  Quando "Guilherme" toca em "Dispensar" no guia
  Então o guia some para ele, em todos os aparelhos, e "Marina" continua vendo o guia
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Família sem cardápio vê o guia | ali | — | and, ios, web | and, ios, web |
| C02 Cada passo leva à tela certa | — | — | — | and, ios, web |
| C03 Passo feito fica marcado | ali | — | — | and, ios, web |
| C04 Gerar sem terminar o guia | — | — | — | and, ios, web |
| C05 O guia some com o primeiro cardápio | ali | — | — | and, ios, web |
| C06 Dispensar o guia | ali | — | — | and, ios, web |

### RF-ALI-CARDAPIO-014 — Ajustar os ingredientes flexíveis à meta de cada membro

**Como** membro adulto, **quero** que o cardápio aumente ou diminua os ingredientes flexíveis de cada pessoa, **para** a mesma refeição atender a família inteira sem sobrecarregar uma refeição só.

- Origem: feedback ALI-09 (pedido do responsável em 2026-12-22): "sempre tentando mexer o minimo possivel de uma receita" e "aumenta o pão do cafe da manha, o arroz no almoco, o macarrao na janta, para não sobrecarregar uma refeição só". Regras: `RN-ALI-CARDAPIO-017`, `RN-ALI-CARDAPIO-018`; `RN-ALI-CARDAPIO-004`, `-005`, `-007`. Cálculo no serviço (ADR-0050). Tela: `Cardapio` (estados `semanaFlexivel`, `refeicaoFlexivel` e `hojeFlexivel`).

```gherkin
Cenário: Ajuste distribuído no dia
  Dado que o pão de "Pão com ovos mexidos" e o arroz de "Frango ao curry com arroz" são flexíveis
  E que, com as porções calculadas, "Guilherme" chega a 79% do carboidrato no sábado
  Quando a família gera o cardápio
  Então o pão dele no café da manhã passa de 120 g para 150 g e o arroz no almoço passa de 46 g para 60 g
  E o carboidrato dele no sábado chega a 90%

Cenário: Dia que já atende a meta
  Dado que as calorias e os macros de "Guilherme" na segunda já estão entre 90% e 110%
  Quando a família gera o cardápio
  Então os ingredientes flexíveis da segunda ficam na quantidade da receita

Cenário: Só o que precisa muda
  Dado que o frango e o arroz de "Frango ao curry com arroz" são flexíveis
  E que falta só carboidrato no dia de "Marina"
  Quando a família gera o cardápio
  Então só o arroz dela aumenta
  E o frango, o leite de coco e os outros ingredientes ficam na quantidade da receita

Cenário: Diminuir quando passa da meta
  Dado que, com as porções calculadas, "Marina" chega a 125% do carboidrato no dia
  Quando a família gera o cardápio
  Então os ingredientes flexíveis com carboidrato diminuem para ela, na mesma proporção em cada refeição, até o dia entrar na faixa

Cenário: Limite do ajuste
  Dado que a meta de carboidrato de "Guilherme" pede mais que o dobro do pão e do arroz das receitas
  Quando a família gera o cardápio
  Então o pão e o arroz dele param no dobro da quantidade da receita
  E o dia mostra o aviso "Meta de carboidrato de Guilherme não atendida" (RF-ALI-CARDAPIO-009)

Cenário: Membro sem meta
  Dado que "Lia" não tem meta
  Quando a família gera o cardápio
  Então "Lia" fica com a quantidade da receita em todos os ingredientes

Cenário: Ver as próprias quantidades
  Dado o cardápio com o arroz de "Guilherme" ajustado para 60 g no almoço
  Quando "Guilherme" abre o dia no Cardápio
  Então o cartão do almoço mostra "Para você: 60 g de arroz branco cru"
  E as refeições sem ajuste ficam como antes

Cenário: Ver as quantidades de todos e o total a preparar
  Quando "Guilherme" abre "Ajustar refeição" nesse almoço
  Então vê, em "Ingredientes flexíveis", o arroz com 46 g por porção na receita, 60 g para ele, 60 g para "Marina" e 46 g para "Lia"
  E vê "Preparar 166 g no total"

Cenário: Mudar uma quantidade à mão
  Dado "Ajustar refeição" aberto nesse almoço
  Quando "Guilherme" muda o arroz de "Marina" para 50 g e salva
  Então a quantidade fica como manual, o total a preparar passa a 156 g e a cobertura do dia é recalculada
  E gerar o cardápio de novo descarta a mudança

Cenário: Registrar o que estava no cardápio
  Dado o almoço com o arroz de "Guilherme" ajustado para 60 g
  Quando "Guilherme" registra "Comi o planejado" no almoço
  Então o registro usa as calorias e os macros com 60 g de arroz

Cenário: Receita sem ingrediente flexível
  Dado que nenhuma receita da família tem ingrediente flexível
  Quando a família gera o cardápio
  Então o app muda só as porções inteiras, como antes (RN-ALI-CARDAPIO-004)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ajuste distribuído no dia | ali | — | and, ios, web | and, ios, web |
| C02 Dia que já atende a meta | ali | — | — | — |
| C03 Só o que precisa muda | ali | — | — | — |
| C04 Diminuir quando passa da meta | ali | — | — | — |
| C05 Limite do ajuste | ali | — | — | — |
| C06 Membro sem meta | ali | — | — | — |
| C07 Ver as próprias quantidades | — | — | and, ios, web | and, ios, web |
| C08 Ver as quantidades de todos e o total a preparar | ali | — | and, ios, web | and, ios, web |
| C09 Mudar uma quantidade à mão | ali | — | — | and, ios, web |
| C10 Registrar o que estava no cardápio | ali | — | — | and, ios, web |
| C11 Receita sem ingrediente flexível | ali | — | — | — |
