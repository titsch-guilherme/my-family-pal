---
id: RN-TAR-CHORE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/tarefas-domesticas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-31
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-CHORE-001 | Uma tarefa doméstica tem título (1 a 60 caracteres), ícone, descrição opcional (até 500), a quem cabe (um ou mais membros, revezamento ou livre), data, hora, repetição e lembrete. O título e a quem cabe são obrigatórios. | pedido de 2026-12-24 | RF-TAR-CHORE-001 |
| RN-TAR-CHORE-002 | A **data** é opcional e a **hora** só existe com data. Sem data, a tarefa aparece todos os dias em "Sem data", até ser feita, e não vira atrasada. | pedido de 2026-12-24 | RF-TAR-CHORE-001 |
| RN-TAR-CHORE-003 | A repetição **pela data** é a cada N dias (1 a 30), semanas (1 a 12, com dias da semana), meses (1 a 12, pela semana e o dia da semana ou pelo número do dia, `RN-TAR-CHORE-016`) ou anos (1 a 5), com fim opcional. | pedido de 2026-12-24 | RF-TAR-CHORE-001 |
| RN-TAR-CHORE-004 | Tarefa que se repete precisa de data; ao ligar a repetição, a data vira hoje e pode ser mudada. | derivado de `RN-TAR-CHORE-003` | RF-TAR-CHORE-001 |
| RN-TAR-CHORE-005 | A tarefa doméstica não feita **fica pendente até ser feita ou até começar um novo ciclo**. A que não se repete fica pendente até ser feita, ter a data mudada ou ser excluída. | `DEC-1242` | RF-TAR-CHORE-002 |
| RN-TAR-CHORE-006 | A pendência de um dia anterior aparece no topo do grupo, em "Pendentes", com a data original ("Desde seg., 21 de dez."). O tom é neutro: texto e ícone, sem cor de erro nem contagem de dias. | (decidido em 2026-12-24, TAR-P-07) | RF-TAR-CHORE-002 |
| RN-TAR-CHORE-007 | O app não insiste: além do lembrete da hora marcada, não há outro aviso enquanto a tarefa está pendente. | (decidido em 2026-12-24, TAR-P-07) | RF-TAR-CHORE-002 |
| RN-TAR-CHORE-008 | Quando começa um novo ciclo, a ocorrência anterior ainda aberta é encerrada como **não feita** e fica só no histórico. No dia passado, ela aparece com o círculo vazio, sem a palavra (decidido em 2026-12-27, `DIV-1254`). | `DEC-1242` | RF-TAR-CHORE-003 |
| RN-TAR-CHORE-009 | O **ciclo** começa em cada data da repetição, pelo dia do aparelho de quem está olhando. Com vários dias na semana, cada dia é um ciclo. Fazer com atraso não muda as próximas datas. | `DEC-1242`; DEC-1244 (decidido em 2026-12-24, TAR-P-04) | RF-TAR-CHORE-003 |
| RN-TAR-CHORE-010 | Cada tarefa tem no máximo **uma ocorrência aberta por membro**. Só a próxima pode ser feita antes da data; feita, ela não reaparece no dia previsto. | `DEC-1242`; (decidido em 2026-12-24, TAR-P-08) | RF-TAR-CHORE-003 |
| RN-TAR-CHORE-011 | A repetição **pela conclusão** cria a próxima só quando a atual é feita: logo em seguida ou depois de N dias, semanas, meses ou anos, contados do dia em que foi feita. Enquanto ela não é feita, não há novo ciclo. Pular conta o intervalo a partir do dia do pulo. Desmarcar desfaz a próxima, se ela ainda estiver por fazer. | pedido de 2026-12-24 | RF-TAR-CHORE-004 |
| RN-TAR-CHORE-012 | A tarefa **livre** tem uma ocorrência só para a família. Quem marca é registrado como quem fez, e um adulto pode trocar por outro membro: ele marca de novo com a outra pessoa, e as estrelas mudam de dono. Só vale na tarefa livre (decidido em 2026-12-27, `PQ-1266`). | pedido de 2026-12-24 | RF-TAR-CHORE-005 |
| RN-TAR-CHORE-013 | "Pegar para mim" passa a ocorrência livre para o grupo da pessoa só daquela vez; ela pode ser devolvida enquanto não estiver feita. Vale quem pegou primeiro. | derivado de `RF-TAR-CHORE-005` | RF-TAR-CHORE-005 |
| RN-TAR-CHORE-014 | Dada a vários membros sem revezamento, a tarefa tem **uma ocorrência para cada um**. | (decidido em 2026-12-24, TAR-P-05) | RF-TAR-CHORE-006 |
| RN-TAR-CHORE-015 | No **revezamento**, os membros se alternam a cada ciclo, na ordem escolhida. A vez passa mesmo que a anterior não tenha sido feita ou tenha sido pulada. Trocar o responsável uma vez não muda a ordem. Quem sai da família sai do revezamento. | `VIS-PRI-07`; (decidido em 2026-12-24, TAR-P-06) | RF-TAR-CHORE-007 |
| RN-TAR-CHORE-016 | A repetição **por mês** tem dois jeitos. **Pela semana**: primeira, segunda, terceira, penúltima ou última vez de um dia da semana no mês ("toda última terça-feira do mês"). **Pelo número do dia**: "todo dia 10"; mês sem esse dia usa o último. O formulário já vem com o jeito da semana, tirado da data: a primeira, a segunda ou a terceira vez; a quarta vira a última, ou a penúltima num mês com cinco. A pessoa pode trocar tudo. Se a data não é um dos dias da repetição, a primeira vez é o próximo dia que é. Vale para tarefas, modelos e eventos. | `DEC-1262`; (decidido em 2026-12-31, TAR-P-27) | RF-TAR-CHORE-001, RF-TAR-CALENDARIO-002, RF-TAR-MODELO-003 |

## Estados da ocorrência

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| A fazer | Prevista para hoje ou sem data | Feita, Pulada, Pendente, Não feita | marcada, pulada, fim do dia ou novo ciclo |
| Pendente | Passou do dia e continua aberta | Feita, Pulada, Não feita | marcada, pulada ou novo ciclo |
| Feita | Marcada, com autor e hora | A fazer, Pendente | desmarcada antes do novo ciclo |
| Pulada | Encerrada sem fazer, por escolha | A fazer, Pendente | pulo desfeito antes do novo ciclo |
| Não feita | Encerrada pelo novo ciclo | Feita | corrigida em até 7 dias |

```mermaid
stateDiagram-v2
  [*] --> AFazer: começa o ciclo
  AFazer --> Feita: marcar
  AFazer --> Pulada: pular
  AFazer --> Pendente: termina o dia
  AFazer --> NaoFeita: começa novo ciclo
  Pendente --> Feita: marcar
  Pendente --> Pulada: pular
  Pendente --> NaoFeita: começa novo ciclo
  Feita --> AFazer: desmarcar
  NaoFeita --> Feita: corrigir em até 7 dias
```

Numa repetição diária, o novo ciclo começa no dia seguinte: a tarefa nunca chega a "Pendente", mas a de ontem fica no histórico como "Não feita". É essa a diferença para a rotina, além do lembrete e do revezamento.

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Pendência | "Desde seg., 21 de dez." |
| Alguém pegou antes | "Jessica já pegou esta tarefa." |
