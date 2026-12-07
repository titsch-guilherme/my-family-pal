---
id: COMP-servico-identidade-familia
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 03-arquitetura/02-por-componente/servicos-cqrs]
afeta: [servico-alimentacao, servico-saude, api-agente]
atualizado: 2026-12-07
---

# servico-identidade-familia

Famílias, membros, convites (módulo 01). Identidade de login é do Cognito; este serviço guarda famílias, papéis e perfis, incluindo menores sem conta Google.

| Item | Valor |
|---|---|
| Parte de | [servicos-cqrs](../README.md) |
| Rota | `/api/family/v1/commands/<Command>` e `/api/family/v1/queries/<Query>` (prod: `https://my-family-pal.com/api/family/...`; dev: `https://dev.my-family-pal.com/api/family/...`), conforme ADR-0018 |
| RF | `01-requisitos-funcionais/01-identidade-e-familia` |
| Código | `codigo/servicos/servicos-cqrs/servico-identidade-familia` (a criar a partir de `_template-servico`) |
| Contratos | `03-arquitetura/01-sistema/03-cqrs-e-eventos` e `codigo/contratos/` |
| Dono / status | A definir / rascunho |

Documentação local (decisões, runbook): `docs/`, a partir de [`_template-servico`](../_template-servico/docs/README.md).
