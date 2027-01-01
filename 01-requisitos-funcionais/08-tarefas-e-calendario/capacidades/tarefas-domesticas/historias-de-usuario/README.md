---
id: HU-TAR-CHORE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-CHORE-001 — Criar uma tarefa doméstica

**Como** membro adulto, **quero** registrar algo que precisa ser feito, com data e responsável, **para** nada ficar só na cabeça de alguém.

- Origem: pedido de 2026-12-24 (referência: formulário de tarefa).
- Regras: `RN-TAR-CHORE-001`, `RN-TAR-CHORE-002`, `RN-TAR-CHORE-003`, `RN-TAR-CHORE-004`, `RN-TAR-CHORE-016`.
- Fluxo: `FL-TAR-CHORE-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Com data
  Quando Guilherme cria "Comprar presente da Natália" para ele em 28 de dezembro
  Então ela aparece no grupo dele nesse dia

Cenário: Com hora
  Quando Jessica cria "Levar o lixo" para hoje às 18h30
  Então a tarefa mostra 18h30

Cenário: Sem data
  Quando Guilherme cria "Consertar a porta" sem data
  Então ela aparece em "Sem data" todos os dias, até ser feita

Cenário: Toda semana
  Quando Jessica cria "Lavar o banheiro" para se repetir toda semana, às quartas-feiras, até 31 de março
  Então ela aparece em todas as quartas-feiras até essa data

Cenário: Campos obrigatórios
  Dado que o título está vazio
  Quando a pessoa tenta salvar
  Então a tarefa não é criada e o campo fica indicado

Cenário: Repetição exige data
  Quando a pessoa liga "Repetir" numa tarefa sem data
  Então o app preenche a data com hoje e deixa mudar

Cenário: Todo mês, pela semana
  Dado que Jessica cria "Trocar a areia do gato" para terça-feira, 29 de dezembro de 2026, a última do mês
  Quando ela liga "Repetir" e escolhe "meses"
  Então o app já vem com a última terça-feira do mês
  E, ao salvar, a tarefa aparece em 29 de dezembro, 26 de janeiro e 23 de fevereiro

Cenário: Todo mês, pelo número do dia
  Quando Guilherme cria "Pagar o aluguel" para se repetir todo mês, no dia 31
  Então ela aparece em 31 de janeiro, 28 de fevereiro e 31 de março
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Com data | tar | and, ios, web | — | and, ios, web |
| C02 Com hora | tar | and, ios, web | — | and, ios, web |
| C03 Sem data | tar | and, ios, web | — | and, ios, web |
| C04 Toda semana | tar | and, ios, web | — | and, ios, web |
| C05 Campos obrigatórios | tar | — | and, ios, web | and, ios, web |
| C06 Repetição exige data | and, ios, web | and, ios, web | — | — |
| C07 Todo mês, pela semana | tar, and, ios, web | and, ios, web | and, ios, web | — |
| C08 Todo mês, pelo número do dia | tar | and, ios, web | and, ios, web | — |

### RF-TAR-CHORE-002 — Tarefa doméstica fica pendente até ser feita (decidido em 2026-12-24, TAR-P-07)

**Como** membro da família, **quero** que a tarefa não feita continue no quadro, **para** ela não ser esquecida.

- Origem: pedido de 2026-12-24 (`DEC-1242`); (decidido em 2026-12-24, TAR-P-07).
- Regras: `RN-TAR-CHORE-005`, `RN-TAR-CHORE-006`, `RN-TAR-CHORE-007`.
- Fluxo: `FL-TAR-CHORE-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Passou do dia
  Dado que "Levar o carro à revisão" era para segunda-feira, 21 de dezembro, e não foi feita
  Quando Guilherme abre o quadro na quarta-feira
  Então ela aparece no topo do grupo dele, em "Pendentes", com "Desde seg., 21 de dez."

