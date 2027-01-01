---
id: HU-TAR-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/calendario-da-familia]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-CALENDARIO-001 — Ver o calendário da família

**Como** membro da família, **quero** ver os compromissos de todos num só calendário, **para** saber quem está onde e evitar conflito.

- Origem: pedido de 2026-12-24 (referência: Agenda, Semana e Mês).
- Regras: `RN-TAR-CALENDARIO-001`, `RN-TAR-CALENDARIO-002`, `RN-TAR-CALENDARIO-003`.
- Fluxo: `FL-TAR-CALENDARIO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Mês
  Dado que é 23 de dezembro de 2026
  Quando a pessoa abre o Calendário no modo Mês
  Então vê dezembro inteiro, com hoje em destaque e os eventos em cada dia
  E os dias que não têm espaço para tudo mostram quantos eventos faltam

Cenário: Semana
  Quando a pessoa escolhe "Semana"
  Então vê os sete dias, com hora de início e de fim e os participantes de cada evento
  E um dia sem eventos mostra "Sem eventos"

Cenário: Agenda
  Quando a pessoa escolhe "Agenda"
  Então vê os próximos eventos em lista, por dia

Cenário: Eventos que já passaram
  Dado que um evento de hoje terminou às 10h30
  Quando são 11h
  Então ele aparece esmaecido e continua legível

Cenário: Vários dias
  Dado um evento de 24 a 26 de dezembro
  Então ele aparece nos três dias

Cenário: Outro fuso
  Dado que o evento foi criado para as 10h num aparelho em Nova York
  Quando a pessoa o abre num aparelho em São Paulo
  Então vê o horário correspondente no fuso do próprio aparelho
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mês | tar | and, ios, web | — | and, ios, web |
| C02 Semana | tar | — | and, ios, web | and, ios, web |
| C03 Agenda | tar | — | and, ios, web | and, ios, web |
| C04 Eventos que já passaram | and, ios, web | and, ios, web | — | — |
| C05 Vários dias | tar | and, ios, web | — | — |
| C06 Outro fuso | and, ios, web | and, ios, web | — | — |

### RF-TAR-CALENDARIO-002 — Criar um evento

**Como** membro adulto, **quero** marcar um compromisso e quem participa, **para** a família toda ficar sabendo.

- Origem: pedido de 2026-12-24; `VIS-FASE-3`.
- Regras: `RN-TAR-CALENDARIO-004`, `RN-TAR-CALENDARIO-005`, `RN-TAR-CALENDARIO-006`, `RN-TAR-CHORE-016`.
- Fluxo: `FL-TAR-CALENDARIO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Evento com hora
  Quando Jessica cria "Consulta da Maya" em 29 de dezembro, das 10h às 11h, com Maya e Jessica
  Então o evento aparece nesse dia com as duas participantes

Cenário: Dia inteiro
  Quando Guilherme cria "Aniversário da Natália" para o dia inteiro
  Então o evento aparece no topo do dia, sem hora, no mesmo dia em qualquer fuso

Cenário: Repetição
  Quando Guilherme cria "Natação" toda terça-feira às 18h até junho
  Então o evento aparece em todas as terças-feiras até junho

Cenário: Fim antes do início
  Quando a pessoa informa um fim anterior ao início
  Então o evento não é salvo e o app mostra o que corrigir

Cenário: Conflito de horário
  Dado que Jessica já tem um evento das 10h às 11h
  Quando cria outro com ela às 10h30
  Então o app avisa do conflito e deixa salvar

Cenário: Todo mês, pela semana
  Quando Jessica cria "Reunião da escola" para se repetir na primeira segunda-feira do mês
  Então o evento aparece na primeira segunda-feira de cada mês
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Evento com hora | tar | and, ios, web | — | and, ios, web |
| C02 Dia inteiro | tar | and, ios, web | — | and, ios, web |
| C03 Repetição | tar | and, ios, web | — | and, ios, web |
| C04 Fim antes do início | tar | — | and, ios, web | and, ios, web |
| C05 Conflito de horário | tar | and, ios, web | — | — |
| C06 Todo mês, pela semana | tar | and, ios, web | and, ios, web | — |

### RF-TAR-CALENDARIO-003 — Editar e excluir um evento

**Como** membro adulto, **quero** mudar ou cancelar um compromisso, **para** o calendário refletir o que vai acontecer.

