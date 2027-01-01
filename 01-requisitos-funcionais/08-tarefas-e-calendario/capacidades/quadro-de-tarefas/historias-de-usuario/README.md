---
id: HU-TAR-QUADRO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/quadro-de-tarefas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-QUADRO-001 — Ver o dia de cada membro

**Como** membro da família, **quero** ver num só lugar o que cada pessoa tem para hoje, **para** saber o que falta sem perguntar a ninguém.

- Origem: pedido de 2026-12-24 (referência: quadro por pessoa, com partes do dia).
- Regras: `RN-TAR-QUADRO-001`, `RN-TAR-QUADRO-002`, `RN-TAR-QUADRO-003`, `RN-TAR-QUADRO-004`.
- Fluxo: `FL-TAR-QUADRO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Um grupo por membro
  Dado que é quarta-feira, 23 de dezembro, e Guilherme, Jessica e Maya têm tarefas hoje
  Quando alguém abre Tarefas
  Então o quadro mostra primeiro as tarefas livres e depois um grupo por membro, com nome, avatar e "0 de 4"
  E dentro de cada grupo vêm as pendências, as tarefas domésticas do dia e as rotinas por parte do dia: manhã, tarde e noite

Cenário: Progresso do dia
  Dado que Guilherme tem 4 tarefas hoje
  Quando ele marca uma como feita
  Então o progresso passa a "1 de 4"
  E a tarefa marcada continua visível, com a aparência de feita

Cenário: Escolher um membro no celular
  Dado que a tela é a de um celular
  Quando a pessoa toca no avatar da Maya no topo
  Então o quadro mostra só o grupo da Maya

Cenário: Mostrar só uma parte do dia
  Dado que Jessica tem rotinas de manhã, à tarde e à noite
  Quando a pessoa desliga "Manhã" no grupo da Jessica
  Então as rotinas da manhã somem da tela
  E o progresso do dia continua contando todas

Cenário: Quadro aberto na virada do dia
  Dado que o quadro de hoje ficou aberto num tablet às 23h59
  Quando o relógio do aparelho passa da meia-noite
  Então o quadro passa a mostrar o novo dia sem ninguém tocar na tela

Cenário: Mudança feita em outro aparelho
  Dado que o quadro está aberto no tablet da cozinha
  Quando Jessica marca uma tarefa no celular dela
  Então o tablet mostra a tarefa como feita em até 60 segundos

Cenário: Família sem tarefas
  Dado que a família ainda não criou nenhuma tarefa
  Quando alguém abre Tarefas
  Então a tela explica a diferença entre rotina e tarefa doméstica
  E oferece criar a primeira de cada tipo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um grupo por membro | tar | and, ios, web | — | and, ios, web |
| C02 Progresso do dia | tar | and, ios, web | and, ios, web | and, ios, web |
| C03 Escolher um membro no celular | — | — | and, ios, web | and, ios, web |
| C04 Mostrar só uma parte do dia | and, ios, web | — | — | and, ios, web |
| C05 Quadro aberto na virada do dia | and, ios, web | and, ios, web | — | — |
| C06 Mudança feita em outro aparelho | and, ios, web | and, ios, web | — | — |
| C07 Família sem tarefas | — | — | and, ios, web | and, ios, web |

### RF-TAR-QUADRO-002 — Navegar entre dias e ver a semana

**Como** membro da família, **quero** ver outros dias e a semana inteira, **para** me organizar antes e lembrar o que foi feito.

- Origem: pedido de 2026-12-24 (referência: Dia e Semana, anterior, hoje, próximo).
- Regras: `RN-TAR-QUADRO-005`, `RN-TAR-QUADRO-006`.
- Fluxo: `FL-TAR-QUADRO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Dia seguinte
  Dado que o quadro mostra hoje
  Quando a pessoa toca em "Próximo"
  Então vê as rotinas e as tarefas domésticas previstas para amanhã
  E as pendências de hoje não aparecem em amanhã

Cenário: Dia passado
  Dado que Guilherme não fez a rotina "Fio dental" ontem
  Quando ele abre o dia de ontem
  Então a rotina aparece sem marca de feita e sem aviso de atraso

Cenário: Voltar para hoje
  Dado que a pessoa está vendo outro dia
  Quando toca em "Hoje"
  Então o quadro volta para hoje

