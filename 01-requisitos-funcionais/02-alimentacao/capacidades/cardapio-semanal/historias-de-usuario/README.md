---
id: HU-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-31
---

# historias-de-usuario — cardapio-semanal

### RF-ALI-CARDAPIO-001 — Ver o cardápio da semana

**Como** membro da família, **quero** ver o cardápio da semana por dia, **para** saber o que será servido em cada refeição.

- Origem: protótipo `Cardapio.dc.html`; refeição pelo nome, sem horário, como no protótipo aprovado (`DIV-204`, a decidir na rodada de 2026-12-19). Regras: `RN-ALI-CARDAPIO-001`, `-003`, `-004`, `-028`. Fluxo: `FL-ALI-CARDAPIO-02`.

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

Cenário: Virada do dia
  Dado o Cardápio aberto em hoje, sábado, 12
  Quando passa da meia-noite, ou "Marina" volta para o app no domingo
  Então o Cardápio mostra o domingo, 13, como hoje (RN-ALI-CARDAPIO-028)
  Mas, se ela estiver em "Ajustar refeição", a tela continua no sábado até ela salvar ou sair
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver um dia | ali | — | and, ios, web | and, ios, web |
| C02 Semana sem cardápio | — | — | and, ios, web | and, ios, web |
| C03 Virada do dia | and, ios, web | — | — | — |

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

**Como** membro adulto, **quero** trocar, adicionar ou tirar um item de uma refeição e ajustar porções, **para** adaptar o plano à semana.

- Origem: protótipo `Cardapio.dc.html` (rascunho, depois aprovação); (decidido em 2026-12-12, ALI-P-05); troca que mantém as calorias (decidido em 2026-12-16, DEC-526, feedback ALI-07). Regras: `RN-ALI-CARDAPIO-003`, `-004`, `-009`, `-026`, `-027`. Fluxo: `FL-ALI-CARDAPIO-02`.

```gherkin
Cenário: Trocar a receita
  Dado o cardápio em rascunho
  E a porção de "Guilherme" no jantar de quarta tem 620 kcal
  Quando o usuário toca em "Trocar" no jantar de quarta e escolhe "Sopa de legumes com frango" na busca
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
| C02 Semana passada | ali | — | and, ios, web | — |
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

- Origem: feedback ALI-09 (pedido do responsável em 2026-12-22); exemplos refeitos com 1 porção e limite no triplo (pedido do responsável em 2026-12-27, RF-ALI-CARDAPIO-017): "sempre tentando mexer o minimo possivel de uma receita" e "aumenta o pão do cafe da manha, o arroz no almoco, o macarrao na janta, para não sobrecarregar uma refeição só". Regras: `RN-ALI-CARDAPIO-017`, `RN-ALI-CARDAPIO-018`; `RN-ALI-CARDAPIO-004`, `-005`, `-007`. Cálculo no serviço (ADR-0050). Tela: `Cardapio` (estados `semanaFlexivel`, `refeicaoFlexivel` e `hojeFlexivel`).

```gherkin
Cenário: Ajuste distribuído no dia
  Dado que o pão de "Pão com ovos mexidos" e o arroz de "Frango ao curry com arroz" são flexíveis
  E que, com 1 porção dessas duas receitas, "Guilherme" chega a 85% das calorias e 71% do carboidrato no sábado
  Quando a família gera o cardápio
  Então o pão dele no café da manhã passa de 60 g para 100 g e o arroz no almoço passa de 46 g para 80 g
  E ele chega a 95% das calorias e 91% do carboidrato no sábado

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
  Dado que a meta de carboidrato de "Guilherme" pede mais que o triplo do pão e do arroz das receitas
  Quando a família gera o cardápio
  Então o pão e o arroz dele param no triplo da quantidade da receita
  E o dia mostra o aviso "Meta de carboidrato de Guilherme não atendida" (RF-ALI-CARDAPIO-009)

Cenário: Membro sem meta
  Dado que "Lia" não tem meta
  Quando a família gera o cardápio
  Então "Lia" fica com a quantidade da receita em todos os ingredientes

Cenário: Ver as próprias quantidades
  Dado o cardápio com o arroz de "Guilherme" ajustado para 80 g no almoço
  Quando "Guilherme" abre o dia no Cardápio
  Então o cartão do almoço mostra "Para você: 80 g de arroz branco cru"
  E as refeições sem ajuste ficam como antes

Cenário: Ver as quantidades de todos e o total a preparar
  Quando "Guilherme" abre "Ajustar refeição" nesse almoço
  Então vê, em "Ingredientes flexíveis", o arroz com 46 g por porção na receita e 80 g para ele
  E, ao escolher cada pessoa, vê 60 g para "Marina" e 46 g para "Lia" (RF-ALI-CARDAPIO-015)
  E vê "Preparar 186 g no total", com a parte de cada um

