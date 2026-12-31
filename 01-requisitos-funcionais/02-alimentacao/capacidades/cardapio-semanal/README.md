---
id: CAP-ALI-CARDAPIO
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-31
---

# cardapio-semanal

## Resumo

**Um único cardápio por semana para a família**, planejado pelo app a partir do catálogo de receitas da família, buscando atender as metas de macros de **todos os membros que têm meta** (pedido, iteração 1). O app propõe um **rascunho**, mostra a cobertura das metas por membro e por dia, o usuário ajusta e **aprova**. Todos consultam o que há para cada refeição.

## Atores

Administrador e membro adulto (geram, ajustam, aprovam (decidido em 2026-12-12, ALI-P-05)); todos os membros consultam (dependente com conta vinculada só vê); assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | protótipo `Cardapio` | aprovado |
| RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | pedido (iteração 1), protótipo `Assistente` | aprovado |
| RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | protótipo `Cardapio`; (decidido em 2026-12-12, ALI-P-03); (decidido em 2026-12-07, PQ-028) | aprovado |
| RF-ALI-CARDAPIO-004 | Ajustar uma refeição | protótipo `Cardapio`; (decidido em 2026-12-12, ALI-P-05) | aprovado |
| RF-ALI-CARDAPIO-005 | Aprovar o cardápio | protótipo `Cardapio` ("Aprovar cardápio da semana"); (decidido em 2026-12-12, ALI-P-05) | aprovado |
| RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | protótipo `Assistente`; derivado | aprovado |
| RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | derivado; (decidido em 2026-12-12, ALI-P-20) | aprovado |
| RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | derivado; (decidido em 2026-12-12, ALI-P-07) | aprovado |
| RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição de outro dia ou refeição | (decidido em 2026-12-07, PQ-145): entra como feature de backlog, substitui o antigo tipo "sobra" | aprovado |
| RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | (decidido em 2026-12-07, PQ-145) | aprovado |
| RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | jornada `VIS-JOR-04` ("O que tem para o jantar hoje?") | aprovado |
| RF-ALI-CARDAPIO-013 | Guia de primeiro uso do cardápio | feedback ALI-01 (`BL-ALI-GUIA-01`); (decidido em 2026-12-19, ALI-P-37) | aprovado |
| RF-ALI-CARDAPIO-014 | Ajustar os ingredientes flexíveis à meta de cada membro | feedback ALI-09 (pedido do responsável em 2026-12-22) | aprovado |
| RF-ALI-CARDAPIO-015 | Ajustar a refeição pela barra e ver o impacto no dia de cada pessoa | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-016 | Montar o cardápio passo a passo | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-017 | Mudar os ingredientes flexíveis no lugar da porção | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-018 | Acompanhar a geração do cardápio | revisão r33, 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-019 | Limpar o planejamento de um dia | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-020 | Descartar o cardápio da semana | pedido do responsável em 2026-12-27 | aprovado |
| RF-ALI-CARDAPIO-021 | Montar uma refeição com vários alimentos | pedido do responsável em 2026-12-31 | rascunho |

## Backlog

| ID | Item | Origem |
|---|---|---|
| BL-ALI-CARDAPIO-01 | **Pedidos pontuais na geração** ("sem peixe", "jantar de quarta mais leve"): era o `RF-ALI-CARDAPIO-007` e a regra `RN-ALI-CARDAPIO-008`. Volta com o assistente, quando o provedor de LLM for decidido. | (adiado em 2026-12-12, revisão r02 do módulo 02: depende de LLM, ADR-0024 e `ADI-001`) |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/_arquivo/0-prototipo-inicial/Cardapio.dc.html` (aba Cardápio: dias Seg a Dom, refeições com horário, kcal por porção, porções por membro, "Metas atendidas no dia", selo Rascunho, "Aprovar cardápio da semana") e `Assistente.dc.html`.
- Depende de: `catalogo-de-receitas`, `macros-por-membro`, `01-requisitos-funcionais/01-identidade-e-familia` (membros).
- **Dado sensível:** a cobertura revela algo sobre metas de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (`RN-ALI-MACRO-006`).
- RNF: `02-requisitos-nao-funcionais/01-sistema/desempenho` (tempo de geração), `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`.
- Arquitetura: `03-arquitetura/01-sistema/03-cqrs-e-eventos` (contratos de geração e aprovação).
- Perguntas em aberto: `ALI-P-02` a `ALI-P-08`, `ALI-P-20` (`ALI-P-01` e `ALI-P-17`: decididas, PQ-145 e PQ-028) no [README do módulo](../../README.md#perguntas-em-aberto).