- Origem: derivado de `RF-TAR-CALENDARIO-002`.
- Regras: `RN-TAR-CALENDARIO-005`, `RN-TAR-CALENDARIO-006`, `RN-TAR-CALENDARIO-007`.
- Fluxo: `FL-TAR-CALENDARIO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Mudar só uma vez
  Dado que "Natação" se repete toda terça-feira
  Quando Guilherme muda a hora da de 5 de janeiro e escolhe "Só este"
  Então só o evento de 5 de janeiro muda

Cenário: Excluir os próximos
  Quando Guilherme exclui a partir de 5 de janeiro e confirma
  Então os eventos anteriores continuam no calendário

Cenário: Evento de agenda conectada
  Dado que o evento veio de uma agenda conectada
  Quando a pessoa abre os detalhes
  Então não há editar nem excluir, e o app diz de qual agenda ele vem
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mudar só uma vez | tar | and, ios, web | — | and, ios, web |
| C02 Excluir os próximos | tar | and, ios, web | — | and, ios, web |
| C03 Evento de agenda conectada | tar | and, ios, web | — | — |

### RF-TAR-CALENDARIO-004 — Filtrar o calendário

**Como** membro da família, **quero** escolher de quem e de quais agendas quero ver eventos, **para** achar o que importa num mês cheio.

- Origem: pedido de 2026-12-24 (referência: Filtro).
- Regras: `RN-TAR-CALENDARIO-008`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Por membro
  Quando a pessoa deixa só a Maya ligada
  Então vê os eventos em que a Maya participa e os da família toda

Cenário: Por agenda
  Quando a pessoa desliga a agenda "Feriados"
  Então os feriados somem neste aparelho
  E continuam aparecendo nos outros
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Por membro | and, ios, web | and, ios, web | — | and, ios, web |
| C02 Por agenda | and, ios, web | and, ios, web | — | — |

### RF-TAR-CALENDARIO-005 — Buscar no calendário

**Como** membro da família, **quero** achar um evento pelo nome, **para** saber quando foi ou quando vai ser.

- Origem: pedido de 2026-12-24 (referência: Buscar).
- Regras: `RN-TAR-CALENDARIO-009`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Achar
  Quando a pessoa busca "consulta"
  Então vê os eventos com esse nome, dos próximos para os passados

Cenário: Nada encontrado
  Quando não há evento com o texto buscado
  Então o app diz que nada foi encontrado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Achar | tar | and, ios, web | — | and, ios, web |
| C02 Nada encontrado | tar | — | and, ios, web | and, ios, web |

### RF-TAR-CALENDARIO-006 — Ver no calendário o que vem de outros módulos (decidido em 2026-12-24, TAR-P-15)

**Como** membro da família, **quero** ver as tarefas domésticas, as refeições e os treinos junto dos eventos, **para** planejar o dia num lugar só.

- Origem: `VIS-FASE-3`; (decidido em 2026-12-24, TAR-P-15).
- Regras: `RN-TAR-CALENDARIO-010`, `RN-TAR-CALENDARIO-011`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Camadas desligadas no começo
  Dado que a pessoa nunca mexeu nas camadas
  Quando abre o Calendário
  Então vê só eventos
  E o filtro oferece "Tarefas domésticas", "Refeições" e "Treinos"

Cenário: Ligar tarefas domésticas
  Quando a pessoa liga "Tarefas domésticas"
  Então vê as que têm data, com aparência diferente da dos eventos
  E tocar numa abre a tarefa

Cenário: Só o que a pessoa já pode ver
  Dado que Theo é dependente com conta vinculada
  Quando liga "Treinos"
  Então vê só os próprios treinos

Cenário: Um módulo falhou
  Dado que a camada "Refeições" está ligada e o serviço dela não respondeu
  Quando a pessoa abre o Calendário
  Então os eventos aparecem e a camada mostra que não carregou, com "Tentar de novo"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Camadas desligadas no começo | tar | — | and, ios, web | and, ios, web |
| C02 Ligar tarefas domésticas | tar | and, ios, web | — | and, ios, web |
| C03 Só o que a pessoa já pode ver | tar | and, ios, web | — | — |
| C04 Um módulo falhou | and, ios, web | and, ios, web | — | — |

### RF-TAR-CALENDARIO-007 — O calendário do dependente com conta (decidido em 2026-12-24, TAR-P-09)

**Como** dependente com conta vinculada, **quero** ver os meus compromissos e os da família, **para** saber o que tenho no dia.

- Origem: `RN-IDF-MEMBRO-007`; (decidido em 2026-12-24, TAR-P-09).
- Regras: `RN-TAR-CALENDARIO-012`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: O que ele vê
  Dado que Theo tem conta vinculada
  Quando abre o Calendário
  Então vê os eventos em que participa e os da família toda
  E não vê os que são só dos adultos

Cenário: Só leitura
  Quando Theo abre um evento
  Então não pode criar, editar nem excluir
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 O que ele vê | tar | and, ios, web | — | and, ios, web |
| C02 Só leitura | tar | and, ios, web | — | and, ios, web |
