---
id: HU-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
---

# historias-de-usuario — cardapio-semanal

### RF-ALI-CARDAPIO-001 — Ver o cardápio da semana

**Como** membro da família, **quero** ver o cardápio da semana por dia, **para** saber o que será servido em cada refeição.

- Origem: protótipo `Cardapio.dc.html`. Regras: `RN-ALI-CARDAPIO-001`, `-003`, `-004`. Fluxo: `FL-ALI-CARDAPIO-02`.

```gherkin
Cenário: Ver um dia
  Dado que existe o cardápio da semana de 7 a 13 de dezembro
  Quando o usuário seleciona "Qua" (9)
  Então vê as refeições do dia (café da manhã, almoço, lanche da tarde, jantar) com horário
  E cada refeição mostra a receita, as kcal por porção e as porções de cada membro com meta
  E vê o selo "Rascunho" ou "Aprovado"

Cenário: Semana sem cardápio
  Dado que não há cardápio para a semana
  Então o app mostra "Nenhum cardápio para esta semana" e a ação "Gerar cardápio" (adultos)
```

### RF-ALI-CARDAPIO-002 — Gerar o cardápio da semana

**Como** membro adulto, **quero** que o app monte o cardápio da semana, **para** não planejar refeição por refeição.

- Origem: pedido (iteração 1: "um único cardápio semanal a ser planejado pelo aplicativo baseado em uma lista de receitas da família"), protótipo `Assistente.dc.html`. Regras: `RN-ALI-CARDAPIO-001` a `-007`. Fluxo: `FL-ALI-CARDAPIO-01`.

```gherkin
Cenário: Geração
  Dado que a família tem receitas elegíveis e três membros com meta
  Quando o usuário escolhe "Gerar cardápio" para a semana de 7 a 13 de dezembro
  Então o app cria um cardápio em estado Rascunho
  E usa somente receitas do catálogo da família, em refeições compatíveis com a categoria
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

### RF-ALI-CARDAPIO-003 — Ver a cobertura das metas por membro e por dia

**Como** membro adulto, **quero** ver quanto das metas de cada pessoa o cardápio atende em cada dia, **para** saber se o plano é bom.

- Origem: protótipo `Cardapio.dc.html` ("Metas atendidas no dia": Prot. 98% Carb. 97% Gord. 96% por membro); [sugestão ALI-P-03]; (decidido em 2026-12-07, PQ-028). Regras: `RN-ALI-CARDAPIO-005`, `RN-ALI-MACRO-006`.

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
  Dado que "Pedro" não tem meta
  Então ele aparece como "sem meta" e sem cobertura
```

### RF-ALI-CARDAPIO-004 — Ajustar uma refeição

**Como** membro adulto, **quero** trocar a receita de uma refeição, remover ou ajustar porções, **para** adaptar o plano à semana.

- Origem: protótipo `Cardapio.dc.html` (rascunho, depois aprovação); [sugestão ALI-P-05]. Regras: `RN-ALI-CARDAPIO-003`, `-004`, `-009`. Fluxo: `FL-ALI-CARDAPIO-02`.

```gherkin
Cenário: Trocar a receita
  Dado o cardápio em rascunho
  Quando o usuário troca o jantar de quarta por "Sopa de legumes com frango"
  Então a refeição passa a usar a receita escolhida
  E as porções são recalculadas e a cobertura do dia é atualizada

Cenário: Ajustar porção manualmente
  Quando o usuário altera a porção de um membro para 1,5
  Então a porção fica marcada como manual e a cobertura é recalculada

Cenário: Receita de categoria incompatível
  Quando o usuário escolhe uma receita "Lanche" para o jantar
  Então o app avisa que a categoria não combina e pede confirmação (permitido)
```

### RF-ALI-CARDAPIO-005 — Aprovar o cardápio

**Como** membro adulto, **quero** aprovar o cardápio, **para** que ele passe a ser o plano oficial da família.

- Origem: protótipo `Cardapio.dc.html` ("Aprovar cardápio da semana"); [sugestão ALI-P-05]. Regras: `RN-ALI-CARDAPIO-002`, `-010`.

```gherkin
Cenário: Aprovação
  Dado o cardápio da semana em Rascunho
  Quando o usuário toca em "Aprovar cardápio da semana"
  Então o estado muda para Aprovado
  E a cobertura e as metas daquele momento ficam guardadas

Cenário: Edição de cardápio aprovado
  Dado o cardápio Aprovado
  Quando o usuário ajusta uma refeição
  Então o cardápio continua Aprovado e a alteração é registrada [sugestão ALI-P-05]
```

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

### RF-ALI-CARDAPIO-007 — Gerar com preferências pontuais