Cenário: Mudar uma quantidade à mão
  Dado "Ajustar refeição" aberto nesse almoço
  Quando "Guilherme" muda o arroz de "Marina" para 50 g e salva
  Então a quantidade fica como manual, o total a preparar passa a 176 g e a cobertura do dia é recalculada
  E gerar o cardápio de novo descarta a mudança

Cenário: Registrar o que estava no cardápio
  Dado o almoço com o arroz de "Guilherme" ajustado para 80 g
  Quando "Guilherme" registra "Comi o planejado" no almoço
  Então o registro usa as calorias e os macros com 80 g de arroz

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

### RF-ALI-CARDAPIO-015 — Ajustar a refeição pela barra e ver o impacto no dia de cada pessoa

**Como** membro adulto, **quero** ajustar a porção e os ingredientes de cada pessoa numa barra e ver na hora como fica o dia dela, **para** decidir a quantidade sem fazer conta nem voltar à semana.

- Origem: pedido do responsável em 2026-12-27: "ao ajustar refeição do cardápio quero ver o impacto nas calorias do dia para a pessoa sendo ajustada, e quero fazer o ajuste por progressbar também". Regras: `RN-ALI-CARDAPIO-020`; `RN-ALI-CARDAPIO-004`, `-005`, `-016`, `-018`; `RN-ALI-MACRO-006`. Componente: `Slider`. Tela: `Cardapio` (estados `refeicao`, `refeicaoFlexivel`, `refeicaoFlexivelMarina`, `refeicaoFlexivelLia`, `trocarReceita`).

```gherkin
Cenário: Ver o impacto enquanto arrasta
  Dado "Ajustar refeição" aberto no almoço de sábado, com "Guilherme" escolhido
  E o dia dele em 2.094 de 2.200 kcal, com 80 g de arroz
  Quando "Guilherme" arrasta a barra do arroz para 100 g
  Então vê o dia passar de 2.094 para 2.167 kcal antes de salvar
  E o carboidrato do dia passa de 91% para 97%

Cenário: Trocar de pessoa sem perder o ajuste
  Dado que "Guilherme" mudou o próprio arroz para 100 g
  Quando escolhe "Marina" e muda o arroz dela para 50 g
  Então o impacto mostrado é o do dia de "Marina"
  E, ao tocar em "Salvar", as duas mudanças são gravadas e o total a preparar passa a 196 g

Cenário: Ajustar a porção pela barra
  Dado o jantar de sábado com "Omelete de legumes", que não tem ingrediente flexível
  Quando "Guilherme" arrasta a barra da porção de 1,25 para 1,5
  Então a barra anda de 0,25 em 0,25, a refeição passa de 513 para 615 kcal e o dia passa de 2.094 para 2.197 kcal

Cenário: Digitar o valor
  Quando "Guilherme" toca em "80 g", ao lado da barra do arroz, e digita 150
  Então a quantidade fica em 150 g, mesmo passando do fim da barra, e a barra fica cheia

Cenário: Pessoa sem meta
  Dado que "Lia" não tem meta
  Quando "Guilherme" escolhe "Lia"
  Então vê o total de calorias do dia dela, antes e depois, sem porcentagem nem quanto falta

Cenário: Voltar ao calculado
  Dado que o arroz de "Marina" foi mudado à mão para 50 g
  Quando "Guilherme" toca em "Voltar ao calculado"
  Então o arroz dela volta a 60 g e deixa de ser manual

Cenário: Barra com leitor de tela e teclado
  Quando a pessoa usa a barra do arroz com o leitor de tela ou com o teclado
  Então ouve "Arroz branco cru, 80 g, na receita 46 g" e muda a quantidade de 5 em 5 g
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ver o impacto enquanto arrasta | ali, and, ios, web | — | and, ios, web | and, ios, web |
| C02 Trocar de pessoa sem perder o ajuste | ali, and, ios, web | — | and, ios, web | and, ios, web |
| C03 Ajustar a porção pela barra | and, ios, web | — | and, ios, web | and, ios, web |
| C04 Digitar o valor | and, ios, web | — | — | and, ios, web |
| C05 Pessoa sem meta | ali | — | and, ios, web | and, ios, web |
| C06 Voltar ao calculado | ali | — | — | and, ios, web |
| C07 Barra com leitor de tela e teclado | and, ios, web | — | — | — |

### RF-ALI-CARDAPIO-016 — Montar o cardápio passo a passo

**Como** membro adulto, **quero** escolher as refeições de cada período, dia a dia, com sugestões do app, **para** montar uma semana do nosso jeito enquanto ele calcula as quantidades de cada um.

- Origem: pedido do responsável em 2026-12-27: "gerar o cardápio [...] como um wizard em que com o auxílio do app possa escolher as refeições de cada período, dia a dia, e ele automaticamente calcula as proporções" e "o botão de gerar cardápio atual vira um atalho para pular o wizard". Regras: `RN-ALI-CARDAPIO-021`, `RN-ALI-CARDAPIO-022`; `RN-ALI-CARDAPIO-002`, `-003`, `-006`, `-019`, `-026`, `-027`; `RN-ALI-RESTRICAO-004`. A busca no lugar de "Ver todas" é um pedido do responsável em 2026-12-31. Fluxo: `FL-ALI-CARDAPIO-05`. Componente: `StepProgress`. Tela: `Cardapio` (estados `vazio`, `guia`, `montarInicio`, `montarDia`, `montarDiaPronto`, `montarRepetir`, `montarCopiar`, `montarCopiarPrimeiro`, `montarCopiado`, `montarResumo`, `montarSubstituir`, `montarContinuar`).

```gherkin
Cenário: Começar pelo passo a passo
  Dado que não há cardápio para a semana de 14 a 20 de dezembro
  Quando "Guilherme" abre essa semana no Cardápio
  Então vê "Montar passo a passo" como ação principal e "Gerar cardápio" logo abaixo
  E, ao tocar em "Montar passo a passo", escolhe as refeições que quer planejar, com as quatro primeiras já marcadas

