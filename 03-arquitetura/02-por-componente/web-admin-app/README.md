---
id: ARQ-COMP-WEB-ADMIN-APP
status: proposto
deriva_de: [03-arquitetura/01-sistema/01-contexto-e-visao-geral, 01-requisitos-funcionais/05-backoffice, ADR-0003, ADR-0004, ADR-0015, ADR-0021]
afeta: [web-admin-app]
atualizado: 2026-12-07
---

# Arquitetura — `web-admin-app`

Backoffice da operação do produto (React, invariante). Ficha operacional: `04-componentes/web-admin-app/README.md`.

| Item | Definição |
|---|---|
| Endereço | `admin.my-family-pal.com` (dev: `admin.dev.my-family-pal.com`) |
| Stack | React + TypeScript + Vite (SPA), React Router, TanStack Query, componentes de tabela/formulário do design system |
| Hospedagem | S3 privado + distribuição CloudFront própria em `admin.`, WAF mais restritivo, `X-Robots-Tag: noindex` (ADR-0003, ADR-0004) |
| Código | `codigo/apps/web-admin-app` |

## Camadas e módulos

```
src/
├── app/         bootstrap, roteamento protegido por grupo do Cognito
├── features/    usuarios-e-familias, catalogo-base, monitoramento-assistente (01-requisitos-funcionais/05-backoffice)
├── shared/api/  cliente gerado dos contratos administrativos
├── shared/auth/ PKCE com o User Pool do backoffice
└── shared/ui/
```

## Autenticação e autorização

- **User Pool do backoffice** (separado), login em `auth.admin.my-family-pal.com`, MFA obrigatório, sem cadastro aberto.
- Grupos do Cognito controlam rotas e ações na UI; a API administrativa reautoriza.
- Sessão curta (access 15 min, refresh 8 h); reautenticação para ações destrutivas.

## Comunicação com o back-end

- Somente **API administrativa** em `admin.my-family-pal.com/api/*` (HTTP API separada, autorizador do pool do backoffice). Nunca chama a API pública nem o `/agent`.
- Commands administrativos seguem as convenções de `03-arquitetura/01-sistema/03-cqrs-e-eventos` com `actor.type=admin` e motivo obrigatório nas ações sobre dados de famílias.

## Offline e cache

Sem offline. Cache só em memória.

## Observabilidade

CloudWatch RUM (ADR-0012) e auditoria de ações administrativas; ver [`03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## Perguntas em aberto

1. Quais dados de famílias o backoffice pode ver (e com que anonimização), especialmente saúde, menores e conversas?
2. Allowlist de IP para `admin.`?
