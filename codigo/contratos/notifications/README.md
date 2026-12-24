---
id: CODIGO-CONTRATOS-NOTIFICATIONS
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md, ADR-0089, ADR-0018]
afeta: [servico-notificacoes, api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# contratos/notifications

JSON Schema (draft 2020-12) dos commands, queries e eventos do `servico-notificacoes` (slug `notifications`, rotas `/api/notifications/v1/...`): 3 commands, 1 query e 1 evento. Casa legível: [`catalogo-tarefas-e-calendario.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`): schema do corpo do `POST`, com `additionalProperties: false`. `x-contract` traz rota, autorização, eventos e requisitos; `x-assistant` traz `exposed`, `tool`, `confirmation` e `description`.
- **Queries** (`queries/<Nome>.v1.json`): `params` (query string) e `result` (corpo da resposta).
- **Eventos** (`events/<Nome>.v1.json`): schema do campo `data` do envelope CloudEvents 1.0 (`type` = `mfp.notifications.<Nome>.v1`).
- **Consome** `EVT-ReminderScheduled` e `EVT-ReminderCancelled` ([`planner/`](../planner/README.md)) e os eventos de conta e membro, para apagar aparelhos.
- **O `pushToken` nunca vai para log nem evento.**
- **Testes:** `tests/schemas.test.ts` compila todos os schemas no Ajv 2020, e `tests/planner-contracts.test.ts` confere as regras que o próprio schema impõe.

| Contrato | O que faz | Ferramenta do assistente | Requisitos |
|---|---|---|---|
| [`CMD-RegisterDevice`](commands/RegisterDevice.v1.json) | Liga os lembretes neste aparelho, ou renova o token dele. | não exposto | RF-TAR-LEMBRETE-001 |
| [`CMD-UnregisterDevice`](commands/UnregisterDevice.v1.json) | Desliga os lembretes neste aparelho; o app chama ao sair da conta. | não exposto | RF-TAR-LEMBRETE-001 |
| [`CMD-UpdateReminderPreferences`](commands/UpdateReminderPreferences.v1.json) | Muda as escolhas de lembrete da pessoa, que valem em todos os aparelhos dela. | não exposto | RF-TAR-LEMBRETE-005 |
| [`QRY-GetReminderPreferences`](queries/GetReminderPreferences.v1.json) | Escolhas de lembrete da pessoa. Quem nunca mexeu recebe tudo ligado e os detalhes visíveis. | não exposto | RF-TAR-LEMBRETE-005 |
| [`EVT-DeviceRegistered`](events/DeviceRegistered.v1.json) | Aparelho ligado aos lembretes. | não exposto | RF-TAR-LEMBRETE-001 |
