---
id: COMP-web-admin-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-admin-app, 02-requisitos-nao-funcionais/02-por-componente/web-admin-app]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# web-admin-app

Backoffice de administração do My Family Pal (módulo 05 de RF), com pool/app client de identidade separado do app do cliente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (backoffice) |
| Stack | React + Vite; estáticos em S3 + CloudFront (distribuição própria) |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/05-backoffice`
- RNF específicos do componente: seguranca, usabilidade-e-acessibilidade, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-admin-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/web-admin-app`](../../03-arquitetura/02-por-componente/web-admin-app/README.md)
- Código: [`codigo/apps/web-admin-app`](../../codigo/apps/web-admin-app/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://admin.my-family-pal.com` |
| dev | `https://admin.dev.my-family-pal.com` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: backoffice em React (`AGENTS.md`, seção 1).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
