---
id: CODIGO-CONTRATOS-AGENT
status: proposto
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md, ADR-0018, ADR-0056]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# contratos/agent

JSON Schema (draft 2020-12) dos commands e queries publicados pelo `api-agente` (rotas `/agent/v1/...`). Casa legível: [`catalogo-assistente.md`](../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md); divergência entre os dois é defeito.

- **Commands** (`commands/<Nome>.v1.json`) e **queries** (`queries/<Nome>.v1.json`): mesmo formato dos outros serviços. Nenhum é ferramenta do assistente (`x-assistant.exposed: false`).
- **Fluxo de eventos** (`stream/MessageStreamEvent.v1.json`): os eventos da resposta de `CMD-SendMessage` (ADR-0056).
- As mensagens de `QRY-GetConversation` usam partes tipadas; as conversas dos protótipos e das capturas são exemplos nesse formato, em [`dados-de-exemplo/04-assistente-ia.json`](../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json).
- Os schemas são gerados por um roteiro simples e não usam `$ref`, para o validador do `pronto` ler direto.

| Contrato | O que faz | Requisitos |
|---|---|---|
| [`CMD-CreateAttachmentUpload`](commands/CreateAttachmentUpload.v1.json) | Pede um endereço assinado para enviar uma foto direto ao armazenamento temporário (ADR-0055). | RF-IA-RECEITA-001 |
| [`CMD-DeleteAllConversations`](commands/DeleteAllConversations.v1.json) | Apaga todas as conversas do usuário do chat. | RF-IA-CONVERSA-009 |
| [`CMD-DeleteConversation`](commands/DeleteConversation.v1.json) | Apaga uma conversa do usuário do chat. Não desfaz ações nem apaga o registro de ações (RN-IA-CONVERSA-010). | RF-IA-CONVERSA-009 |
| [`CMD-ResolvePendingAction`](commands/ResolvePendingAction.v1.json) | Decisão da pessoa sobre um cartão de confirmação ou de proposta, dada por toque na interface (RN-IA-LIMITES-005). Confirmar executa exatamente o que foi guardado na ação pendente. | RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-011, RF-IA-PLANOS-001, RF-IA-REGISTRO-001, RF-IA-RECEITA-001 |
| [`CMD-SendMessage`](commands/SendMessage.v1.json) | Envia um pedido ao assistente. A resposta é um fluxo de eventos (text/event-stream) com as partes da mensagem (ADR-0056). | RF-IA-CONVERSA-002, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013 |
| [`CMD-StopResponse`](commands/StopResponse.v1.json) | Interrompe a resposta em andamento; chamadas de ferramenta já iniciadas terminam (RN-IA-CONVERSA-014). | RF-IA-CONVERSA-011 |
| [`CMD-UndoAssistantAction`](commands/UndoAssistantAction.v1.json) | Desfaz um registro simples feito pelo assistente, dentro do prazo, chamando o command de exclusão correspondente com a permissão do usuário (RN-IA-CONVERSA-006). | RF-IA-CONVERSA-005 |
| [`QRY-GetAssistantStart`](queries/GetAssistantStart.v1.json) | Estado inicial da tela do assistente: disponibilidade, limite de uso, em nome de quem age e sugestões permitidas ao papel. | RF-IA-CONVERSA-001, RF-IA-CONVERSA-006, RF-IA-CONVERSA-012, RF-IA-CONVERSA-018 |
| [`QRY-GetConversation`](queries/GetConversation.v1.json) | Uma conversa, com as mensagens em partes tipadas (o mesmo formato do fluxo de eventos, ADR-0056). | RF-IA-CONVERSA-002, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-007, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-011, RF-IA-LIMITES-014, RF-IA-PLANOS-001, RF-IA-REGISTRO-001, RF-IA-RECEITA-001, RF-IA-CARDAPIO-001 |
| [`QRY-ListConversations`](queries/ListConversations.v1.json) | Conversas guardadas do usuário do chat, da mais recente para a mais antiga. | RF-IA-CONVERSA-009 |
| [`QRY-ListMyAssistantActions`](queries/ListMyAssistantActions.v1.json) | Ações que o assistente executou, tentou ou teve recusadas em nome do usuário do chat (tela "Ações do assistente"). | RF-IA-LIMITES-008, RF-IA-LIMITES-013 |
