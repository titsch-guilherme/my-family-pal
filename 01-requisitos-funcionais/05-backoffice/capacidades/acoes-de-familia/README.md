---
id: CAP-BKO-ACAO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# acoes-de-familia

## Resumo

Ações de administração de família feitas **com um clique** no próprio frontend (pedido: "algumas ações de 1 click no próprio frontend para administração de família"). Cada ação fica na ficha do usuário ou da família, é um botão, pede uma única confirmação com o motivo e mostra o resultado na hora. As reversíveis oferecem "Desfazer"; as irreversíveis pedem a passkey de novo. As mesmas ações existem na API de gestão e no MCP.

As ações reaproveitam os comandos do módulo 01 sempre que existem (cancelar convite, promover, remover membro, excluir conta), com o operador como autor.

## Atores

Operador com papel Suporte ou Administrador da plataforma (exportar dados e excluir conta: só Administrador da plataforma).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-ACAO-001 | Bloquear e desbloquear usuário | versão de 2026-12-07 (`RF-BKO-USUARIO-004`); [sugestão BKO-P-23] | proposto |
| RF-BKO-ACAO-002 | Bloquear e desbloquear família | versão de 2026-12-07 (`RF-BKO-USUARIO-005`) | proposto |
| RF-BKO-ACAO-003 | Encerrar as sessões do usuário | versão de 2026-12-07 (`RF-BKO-USUARIO-006`) | proposto |
| RF-BKO-ACAO-004 | Cancelar convite pendente | versão de 2026-12-07 (`RF-BKO-USUARIO-006`); `RF-IDF-CONVITE-007` | proposto |
| RF-BKO-ACAO-005 | Promover adulto a administrador da família | pedido (2026-12-13); `RF-IDF-FAMILIA-004` | proposto |
| RF-BKO-ACAO-006 | Remover membro da família | pedido (2026-12-13); `RF-IDF-FAMILIA-006`, `-007` | proposto |
| RF-BKO-ACAO-007 | Exportar os dados de um usuário a pedido do titular | (decidido em 2026-12-07, PQ-030) | proposto |
| RF-BKO-ACAO-008 | Excluir a conta a pedido do titular | (decidido em 2026-12-07, PQ-030); `RF-IDF-AUTH-010` | proposto |
| RF-BKO-ACAO-009 | Confirmação de um clique, resultado e desfazer | pedido (2026-12-13); [sugestão BKO-P-22] | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Comandos do módulo 01: `CMD-RevokeInvite`, `CMD-PromoteMember`, `CMD-RemoveMember`, `CMD-DeleteUserAccount` (catálogo de identidade e família), chamados pela rota administrativa (ADR-0061).
- O app da família precisa mostrar a conta e a família bloqueadas (BKO-P-23): requisito a abrir no módulo 01.
- Reautenticação: `RF-BKO-ACESSO-004`. Auditoria: [`trilha-de-auditoria`](../trilha-de-auditoria/README.md).
- **Dados pessoais e de dependentes:** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (RNF-PRIV-005, RNF-PRIV-006).
