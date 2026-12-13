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
