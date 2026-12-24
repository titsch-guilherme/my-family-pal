---
id: HU-TAR-ESTRELA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-ESTRELA-001 — Dar estrelas a uma tarefa (decidido em 2026-12-24, TAR-P-20)

**Como** membro adulto, **quero** dizer quantas estrelas uma tarefa vale, **para** reconhecer o esforço de quem faz.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-20).
- Regras: `RN-TAR-ESTRELA-001`, `RN-TAR-ESTRELA-002`.
- Fluxo: `FL-TAR-ESTRELA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Tarefa com estrelas
  Quando Guilherme cria a rotina "Arrumar a cama", para a Maya, valendo 2 estrelas
  Então a tarefa mostra "2 estrelas" no quadro

Cenário: Sem estrelas
  Quando a pessoa cria uma tarefa sem mexer em "Estrelas"
  Então a tarefa não vale estrelas e o quadro não mostra nada sobre elas

Cenário: Valor fora do limite
  Quando o serviço recebe uma tarefa valendo 11 estrelas
  Então recusa e diz o limite

Cenário: Mudar o valor depois
  Dado que "Arrumar a cama" valia 2 estrelas e a Maya já a fez três vezes
  Quando um adulto muda o valor para 3
  Então as próximas valem 3 e as 6 estrelas já ganhas continuam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tarefa com estrelas | tar | and, ios, web | — | and, ios, web |
| C02 Sem estrelas | tar | and, ios, web | — | — |
| C03 Valor fora do limite | tar | — | — | — |
| C04 Mudar o valor depois | tar | and, ios, web | — | — |

### RF-TAR-ESTRELA-002 — Ganhar estrelas ao concluir (decidido em 2026-12-24, TAR-P-20)

**Como** membro da família, **quero** ganhar as estrelas quando faço a tarefa, **para** ver o resultado na hora.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-20).
- Regras: `RN-TAR-ESTRELA-003`, `RN-TAR-ESTRELA-004`, `RN-TAR-ESTRELA-005`.
- Fluxo: `FL-TAR-ESTRELA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Tarefa feita
  Dado que a Maya tem 8 estrelas e "Arrumar a cama" vale 2
  Quando a tarefa dela é marcada como feita
  Então o saldo dela passa para 10

Cenário: Desmarcar
  Dado que a Maya ganhou 2 estrelas por uma tarefa
  Quando a tarefa é desmarcada
  Então as 2 estrelas saem do saldo

Cenário: Marcar duas vezes
  Quando dois aparelhos marcam a mesma tarefa quase juntos
  Então as estrelas entram uma vez só

Cenário: Tarefa livre
  Dado que "Regar as plantas" é livre e vale 3
  Quando Theo a marca
  Então as 3 estrelas são dele

Cenário: Pulada ou não feita
  Quando a tarefa é pulada, passa em branco ou é encerrada pelo novo ciclo
  Então ninguém ganha nem perde estrelas

Cenário: Desmarcar depois de gastar
  Dado que a Maya já usou as estrelas num resgate
  Quando um adulto desmarca a tarefa que as deu
  Então o saldo pode ficar negativo e o resgate não é desfeito
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tarefa feita | tar | and, ios, web | — | and, ios, web |
| C02 Desmarcar | tar | and, ios, web | — | — |
| C03 Marcar duas vezes | tar | — | — | — |
| C04 Tarefa livre | tar | and, ios, web | — | — |
| C05 Pulada ou não feita | tar | — | — | — |
| C06 Desmarcar depois de gastar | tar | — | — | — |

### RF-TAR-ESTRELA-003 — Ver as estrelas de um membro (decidido em 2026-12-24, TAR-P-21)

**Como** membro da família, **quero** ver o saldo e de onde ele veio, **para** entender quanto falta para uma recompensa.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-21).
- Regras: `RN-TAR-ESTRELA-006`, `RN-TAR-ESTRELA-007`.
- Fluxo: `FL-TAR-ESTRELA-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Saldo e histórico
  Dado que a Maya ganhou 2 estrelas hoje e usou 10 ontem
  Quando um adulto abre as estrelas dela
  Então vê o saldo e as entradas, da mais nova para a mais antiga, com o motivo e a data

Cenário: Dependente com conta
  Dado que Theo é dependente com conta
  Quando abre as estrelas
  Então vê só as dele

Cenário: Pedido direto ao serviço
  Quando Theo pede ao serviço as estrelas da Maya
  Então o serviço recusa

Cenário: Sem comparação
  Dado que três membros têm estrelas
  Quando um adulto abre a tela
  Então os membros aparecem na ordem da família, sem posição, pódio nem "quem tem mais"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Saldo e histórico | tar | and, ios, web | — | and, ios, web |
| C02 Dependente com conta | tar | and, ios, web | — | — |
| C03 Pedido direto ao serviço | tar | — | — | — |
| C04 Sem comparação | — | and, ios, web | and, ios, web | — |

### RF-TAR-ESTRELA-004 — Cadastrar recompensas (decidido em 2026-12-24, TAR-P-22)

**Como** membro adulto, **quero** criar as recompensas da casa e quanto cada uma custa, **para** combinar com a família o que as estrelas valem.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22).
- Regras: `RN-TAR-ESTRELA-008`, `RN-TAR-ESTRELA-009`.
- Fluxo: `FL-TAR-ESTRELA-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Criar uma recompensa
  Quando Jessica cria "Escolher o filme de sexta", por 10 estrelas, para Theo e Maya
  Então ela aparece nas recompensas dos dois

