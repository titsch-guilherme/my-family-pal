---
id: CAP-IDF-MEMBRO
status: proposto   # aprovada na r01 (2026-12-08) e alterada depois (retrabalho da r01); volta na r02
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-08
---

# cadastro-de-membros

## Resumo

Modelo do membro (adulto ou dependente, papel, status), perfil de dependente com autonomia total do responsável, vínculo opcional de conta Google do dependente, perfil e nome de exibição, e a **matriz de permissões** que vale para todas as telas e para o assistente.

## Atores

Administrador (responsável pelos dependentes), membro adulto, membro dependente (com ou sem conta vinculada), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | pedido (iteração 3), protótipo `Convite`; (decidido em 2026-12-07, PQ-051) | rascunho |
| RF-IDF-MEMBRO-002 | Perfil do dependente | protótipo `Dependente` | proposto |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | pedido (iteração 3); (decidido em 2026-12-07, PQ-025) | proposto |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | pedido (iteração 3), protótipo `Dependente` | proposto |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | (decidido em 2026-12-07, PQ-026) | rascunho |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | (decidido em 2026-12-08, PQ-027) | proposto |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | (decidido em 2026-12-08, PQ-027) | proposto |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | derivado | aprovado |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | derivado; (decidido em 2026-12-07, PQ-020) | proposto |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | pedido (item 4.1.2) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md) (inclui o modelo do membro e a matriz de permissões)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/identidade-e-familia/Dependente/Dependente.dc.html`, `Familia.dc.html`, `Convite.dc.html`.
- Módulos que usam o perfil do dependente: `01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro`, `01-requisitos-funcionais/03-saude-e-exercicios/capacidades/{objetivos,progresso,treinos}`.
- RNF: **dados de dependentes** e consentimento do responsável em `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