Cenário: Gerar direto, sem o passo a passo
  Dado a semana sem cardápio
  Quando "Guilherme" toca em "Gerar cardápio"
  Então o app monta a semana inteira sozinho, como hoje (RF-ALI-CARDAPIO-002)

Cenário: Escolher as refeições de um dia
  Dado a montagem aberta na segunda, 14
  Quando "Guilherme" escolhe "Pão com ovos mexidos" entre as 3 sugestões do café da manhã
  Então o café da manhã fica pronto e o almoço abre com as sugestões dele
  E, com as quatro refeições escolhidas, "Próximo dia" leva à terça, 15

Cenário: Proporções calculadas a cada escolha
  Dado que "Guilherme" já escolheu o café da manhã, o almoço e o lanche da tarde de segunda
  Quando escolhe o jantar
  Então o app calcula as quantidades de cada membro para o dia inteiro, sem ele informar nenhuma
  E mostra a cobertura do dia de cada membro com meta e, em cada refeição, as quantidades de quem está usando o app

Cenário: Sugestões respeitam as restrições
  Dado que "Marina" é vegetariana
  Quando "Guilherme" vê as sugestões do almoço
  Então "Frango ao curry com arroz" não está entre elas
  E aparece em "Buscar alimento ou receita"; ao escolhê-lo, o app avisa "Não combina com a dieta vegetariana de Marina" e deixa usar mesmo assim

Cenário: Repetir em outros dias
  Dado o café da manhã de segunda escolhido
  Quando "Guilherme" toca em "Repetir em outros dias" e marca terça, quarta e quinta
  Então esses dias já chegam com o mesmo café da manhã, com as quantidades calculadas para cada dia

Cenário: Completar com o app
  Dado que segunda e terça estão prontas e os outros dias não
  Quando "Guilherme" toca em "Completar com o app"
  Então o app escolhe as refeições que faltam, mantém as de segunda e terça e abre o resumo da semana

Cenário: Criar o rascunho
  Dado o resumo da semana, com a cobertura de cada membro por dia
  Quando "Guilherme" toca em "Criar cardápio"
  Então a semana fica com o cardápio em Rascunho, pronto para ajustar e aprovar (RF-ALI-CARDAPIO-005)

Cenário: Semana que já tem cardápio
  Dado que a semana já tem um cardápio
  Quando "Guilherme" termina o passo a passo e toca em "Criar cardápio"
  Então o app avisa que o cardápio atual será substituído e pede confirmação
  E até ele confirmar o cardápio atual não muda

Cenário: Deixar uma refeição sem planejar
  Quando "Guilherme" marca "Não planejar" no jantar de sexta
  Então o dia segue sem essa refeição, e o resumo não a conta como falta

Cenário: Parar e continuar depois
  Dado que "Guilherme" montou segunda e terça e saiu
  Quando volta a essa semana no mesmo aparelho no dia seguinte
  Então vê "Você começou a montar esta semana. 2 de 7 dias prontos." com "Continuar" e "Descartar"
  E "Continuar" abre a quarta, com as escolhas de segunda e terça guardadas

Cenário: Receita excluída enquanto a montagem estava parada
  Dado uma montagem guardada com "Omelete de legumes" no jantar de terça
  E que "Marina" excluiu essa receita
  Quando "Guilherme" continua a montagem
  Então o app mostra o jantar de terça sem escolha e pede outra receita

Cenário: Sem permissão
  Dado que o usuário é dependente com conta vinculada
  Então "Montar passo a passo" não é oferecido

Cenário: Copiar o jantar de ontem no almoço
  Dado a segunda pronta, com "Omelete de legumes" no jantar, e o almoço de terça aberto
  Quando "Guilherme" toca em "Copiar de segunda" e escolhe "Omelete de legumes"
  Então o almoço de terça fica com "Omelete de legumes", com as quantidades calculadas para a terça
  E o jantar de segunda não muda

