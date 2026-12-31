---
id: RN-TAR-LEMBRETE
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, servico-notificacoes, api-agente]
atualizado: 2026-12-31
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-LEMBRETE-001 | O pedido de permissão do sistema só aparece depois de a pessoa escolher "Ligar lembretes", num momento em que um lembrete faz sentido. Recusar não impede nada no app. | (decidido em 2026-12-24, TAR-P-13) | RF-TAR-LEMBRETE-001 |
| RN-TAR-LEMBRETE-002 | Lembretes chegam aos celulares e tablets com o app, em todos os aparelhos em que a pessoa está conectada. Sair da conta desliga o aparelho. No web não há notificação nesta fase. | (decidido em 2026-12-24, TAR-P-13) | RF-TAR-LEMBRETE-001 |
| RN-TAR-LEMBRETE-003 | Um lembrete vai para **quem é responsável** pela tarefa ou participa do evento, desde que tenha conta e lembretes ligados. Se for de membro sem conta, vai para os adultos que participam ou, sem nenhum, para quem criou. | (decidido em 2026-12-24, TAR-P-13) | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |
| RN-TAR-LEMBRETE-004 | A tarefa doméstica com hora tem um lembrete, na hora marcada, ligado por padrão. Sem hora não há lembrete. Rotina nunca tem lembrete (`RN-TAR-ROTINA-005`). Desmarcar a tarefa ou desfazer o pulo antes da hora agenda o lembrete de novo; depois da hora, nada é enviado (decidido em 2026-12-27, `PQ-1264`). | pedido de 2026-12-24 | RF-TAR-LEMBRETE-002 |
| RN-TAR-LEMBRETE-005 | O lembrete acompanha o item: feita, pulada, excluída ou com hora mudada, o anterior deixa de valer. O instante é guardado em UTC. Numa repetição com hora, a hora local continua a mesma depois da mudança do horário de verão (decidido em 2026-12-24, TAR-P-19). | derivado de `RF-TAR-LEMBRETE-002`; DEC-1244 (decidido em 2026-12-24, TAR-P-04) | RF-TAR-LEMBRETE-002, RF-TAR-LEMBRETE-003 |
| RN-TAR-LEMBRETE-006 | O lembrete de uma tarefa livre vai para todos os adultos com lembretes ligados; de uma já pega, só para quem pegou. No formulário e no aviso que pede a permissão, a tarefa livre diz "Para todos os adultos", no lugar de "Só para quem é responsável" (decidido em 2026-12-27, `PQ-1268`). | derivado de `RF-TAR-CHORE-005` | RF-TAR-LEMBRETE-002 |
| RN-TAR-LEMBRETE-007 | Um evento tem até 2 lembretes: na hora, 10 minutos, 30 minutos, 1 hora ou 1 dia antes. O padrão é 30 minutos; em evento de dia inteiro, 9h do dia anterior, no fuso do aparelho de quem criou o evento, guardado só nesse evento (decidido em 2026-12-27, `PQ-1265`). Eventos de agendas conectadas não têm lembrete, porque o app de origem já avisa. | (decidido em 2026-12-24, TAR-P-13) | RF-TAR-LEMBRETE-003 |
| RN-TAR-LEMBRETE-008 | A notificação mostra o título e a hora, nunca a descrição, as notas ou o local. Com "Esconder detalhes nos lembretes", mostra só "Você tem um lembrete". | (decidido em 2026-12-24, TAR-P-14) | RF-TAR-LEMBRETE-004 |
| RN-TAR-LEMBRETE-009 | Tocar no lembrete abre o item no dia certo; se ele não existe mais, abre o quadro ou o calendário de hoje com um aviso. | derivado de `RF-TAR-LEMBRETE-004` | RF-TAR-LEMBRETE-004 |
| RN-TAR-LEMBRETE-010 | Cada membro escolhe se recebe lembretes de tarefas domésticas e de eventos e se esconde os detalhes. A escolha vale em todos os aparelhos; a permissão do sistema é de cada um. | (decidido em 2026-12-24, TAR-P-14) | RF-TAR-LEMBRETE-005 |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Antes do pedido do sistema | "Quer receber um lembrete na hora marcada?" · "Ligar lembretes" · "Agora não" |
| Notificação de tarefa | "Levar o lixo" · "Hoje às 18h30" |
| Notificação de evento | "Consulta da Maya" · "Às 10h" |
| Detalhes escondidos | "Você tem um lembrete" |
