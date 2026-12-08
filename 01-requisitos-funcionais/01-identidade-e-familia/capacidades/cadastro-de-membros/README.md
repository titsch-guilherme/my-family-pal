---
id: CAP-IDF-MEMBRO
status: aprovado   # revisão r01 (2026-12-08)
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-08
---

# cadastro-de-membros

## Resumo

Modelo do membro (adulto ou menor gerenciado, papel, status), perfil de menor gerenciado com autonomia total do responsável, vínculo opcional de conta Google do menor, perfil e nome de exibição, e a **matriz de permissões** que vale para todas as telas e para o assistente.

## Atores

Administrador (responsável pelos menores), membro adulto, membro menor gerenciado (com ou sem conta vinculada), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar menor gerenciado (com aviso ao marcar "menor de idade", proposto) | pedido (iteração 3), protótipo `Convite`; (decidido em 2026-12-07, PQ-051) | rascunho |
| RF-IDF-MEMBRO-002 | Perfil do menor | protótipo `Menor` | aprovado |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do menor | pedido (iteração 3); (decidido em 2026-12-07, PQ-025) | aprovado |
| RF-IDF-MEMBRO-004 | Conta Google opcional do menor | pedido (iteração 3), protótipo `Menor` | aprovado |
| RF-IDF-MEMBRO-005 | Uso do app pelo menor com conta vinculada | (decidido em 2026-12-07, PQ-026) | rascunho |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do menor | (decidido em 2026-12-08, PQ-027) | aprovado |
| RF-IDF-MEMBRO-007 | Converter perfil de menor em adulto | (decidido em 2026-12-08, PQ-027) | aprovado |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | derivado | aprovado |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | derivado; (decidido em 2026-12-07, PQ-020) | aprovado |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | pedido (item 4.1.2) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md) (inclui o modelo do membro e a matriz de permissões)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/identidade-e-familia/Menor/Menor.dc.html`, `Familia.dc.html`, `Convite.dc.html`.
- Módulos que usam o perfil do menor: `01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro`, `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/{objetivos,progresso,treinos}`.
- RNF: **dados de menores** e consentimento do responsável em `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