Cenário: Copiar no primeiro dia
  Dado que o domingo, 13, do cardápio da semana anterior tem "Sopa de lentilha" no jantar
  Quando "Guilherme" toca em "Copiar de domingo, 13" no almoço da segunda, 14, o primeiro dia da montagem
  Então vê as refeições daquele domingo e pode escolher "Sopa de lentilha"

Cenário: Copiar o dia inteiro
  Dado a segunda pronta e a terça só com o café da manhã escolhido
  Quando "Guilherme" toca em "Copiar o dia inteiro"
  Então o almoço, o lanche da tarde e o jantar de terça ficam iguais aos de segunda
  E o café da manhã que ele já tinha escolhido não muda

Cenário: Sem dia anterior
  Dado que não há cardápio na semana anterior
  Quando "Guilherme" começa a montagem pela segunda
  Então "Copiar de" não aparece nesse dia, e aparece a partir da terça
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Começar pelo passo a passo | — | — | and, ios, web | and, ios, web |
| C02 Gerar direto, sem o passo a passo | — | — | and, ios, web | and, ios, web |
| C03 Escolher as refeições de um dia | and, ios, web | — | and, ios, web | and, ios, web |
| C04 Proporções calculadas a cada escolha | ali | — | and, ios, web | and, ios, web |
| C05 Sugestões respeitam as restrições | ali | — | and, ios, web | and, ios, web |
| C06 Repetir em outros dias | ali, and, ios, web | — | and, ios, web | and, ios, web |
| C07 Completar com o app | ali | — | — | and, ios, web |
| C08 Criar o rascunho | ali | — | and, ios, web | and, ios, web |
| C09 Semana que já tem cardápio | ali | — | and, ios, web | and, ios, web |
| C10 Deixar uma refeição sem planejar | ali, and, ios, web | — | — | and, ios, web |
| C11 Parar e continuar depois | and, ios, web | — | and, ios, web | and, ios, web |
| C12 Receita excluída enquanto a montagem estava parada | and, ios, web | — | — | and, ios, web |
| C13 Sem permissão | ali | — | — | and, ios, web |
| C14 Copiar o jantar de ontem no almoço | and, ios, web | — | and, ios, web | and, ios, web |
| C15 Copiar no primeiro dia | and, ios, web | — | and, ios, web | and, ios, web |
| C16 Copiar o dia inteiro | and, ios, web | — | — | and, ios, web |
| C17 Sem dia anterior | and, ios, web | — | — | — |

### RF-ALI-CARDAPIO-017 — Mudar os ingredientes flexíveis no lugar da porção

**Como** membro adulto, **quero** que o cardápio mude a quantidade dos ingredientes flexíveis, e não a porção, nas receitas que têm flexíveis, **para** todos comerem o mesmo prato, com mais ou menos do que é fácil de variar.

- Origem: pedido do responsável em 2026-12-27: "para refeições com alimentos flexíveis, em vez de ajustar a porção, o gerador do cardápio altere a quantidade dos alimentos flexíveis". Regras: `RN-ALI-CARDAPIO-019`; `RN-ALI-CARDAPIO-004`, `-007`, `-009`, `-017`. Cálculo no serviço (ADR-0050, ADR-0092). Tela: `Cardapio` (estados `semanaFlexivel`, `hojeFlexivel`).

