---
id: RN-TAR-AGENDA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-AGENDA-001 | Só adultos conectam agendas. Cada um conecta as próprias contas, até 5 contas e 20 agendas ligadas por família, somando os links. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-AGENDA-001, RF-TAR-AGENDA-002 |
| RN-TAR-AGENDA-002 | A conexão com o Google é **separada do login** e pede só leitura. O app nunca cria, muda nem apaga nada na agenda de fora. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-AGENDA-001 |
| RN-TAR-AGENDA-003 | Depois de conectar, todas as agendas da conta começam **desligadas**. Nada entra no calendário da família antes de a pessoa escolher. | (decidido em 2026-12-24, TAR-P-11) | RF-TAR-AGENDA-001 |
| RN-TAR-AGENDA-004 | O link precisa ser HTTPS (ou `webcal`, tratado como HTTPS), público e no formato iCalendar. Endereço interno, arquivo grande demais ou formato diferente é recusado, com o motivo. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-AGENDA-002 |
| RN-TAR-AGENDA-005 | O link dá acesso à agenda para quem o tiver. O app avisa disso ao salvar, guarda o link cifrado e não o mostra inteiro de novo. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-AGENDA-002 |
| RN-TAR-AGENDA-006 | Cada agenda ligada tem um dono (um membro ou a família toda), um nome e um nível de detalhe: **Tudo** ou **Só ocupado**. A agenda do Google começa em "Só ocupado", e a agenda por link, em "Tudo"; quem conectou muda quando quiser. | pedido de 2026-12-24; (decidido em 2026-12-24, TAR-P-11); (decidido em 2027-01-01, TAR-P-33) | RF-TAR-AGENDA-003 |
| RN-TAR-AGENDA-007 | Em **Só ocupado**, o serviço descarta título, local, notas e convidados antes de guardar: fica só o horário. Em **Tudo**, guarda título, horário, local e notas; convidados e anexos nunca são guardados. | (decidido em 2026-12-24, TAR-P-11) | RF-TAR-AGENDA-003 |
| RN-TAR-AGENDA-008 | Só quem conectou muda o detalhe, liga e desliga agendas ou reconecta. Os outros adultos veem quais existem e podem escondê-las no próprio aparelho. | (decidido em 2026-12-24, TAR-P-11) | RF-TAR-AGENDA-003 |
| RN-TAR-AGENDA-009 | O app traz os eventos de 1 mês atrás a 12 meses à frente. As mudanças chegam sozinhas, no prazo de `RNF-DISP-011`, e a pessoa pode pedir uma atualização. | (decidido em 2026-12-24, TAR-P-10) | RF-TAR-AGENDA-004 |
| RN-TAR-AGENDA-010 | Se a agenda de fora não responde, o calendário mantém o que já tinha e o serviço tenta de novo com espera crescente. | derivado de `RF-TAR-AGENDA-004` | RF-TAR-AGENDA-004 |
| RN-TAR-AGENDA-011 | A conexão fica com **problema** quando o acesso é retirado ou quando a atualização falha por mais de 24 horas. Quem conectou vê o aviso no Calendário e em "Agendas conectadas". Reconectar mantém as escolhas. | derivado de `RF-TAR-AGENDA-005` | RF-TAR-AGENDA-005 |
| RN-TAR-AGENDA-012 | Desconectar apaga do app os eventos trazidos e revoga o acesso no provedor (`RNF-PRIV-018`). O mesmo acontece quando quem conectou sai da família, é removido ou exclui a conta. | `RNF-PRIV-006` | RF-TAR-AGENDA-006 |

## Estados da conexão

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Conectada | Atualiza sozinha | Com problema, Desconectada | acesso retirado, 24 h de falha ou desconexão |
| Com problema | Mostra os últimos eventos e a data deles | Conectada, Desconectada | reconexão ou desconexão |
| Desconectada | Os eventos foram apagados do app | — | — |

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Antes de conectar | "O My Family Pal só lê suas agendas. Nada é mudado nelas." |
| Ao salvar um link | "Quem tem este link consegue ver a agenda. Guardamos com segurança." |
| Acesso retirado | "Precisa reconectar. Última atualização: ontem às 14h10." |