Cenário: Semana
  Quando a pessoa escolhe "Semana"
  Então vê os sete dias, cada um com as tarefas de cada membro
  E a semana começa no dia definido pelo idioma do app
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Dia seguinte | tar | and, ios, web | — | and, ios, web |
| C02 Dia passado | tar | and, ios, web | — | — |
| C03 Voltar para hoje | — | — | and, ios, web | and, ios, web |
| C04 Semana | tar | and, ios, web | and, ios, web | and, ios, web |

### RF-TAR-QUADRO-003 — Filtrar o quadro

**Como** membro da família, **quero** escolher o que aparece no quadro, **para** ver só o que me interessa neste aparelho.

- Origem: pedido de 2026-12-24 (referência: tela de filtro).
- Regras: `RN-TAR-QUADRO-007`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Esconder concluídas
  Dado que Guilherme já fez duas tarefas hoje
  Quando desliga "Concluídas" no filtro
  Então as duas somem da lista
  E o progresso continua "2 de 4"

Cenário: Esconder um membro
  Quando a pessoa desliga "Maya" no filtro
  Então o grupo da Maya some do quadro neste aparelho
  E os outros aparelhos continuam mostrando a Maya

Cenário: Filtro mantido
  Dado que a pessoa desligou "Puladas"
  Quando fecha e abre o app de novo
  Então "Puladas" continua desligado
  E o quadro mostra que há um filtro ligado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Esconder concluídas | and, ios, web | — | and, ios, web | and, ios, web |
| C02 Esconder um membro | and, ios, web | — | — | and, ios, web |
| C03 Filtro mantido | and, ios, web | and, ios, web | — | — |

### RF-TAR-QUADRO-004 — Buscar uma tarefa

**Como** membro da família, **quero** achar uma tarefa pelo nome, **para** editar ou conferir sem percorrer os dias.

- Origem: pedido de 2026-12-24 (referência: Buscar).
- Regras: `RN-TAR-QUADRO-008`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Achar pelo nome
  Dado que existe a tarefa doméstica "Trocar tapete do cachorro"
  Quando a pessoa busca "tapete"
  Então vê a tarefa, com o tipo, a quem cabe e a próxima data

Cenário: Nada encontrado
  Quando a pessoa busca um nome que não existe
  Então vê que nada foi encontrado e pode criar uma tarefa com esse nome
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Achar pelo nome | tar | and, ios, web | — | and, ios, web |
| C02 Nada encontrado | tar | — | and, ios, web | and, ios, web |

### RF-TAR-QUADRO-005 — Marcar e desmarcar como feita

**Como** membro da família, **quero** marcar uma tarefa com um toque, **para** registrar o que fiz sem parar o que estou fazendo.

- Origem: pedido de 2026-12-24.
- Regras: `RN-TAR-QUADRO-009`, `RN-TAR-QUADRO-010`, `RN-TAR-QUADRO-011`, `RN-TAR-QUADRO-012`, `RN-TAR-QUADRO-013`.
- Fluxo: `FL-TAR-QUADRO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Marcar com um toque
  Dado que "Colocar ração" está por fazer
  Quando Jessica toca no círculo da tarefa
  Então ela aparece como feita na hora
  E o serviço guarda quem marcou e quando

Cenário: Desmarcar
  Dado que Jessica marcou "Colocar ração" por engano
  Quando toca de novo no círculo
  Então a tarefa volta ao estado em que estava antes

Cenário: Marcar para outra pessoa
  Dado que Maya não tem conta
  Quando Guilherme marca "Se comportar à mesa" no grupo da Maya
  Então a tarefa conta como feita pela Maya
  E o registro guarda que Guilherme marcou

Cenário: Dois aparelhos ao mesmo tempo
  Dado que Guilherme e Jessica têm o mesmo quadro aberto
  Quando os dois marcam a mesma tarefa quase juntos
  Então ela fica feita uma vez só, com a primeira marcação

Cenário: Sem conexão
  Dado que o aparelho está sem conexão
  Quando a pessoa toca no círculo
  Então a tarefa não muda e o app diz que é preciso estar online

Cenário: Corrigir um dia passado
  Dado que ontem Guilherme fez a rotina "Treinar" e esqueceu de marcar
  Quando abre o dia de ontem e marca a rotina
  Então ela passa a feita naquele dia
  E o dia de hoje não muda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar com um toque | tar | and, ios, web | and, ios, web | and, ios, web |
| C02 Desmarcar | tar | and, ios, web | — | and, ios, web |
| C03 Marcar para outra pessoa | tar | and, ios, web | — | and, ios, web |
| C04 Dois aparelhos ao mesmo tempo | tar | and, ios, web | — | — |
| C05 Sem conexão | and, ios, web | and, ios, web | — | — |
| C06 Corrigir um dia passado | tar | and, ios, web | — | — |

### RF-TAR-QUADRO-006 — Pular uma vez

**Como** membro adulto, **quero** pular uma tarefa só desta vez, **para** não ver como pendente algo que hoje não faz sentido.

- Origem: pedido de 2026-12-24 (referência: tarefas puladas).
- Regras: `RN-TAR-QUADRO-014`, `RN-TAR-QUADRO-012`.
- Fluxo: `FL-TAR-QUADRO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Pular
  Dado que "Levar o lixo" se repete toda segunda-feira e está por fazer
  Quando Guilherme escolhe "Pular desta vez"
  Então ela sai das pendências e da conta do dia
  E volta na próxima segunda-feira