```gherkin
Cenário: Receita com flexível fica em 1 porção
  Dado que "Pão com ovos mexidos" e "Frango ao curry com arroz" têm ingredientes flexíveis
  Quando a família gera o cardápio
  Então essas receitas ficam com 1 porção para "Guilherme" e para "Marina"
  E o que muda entre eles é a quantidade de pão e de arroz

Cenário: Receita sem flexível continua mudando a porção
  Dado que "Omelete de legumes" e "Iogurte com granola" não têm ingrediente flexível
  Quando a família gera o cardápio
  Então "Guilherme" pode ficar com 1,25 porção da omelete e 1,5 do iogurte (RN-ALI-CARDAPIO-004)

Cenário: Quando os flexíveis não bastam
  Dado um dia em que todas as receitas têm ingrediente flexível
  E que, com os flexíveis no limite, "Guilherme" chega a 84% das calorias
  Quando a família gera o cardápio
  Então as porções dele continuam em 1
  E o dia mostra o aviso de que a meta de calorias de Guilherme ficou em 84% (RF-ALI-CARDAPIO-009)

Cenário: Trocar por uma receita com flexível
  Dado o jantar de "Guilherme" com 513 kcal de "Omelete de legumes"
  Quando ele troca por "Frango ao curry com arroz", de 620 kcal por porção
  Então a nova receita entra com 1 porção
  E o arroz dele diminui para chegar o mais perto possível de 513 kcal, sem passar do limite de metade da receita

Cenário: Porção mudada à mão
  Dado que "Guilherme" mudou a porção dele no almoço para 1,5
  Quando muda outra refeição do mesmo dia
  Então o almoço continua com 1,5 porção, e os flexíveis são calculados sobre ela

Cenário: Cardápio de antes da mudança
  Dado um cardápio criado antes desta regra, com 2 porções de "Pão com ovos mexidos" para "Guilherme"
  Quando ele abre a semana
  Então nada mudou, até alguém gerar de novo ou ajustar a refeição
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Receita com flexível fica em 1 porção | ali | — | and, ios, web | and, ios, web |
| C02 Receita sem flexível continua mudando a porção | ali | — | — | — |
| C03 Quando os flexíveis não bastam | ali | — | — | — |
| C04 Trocar por uma receita com flexível | ali | — | — | and, ios, web |
| C05 Porção mudada à mão | ali | — | — | — |
| C06 Cardápio de antes da mudança | ali | — | — | — |

### RF-ALI-CARDAPIO-018 — Acompanhar a geração do cardápio

**Como** membro adulto, **quero** ver uma animação e frases sobre o que está sendo feito enquanto o cardápio é gerado, **para** a espera ser gostosa e eu sentir que está andando.

- Origem: revisão r33, tela `Cardapio`: "no gerando vamos melhorar a UX usando o mesmo conceito de animação do onboarding, e também vamos fazer uma visão como no The Sims, que exibia várias frases do que estava sendo feito para dar a sensação de progresso". Regras: `RN-ALI-CARDAPIO-023`; `RN-ALI-CARDAPIO-002`. Fluxos: `FL-ALI-CARDAPIO-01`, `FL-ALI-CARDAPIO-05`. Componentes: `ModuleScene`, `ProgressBar`. Tela: `Cardapio` (estados `gerando`, `gerandoDemorado`, `gerandoMovimentoReduzido`).

```gherkin
Cenário: Cena e frases enquanto gera
  Quando "Guilherme" toca em "Gerar"
  Então vê a cena animada com a frase "Abrindo o caderno de receitas"
  E a cada 1,6 segundo a frase muda, a cena se rearruma e a barra avança
  E nenhuma frase se repete antes de todas aparecerem

Cenário: O cardápio fica pronto
  Dado que já apareceram três frases
  Quando o serviço devolve o cardápio
  Então a barra se completa e o cardápio abre em Rascunho

Cenário: Pronto antes da terceira frase
  Dado que o serviço devolveu o cardápio em menos de 1 segundo
  Então a tela continua até a terceira frase e oferece "Ver agora"
  E "Ver agora" abre o cardápio na hora

Cenário: Demora maior que o normal
  Dado que a geração passou de 15 segundos
  Então a frase vira "Está demorando mais que o normal. Ainda estamos montando."

Cenário: Falha ao gerar
  Quando a geração falha
  Então a animação para, o app mostra a mensagem com "Tentar de novo"
  E o cardápio que existia na semana continua como estava

Cenário: Movimento reduzido
  Dado que o aparelho está com o movimento reduzido
  Então a cena aparece parada, as frases trocam sem animação e não há tempo mínimo

Cenário: Leitor de tela
  Dado que o leitor de tela está ligado
  Então ele diz "Gerando o cardápio" uma vez e "Cardápio pronto" no fim, sem ler cada frase

Cenário: Completar com o app
  Dado a montagem passo a passo com dias sem escolha
  Quando "Guilherme" toca em "Completar com o app"
  Então vê a mesma cena e as mesmas frases até o resumo da semana abrir
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cena e frases enquanto gera | and, ios, web | — | and, ios, web | — |
| C02 O cardápio fica pronto | and, ios, web | — | — | and, ios, web |
| C03 Pronto antes da terceira frase | and, ios, web | — | — | and, ios, web |
| C04 Demora maior que o normal | and, ios, web | — | and, ios, web | — |
| C05 Falha ao gerar | and, ios, web | — | — | — |
| C06 Movimento reduzido | and, ios, web | — | and, ios, web | — |
| C07 Leitor de tela | and, ios, web | — | — | — |
| C08 Completar com o app | and, ios, web | — | — | and, ios, web |

### RF-ALI-CARDAPIO-019 — Limpar o planejamento de um dia

**Como** membro adulto, **quero** tirar todas as refeições de um dia do cardápio de uma vez, **para** replanejar aquele dia sem remover refeição por refeição nem mexer no resto da semana.

- Origem: pedido do responsável em 2026-12-27: "No cardápio coloque uma ação para limpar o planejamento do dia". Regras: `RN-ALI-CARDAPIO-024`; `RN-ALI-CARDAPIO-002`, `-011`, `-013`; `RN-ALI-COMPRAS-007`. Fluxo: `FL-ALI-CARDAPIO-06`. Tela: `Cardapio` (estados `maisAcoes`, `limparDia`, `diaLimpo`).

