---
id: COMP-landing-page
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/landing-page, 02-requisitos-nao-funcionais/02-por-componente/landing-page]
afeta: [web-app, app-android, app-ios]
atualizado: 2026-12-07
---

# landing-page

Conteúdo comercial do produto. Também hospeda a página de fallback de convites `/invite/{token}` e os arquivos `/.well-known/` (App Links / Universal Links).

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (site comercial) — PROPOSTA |
| Stack | React + Vite com pré-renderização (SEO); estáticos em S3 + CloudFront |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `00-visao/` (proposta de valor, personas) e `01-requisitos-funcionais/01-identidade-e-familia` (convites)
- RNF específicos do componente: desempenho (SEO e Core Web Vitals), usabilidade-e-acessibilidade, internacionalizacao, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/landing-page`](../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../03-arquitetura/02-por-componente/landing-page/README.md)
- Código: [`codigo/apps/landing-page`](../../codigo/apps/landing-page/README.md) (esta pasta só tem documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com` (canônico); `www.my-family-pal.com` redireciona 301 para o apex (proposta) |
| dev | `https://dev.my-family-pal.com` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Componente novo, **proposto** nesta iteração (decisão do responsável; detalhes pendentes de ADR em `03-arquitetura/01-sistema/02-decisoes-adr`). Comportamento default da distribuição CloudFront; os demais paths têm comportamentos próprios.

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
