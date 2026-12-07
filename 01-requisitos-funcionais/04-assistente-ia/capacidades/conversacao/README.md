---
id: CAP-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/prototipos/0-prototipo-inicial]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# conversacao

## Resumo

Experiência de conversa com o assistente: onde ele fica, como entende pedidos, como sabe quem é o usuário, como fala dos membros da família, como mostra o resultado de uma ação, o que faz quando não pode ou não consegue, e como aciona recursos do dispositivo (compartilhar, ler código de barras) sem agir sozinho.

## Atores

Usuário do chat, assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-CONVERSA-001 | Acesso ao assistente | pedido (iteração 1; domínio `/agent`) | rascunho |
| RF-IA-CONVERSA-002 | Pedido em linguagem natural | pedido (iteração 1) | rascunho |
| RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | pedido (item 4.1.2) | rascunho |
| RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | protótipo `Assistente` | rascunho |
| RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | protótipo `Assistente` | rascunho |
| RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | protótipo `Assistente` | rascunho |
| RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | derivado | rascunho |
| RF-IA-CONVERSA-008 | Falha ao executar | derivado | rascunho |
| RF-IA-CONVERSA-009 | Histórico da conversa | (decidido em 2026-12-07, PQ-039) | rascunho |
| RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | pedido (iteração 3: share nativo); protótipo ("Escanear um alimento") | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/conversa-com-assistente`, `05-design/prototipos/0-prototipo-inicial/Assistente.dc.html`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/desempenho` (tempo de primeira resposta, streaming), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (histórico), `02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade`.