```gherkin
Cenário: Limpar o dia
  Dado o cardápio de 7 a 13 de dezembro aprovado, com o sábado, 12, aberto e 4 refeições nele
  Quando "Guilherme" abre "Mais ações", toca em "Limpar sábado, 12" e confirma em "Limpar o dia"
  Então o sábado fica sem refeições e os outros dias não mudam
  E o cardápio continua Aprovado, com a alteração registrada

Cenário: Cancelar
  Dado a confirmação "Limpar sábado, 12?" aberta
  Quando "Guilherme" toca em "Cancelar"
  Então o sábado continua com as 4 refeições

Cenário: Escolher de novo depois de limpar
  Dado o sábado sem refeições
  Então cada refeição do dia aparece como "Sem refeição", com "Escolher"
  Quando "Guilherme" toca em "Escolher" no jantar e escolhe "Omelete de legumes" na busca
  Então o jantar de sábado fica com "Omelete de legumes", com as quantidades calculadas para cada membro
  E as outras refeições do dia continuam com "Escolher"

Cenário: O diário não muda
  Dado que "Marina" já registrou o almoço de sábado pelo "Comi o planejado"
  Quando "Guilherme" limpa o sábado
  Então o almoço continua no diário de "Marina"
  E as refeições de sábado ainda sem registro deixam de mostrar "Comi o planejado"

Cenário: A lista de compras acompanha
  Dado o cardápio aprovado, "Peito de frango" com 875 g a comprar e 350 g pedidos só pelo sábado
  Quando "Guilherme" limpa o sábado
  Então "Peito de frango" passa a 525 g
  E o que já foi comprado continua em comprados

Cenário: Dia já vazio
  Dado um dia sem refeições
  Então "Mais ações" não mostra a ação de limpar o dia

Cenário: Sem permissão ou semana passada
  Dado que o usuário é dependente com conta vinculada, ou que a semana já terminou
  Então a ação de limpar o dia não é oferecida
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Limpar o dia | ali | — | and, ios, web | and, ios, web |
| C02 Cancelar | — | — | — | and, ios, web |
| C03 Escolher de novo depois de limpar | ali | — | and, ios, web | and, ios, web |
| C04 O diário não muda | ali | — | — | and, ios, web |
| C05 A lista de compras acompanha | ali | — | — | — |
| C06 Dia já vazio | and, ios, web | — | — | — |
| C07 Sem permissão ou semana passada | ali, and, ios, web | — | — | — |

### RF-ALI-CARDAPIO-020 — Descartar o cardápio da semana

**Como** membro adulto, **quero** descartar o cardápio inteiro da semana, **para** recomeçar do zero ou deixar a semana sem cardápio.

- Origem: pedido do responsável em 2026-12-27: "e outro para descartar o cardápio como um todo". Regras: `RN-ALI-CARDAPIO-025`; `RN-ALI-CARDAPIO-001`, `-011`, `-013`, `-022`; `RN-ALI-COMPRAS-007`. Fluxo: `FL-ALI-CARDAPIO-06`. Tela: `Cardapio` (estados `maisAcoes`, `descartar`, `descartado`).

```gherkin
Cenário: Descartar
  Dado o cardápio de 7 a 13 de dezembro, em Rascunho ou Aprovado
  Quando "Guilherme" abre "Mais ações", toca em "Descartar o cardápio" e confirma em "Descartar"
  Então a semana volta a "Ainda não há cardápio para esta semana", para toda a família
  E oferece "Montar passo a passo", "Gerar cardápio" e "Repetir uma semana"
  E os cardápios das outras semanas não mudam

Cenário: Cancelar
  Dado a confirmação "Descartar o cardápio de 7 a 13 dez?" aberta
  Quando "Guilherme" toca em "Cancelar"
  Então o cardápio continua como estava

Cenário: O diário não muda
  Dado que "Marina" já registrou refeições pelo "Comi o planejado" nessa semana
  Quando "Guilherme" descarta o cardápio
  Então os registros continuam no diário de "Marina", com os mesmos valores
  E o diário deixa de mostrar "Comi o planejado" nessa semana

Cenário: A lista de compras acompanha
  Dado o cardápio aprovado, com itens dele a comprar, itens comprados e "Papel-toalha" escrito à mão
  Quando "Guilherme" descarta o cardápio
  Então os itens que só esse cardápio pedia saem de "a comprar"
  E os comprados e "Papel-toalha" continuam

Cenário: Criar outro depois de descartar
  Dado uma semana com o cardápio descartado
  Quando "Guilherme" gera ou monta um cardápio para ela
  Então o cardápio nasce em Rascunho, sem pedir para substituir
  E o guia de primeiro uso não volta a aparecer

Cenário: Falha ao descartar
  Quando a conexão cai antes de o serviço responder
  Então o app mostra a mensagem de erro e o cardápio continua na tela

