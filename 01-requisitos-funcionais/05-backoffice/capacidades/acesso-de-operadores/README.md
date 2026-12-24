---
id: CAP-BKO-ACESSO
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice, 98-prompt/2026-12-13-007-backoffice-v1.md]
afeta: [web-admin-app, mcp-backoffice]
atualizado: 2026-12-24
---

# acesso-de-operadores

## Resumo

Como o operador entra no backoffice e o que ele pode fazer lá. O login é **SSO no pool do backoffice** (Amazon Cognito, separado do pool das famílias), com **MFA sempre** e a **passkey** como forma preferida. Um único login abre uma sessão que vale para os três canais: o frontend, a API de gestão e o servidor MCP. O administrador da plataforma cria operadores, dá papéis e desativa contas; ninguém se cadastra sozinho.

Pedido do responsável: "a autenticação deve ser usando SSO com MFA, preferencialmente passkey, vamos usar o cognito para isso também" e, para o MCP, "também com login via SSO e MFA". Decisão técnica: ADR-0060.

## Atores

Operador (qualquer papel); administrador da plataforma (gere operadores e papéis).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-ACESSO-001 | Entrar com passkey | pedido (2026-12-13); | aprovado |
| RF-BKO-ACESSO-002 | Primeiro acesso: cadastrar passkey e método de reserva | pedido (2026-12-13); | aprovado |
| RF-BKO-ACESSO-003 | Um login para o frontend, a API e o MCP | pedido (2026-12-13) | aprovado |
| RF-BKO-ACESSO-004 | Reautenticar antes de ação irreversível | derivado; | aprovado |
| RF-BKO-ACESSO-005 | Sessão com prazo e saída | derivado; RNF-ADMIN-SEG-002 | aprovado |
| RF-BKO-ACESSO-006 | Gerir operadores | derivado (sem cadastro aberto, PQ-063); | aprovado |
| RF-BKO-ACESSO-007 | Papel limita o que aparece e o que executa | derivado; | aprovado |
| RF-BKO-ACESSO-008 | Recuperar o acesso quando perde a passkey | derivado | aprovado |
| RF-BKO-ACESSO-009 | Operador de teste, só em dev | decisão do responsável (2026-12-24, `DEC-1204`) | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Arquitetura: ADR-0060 (pool do backoffice, passkey, MFA, SSO entre canais); ADR-0015 (Cognito; o pool das famílias continua com o Google federado).
- RNF: RNF-SEG-004, RNF-SEG-015, RNF-ADMIN-SEG-001, RNF-ADMIN-SEG-002, RNF-ADMIN-SEG-005.
- Auditoria de login e de gestão de operadores: [`trilha-de-auditoria`](../trilha-de-auditoria/README.md).