Cenário: Campos obrigatórios
  Dado que o título está vazio ou o custo não foi informado
  Quando a pessoa tenta salvar
  Então a recompensa não é criada e o campo que falta fica indicado

Cenário: Mudar o custo
  Dado que a recompensa custava 10 e já foi resgatada uma vez
  Quando um adulto muda o custo para 15
  Então o próximo resgate custa 15 e o anterior não muda

Cenário: Excluir
  Quando um adulto exclui uma recompensa e confirma
  Então ela sai da lista e os resgates antigos continuam no histórico
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Criar uma recompensa | tar | and, ios, web | — | and, ios, web |
| C02 Campos obrigatórios | tar | — | and, ios, web | and, ios, web |
| C03 Mudar o custo | tar | and, ios, web | — | — |
| C04 Excluir | tar | and, ios, web | — | and, ios, web |

### RF-TAR-ESTRELA-005 — Resgatar uma recompensa (decidido em 2026-12-24, TAR-P-22)

**Como** membro da família, **quero** trocar minhas estrelas por uma recompensa, **para** aproveitar o que conquistei.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22).
- Regras: `RN-TAR-ESTRELA-010`, `RN-TAR-ESTRELA-011`, `RN-TAR-ESTRELA-012`.
- Fluxo: `FL-TAR-ESTRELA-04`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Adulto resgata
  Dado que a Maya tem 12 estrelas
  Quando um adulto resgata para ela a recompensa de 10
  Então o saldo passa para 2 e o resgate entra no histórico

Cenário: Dependente pede
  Dado que Theo tem 15 estrelas
  Quando ele pede a recompensa de 10
  Então o pedido fica "Aguardando um adulto" e as 10 estrelas ficam reservadas

Cenário: Adulto aceita ou recusa
  Dado que há um pedido do Theo
  Quando um adulto o recusa
  Então as estrelas reservadas voltam e Theo vê que o pedido não foi aceito

Cenário: Saldo insuficiente
  Dado que a Maya tem 7 estrelas e a recompensa custa 10
  Então o botão fica desligado e aparece "Faltam 3 estrelas"

Cenário: Dois resgates ao mesmo tempo
  Dado que o saldo dá para um só resgate
  Quando dois aparelhos resgatam juntos
  Então só o primeiro vale e o segundo recebe o saldo atual
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Adulto resgata | tar | and, ios, web | — | and, ios, web |
| C02 Dependente pede | tar | and, ios, web | — | and, ios, web |
| C03 Adulto aceita ou recusa | tar | and, ios, web | — | — |
| C04 Saldo insuficiente | tar | and, ios, web | — | — |
| C05 Dois resgates ao mesmo tempo | tar | — | — | — |

### RF-TAR-ESTRELA-006 — Ajustar estrelas à mão (decidido em 2026-12-24, TAR-P-22)

**Como** membro adulto, **quero** dar ou corrigir estrelas fora das tarefas, **para** reconhecer algo que não estava no quadro ou consertar um engano.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-22).
- Regras: `RN-TAR-ESTRELA-013`.
- Fluxo: `FL-TAR-ESTRELA-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Estrelas extras
  Quando Jessica dá 5 estrelas ao Theo com o motivo "Ajudou a avó"
  Então o saldo dele sobe 5 e o motivo aparece no histórico, com o nome dela

Cenário: Corrigir
  Quando um adulto tira 2 estrelas lançadas por engano
  Então a retirada entra como uma linha nova e a anterior não é apagada

Cenário: Dependente
  Quando um dependente com conta tenta ajustar estrelas
  Então o serviço recusa
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Estrelas extras | tar | and, ios, web | — | and, ios, web |
| C02 Corrigir | tar | and, ios, web | — | — |
| C03 Dependente | tar | — | — | — |