Cenário: Desfazer
  Dado que a tarefa foi pulada
  Quando Guilherme escolhe "Desfazer pulo"
  Então ela volta a ficar por fazer

Cenário: Tarefa que não se repete
  Dado que "Renovar passaporte" não se repete
  Quando Guilherme abre as opções dela
  Então "Pular desta vez" não aparece
  E ele pode mudar a data ou excluir
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Pular | tar | and, ios, web | — | and, ios, web |
| C02 Desfazer | tar | and, ios, web | — | and, ios, web |
| C03 Tarefa que não se repete | tar | and, ios, web | — | — |

### RF-TAR-QUADRO-007 — Editar uma tarefa

**Como** membro adulto, **quero** mudar uma tarefa que já existe, **para** ajustar a rotina da casa sem criar tudo de novo.

- Origem: derivado de `RF-TAR-ROTINA-001` e `RF-TAR-CHORE-001`.
- Regras: `RN-TAR-QUADRO-015`, `RN-TAR-QUADRO-012`, `RN-TAR-QUADRO-017`.
- Fluxo: `FL-TAR-QUADRO-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Só esta vez
  Dado que "Levar o lixo" se repete toda segunda-feira
  Quando Jessica muda a de 28 de dezembro para terça-feira e escolhe "Só esta"
  Então só essa vez muda
  E as próximas continuam às segundas-feiras

Cenário: Desta em diante
  Quando Jessica muda a repetição para quinta-feira e escolhe "Esta e as próximas"
  Então as próximas passam para quinta-feira
  E o que já aconteceu não muda

Cenário: Tarefa de vários membros
  Dado que a rotina "Fio dental" é de Guilherme e Jessica
  Quando Guilherme muda a parte do dia
  Então o app pergunta se a mudança vale só para ele ou para os dois

Cenário: Tarefa excluída enquanto era editada
  Dado que Jessica está editando uma tarefa que Guilherme excluiu
  Quando ela salva
  Então o app avisa que a tarefa não existe mais e não cria outra

Cenário: Tarefa marcada enquanto era editada
  Dado que Jessica está mudando só a tarefa de hoje, que Guilherme marcou enquanto isso
  Quando ela salva
  Então o app diz "Esta tarefa já foi marcada. Nada foi salvo."
  E a tarefa continua marcada, sem a mudança
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Só esta vez | tar | and, ios, web | — | and, ios, web |
| C02 Desta em diante | tar | and, ios, web | — | and, ios, web |
| C03 Tarefa de vários membros | tar | and, ios, web | — | — |
| C04 Tarefa excluída enquanto era editada | tar | and, ios, web | — | — |
| C05 Tarefa marcada enquanto era editada | tar | and, ios, web | — | — |

### RF-TAR-QUADRO-008 — Excluir uma tarefa

**Como** membro adulto, **quero** tirar uma tarefa que não vale mais, **para** manter o quadro só com o que importa.

- Origem: derivado de `RF-TAR-ROTINA-001` e `RF-TAR-CHORE-001`.
- Regras: `RN-TAR-QUADRO-016`, `RN-TAR-QUADRO-012`.
- Fluxo: `FL-TAR-QUADRO-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Excluir a repetição
  Dado que a rotina "Moer café" se repete todo dia
  Quando Guilherme escolhe "Excluir esta e as próximas" e confirma
  Então ela deixa de aparecer a partir de hoje
  E os dias passados continuam mostrando o que foi feito

