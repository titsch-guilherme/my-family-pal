---
id: HU-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-07
---

# historias-de-usuario — treinos

Dado de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-SAU-TREINO-001 — Listar os treinos do membro

**Como** membro adulto, **quero** ver a lista dos meus treinos, **para** escolher qual fazer ou editar.

- Origem: protótipo `Saude.dc.html` ("Meus treinos": letra, nome, "4 exercícios · 50 min · feito há 3 dias"). Regras: `RN-SAU-TREINO-001`, `-002`. Fluxo: `FL-SAU-TREINO-01`.

```gherkin
Cenário: Lista
  Dado que "Bruno" tem os treinos "A — Peito e tríceps" e "B — Pernas e glúteos"
  Quando abre Saúde > Treinos
  Então vê os dois, cada um com número de exercícios, duração estimada (se informada) e há quanto tempo foi feito

Cenário: Sem treinos
  Dado que o membro não tem treinos
  Então vê "Nenhum treino ainda" e a ação "Novo treino"

Cenário: Outro adulto
  Dado que o usuário é "Ana" e o treino é do "Bruno", ambos adultos da família
  Então Ana vê os treinos do Bruno (decidido em 2026-12-07, PQ-028 e PQ-144)
```

### RF-SAU-TREINO-002 — Ver treino

**Como** membro adulto, **quero** abrir um treino e ver os exercícios, **para** executá-lo.

- Origem: protótipo `Saude.dc.html` (exercícios: "Supino reto 4 × 10 · 60 kg"). Regras: `RN-SAU-TREINO-003`.

```gherkin
Cenário: Detalhe
  Quando o usuário abre "Treino A — Peito e tríceps"
  Então vê os exercícios na ordem, cada um com séries × repetições (ou duração) e carga, quando houver
  E vê as ações "Iniciar treino" e "Editar"
```

### RF-SAU-TREINO-003 — Criar treino

**Como** membro adulto, **quero** cadastrar um treino com seus exercícios, **para** seguir meu plano de exercícios.

- Origem: pedido (iteração 1: "cadastro de treinos"), protótipo `Saude.dc.html` ("Novo treino"). Regras: `RN-SAU-TREINO-001`, `-003`, `-004`. Fluxo: `FL-SAU-TREINO-02`.

```gherkin
Cenário: Treino válido
  Quando o usuário cria "Treino A — Peito e tríceps" com "Supino reto, 4 séries, 10 repetições, 60 kg"
  Então o treino é criado para o membro

Cenário: Exercício por duração
  Quando o usuário adiciona "Prancha, 3 séries, 45 segundos"
  Então o exercício é aceito sem repetições

Cenário: Treino sem exercícios
  Quando tenta salvar sem exercício
  Então o app recusa e pede ao menos um exercício

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então "Novo treino" não é oferecido; o responsável cria o treino (decidido em 2026-12-07, PQ-026)
```

### RF-SAU-TREINO-004 — Editar treino

**Como** dono do treino, **quero** alterar nome, exercícios, séries e cargas, **para** evoluir o plano.

- Origem: derivado (protótipo: "Editar"). Regras: `RN-SAU-TREINO-003`, `-004`.

```gherkin
Cenário: Atualizar carga
  Dado o exercício "Supino reto, 60 kg"
  Quando o dono altera a carga para 62,5 kg e salva
  Então o treino mostra 62,5 kg
  E as sessões já registradas não mudam (RN-SAU-TREINO-006)
```

### RF-SAU-TREINO-005 — Excluir treino

**Como** dono do treino, **quero** excluí-lo, **para** tirar o que não uso mais.

- Origem: derivado. Regras: `RN-SAU-TREINO-007`.

```gherkin
Cenário: Exclusão
  Dado que o treino está no plano semanal e tem sessões registradas
  Quando o dono confirma a exclusão
  Então o treino sai da lista e do plano semanal
  E o histórico de sessões é mantido com o nome do treino de quando foi feito
```

### RF-SAU-TREINO-006 — Plano semanal de treinos [sugestão SAU-P-03]

**Como** membro adulto, **quero** definir qual treino faço em cada dia da semana, **para** ver o que vem a seguir.

- Origem: protótipo `Saude.dc.html` (faixa Seg A, Qua B, Sex C; "Próximo treino · amanhã 18:00"); [sugestão SAU-P-03]. Regras: `RN-SAU-TREINO-005`.

```gherkin
Cenário: Montar o plano
  Quando o usuário atribui o treino A à segunda, B à quarta e C à sexta
  Então a faixa da semana mostra A, –, B, –, C, –, –

Cenário: Próximo treino
  Dado que hoje é terça e o plano tem B na quarta às 18:00
  Então a tela mostra "Próximo treino · amanhã 18:00" com o treino B

Cenário: Sem lembrete
  Então nenhuma notificação é enviada nesta fase (SAU-P-03)
```

### RF-SAU-TREINO-007 — Registrar sessão de treino realizada [sugestão SAU-P-04]

**Como** membro, **quero** registrar que fiz um treino, **para** acompanhar minha regularidade.

- Origem: protótipo `Saude.dc.html` ("Iniciar treino", "feito há 3 dias"); [sugestão SAU-P-04]. Regras: `RN-SAU-TREINO-006`. Fluxo: `FL-SAU-TREINO-03`.

```gherkin
Cenário: Registrar sessão
  Quando o usuário toca em "Iniciar treino" e depois "Concluir treino"
  Então fica registrada uma sessão com o treino, a data e a duração em minutos
  E a lista mostra "feito hoje"

Cenário: Sessão com ajustes
  Quando o usuário informa que usou 65 kg no supino
  Então a sessão guarda a carga realizada, sem alterar o treino

Cenário: Dependente com conta vinculada
  Dado que o usuário é dependente com conta vinculada
  Então ele pode registrar sessões dos próprios treinos (decidido em 2026-12-07, PQ-026)
```

### RF-SAU-TREINO-008 — Gerenciar os treinos de um dependente

**Como** responsável, **quero** criar, editar e excluir treinos do dependente, **para** gerenciá-lo com total autonomia.

- Origem: pedido (iteração 3). Regras: `RN-SAU-TREINO-002`; `RN-IDF-MEMBRO-005`.

```gherkin
Cenário: Responsável
  Dado que "Ana" é responsável pelo "Theo"
  Quando abre o perfil do Theo > Treinos e cria um treino
  Então o treino é criado para o Theo, sem aprovação dele

Cenário: Não responsável
  Dado que o usuário é membro adulto sem papel de administrador
  Então ele não acessa os treinos do dependente
```

### RF-SAU-TREINO-009 — Adulto vê e edita os treinos de outro adulto (sem delegação)

**Como** adulto, **quero** montar e editar os treinos de outro adulto da família, **para** ajudar no planejamento sem pedir permissão.

- Origem: (decidido em 2026-12-07, PQ-028 e PQ-144). Regras: `RN-SAU-TREINO-002`, `RN-SAU-TREINO-008`.

```gherkin
Cenário: Adulto edita o treino de outro adulto
  Dado que "Marina" e "Guilherme" são adultos da mesma família
  Quando Guilherme cria um treino para Marina
  Então o treino aparece na lista de Marina com o registro de quem o criou
  E nenhuma concessão prévia é necessária
```
