---
id: ARQ-COMP-LANDING-PAGE
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md, 00-visao/proposta-de-valor, ADR-0003, ADR-0004, ADR-0021, ADR-0023, ADR-0032, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [landing-page]
atualizado: 2026-12-08
---

# Arquitetura — `landing-page`

Página comercial do produto (novo componente, iteração 4), em React. Também hospeda a **página de fallback dos convites** e os arquivos de **`/.well-known/`**. Ficha operacional: `04-componentes/landing-page/README.md`.

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com` (canônico); `www.my-family-pal.com` → 301 para o apex. Dev: `dev.my-family-pal.com` com `noindex` |
| Stack | React 19.3.1 + TypeScript 7.0.2 + Vite 8.4.1 + React Router 8.5.3 (ADR-0021 mantido para a landing, ADR-0032) com **pré-renderização estática** no build: script próprio (`scripts/prerender.ts`) sobre o build SSR do Vite, `renderToString` + `StaticRouter` por rota, hidratação mínima (`hydrateRoot`). Casa única das versões: [`09-modulos-e-camadas` §7](../../01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma). |
| Hospedagem | S3 privado + comportamento padrão (`*`) da distribuição do apex (ADR-0003, ADR-0004) |
| Código | `codigo/apps/landing-page` |

## Estrutura

```
codigo/apps/landing-page/
├── src/app/                  rotas e SEO por página (pages.tsx), layout, composição (Providers) e runtime
├── src/modules/marketing/    domain (conteúdo en-US/pt-BR) + adapters/inbound/ui: home, features, privacy, terms, delete-account, 404
├── src/modules/consent/      aviso e preferências de cookies (@mfp/web-consent; GA4 só depois do aceite)
├── src/modules/waitlist/     domain → application (Join/Confirm/Leave + porta WaitlistGateway) → adapters → di
├── src/modules/invite-fallback/  domain → application (porta InvitePreviewGateway + caso de uso) → adapters → di
├── scripts/                  prerender, SEO (head/sitemap/robots) e checagem de arquitetura
└── well-known-examples/      formato de assetlinks/AASA com placeholders (não servidos; os reais vêm do IaC)
```

Módulos e camadas seguem o catálogo canônico em [`09-modulos-e-camadas`](../../01-sistema/09-modulos-e-camadas/README.md) (a landing tem `marketing`, `consent`, `waitlist` e `invite-fallback`) e a decisão em [ADR-0032](../../01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md). Dependências entre camadas e módulos são verificadas por `pnpm --filter @mfp/landing-page lint` (regras L1 a L8). Pacotes técnicos reutilizados: `@mfp/ui`, `@mfp/web-navigation`, `@mfp/web-networking`, `@mfp/web-config`, `@mfp/web-consent`, `@mfp/web-telemetry`; sem `@mfp/web-auth` (não há sessão). Detalhes e comandos: [`codigo/apps/landing-page/README.md`](../../../codigo/apps/landing-page/README.md).

## Regras

- **SEO**: HTML pré-renderizado, `<title>`/meta/Open Graph por página, `sitemap.xml`, `robots.txt` (bloqueia tudo fora de prod), dados estruturados (`SoftwareApplication`), URL canônica no apex.
- **Desempenho**: JavaScript mínimo, imagens otimizadas, fontes auto-hospedadas (ADR-0029); metas em `02-requisitos-nao-funcionais/01-sistema/desempenho`.
- **Rotas em inglês (HARD, `RNF-I18N-010`, `RNF-MANUT-015`)**: `/`, `/features/`, `/privacy/`, `/terms/`, `/delete-account/`, `/waitlist/confirm`, `/waitlist/leave` e o 404; âncoras também em inglês (`#how-it-works`, `#modules`, `#assistant`, `#privacy`, `#faq` na home; `#family`, `#nutrition`, `#health-and-fitness`, `#assistant` em features; `#dependents` em privacy). en-US sem prefixo; pt-BR sob `/pt-br/` com os **mesmos** slugs, `hreflang` entre as versões e `x-default` para en-US. Um teste do app falha se aparecer slug fora do inglês.
- **Ambiente**: o mesmo build serve `prod` e `dev`; links internos são relativos ao domínio do ambiente (nada aponta para `my-family-pal.com` a partir de `dev`), e as páginas legais existem e funcionam igual nos dois (`RF-LND-LEGAL-001`).
- **Lista de espera**: a landing é lançada antes do app, no modo lista de espera (configuração do ambiente); chama `CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail` e `CMD-LeaveWaitlist` do `servico-lista-de-espera` ([ADR-0037](../../01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)).
- **Prefixos reservados**: a landing não cria rotas em `/app`, `/api`, `/agent`; `/invite` e `/.well-known` são dela, mas com regras próprias (abaixo).
- **`/invite/{token}`** (fallback do convite, ADR-0023): uma única página pré-renderizada (`/invite/index.html`, reescrita pela CloudFront Function); o HTML é o estado "verificando" e **não contém token**. Depois da hidratação, o cliente lê o token, valida o formato (domain) e consulta **`QRY-GetInvitePreview`** (`GET /api/family/v1/queries/GetInvitePreview`, pública, limite de taxa no WAF, resposta idêntica para expirado/usado/cancelado/inexistente) por uma porta `InvitePreviewGateway` (adaptador HTTP e fake). Mostra a prévia e oferece "abrir no app", lojas (Android com `referrer` para o Play Install Referrer) e "continuar na web" (`/app/invite/{token}`). Nenhum script de terceiros antes do consentimento: o GA4 (gtag) só é carregado depois do consentimento de cookies (Consent Mode v2), nunca com o token na URL, e nenhum outro script de terceiros entra; `Referrer-Policy: no-referrer`, token removido de qualquer telemetria (`toRouteTemplate`/`sanitizeUrl`).
- **`/.well-known/`**: `assetlinks.json` e `apple-app-site-association` gerados por ambiente (pacote/bundle e impressões de assinatura) pelo deploy/IaC, **não** versionados com valores reais no app; `Content-Type: application/json`, sem redirecionamento.
- **Lojas**: página pública de exclusão de conta (`/delete-account/`) exigida pelas lojas aponta para o fluxo autenticado no `web-app`; contato público `support@my-family-pal.com`.

