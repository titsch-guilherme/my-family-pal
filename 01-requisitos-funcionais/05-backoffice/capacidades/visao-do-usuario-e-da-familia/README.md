---
id: CAP-BKO-VISAO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# visao-do-usuario-e-da-familia

## Resumo

Ver com facilidade as informações de um usuário e da família dele (pedido: "frontend para a fácil visualização das informações do usuário"). O operador busca por e-mail, nome ou identificador e chega a uma **ficha** que junta conta, família, membros e os dados de cada membro em cada módulo (alimentação e saúde), além de uma **linha do tempo** com o que aconteceu na conta e na família. Dados de saúde e de dependentes ficam escondidos até o operador revelá-los com um motivo [sugestão BKO-P-14].

Muda a versão de 2026-12-07, que só mostrava metadados e proibia dados de saúde, receitas e cardápios.

## Atores

Operador com papel Suporte, Administrador da plataforma ou Leitura (o Leitura não revela dado sensível).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-VISAO-001 | Buscar usuário ou família | pedido (2026-12-13); versão de 2026-12-07 (`RF-BKO-USUARIO-001`) | proposto |
| RF-BKO-VISAO-002 | Ficha do usuário | pedido (2026-12-13) | proposto |
| RF-BKO-VISAO-003 | Ficha da família | pedido (2026-12-13) | proposto |
| RF-BKO-VISAO-004 | Dados do membro em cada módulo | pedido (2026-12-13); [sugestão BKO-P-14] | proposto |
| RF-BKO-VISAO-005 | Revelar dado sensível com motivo | derivado; [sugestão BKO-P-14] | proposto |
| RF-BKO-VISAO-006 | Linha do tempo da conta e da família | derivado | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Modelo de família, membros, papéis e convites: `01-requisitos-funcionais/01-identidade-e-familia`.
- Dados por módulo: `01-requisitos-funcionais/02-alimentacao` (metas, restrições, diário, receitas, cardápio, alimentos da família) e `01-requisitos-funcionais/03-saude-e-exercicios` (treinos, objetivos, progresso).
- Ações a partir da ficha: [`acoes-de-familia`](../acoes-de-familia/README.md). Mesmas consultas pela API: [`api-de-gestao`](../api-de-gestao/README.md) (`RF-BKO-API-002`).
- **Dados sensíveis:** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (RNF-PRIV-013); conflita com `RN-ALI-MACRO-006` (módulo 02) até a decisão da BKO-P-14.
