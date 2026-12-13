---
id: CAP-BKO-AUDIT
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice]
afeta: [web-admin-app, mcp-backoffice, servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# trilha-de-auditoria

## Resumo

Registro imutável de tudo o que os operadores fazem no backoffice, nos três canais: cada leitura de dado pessoal, cada revelação de dado sensível, cada ação e cada lote, com quem, quando, por qual canal, sobre quem e por quê. A trilha pode ser consultada no frontend, pela API e pelo MCP, conforme o papel.

## Atores

Administrador da plataforma e Leitura (toda a trilha); Suporte e Curador (só as próprias ações).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-AUDIT-001 | Registrar leituras e ações de todos os canais | versão de 2026-12-07 (`RF-BKO-USUARIO-007`); RNF-PRIV-013 | aprovado |
| RF-BKO-AUDIT-002 | Consultar a trilha | versão de 2026-12-07 (`RF-BKO-USUARIO-007`) | aprovado |
| RF-BKO-AUDIT-003 | Trilha imutável e com retenção definida | RNF-OBS-007 | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- RNF: RNF-OBS-007 (auditoria separada, imutável, na conta de segurança), RNF-PRIV-013, RNF-ADMIN-PRIV-001.
- Arquitetura: ADR-0010, ADR-0014 (sem dado sensível em logs operacionais), ADR-0061 (`actor.type = operator` e canal no envelope).