**Como** membro adulto, **quero** pedir o cardápio com condições da semana (sem peixe, jantar de quarta mais leve), **para** que o plano reflita o que preciso agora.

- Origem: protótipo `Assistente.dc.html` ("Monta o cardápio da semana que vem, sem peixe e com o jantar de quarta mais leve."); [sugestão ALI-P-06]. Regras: `RN-ALI-CARDAPIO-008`.

```gherkin
Cenário: Excluir um ingrediente
  Quando o usuário gera o cardápio pedindo "sem peixe"
  Então nenhuma receita que tenha ingrediente do grupo "peixe" entra no cardápio

Cenário: Fixar uma receita
  Quando o usuário pede "quarta à noite: sopa de legumes"
  Então essa refeição usa a receita pedida e o restante é planejado em volta

Cenário: Preferência que não pode ser atendida
  Quando as condições eliminam todas as receitas de um tipo de refeição
  Então o app gera o que for possível e avisa o que ficou de fora (RF-ALI-CARDAPIO-009)
```

### RF-ALI-CARDAPIO-008 — Navegar entre semanas e consultar semanas passadas

**Como** membro, **quero** ver outras semanas, **para** planejar adiante e consultar o que foi servido.

- Origem: derivado; [sugestão ALI-P-20]. Regras: `RN-ALI-CARDAPIO-011`.

```gherkin
Cenário: Navegação
  Quando o usuário avança para a semana seguinte
  Então vê o cardápio dela ou o estado "Nenhum cardápio para esta semana"

Cenário: Semana passada
  Quando o usuário abre uma semana que já terminou
  Então vê o cardápio em modo somente leitura
```

### RF-ALI-CARDAPIO-009 — Avisos quando não é possível atender as metas

**Como** membro adulto, **quero** ser avisado quando o catálogo ou as metas não permitem um bom plano, **para** saber o que fazer.

- Origem: derivado; [sugestão ALI-P-07]. Regras: `RN-ALI-CARDAPIO-007`.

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
```

### RF-ALI-CARDAPIO-010 — Replicar (duplicar) uma refeição

**Como** membro adulto, **quero** copiar a refeição de ontem (por exemplo, a janta) para outra refeição de hoje (por exemplo, o almoço), **para** cozinhar uma vez só e planejar mais rápido.

- Origem: (decidido em 2026-12-07, PQ-145). Regras: `RN-ALI-CARDAPIO-012`. Status: proposto (feature de backlog, a detalhar). Substitui o antigo tipo "sobra", que deixa de existir.

```gherkin
Cenário: Replicar uma refeição
  Dado que o jantar de segunda é "Frango ao curry com arroz integral"
  Quando o usuário escolhe "Replicar" no jantar de segunda e seleciona o almoço de terça como destino
  Então o almoço de terça passa a ter a mesma receita e as mesmas porções, como uma refeição comum
  E a cobertura de terça é recalculada com as metas vigentes

Cenário: Cópia independente
  Dado que o almoço de terça foi replicado do jantar de segunda
  Quando o usuário altera ou remove o jantar de segunda
  Então o almoço de terça não muda
```

### RF-ALI-CARDAPIO-012 — Replicar (duplicar) um cardápio semanal anterior

**Como** membro adulto, **quero** copiar o cardápio de uma semana anterior para outra semana, **para** repetir uma semana que funcionou.

- Origem: (decidido em 2026-12-07, PQ-145). Regras: `RN-ALI-CARDAPIO-012`, `RN-ALI-CARDAPIO-011`. Status: proposto (feature de backlog, a detalhar).

```gherkin
Cenário: Replicar a semana passada
  Dado que existe cardápio da semana passada
  Quando o usuário escolhe "Replicar cardápio" e seleciona a semana atual como destino
  Então a semana atual recebe as refeições copiadas, em Rascunho, com cobertura recalculada
  E, se a semana atual já tinha cardápio, o app pede confirmação simples antes de substituí-lo
```

### RF-ALI-CARDAPIO-011 — Consultar o cardápio de hoje

**Como** membro da família, **quero** ver rápido o que há para cada refeição hoje, **para** seguir o plano sem abrir a semana.

- Origem: jornada `VIS-JOR-04` (consulta). Regras: `RN-ALI-CARDAPIO-001`.

```gherkin
Cenário: Hoje
  Dado que há cardápio para a semana atual
  Quando o usuário abre "hoje" ou pergunta ao assistente "o que tem para o jantar?"
  Então vê a receita do jantar de hoje e as porções dele (se tiver meta)

Cenário: Cardápio em rascunho
  Dado que o cardápio da semana está em Rascunho
  Então o app mostra o conteúdo com o selo "Rascunho"
```