Cenário: Sem permissão ou semana passada
  Dado que o usuário é dependente com conta vinculada, ou que a semana já terminou
  Então "Descartar o cardápio" não é oferecido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Descartar | ali | — | and, ios, web | and, ios, web |
| C02 Cancelar | — | — | — | and, ios, web |
| C03 O diário não muda | ali | — | — | and, ios, web |
| C04 A lista de compras acompanha | ali | — | — | and, ios, web |
| C05 Criar outro depois de descartar | ali | — | — | and, ios, web |
| C06 Falha ao descartar | and, ios, web | — | — | — |
| C07 Sem permissão ou semana passada | ali, and, ios, web | — | — | — |

### RF-ALI-CARDAPIO-021 — Montar uma refeição com vários alimentos

**Como** membro adulto, **quero** compor a refeição de um dia com uma combinação de alimentos e receitas, **para** planejar o que a família come de verdade sem precisar cadastrar uma receita para cada prato.

- Origem: pedido do responsável em 2026-12-31: "não precisa da busca de buscar receitas, use a mesma tela de buscar alimentos do diário, e também permita registrar mais de um alimento para uma dada refeição, não é necessário usar apenas receitas completas, posso compor a refeição daquele dia com uma combinação de alimentos". Regras: `RN-ALI-CARDAPIO-026`, `RN-ALI-CARDAPIO-027`; `RN-ALI-CARDAPIO-003`, `-004`, `-006`, `-009`, `-019`; `RN-ALI-RESTRICAO-006`. Fluxos: `FL-ALI-CARDAPIO-02`, `-05`, `-06`. Decisão técnica: ADR-0096. Telas: `AdicionarAlimento` (estados `cardapioBusca`, `cardapioResultados`, `cardapioDetalhe`, `cardapioEscolhidos`, `cardapioAviso`); `Cardapio` (estados `montarDia`, `montarVarios`, `montarVariosPronto`, `semanaVarios`, `refeicaoVarios`).

```gherkin
Cenário: Compor o almoço com alimentos da busca
  Dado a montagem aberta no almoço de segunda, 14
  Quando "Guilherme" toca em "Buscar alimento ou receita"
  Então vê a mesma busca do Diário, com o título "Adicionar ao almoço" e a segunda, 14
  Quando escolhe "Arroz integral cozido", "Feijão preto cozido", "Ovo cozido" e "Salada de folhas" e toca em "Adicionar 4 itens"
  Então o almoço de segunda fica com os 4 itens e o lanche da tarde abre

Cenário: Porção de partida
  Dado o detalhe de "Feijão preto cozido" aberto pela busca do cardápio
  Quando "Guilherme" informa 1 "concha" em "Quanto?" e toca em "Adicionar ao almoço"
  Então o feijão entra com 1 concha na porção do prato
  E "Marina" pode receber uma quantidade diferente, calculada para a meta dela

Cenário: Quantidades de cada pessoa
  Dado o almoço com 150 g de arroz, 1 concha de feijão, 1 ovo e 60 g de salada na porção do prato
  Quando o app calcula 1,75 porção para "Guilherme"
  Então ele recebe 265 g de arroz, 1,75 concha de feijão, 1,75 ovo e 105 g de salada
  E "Lia", que não tem meta, recebe a porção do prato

Cenário: Mudar um item só para uma pessoa
  Dado o almoço de sábado com 4 itens aberto em "Ajustar refeição"
  Quando "Guilherme" muda o arroz dele de 265 g para 200 g
  Então só o arroz dele muda, marcado como manual, e as calorias do dia dele diminuem
  E o feijão, o ovo e a salada dele e as quantidades de "Marina" continuam iguais

Cenário: Ver a refeição na semana
  Quando "Guilherme" abre o sábado no Cardápio
  Então o almoço aparece como "Arroz integral, feijão preto e mais 2", com as calorias da porção do prato
  E mostra a porção do prato de cada membro e "Para você" com a quantidade de cada item

Cenário: Adicionar e tirar um item
  Dado o almoço de sábado com "Frango grelhado"
  Quando "Guilherme" toca em "Adicionar item" e escolhe "Salada de folhas"
  Então o almoço fica com os dois itens, com as quantidades calculadas de novo para cada membro
  Quando toca em "Tirar" na salada
  Então o almoço volta a ter só "Frango grelhado", e "Tirar" deixa de aparecer

Cenário: Aviso de restrição para quem come
  Dado que "Marina" é vegetariana e "Guilherme" é intolerante à lactose
  Quando "Guilherme" escolhe arroz, "Peito de frango grelhado" e "Queijo minas" para o almoço e toca em "Adicionar 3 itens"
  Então o app mostra um aviso só, "Atenção a 2 itens", com o motivo e de quem é a restrição em cada um
  E "Usar mesmo assim" adiciona os 3 itens

Cenário: Cobertura do dia com vários itens
  Dado o almoço com 4 itens e as outras refeições do dia escolhidas
  Então a cobertura de cada membro com meta soma todos os itens
  E o almoço recebe a parte da meta de um almoço, não uma parte por item

Cenário: Registrar o planejado com vários itens
  Dado o almoço de hoje com 4 itens no cardápio aprovado
  Quando "Guilherme" toca em "Comi o planejado", desmarca a salada e registra
  Então o diário dele ganha arroz, feijão e ovo no almoço, cada um com a quantidade dele (RF-ALI-DIARIO-006)

Cenário: Lista de compras com alimentos avulsos
  Dado o cardápio aprovado com o almoço de 4 itens
  Então a lista de compras traz a soma de todos os membros para cada item (RF-ALI-COMPRAS-002)

Cenário: Limite de itens
  Dado uma refeição com 10 itens
  Então "Adicionar item" fica desativado, com "Uma refeição tem no máximo 10 itens."
  E, na busca, não dá para escolher mais do que cabe na refeição

Cenário: Alimento sem refeição marcada
  Dado que ninguém marcou "Ovo cozido" para refeição nenhuma do cardápio
  Quando "Guilherme" procura "ovo" na busca do almoço
  Então "Ovo cozido" aparece e pode ser escolhido
  E "Gerar cardápio" continua sem usar "Ovo cozido"

Cenário: Cardápio criado antes
  Dado um cardápio aprovado antes desta mudança, com uma receita por refeição
  Então ele aparece igual, e "Adicionar item" funciona em qualquer refeição dele

Cenário: Semana com 150 itens
  Dado uma semana que já tem 150 itens no cardápio
  Quando "Guilherme" junta mais um item a uma refeição e salva
  Então nada é salvo, e o app diz "A semana tem no máximo 150 itens."
  E o que ele escolheu continua na tela

Cenário: Cardápio grande demais
  Dado uma semana com muitos pratos diferentes, perto do que o app consegue guardar
  Quando "Guilherme" junta um item, salva e o cardápio passa desse tamanho
  Então nada é salvo, e o app diz "O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo."
  E o que ele escolheu continua na tela
```

