---
id: COMP-servico-notificacoes
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/lembretes, 03-arquitetura/02-por-componente/servicos-cqrs, ADR-0089]
afeta: [servico-tarefas-e-calendario, web-app, app-android, app-ios]
atualizado: 2026-12-31
---

# servico-notificacoes

Aparelhos, escolhas de lembrete e envio das notificações, como recurso comum a todos os módulos ([ADR-0089](../../../03-arquitetura/01-sistema/02-decisoes-adr/0089-lembretes-e-notificacoes-como-recurso-comum.md)).

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/notifications/v1/commands/<Command>` e `/api/notifications/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/notifications/...`; dev: `https://dev.my-family-pal.com/api/notifications/...`), conforme ADR-0018 |
| RF | `01-requisitos-funcionais/08-tarefas-e-calendario`, capacidade `lembretes` |
| Código | [`codigo/servicos/servicos-cqrs/servico-notificacoes`](../../../codigo/servicos/servicos-cqrs/servico-notificacoes/README.md) (`shared`, `command-side` e `query-side`) |
| Contratos | `codigo/contratos/notifications`; os pedidos são `ReminderScheduled` e `ReminderCancelled`, de `codigo/contratos/planner` |
| Infra | `mfp-<env>-svc-notificacoes-data` (tabela e chave dos títulos) e `mfp-<env>-svc-notificacoes` (funções, filas e agendamentos) |
| Dono / status | A definir / em implementação |

## Para outro módulo pedir um lembrete

Publicar `ReminderScheduled` com um id estável, a hora em UTC, os membros que recebem, o tipo e o destino do toque, com o título cifrado pela chave de lembretes (permissão só para cifrar). Pedir de novo com o mesmo id substitui o anterior; `ReminderCancelled` desfaz. Um tipo novo de lembrete pede também uma escolha nova em `UpdateReminderPreferences`.

## Depois do primeiro deploy

1. **Famílias que já existem.** O serviço só conhece os membros que chegaram por evento. Em `codigo/infra`: `node scripts/replay-to-subscriber.ts --profile mfp-<env> --env <env> --rule mfp-<env>-notificacoes-intake-family` (DEC-190). O arquivo do barramento guarda 30 dias em dev e 365 em prod. Pode repetir sem risco: evento mais velho do que o já guardado não muda nada, e um fim de sessão antigo só retira aparelhos registrados antes dele.
2. **Tarefas e eventos com lembrete que já existem.** Só é preciso se houver itens com hora ou lembrete criados antes do primeiro deploy; conte antes, e se não houver, pule. Ele só funciona depois que a cópia dos membros do `servico-tarefas-e-calendario` estiver certa (runbook 3.5): evento que ela ainda não mostra volta à fila e acaba na DLQ. Depois do primeiro reenvio, faça outro para a regra `mfp-<env>-tarefas-e-calendario-reminders-family`. Ele refaz os pedidos de lembrete de cada família; sem ele, um item antigo só é lembrado depois que alguém mexer nele.
3. **Envio pelo FCM.** No projeto do Firebase, criar um pool de identidade com um provedor AWS para a conta do ambiente, que aceite só a role da função `delivery` (`mfp-<env>-svc-notificacoes-DeliveryServiceRole…`), e uma conta de serviço que só possa enviar mensagens. Depois preencher `push` em `codigo/infra/envs/<env>.ts`. Nenhum desses valores é segredo. Para o iPhone falta também a chave do APNs no Firebase.

## Operação

| Sinal | O que quer dizer |
|---|---|
| Mensagem em `mfp-<env>-notificacoes-delivery-dlq` | Um lembrete não saiu depois de todas as tentativas. Reenviar só adianta na primeira hora; depois ele é descartado por atraso |
| Mensagem em `mfp-<env>-notificacoes-intake-dlq` | Um pedido ou uma mudança de membro não foi gravado. Corrigir a causa e devolver a mensagem à fila |
| Mensagem em `mfp-<env>-notificacoes-data-erasure-dlq` | Uma família excluída, ou alguém que saiu dela, ainda tem dados aqui. Corrigir a causa e devolver a mensagem à fila: apagar de novo não faz mal (`DEC-2740`, `DEC-2741`) |
| Métrica `ReminderPushSeconds` | Tempo entre a hora do lembrete e a resposta do FCM, por resultado (meta: `RNF-DISP-010`) |
| Log `reminder push not accepted` | O FCM recusou ou não respondeu: `status` e `code` dizem por quê, sem token nem resposta. `401` ou `THIRD_PARTY_AUTH_ERROR` é configuração (federação ou chave do APNs) |

CI: `.github/workflows/ci-servicos.yml` (matriz por serviço) e `ci-contratos.yml`. Ambiente local: [`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md), onde a notificação sai no log em vez do FCM.
