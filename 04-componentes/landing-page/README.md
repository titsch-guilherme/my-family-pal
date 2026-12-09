---
id: COMP-landing-page
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page, 03-arquitetura/02-por-componente/landing-page, 02-requisitos-nao-funcionais/02-por-componente/landing-page, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0003, ADR-0021, ADR-0023, ADR-0032]
afeta: [web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# landing-page

Conteúdo comercial do produto. Também hospeda a página de fallback de convites `/invite/{token}` e os arquivos `/.well-known/` (App Links / Universal Links).

## Resumo

| Item | Valor |
|---|---|
| Tipo | Frontend web (site comercial, pré-renderizado) |
| Stack | React 19.3 + Vite 8 + React Router 8, TypeScript 7, Node 26.14.0 só no build; pré-renderização estática por script próprio (`renderToString` + `StaticRouter`, um HTML por rota, para SEO); estáticos em S3 + CloudFront. Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | `marketing` (páginas) e `invite-fallback` (`/invite/:token`), hexagonais ([`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#23-landing-page)); pacotes `@mfp/ui`, `@mfp/web-navigation`, `@mfp/web-networking`, `@mfp/web-config`, `@mfp/web-telemetry` (sem `@mfp/web-auth`/`@mfp/web-runtime`) |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): páginas comerciais com textos provisórios, `/invite/` carregando a prévia via `QRY-GetInvitePreview`; página pública de exclusão de conta e `/.well-known/` reais pendentes |

## Requisitos de origem

- RF: [`01-requisitos-funcionais/06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md) (`RF-LND-*`, módulo aprovado na r01 de 2026-12-08, `conteudo-legal` em retrabalho: página inicial, recursos, conteúdo legal, consentimento de cookies, idioma e região, lista de espera (modo em que a landing é lançada, antes do app), página não encontrada). Rotas e URLs em inglês (`RNF-I18N-010`, `RNF-MANUT-015`); `01-requisitos-funcionais/01-identidade-e-familia` (convites: página `/invite/{token}`, `RF-IDF-CONVITE-004`); `00-visao/` (proposta de valor, personas, `VIS-JOR-01`)
- RNF específicos do componente: desempenho (SEO e Core Web Vitals), usabilidade-e-acessibilidade, internacionalização, manutenibilidade (RNF-LANDING-MANUT-001), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/landing-page`](../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../03-arquitetura/02-por-componente/landing-page/README.md); decisões: ADR-0003 (roteamento), ADR-0021 (Vite, mantido pelo ADR-0032), ADR-0023 (convites)
- Código: [`codigo/apps/landing-page`](../../codigo/apps/landing-page/README.md) (esta pasta só tem documentação)

## Como rodar

A partir de `codigo/`, com Node 26.14.0 e pnpm 12: `pnpm --filter @mfp/landing-page dev | build | preview | typecheck | test | lint` (`lint` = checagem de arquitetura). O `build` gera `dist/` com um `index.html` por rota (`/`, `/features/`, `/privacy/`, `/terms/`, `/invite/`), `404.html`, `sitemap.xml` e `robots.txt`; o `preview` reproduz a reescrita de `/invite/<token>` da CloudFront. Detalhes: [`codigo/apps/landing-page/README.md`](../../codigo/apps/landing-page/README.md) e [runbook](docs/runbook/README.md).

## Qualidade, CI e ambiente local

Decisões de 2026-12-07 ([ADR-0036](../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md); ADRs `proposto` até a revisão):

| Item | Valor |
|---|---|
| Região AWS | `us-east-1` (primária; ADR-0002 aprovado com a mudança) |
| Workflow de CI | `.github/workflows/ci-landing-page.yml`, com filtro de caminho em `codigo/apps/landing-page/**` |
| O que a CI roda | typecheck, testes, checagem de arquitetura e build com pré-renderização |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/landing-page.md` (Definition of Done do componente; todo PR segue o template) |
| Testado só localmente, com evidência no PR | verificação visual no navegador (inclui a página de convite); anexar screenshots/relatório ao PR quando a página mudar |
| Ambiente local | ambiente completo (serviços, dados e frontends) em [`codigo/ambiente-local`](../../codigo/ambiente-local/README.md) ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)), para mudanças transversais sem depender do `dev` |
| Analytics | Google Analytics 4 com consentimento (PQ-201) |
| Conteúdo legal | Termos de uso e política de privacidade (PQ-051, PQ-205) |

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | `https://my-family-pal.com` (canônico); `www.my-family-pal.com` redireciona 301 para o apex (proposta) |
| dev | `https://dev.my-family-pal.com` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Comportamento default da distribuição CloudFront; os demais paths (`/app`, `/api`, `/agent`) têm comportamentos próprios (ADR-0003). A única chamada à API é a prévia do convite (`QRY-GetInvitePreview`, pública, no cliente, ADR-0023); o resto da página funciona com a API fora do ar. `/.well-known/` é gerado pelo deploy/IaC por ambiente (exemplos em `well-known-examples/`, não publicados).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): operação e desenvolvimento local

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/landing-page`](../../03-arquitetura/02-por-componente/landing-page/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md).