## Autenticação

Nenhuma. Links "Entrar" levam a `/app/`.

## Observabilidade

CloudWatch RUM com amostragem e sem PII (ADR-0012, ADR-0014) para desempenho e erros técnicos. **Google Analytics 4** (decisão do responsável, 2026-12-07; ADR-0012) para produto, marketing e funil (visita → instalação/entrada no app), sem dados pessoais nem de saúde e sem o token de convite nas URLs enviadas (rota normalizada `/invite/:token`). Regra: nenhum script de terceiros antes do consentimento; o GA4 (gtag) só é carregado depois do consentimento de cookies (Consent Mode v2), e nenhum outro script de terceiros; a CSP libera só `https://www.googletagmanager.com` e `https://*.google-analytics.com` (`script-src`/`connect-src`/`img-src`) para o GA4; detalhe em [`07-infraestrutura/frontends-s3-cloudfront.md`](../../01-sistema/07-infraestrutura/frontends-s3-cloudfront.md). A checagem de arquitetura de `codigo/apps/landing-page` aceita o GA4 só por `@mfp/web-consent` (injetado depois do aceite). Ver [`08-observabilidade-e-feature-toggles`](../../01-sistema/08-observabilidade-e-feature-toggles/README.md).

## CI e testes

Convenção em [ADR-0036](../../01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md) (proposto).

| Item | Definição |
|---|---|
| Workflow | `.github/workflows/ci-landing-page.yml`, filtro de caminho `codigo/apps/landing-page/**` e pacotes `@mfp/*` de que depende; usa o reutilizável `_node.yml` |
| Na CI | `pnpm --filter @mfp/landing-page lint` (checagem de arquitetura), `typecheck`, `test` (Vitest) e `build` (inclui a pré-renderização) |
| Só local | Nada obrigatório; revisão visual das páginas pré-renderizadas pode ir como evidência no PR |
| Template de PR | `.github/PULL_REQUEST_TEMPLATE/landing-page.md` (Definition of Done) |
| Deploy | `deploy-dev.yml` após merge (só se a landing mudou) e `deploy-prod.yml` com aprovação manual, via `_frontend-deploy.yml` (S3 + invalidação do CloudFront) |
| Ambiente local completo | `pnpm --filter @mfp/landing-page dev`, com a página de convite apontando para a API local (`QRY-GetInvitePreview`); detalhe no [ADR-0035](../../01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md) (proposto) |

## Perguntas em aberto

1. Respondida (2026-12-07): Google Analytics 4 com consentimento (ver "Observabilidade"). Respondida (2026-12-08, LND-P-10): aviso de cookies próprio, escolha por 12 meses, compartilhada com o `web-app`.
2. Respondida (2026-12-08, LND-P-11): textos versionados no repositório, sem CMS.
3. Respondida (PQ-147, 2026-12-07): multi-idioma desde o início, en-US e pt-BR (EUA mercado primário, PQ-001). Respondida (2026-12-08, LND-P-02 e LND-P-12): en-US padrão sem prefixo, pt-BR sob `/pt-br/` com os mesmos slugs em inglês, sem redirecionamento por `Accept-Language` (só sugestão).
4. Formato real do token de convite e forma de enviá-lo a `GetInvitePreview` (query string aqui; token em URL pode aparecer em logs de acesso). Ids reais de Play Store e App Store.
5. Resolvido nesta iteração: a página de convite **chama** a API pública (`QRY-GetInvitePreview`) no cliente, em vez de não chamar a API; o shell continua único e sem token.