**Textos novos** (entram no catálogo com a aprovação deste requisito)

| pt-BR | en-US |
|---|---|
| Buscar alimento ou receita | Search food or recipe |
| Adicionar item | Add item |
| Adicionar ao café da manhã / ao almoço / ao lanche da tarde / ao jantar / ao lanche da noite | Add to breakfast / lunch / afternoon snack / dinner / late-night snack |
| Adicionar {n} itens | Add {n} items |
| Escolhidos: {n} itens · {kcal} kcal. O app calcula a quantidade de cada pessoa a partir destas. | Selected: {n} items · {kcal} kcal. The app works out each person's amount from these. |
| Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa. | This is the starting portion. The app works out how much fits each person's target. |
| O aviso não impede: usar os {n} itens no almoço mesmo assim? | The warning doesn't stop you: use the {n} items for lunch anyway? |
| {item}, {item} e mais {n} | {item}, {item} and {n} more |
| {n} itens | {n} items |
| Porção do prato | Plate portion |
| Muda todos os itens juntos. 1 porção é o que foi escolhido na busca. | Changes all items together. 1 serving is what was picked in the search. |
| Na porção: {quantidade} | In one serving: {amount} |
| Preparar {quantidade} no total | Prepare {amount} in total |
| Trocar | Swap |
| Tirar | Remove |
| Uma refeição tem no máximo 10 itens. | A meal can have up to 10 items. |
| Não foi possível ler as restrições de todos. | We couldn't read everyone's restrictions. |
| A semana tem no máximo 150 itens. | A week can have up to 150 items. |
| O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo. | This week's menu got too big. Remove some items and try again. |

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Compor o almoço com alimentos da busca | ali | — | and, ios, web | and, ios, web |
| C02 Porção de partida | ali | — | and, ios, web | and, ios, web |
| C03 Quantidades de cada pessoa | ali | — | and, ios, web | and, ios, web |
| C04 Mudar um item só para uma pessoa | ali | — | and, ios, web | and, ios, web |
| C05 Ver a refeição na semana | and, ios, web | — | and, ios, web | and, ios, web |
| C06 Adicionar e tirar um item | ali | — | — | and, ios, web |
| C07 Aviso de restrição para quem come | ali | — | and, ios, web | and, ios, web |
| C08 Cobertura do dia com vários itens | ali | — | — | — |
| C09 Registrar o planejado com vários itens | ali | — | — | and, ios, web |
| C10 Lista de compras com alimentos avulsos | ali | — | — | and, ios, web |
| C11 Limite de itens | ali, and, ios, web | — | — | — |
| C12 Alimento sem refeição marcada | ali | — | — | and, ios, web |
| C13 Cardápio criado antes | ali | — | — | — |
| C14 Semana com 150 itens | ali, and, ios, web | — | — | — |
| C15 Cardápio grande demais | ali, and, ios, web | — | — | — |
