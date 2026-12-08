---
id: CAP-IDF-FAMILIA
status: proposto   # aprovada na r01 (2026-12-08) e alterada depois (retrabalho da r01); volta na r02
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, api-agente, servico-identidade-familia]
atualizado: 2026-12-08
---

# gestao-de-familia

## Resumo

Ciclo de vida da família e da participação nela: criação da primeira família por quem entra sem convite, tela Família (lista de membros com seus estados), nome da família, papéis de administrador (promover e rebaixar), remoção de membros e saída da família.

## Atores

Usuário sem família (cria a primeira), administrador, membro adulto, assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-FAMILIA-001 | Criar a primeira família | (decidido em 2026-12-07, PQ-022) | aprovado |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | pedido (iteração 3), protótipo `Familia` | proposto |
| RF-IDF-FAMILIA-003 | Nome da família | (decidido em 2026-12-08, PQ-032) | proposto |
| RF-IDF-FAMILIA-004 | Promover membro a administrador | (decidido em 2026-12-07, PQ-024) | proposto |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | (decidido em 2026-12-07, PQ-024) | aprovado |
| RF-IDF-FAMILIA-006 | Remover membro adulto | derivado (gestão de membros) | aprovado |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | derivado; efeito nos dados é (decidido em 2026-12-08, PQ-029) | proposto |
| RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | derivado; (decidido em 2026-12-07, PQ-024 e PQ-030), (decidido em 2026-12-08, PQ-029) | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/2-em-revisao/identidade-e-familia/Familia/Familia.dc.html`. A tela "Criar sua família" ainda não foi desenhada.
- RNF: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (exclusão e retenção de dados de quem sai, é removido, ou de dependente removido), `02-requisitos-nao-funcionais/01-sistema/seguranca` (perda de acesso imediata).
- Modelo de membro, papéis e matriz de permissões: `cadastro-de-membros` (`RN-IDF-MEMBRO-001`, `RN-IDF-MEMBRO-012`).
