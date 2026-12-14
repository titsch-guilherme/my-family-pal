---
id: CAP-IA-CONVERSA
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/conversa-com-assistente]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-14
---

# conversacao

## Resumo

Experiência de conversa com o assistente: onde ele fica, como a resposta chega em tempo real, como ele sabe quem é o usuário, como fala dos membros da família, como mostra o resultado de uma ação, o que faz quando não pode ou não consegue, como aciona recursos do dispositivo (compartilhar, ler código de barras) sem agir sozinho, e o que a pessoa vê quando não há conexão, quando o limite de uso foi atingido ou quando o assistente está fora do ar.

## Atores

Usuário do chat, assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-CONVERSA-001 | Acesso ao assistente | pedido (iteração 1; domínio `/agent`) | aprovado |
| RF-IA-CONVERSA-002 | Pedido em linguagem natural | pedido (iteração 1) | aprovado |
| RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | pedido (item 4.1.2) | aprovado |
| RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | protótipo inicial `Assistente` | aprovado |
| RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | protótipo inicial `Assistente` | aprovado |
| RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | protótipo inicial `Assistente` | aprovado |
| RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | derivado | aprovado |
| RF-IA-CONVERSA-008 | Falha ao executar | derivado | aprovado |
| RF-IA-CONVERSA-009 | Histórico de conversas | (decidido em 2026-12-07, PQ-039) | aprovado |
| RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | pedido (iteração 3: share nativo); protótipo inicial ("Escanear um alimento") | aprovado |
| RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | `05-design/conversa-com-assistente`; `RNF-AGENTE-DESEMP-001` | aprovado |
| RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | `RNF-CUSTOS-006` (PQ-038); `RNF-AGENTE-DISP-001` | aprovado |
| RF-IA-CONVERSA-013 | Sem conexão | ADR-0042 (ações exigem conexão) | aprovado |
| RF-IA-CONVERSA-014 | Foto na conversa | pedido (2026-12-13, rodada r01 do módulo 04, `IA-P-08`); ADR-0055 (decidido em 2026-12-13, IA-P-21) | aprovado |
| RF-IA-CONVERSA-015 | Ditado por voz | pedido (2026-12-13, rodada r01 do módulo 04, `IA-P-08`); ADR-0064 | aprovado |
| RF-IA-CONVERSA-016 | Cartões de visualização | pedido (2026-12-13, rodada r01 do módulo 04, item 2) (decidido em 2026-12-13, IA-P-23) | aprovado |
| RF-IA-CONVERSA-017 | Avaliar a resposta | pedido (2026-12-13, rodada r01 do módulo 04, ADR-0053) (decidido em 2026-12-13, IA-P-20) | aprovado |
| RF-IA-CONVERSA-018 | Assistente pausado pela equipe | pedido do responsável (2026-12-14, DEC-500); ADR-0072 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/conversa-com-assistente` (princípios), telas `Assistente` e `HistoricoConversas` em `05-design/telas/assistente-ia.md`.
- RNF: `RNF-AGENTE-DESEMP-001` (primeiro token, streaming), `RNF-AGENTE-PRIV-001` (histórico), `RNF-AGENTE-CUSTOS-001` e `-002` (limites), `RNF-AGENTE-DISP-001` (degradação), `02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade`.
- Arquitetura: ADR-0007 (runtime), ADR-0056 (protocolo de streaming e cartões), ADR-0042 (conexão).
- Atalho na tela Início: `01-requisitos-funcionais/07-inicio`.