Cenário: Fazer depois
  Dado que a tarefa está pendente desde segunda-feira
  Quando Guilherme a marca na quarta-feira
  Então ela conta como feita na quarta-feira
  E sai das pendências

Cenário: Aparência de pendência
  Dado que há uma tarefa pendente
  Então ela é indicada por texto e ícone, sem a cor de erro

Cenário: Sem insistência
  Dado que a tarefa está pendente há vários dias
  Então o app não repete o lembrete a cada dia
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Passou do dia | tar | and, ios, web | — | and, ios, web |
| C02 Fazer depois | tar | and, ios, web | — | and, ios, web |
| C03 Aparência de pendência | — | and, ios, web | and, ios, web | — |
| C04 Sem insistência | tar | — | — | — |

### RF-TAR-CHORE-003 — O novo ciclo encerra a pendência anterior

**Como** membro da família, **quero** ter no máximo uma pendência de cada tarefa, **para** não acumular a mesma cobrança várias vezes.

- Origem: pedido de 2026-12-24 (`DEC-1242`).
- Regras: `RN-TAR-CHORE-008`, `RN-TAR-CHORE-009`, `RN-TAR-CHORE-010`.
- Fluxo: `FL-TAR-CHORE-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Começou um novo ciclo
  Dado que "Lavar o banheiro" se repete às quartas-feiras e a de 16 de dezembro não foi feita
  Quando chega a quarta-feira, 23 de dezembro
  Então o quadro mostra uma só "Lavar o banheiro", a do dia 23, por fazer
  E a do dia 16 fica no histórico como "Não feita"

Cenário: Dois dias na mesma semana
  Dado que "Levar o lixo" se repete às segundas e quintas-feiras e a de segunda-feira não foi feita
  Quando chega a quinta-feira
  Então a de segunda-feira é encerrada como "Não feita" e a de quinta-feira começa

Cenário: Feita com atraso antes do novo ciclo
  Dado que a tarefa de segunda-feira foi feita na quarta-feira
  Quando chega a quinta-feira
  Então a nova começa por fazer e a anterior continua como feita

Cenário: Aparelhos em fusos diferentes
  Dado que são 23h30 de quarta-feira no aparelho do Guilherme e já é quinta-feira no da Jessica
  Quando os dois abrem o quadro
  Então Guilherme vê a ocorrência de quarta-feira e Jessica vê a de quinta-feira, cada um pelo dia do próprio aparelho
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Começou um novo ciclo | tar | and, ios, web | — | and, ios, web |
| C02 Dois dias na mesma semana | tar | and, ios, web | — | — |
| C03 Feita com atraso antes do novo ciclo | tar | and, ios, web | — | — |
| C04 Aparelhos em fusos diferentes | tar | — | — | — |

### RF-TAR-CHORE-004 — Repetir a partir da conclusão

**Como** membro adulto, **quero** que a próxima vez conte do dia em que a tarefa foi feita, **para** tarefas como trocar um filtro respeitarem o intervalo certo.

- Origem: pedido de 2026-12-24 (referência: repetir pela data em que foi feita).
- Regras: `RN-TAR-CHORE-011`.
- Fluxo: `FL-TAR-CHORE-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Um tempo depois
  Dado que "Trocar o filtro do ar" se repete 3 meses depois de feita
  Quando Guilherme a marca em 23 de dezembro
  Então a próxima fica para 23 de março

Cenário: Logo em seguida
  Dado que "Encher a jarra de água" se repete logo depois de feita
  Quando alguém a marca
  Então uma nova aparece por fazer no mesmo dia

Cenário: Enquanto não é feita
  Dado que a tarefa está pendente há duas semanas
  Então nenhuma nova é criada e ela continua pendente

Cenário: Desmarcar
  Dado que a próxima já foi calculada
  Quando a pessoa desmarca a que tinha feito
  Então a próxima deixa de existir e a anterior volta a ficar por fazer
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um tempo depois | tar | and, ios, web | — | and, ios, web |
| C02 Logo em seguida | tar | and, ios, web | — | — |
| C03 Enquanto não é feita | tar | and, ios, web | — | — |
| C04 Desmarcar | tar | and, ios, web | — | — |

