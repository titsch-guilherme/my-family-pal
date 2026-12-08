---
id: CAP-BKO-USUARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# gestao-de-usuarios-e-familias

## Resumo

Suporte e administração de contas: buscar usuários e famílias, ver sua **ficha de metadados**, **bloquear e desbloquear** contas, revogar sessões, cancelar convites pendentes, apoiar pedidos de privacidade e manter a **trilha de auditoria** das ações dos operadores. O operador **não vê dados de saúde** nem age em nome do usuário.

## Atores

Operador com papel Suporte ou Administrador da plataforma; Auditor lê a trilha (`RF-BKO-USUARIO-007`).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-USUARIO-001 | Buscar usuários e famílias | derivado; roadmap (backoffice mínimo para operar usuários e famílias) | rascunho |
| RF-BKO-USUARIO-002 | Ver a ficha da família | [sugestão BKO-P-07] | rascunho |
| RF-BKO-USUARIO-003 | Ver a ficha do usuário | [sugestão BKO-P-07] | rascunho |
| RF-BKO-USUARIO-004 | Bloquear e desbloquear usuário | stub inicial ("suporte, bloqueio, auditoria de contas"); [sugestão BKO-P-05], [sugestão BKO-P-12] | rascunho |
| RF-BKO-USUARIO-005 | Bloquear e desbloquear família | [sugestão BKO-P-09] | rascunho |
| RF-BKO-USUARIO-006 | Ações de suporte: revogar sessões e cancelar convite pendente | [sugestão BKO-P-05] | rascunho |
| RF-BKO-USUARIO-007 | Trilha de auditoria das ações dos operadores | stub inicial ("auditoria de contas"); [sugestão BKO-P-10] | rascunho |
| RF-BKO-USUARIO-008 | Apoiar pedidos de privacidade (exportação e exclusão) | `IDF-P-13`; (decidido em 2026-12-07, PQ-030) | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Modelo de família, membro, convite e estados: `01-requisitos-funcionais/01-identidade-e-familia` (`RN-IDF-MEMBRO-001`, `RN-IDF-CONVITE-*`).
- **Dados pessoais e de dependentes:** `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`; acesso de operadores: `02-requisitos-nao-funcionais/01-sistema/seguranca`.
- Arquitetura: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` (revogação de sessões no Cognito, usuários bloqueados).
- Perguntas em aberto: `BKO-P-01`, `BKO-P-05` a `BKO-P-07`, `BKO-P-09`, `BKO-P-10`, `BKO-P-12` no [README do módulo](../../README.md#perguntas-em-aberto).
