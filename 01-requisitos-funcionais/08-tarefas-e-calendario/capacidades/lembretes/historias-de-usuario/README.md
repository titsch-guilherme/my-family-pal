---
id: HU-TAR-LEMBRETE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-LEMBRETE-001 — Ligar os lembretes no aparelho (decidido em 2026-12-24, TAR-P-13)

**Como** membro com conta, **quero** ligar os lembretes quando eu precisar deles, **para** não ser interrompido por uma permissão sem contexto.

- Origem: pedido de 2026-12-24 (referência: ligar lembretes); (decidido em 2026-12-24, TAR-P-13).
- Regras: `RN-TAR-LEMBRETE-001`, `RN-TAR-LEMBRETE-002`.
- Fluxo: `FL-TAR-LEMBRETE-01`.
- Componentes: app-android, app-ios, servico-notificacoes.

**Critérios de aceite**

```gherkin
Cenário: Pedido no momento certo
  Dado que Guilherme nunca respondeu sobre notificações
  Quando põe hora numa tarefa pela primeira vez
  Então o app explica para que servem os lembretes e oferece "Ligar lembretes"
  E só depois disso mostra o pedido do sistema

Cenário: Permissão negada
  Dado que Guilherme negou a permissão no sistema
  Quando abre os lembretes
  Então o app diz que estão desligados e leva aos ajustes do sistema
  E a tarefa é salva normalmente

Cenário: Sair da conta
  Quando Guilherme sai da conta neste aparelho
  Então o aparelho deixa de receber lembretes dele
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Pedido no momento certo | — | and, ios | and, ios | — |
| C02 Permissão negada | — | and, ios | — | — |
| C03 Sair da conta | notif | and, ios | — | — |

### RF-TAR-LEMBRETE-002 — Lembrar de uma tarefa doméstica com hora

**Como** responsável pela tarefa, **quero** ser lembrado na hora, **para** não esquecer o que tem horário.

- Origem: pedido de 2026-12-24 (referência: hora e lembretes).
- Regras: `RN-TAR-LEMBRETE-003`, `RN-TAR-LEMBRETE-004`, `RN-TAR-LEMBRETE-005`, `RN-TAR-LEMBRETE-006`.
- Fluxo: `FL-TAR-LEMBRETE-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes.

**Critérios de aceite**

```gherkin
Cenário: Lembrete na hora
  Dado que "Levar o lixo" é do Guilherme hoje às 18h30, com lembrete
  Quando chega esse instante
  Então os aparelhos do Guilherme recebem o lembrete

Cenário: Já foi feita
  Dado que a tarefa foi marcada às 18h
  Quando dá 18h30
  Então nenhum lembrete é enviado

Cenário: Mudou de hora
  Quando a hora passa para 20h
  Então o lembrete sai às 20h, e não às 18h30

Cenário: Tarefa livre
  Dado que a tarefa está em "Livres"
  Então o lembrete vai para todos os adultos com lembretes ligados

Cenário: Rotina não tem lembrete
  Quando a pessoa cria uma rotina
  Então o formulário não oferece lembrete
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Lembrete na hora | tar, notif | and, ios, web | — | — |
| C02 Já foi feita | tar, notif | — | — | — |
| C03 Mudou de hora | tar, notif | — | — | — |
| C04 Tarefa livre | tar, notif | — | — | — |
| C05 Rotina não tem lembrete | — | and, ios, web | — | — |

### RF-TAR-LEMBRETE-003 — Lembrar de um evento

**Como** participante de um evento, **quero** ser avisado antes de ele começar, **para** chegar a tempo.

- Origem: `VIS-FASE-3`.
- Regras: `RN-TAR-LEMBRETE-003`, `RN-TAR-LEMBRETE-005`, `RN-TAR-LEMBRETE-007`.
- Fluxo: `FL-TAR-LEMBRETE-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes.

**Critérios de aceite**

```gherkin
Cenário: Antes do evento
  Dado que "Consulta da Maya" é às 10h, com lembrete 1 hora antes
  Quando dá 9h
  Então os participantes com conta e lembretes ligados são avisados

Cenário: Participante sem conta
  Dado que Maya não tem conta
  Então o lembrete dela vai para os adultos que participam ou, se não houver, para quem criou o evento

Cenário: Evento cancelado
  Quando o evento é excluído antes das 9h
  Então nenhum lembrete é enviado

Cenário: Agenda conectada
  Dado que o evento veio de uma agenda conectada
  Então o app não envia lembrete dele
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Antes do evento | tar, notif | and, ios, web | — | — |
| C02 Participante sem conta | tar, notif | — | — | — |
| C03 Evento cancelado | tar, notif | and, ios, web | — | — |
| C04 Agenda conectada | tar, notif | — | — | — |

### RF-TAR-LEMBRETE-004 — Abrir o item pelo lembrete (decidido em 2026-12-24, TAR-P-14)

**Como** membro com conta, **quero** tocar no lembrete e cair no item, **para** resolver na hora.

- Origem: derivado de `RF-TAR-LEMBRETE-002`; (decidido em 2026-12-24, TAR-P-14).
- Regras: `RN-TAR-LEMBRETE-008`, `RN-TAR-LEMBRETE-009`.
- Fluxo: `FL-TAR-LEMBRETE-02`.
- Componentes: app-android, app-ios, servico-notificacoes.

**Critérios de aceite**

```gherkin
Cenário: Tocar no lembrete
  Dado que o aparelho recebeu o lembrete de "Levar o lixo"
  Quando Guilherme toca nele
  Então o app abre a tarefa no dia certo

Cenário: Item que não existe mais
  Dado que a tarefa foi excluída depois do envio
  Quando Guilherme toca no lembrete
  Então o app abre o quadro de hoje e diz que o item não existe mais

Cenário: Esconder detalhes
  Dado que Guilherme ligou "Esconder detalhes nos lembretes"
  Quando chega um lembrete
  Então a notificação diz só "Você tem um lembrete"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tocar no lembrete | — | and, ios | — | — |
| C02 Item que não existe mais | — | and, ios | — | — |
| C03 Esconder detalhes | notif | and, ios | — | — |

### RF-TAR-LEMBRETE-005 — Escolher quais lembretes receber (decidido em 2026-12-24, TAR-P-14)

**Como** membro com conta, **quero** escolher os meus lembretes, **para** receber só os que me servem.

- Origem: derivado; (decidido em 2026-12-24, TAR-P-14).
- Regras: `RN-TAR-LEMBRETE-010`.
- Componentes: app-android, app-ios, web-app, servico-notificacoes.

**Critérios de aceite**

```gherkin
Cenário: Desligar um tipo
  Quando Jessica desliga os lembretes de tarefas domésticas
  Então deixa de receber os de tarefas e continua recebendo os de eventos
  E os outros membros continuam recebendo os deles

Cenário: Mesma escolha em todos os aparelhos
  Dado que Jessica usa um celular e um tablet
  Quando muda a escolha no celular
  Então ela vale também no tablet
  E a permissão do sistema continua sendo de cada aparelho
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Desligar um tipo | notif | and, ios, web | and, ios, web | — |
| C02 Mesma escolha em todos os aparelhos | notif | and, ios, web | — | — |
