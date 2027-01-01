---
id: HU-TAR-HABITO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-HABITO-001 — Ver o histórico de um hábito

**Como** membro da família, **quero** ver em que dias fiz uma rotina, **para** perceber como o hábito está indo.

- Origem: pedido de 2026-12-24 (`DEC-1247`).
- Regras: `RN-TAR-HABITO-001`, `RN-TAR-HABITO-002`, `RN-TAR-HABITO-006`.
- Fluxo: `FL-TAR-HABITO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Mês do hábito
  Dado que a rotina "Devocional" está prevista para todos os dias
  Quando Jessica abre o histórico dela
  Então vê o mês com os dias feitos marcados e o total "18 dias em dezembro"

Cenário: Dias sem marcar
  Dado que há dias previstos em que a rotina não foi feita
  Então eles ficam vazios, sem cor de erro nem texto de falha

Cenário: Dias não previstos
  Dado que a rotina é só às segundas e quartas-feiras
  Então os outros dias aparecem apagados e não contam

Cenário: Dependente com conta
  Quando Theo pede o histórico de uma rotina da Maya
  Então o serviço recusa
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mês do hábito | tar | and, ios, web | — | and, ios, web |
| C02 Dias sem marcar | — | and, ios, web | and, ios, web | — |
| C03 Dias não previstos | tar | and, ios, web | — | — |
| C04 Dependente com conta | tar | — | — | — |

### RF-TAR-HABITO-002 — Sequência e recorde (decidido em 2026-12-24, TAR-P-23)

**Como** membro da família, **quero** ver quantas vezes seguidas fiz a rotina, **para** ter vontade de continuar.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-23).
- Regras: `RN-TAR-HABITO-003`, `RN-TAR-HABITO-004`, `RN-TAR-HABITO-005`.
- Fluxo: `FL-TAR-HABITO-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Sequência em andamento
  Dado que Jessica fez "Devocional" nos últimos 6 dias previstos e em hoje
  Então o app mostra "7 seguidas"

Cenário: Hoje ainda por fazer
  Dado que ela fez os últimos 6 dias previstos e hoje ainda não
  Então a sequência continua 6 até o dia acabar

Cenário: Dia em branco
  Dado que ela não fez ontem
  Quando faz hoje
  Então a sequência é 1 e o recorde não muda

Cenário: Sem cobrança
  Dado que a sequência terminou
  Então o app não avisa, não mostra "você perdeu" e continua mostrando o recorde

Cenário: Dia pulado
  Dado que um dia previsto foi pulado
  Então ele não soma nem interrompe a sequência
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Sequência em andamento | tar | and, ios, web | — | — |
| C02 Hoje ainda por fazer | tar | — | — | — |
| C03 Dia em branco | tar | — | — | — |
| C04 Sem cobrança | tar | and, ios, web | — | — |
| C05 Dia pulado | tar | — | — | — |

### RF-TAR-HABITO-003 — Dar uma duração à tarefa (decidido em 2026-12-24, TAR-P-24)

**Como** membro adulto, **quero** dizer quanto tempo a tarefa leva, **para** o cronômetro já vir pronto.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-24).
- Regras: `RN-TAR-HABITO-007`.
- Fluxo: `FL-TAR-HABITO-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Com duração
  Quando Guilherme cria "Escovar os dentes" com 2 minutos
  Então a tarefa mostra "2 min" e o botão do cronômetro

Cenário: Sem duração
  Dado que a tarefa não tem duração
  Então o quadro não mostra o botão, e o cronômetro pode ser aberto nas opções da tarefa

Cenário: Fora do limite
  Quando o serviço recebe uma duração de 0 ou de 181 minutos
  Então recusa e diz o limite
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Com duração | tar | and, ios, web | — | — |
| C02 Sem duração | tar | and, ios, web | — | — |
| C03 Fora do limite | tar | — | — | — |

### RF-TAR-HABITO-004 — Usar o cronômetro (decidido em 2026-12-24, TAR-P-24)

**Como** membro da família, **quero** contar o tempo de uma tarefa, **para** fazer pelo tempo combinado.

- Origem: pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-24).
- Regras: `RN-TAR-HABITO-008`, `RN-TAR-HABITO-009`, `RN-TAR-HABITO-010`.
- Fluxo: `FL-TAR-HABITO-02`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Contagem até o fim
  Dado que "Escovar os dentes" tem 2 minutos
  Quando a pessoa inicia o cronômetro e o tempo acaba
  Então o app avisa e oferece "Marcar como feita"

Cenário: Pausar e retomar
  Dado que o cronômetro está em 1min10
  Quando a pessoa pausa e retoma
  Então ele continua de 1min10

Cenário: App em segundo plano
  Dado que o cronômetro está contando
  Quando a pessoa sai do app e volta 30 segundos depois
  Então o tempo está certo

Cenário: Terminar antes
  Quando a pessoa marca a tarefa como feita com o cronômetro contando
  Então o cronômetro para e a tarefa fica feita

Cenário: Fim sem marcar
  Dado que o tempo acabou
  Quando a pessoa fecha o aviso
  Então a tarefa continua por fazer

Cenário: Movimento reduzido e leitor de tela
  Dado que o aparelho pede menos movimento
  Então o tempo aparece só em números, e o leitor de tela anuncia o começo, o último minuto e o fim

Cenário: Sair da conta
  Dado que o cronômetro está contando
  Quando a pessoa sai da conta
  Então o cronômetro para, some do aparelho e não avisa o fim
  E quem entrar depois no mesmo aparelho não vê o nome da tarefa
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Contagem até o fim | and, ios, web | and, ios, web | — | and, ios, web |
| C02 Pausar e retomar | and, ios, web | and, ios, web | — | — |
| C03 App em segundo plano | and, ios, web | and, ios, web | — | — |
| C04 Terminar antes | and, ios, web | and, ios, web | — | — |
| C05 Fim sem marcar | and, ios, web | and, ios, web | — | — |
| C06 Movimento reduzido e leitor de tela | — | and, ios, web | and, ios, web | — |
| C07 Sair da conta | and, ios, web | and, ios, web | — | — |
