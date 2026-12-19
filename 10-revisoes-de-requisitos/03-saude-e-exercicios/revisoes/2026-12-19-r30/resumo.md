# Rodada r30 do módulo 03: o som escolhido na conta (ADR-0070)

Consequência da r29 aprovada ("A escolha vai para a conta e vale em todos os aparelhos"). O ADR-0070 lista os campos que as preferências guardam na conta. Esta rodada acrescenta um campo:

| Campo | Valor | Observação |
|---|---|---|
| `restSound` | `classic` ou `low` | `null` = Clássico, o padrão |

Ele segue as mesmas regras dos outros campos: vale o mais recente e cada um tem o próprio `updatedAt`. Os contratos `CMD-UpdateMyPreferences`, `QRY-GetMyPreferences` e `EVT-UserPreferencesUpdated` e o catálogo CQRS ganham o mesmo campo.

A ferramenta não deixa recarimbar um ADR, porque mudar um ADR é decisão do responsável. Por isso vem esta rodada curta.