### RF-TAR-CHORE-005 — Deixar livre para quem puder fazer

**Como** membro adulto, **quero** criar uma tarefa sem dono, **para** quem estiver livre fazer.

- Origem: pedido de 2026-12-24 (referência: tarefas para qualquer um).
- Regras: `RN-TAR-CHORE-012`, `RN-TAR-CHORE-013`.
- Fluxo: `FL-TAR-CHORE-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Aparece em "Livres"
  Quando Jessica cria "Regar as plantas" e liga "Livre para qualquer um"
  Então a tarefa aparece uma vez, no grupo "Livres"

Cenário: Quem fez
  Dado que "Regar as plantas" está livre
  Quando Guilherme a marca como feita
  Então o app registra Guilherme como quem fez, e ele pode trocar por outro membro

Cenário: Pegar para mim
  Quando Guilherme escolhe "Pegar para mim"
  Então a tarefa passa para o grupo dele só desta vez
  E na próxima repetição volta a ficar livre

Cenário: Alguém pegou antes
  Dado que Jessica acabou de pegar a tarefa
  Quando Guilherme tenta pegar a mesma
  Então ele vê que ela já está com a Jessica
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Aparece em "Livres" | tar | and, ios, web | — | and, ios, web |
| C02 Quem fez | tar | and, ios, web | — | and, ios, web |
| C03 Pegar para mim | tar | and, ios, web | — | and, ios, web |
| C04 Alguém pegou antes | tar | and, ios, web | — | — |

### RF-TAR-CHORE-006 — Dar a tarefa a mais de um membro (decidido em 2026-12-24, TAR-P-05)

**Como** membro adulto, **quero** dar a mesma tarefa a várias pessoas, **para** cada uma fazer a sua parte.

- Origem: pedido de 2026-12-24 (referência: Atribuir); (decidido em 2026-12-24, TAR-P-05).
- Regras: `RN-TAR-CHORE-014`.
- Fluxo: `FL-TAR-CHORE-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Uma para cada
  Quando Jessica cria "Arrumar o quarto" para Theo e Maya
  Então cada um tem a sua, e marcar uma não marca a outra

Cenário: Pendência individual
  Dado que Theo fez a dele e Maya não
  Quando o dia vira
  Então só a da Maya fica pendente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Uma para cada | tar | and, ios, web | — | and, ios, web |
| C02 Pendência individual | tar | and, ios, web | — | — |

### RF-TAR-CHORE-007 — Revezar entre membros (decidido em 2026-12-24, TAR-P-06)

**Como** membro adulto, **quero** revezar uma tarefa entre pessoas, **para** o trabalho da casa não cair sempre na mesma.

- Origem: `VIS-FASE-3`, `VIS-PRI-07`; (decidido em 2026-12-24, TAR-P-06).
- Regras: `RN-TAR-CHORE-015`.
- Fluxo: `FL-TAR-CHORE-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Uma vez de cada
  Dado que "Lavar a louça" se repete todo dia, com revezamento entre Guilherme e Jessica
  Quando a de hoje é do Guilherme
  Então a de amanhã é da Jessica

Cenário: Quem não fez passa a vez
  Dado que a de segunda-feira era do Guilherme e não foi feita
  Quando começa a de terça-feira
  Então ela é da Jessica, e a do Guilherme fica no histórico como "Não feita"

Cenário: Trocar a vez
  Quando Jessica muda o responsável só desta vez para Guilherme
  Então a ordem das próximas não muda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Uma vez de cada | tar | and, ios, web | — | and, ios, web |
| C02 Quem não fez passa a vez | tar | and, ios, web | — | — |
| C03 Trocar a vez | tar | and, ios, web | — | — |
