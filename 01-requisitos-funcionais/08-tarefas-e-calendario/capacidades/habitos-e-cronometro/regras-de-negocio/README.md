---
id: RN-TAR-HABITO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/habitos-e-cronometro]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-HABITO-001 | O **acompanhamento de hábito** existe para rotinas. Mostra, mês a mês, os dias previstos e os feitos, até 12 meses atrás. | `DEC-1247`; derivado de `RN-TAR-QUADRO-005` | RF-TAR-HABITO-001 |
| RN-TAR-HABITO-002 | Dia previsto e não feito fica vazio, sem cor de erro, contagem de falhas nem aviso. Continua valendo que rotina não tem cobrança. | `DEC-1241` | RF-TAR-HABITO-001 |
| RN-TAR-HABITO-003 | A **sequência** conta as ocorrências previstas feitas em seguida. Um dia não previsto não conta. Rotina com mais de uma parte do dia soma quando todas as partes do dia foram feitas. | `DEC-1247`; (decidido em 2026-12-24, TAR-P-23) | RF-TAR-HABITO-002 |
| RN-TAR-HABITO-004 | Hoje só soma depois de feito e só interrompe depois que o dia acaba. Dia pulado não soma nem interrompe. Corrigir um dos últimos 7 dias refaz a conta. | (decidido em 2026-12-24, TAR-P-23) | RF-TAR-HABITO-002 |
| RN-TAR-HABITO-005 | O **recorde** é a maior sequência dos últimos 12 meses. Quando a sequência termina, o app não avisa nem lamenta. Esta sequência é da rotina e é diferente da sequência de dias completos do Início (`RN-INI-PAINEL-009`). | (decidido em 2026-12-24, TAR-P-23) | RF-TAR-HABITO-002 |
| RN-TAR-HABITO-006 | Adultos veem os hábitos de todos; o dependente com conta vê só os próprios. | `RN-TAR-QUADRO-013` | RF-TAR-HABITO-001 |
| RN-TAR-HABITO-007 | Rotinas e tarefas domésticas podem ter uma **duração** opcional, de 1 a 180 minutos. Só adultos definem. | `DEC-1247`; (decidido em 2026-12-24, TAR-P-24) | RF-TAR-HABITO-003 |
| RN-TAR-HABITO-008 | O cronômetro conta para trás a partir da duração; sem duração, conta para a frente. Dá para pausar, retomar e parar. Há um cronômetro por vez em cada aparelho. | `DEC-1247`; (decidido em 2026-12-24, TAR-P-24) | RF-TAR-HABITO-004 |
| RN-TAR-HABITO-009 | O cronômetro fica **só no aparelho**: não aparece nos outros e o tempo gasto não é guardado. Ele continua certo com o app em segundo plano. No celular e no tablet, o fim avisa mesmo fora do app, se a pessoa permitiu notificações; no web, só com a página aberta, em qualquer tela do app. Sair da conta para o cronômetro e o apaga do aparelho, sem avisar o fim; a tarefa não muda. | (decidido em 2026-12-24, TAR-P-24); (decidido em 2027-01-01, TAR-P-34); TAR-P-36 | RF-TAR-HABITO-004 |
| RN-TAR-HABITO-010 | O fim do tempo **não marca a tarefa sozinho**: o app oferece marcar. Fazer a tarefa sem usar o cronômetro vale do mesmo jeito. | (decidido em 2026-12-24, TAR-P-24) | RF-TAR-HABITO-004 |