Cenário: Excluir tudo
  Quando Guilherme escolhe "Excluir tudo" e confirma
  Então a tarefa e o histórico dela somem

Cenário: Cancelar
  Quando Guilherme desiste na confirmação
  Então nada muda

Cenário: Excluir tudo de uma tarefa dividida
  Dado que "Levar o lixo" mudou de dia em "Esta e as próximas" e ficou em duas partes
  Quando Guilherme escolhe "Excluir tudo" em qualquer uma delas e confirma
  Então as duas partes e o histórico delas somem

Cenário: Excluir as próximas de uma tarefa dividida
  Dado que "Levar o lixo" ficou em duas partes
  Quando Guilherme escolhe "Excluir esta e as próximas" na primeira e confirma
  Então a primeira termina nesse dia e a segunda não aparece mais
  E o que já aconteceu continua no histórico
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Excluir a repetição | tar | — | and, ios, web | and, ios, web |
| C02 Excluir tudo | tar | and, ios, web | — | and, ios, web |
| C03 Cancelar | tar | and, ios, web | — | — |
| C04 Excluir tudo de uma tarefa dividida | tar | — | — | — |
| C05 Excluir as próximas de uma tarefa dividida | tar | — | — | — |

### RF-TAR-QUADRO-009 — O quadro do dependente com conta (decidido em 2026-12-24, TAR-P-09)

**Como** dependente com conta vinculada, **quero** ver e marcar as minhas tarefas, **para** cuidar do que é meu sem depender de um adulto.

- Origem: `RN-IDF-MEMBRO-007`; (decidido em 2026-12-24, TAR-P-09).
- Regras: `RN-TAR-QUADRO-012`, `RN-TAR-QUADRO-013`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Marcar as próprias
  Dado que Theo é dependente com conta vinculada
  Quando abre Tarefas
  Então vê o próprio grupo e as tarefas livres
  E pode marcar as próprias tarefas

Cenário: Pegar uma tarefa livre
  Dado que "Regar as plantas" está livre
  Quando Theo marca a tarefa
  Então ela conta como feita pelo Theo

Cenário: Sem criar nem mudar
  Quando Theo abre uma tarefa
  Então não vê as opções de criar, editar, pular nem excluir

Cenário: Pedido direto ao serviço
  Quando o serviço recebe da conta do Theo um pedido para marcar a tarefa de outro membro
  Então o pedido é recusado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Marcar as próprias | tar | and, ios, web | — | and, ios, web |
| C02 Pegar uma tarefa livre | tar | and, ios, web | — | and, ios, web |
| C03 Sem criar nem mudar | tar | and, ios, web | — | and, ios, web |
| C04 Pedido direto ao serviço | tar | — | — | — |

### RF-TAR-QUADRO-010 — Comemorar ao concluir todas as tarefas

**Como** membro da família, **quero** uma animação quando termino tudo o que tinha no dia, **para** sentir que o esforço valeu.

- Origem: revisão r01 (TAR-P-16).
- Regras: `RN-TAR-QUADRO-018`.
- Fluxo: `FL-TAR-QUADRO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Última tarefa do dia
  Dado que Guilherme fez 3 das 4 tarefas de hoje
  Quando marca a última
  Então o quadro mostra uma animação de comemoração no grupo dele
  E o serviço registra que ele concluiu o dia

Cenário: Uma vez por dia
  Dado que a comemoração de hoje já apareceu neste aparelho
  Quando Guilherme desmarca uma tarefa e marca de novo
  Então a animação não se repete

Cenário: Movimento reduzido
  Dado que o aparelho pede menos movimento
  Quando a última tarefa é marcada
  Então o app mostra a mensagem "Tudo feito hoje!", sem animação

Cenário: Dia sem tarefas
  Dado que Maya não tem tarefas hoje
  Quando alguém abre o quadro
  Então nenhuma comemoração aparece

Cenário: Dia passado
  Quando alguém corrige um dia passado e completa todas as tarefas dele
  Então não há comemoração
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Última tarefa do dia | tar | and, ios, web | and, ios, web | and, ios, web |
| C02 Uma vez por dia | and, ios, web | and, ios, web | — | — |
| C03 Movimento reduzido | — | and, ios, web | and, ios, web | — |
| C04 Dia sem tarefas | tar | and, ios, web | — | — |
| C05 Dia passado | tar | — | — | — |
