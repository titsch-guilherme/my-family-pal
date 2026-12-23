---
id: UA-INI-PAINEL
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/painel-da-familia]
afeta: [api-agente]
atualizado: 2026-12-20
---

# uso-via-assistente

O painel não tem dados próprios: o assistente responde com as consultas dos módulos donos (diário, cardápio, treinos, objetivos), seguindo as permissões de quem pergunta.

| Pedido | Como o assistente atende | Confirmação |
|---|---|---|
| "Quem ainda não registrou o almoço hoje?" | Consulta o diário de hoje dos membros visíveis (`RF-ALI-DIARIO-011`) | Não precisa (só leitura) |
| "Como está minha sequência?" | Informa os dias completos seguidos e o recorde, pela regra `RN-INI-PAINEL-009` | Não precisa |
| "Quantos treinos a família fez nesta semana?" | Conta as sessões da semana (`RN-INI-PAINEL-006`) | Não precisa |

O assistente não cria nem altera a sequência: ela é consequência dos registros nos módulos donos.
