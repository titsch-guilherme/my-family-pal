---
id: COMP-web-app
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 02-requisitos-nao-funcionais/02-por-componente/web-app]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# web-app

Aplicação web do cliente, com funcionalidades equivalentes às dos apps, servida sob o path `/app`.

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (SPA) |
| Stack | React + Vite (React web "normal", não React Native); estáticos em S3 + CloudFront |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos)
- RNF específicos do componente: compatibilidade, usabilidade-e-acessibilidade, desempenho, seguranca

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/web-app`](../../02-requisitos-nao-funcionais/02-por-componente/web-app/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/web-app`](../../03-arquitetura/02-por-componente/web-app/README.md)
- Código: [`codigo/apps/web-app`](../../codigo/apps/web-app/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com/app` |
| dev | `https://dev.my-family-pal.com/app` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

SPA com fallback para `index.html` em `/app*` no CloudFront. Chama `/api` e `/agent` na mesma origem (sem CORS).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
