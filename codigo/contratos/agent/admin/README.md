# contratos/agent/admin

JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de `api-agente` (slug `agent`), usados só pela API de gestão do backoffice (host `admin.<domínio>`; ADR-0061). Casa legível: [`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).

**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).

| Contrato | O que faz | Ferramenta MCP | Requisitos |
|---|---|---|---|
| [`QRY-AdminGetAssistantUsageSettings`](queries/AdminGetAssistantUsageSettings.v1.json) | Parâmetros em vigor: teto mensal padrão, exceções por família e limites por pedido, com quem mudou e quando. | `get_assistant_usage_settings` | RF-BKO-USOIA-001 |
| [`CMD-AdminSetAssistantMonthlyCap`](commands/AdminSetAssistantMonthlyCap.v1.json) | Altera o teto mensal padrão por família (USD 0,50 a 20,00); vale em até 1 minuto. A prévia (`dryRun`) diz quantas famílias ficam sem o assistente. | `set_assistant_monthly_cap` | RF-BKO-USOIA-002 |
| [`CMD-AdminSetFamilyAssistantCapException`](commands/AdminSetFamilyAssistantCapException.v1.json) | Define ou troca a exceção de teto de uma família (valor, data final opcional); uma por família. | `set_family_assistant_cap_exception` | RF-BKO-USOIA-003 |
| [`CMD-AdminRemoveFamilyAssistantCapException`](commands/AdminRemoveFamilyAssistantCapException.v1.json) | Remove a exceção de teto de uma família; passa a valer o teto padrão. | `remove_family_assistant_cap_exception` | RF-BKO-USOIA-003 |
| [`CMD-AdminSetAssistantRequestLimits`](commands/AdminSetAssistantRequestLimits.v1.json) | Altera os limites por pedido do agente (ADR-0063 §7); campos omitidos ficam como estão. | `set_assistant_request_limits` | RF-BKO-USOIA-004 |
| [`QRY-AdminGetAssistantUsage`](queries/AdminGetAssistantUsage.v1.json) | Consumo do mês: de uma família (custo, % do teto, cortes por limite) ou o resumo e o ranking das famílias mais perto do teto. Nunca conteúdo de conversa. | `get_assistant_usage` | RF-BKO-USOIA-005 |
| [`QRY-AdminListAssistantSettingChanges`](queries/AdminListAssistantSettingChanges.v1.json) | Histórico das mudanças de parâmetro (valor anterior, novo, operador ou sistema, canal, motivo), para voltar a um valor anterior. | `list_assistant_setting_changes` | RF-BKO-USOIA-006 |
| [`QRY-AdminListAssistantControls`](queries/AdminListAssistantControls.v1.json) | Pausas do assistente, alertas de segurança (só contagens, SIN-IA-17) e confirmações a mais em vigor (ADR-0072), com a proporção de cartões confirmados em 30 dias por ferramenta (SIN-IA-03). | `list_assistant_controls` | RF-BKO-USOIA-007, RF-BKO-USOIA-008 |
| [`CMD-AdminSuspendAssistant`](commands/AdminSuspendAssistant.v1.json) | Pausa o assistente de uma pessoa ou de uma família inteira, com motivo e data final opcional; vale em até 1 minuto (ADR-0072 §2). | `suspend_assistant` | RF-BKO-USOIA-007 |
| [`CMD-AdminResumeAssistant`](commands/AdminResumeAssistant.v1.json) | Retira a pausa do assistente de uma pessoa ou família antes do prazo. | `resume_assistant` | RF-BKO-USOIA-007 |
| [`CMD-AdminSetToolConfirmationOverride`](commands/AdminSetToolConfirmationOverride.v1.json) | Exige confirmação a mais numa ferramenta do assistente, só acima do nível do contrato (ADR-0072 §3); valor menor é recusado. | `set_tool_confirmation_override` | RF-BKO-USOIA-008 |
| [`CMD-AdminRemoveToolConfirmationOverride`](commands/AdminRemoveToolConfirmationOverride.v1.json) | Retira a confirmação a mais de uma ferramenta; volta o nível do contrato. | `remove_tool_confirmation_override` | RF-BKO-USOIA-008 |
