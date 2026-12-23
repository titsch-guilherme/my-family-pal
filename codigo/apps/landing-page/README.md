---
id: CODIGO-APPS-LANDING-PAGE
status: rascunho
deriva_de: [04-componentes/landing-page, 03-arquitetura/02-por-componente/landing-page, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0003, ADR-0004, ADR-0021, ADR-0023, ADR-0032]
afeta: [landing-page]
atualizado: 2026-12-08
---

# landing-page (`@mfp/landing-page`)

Site comercial pré-renderizado (HTML estático por rota), página de fallback de convites `/invite/:token` e `/.well-known/`, publicado em S3 + CloudFront no apex `https://my-family-pal.com/` (ADR-0003, ADR-0004, ADR-0023). Stack: React 19.3.1, Vite 8.4.1, React Router 8.5.3, TypeScript 7.0.2, Vitest 5.1.2 (ADR-0032 mantém Vite aqui). Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../03-arquitetura/02-por-componente/landing-page/README.md); ficha: [`04-componentes/landing-page`](../../../04-componentes/landing-page/README.md).

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Vite em modo SPA (sem pré-render; `/invite/*` serve o mesmo `index.html`) |
| `pnpm build` | `vite build` (cliente) + `vite build --ssr` (bundle de servidor) + `scripts/prerender.ts` (HTML por rota, `sitemap.xml`, `robots.txt`) em `dist/` |
| `pnpm preview` | serve `dist/` (reescreve `/invite/<token>` para `/invite/index.html`, como a CloudFront Function) |
| `pnpm typecheck` / `pnpm test` / `pnpm lint` | `tsc`; Vitest; checagem de arquitetura (`tests/architecture.test.ts`) |

Rodar com Node 26.14.0 (ADR-0034). `@mfp/ui/styles.css` importa tokens de `05-design/`; por isso o `vite.config.ts` libera a raiz do repositório em `server.fs.allow`.

## Rotas (em inglês)

Rotas, slugs, identificadores e nomes de arquivos do código são em inglês (regra HARD do `AGENTS.md`, `RNF-I18N-010` e `RNF-MANUT-015`). Cada página existe em en-US (sem prefixo) e em pt-BR (prefixo `/pt-br/`, **mesmos** slugs e âncoras, `RN-LND-IDIOMA-002/-003`): `/`, `/features/`, `/privacy/`, `/terms/`, `/delete-account/`, `/waitlist/confirm/`, `/waitlist/leave/` e o 404 (`404.html` e `pt-br/404.html`). `/invite/:token` não tem versão por idioma. `tests/prerender.test.tsx` falha se aparecer um slug em português.

Idioma no cliente (`src/app/language.ts`, `decideLanguage`): o prefixo explícito sempre vale; um endereço sem prefixo só vai para `/pt-br/` se a pessoa já escolheu pt-BR à mão (cookie essencial `mfp_lang`, lido também pelo web-app); navegador em português só mostra a faixa "Ver em português?" (dispensa lembrada em `mfp_lang_hint`). A troca de idioma mantém a âncora. Links para o web-app levam `?lang=` (`webAppEntry`).

Modo da landing (`src/app/settings.ts`, flags do `config.json`): `landing.mode` = `waitlist` ou `launch` (sem a flag, vale o modo do build); o HTML pré-renderizado e o primeiro render usam o modo do build, `VITE_LANDING_MODE` (`waitlist` por padrão), então o build de um ambiente que passa a `launch` também define `VITE_LANDING_MODE=launch` (cr01 LND-007). A versão enviada ao CloudWatch RUM é `LANDING_VERSION` ou, na CI, os 12 primeiros caracteres do `GITHUB_SHA` (`local` fora dela); `landing.store.googlePlay` / `landing.store.appStore` = URLs das fichas (sem elas, nenhum selo aparece); `ga4.measurementId` = id do GA4 (sem ele, nada é medido).

## Pré-renderização: por que um script próprio

Em vez de React Router em modo framework (`prerender`) ou plugin SSG, o build roda o bundle SSR do Vite e `scripts/prerender.ts` chama `renderToString` (`react-dom/server`) com `StaticRouter` para cada entrada de `src/app/pages.tsx`. Motivos: são poucas rotas estáticas; não há loaders nem segunda camada de roteamento; o resultado é verificável em teste (`tests/prerender.test.tsx`, `tests/hydration.test.tsx`) e o JS inicial fica em ~89 KB gzip (meta RNF-LANDING-DESEMP-002: 100 KB). O navegador **hidrata** (`hydrateRoot`) o HTML pronto; em dev, sem HTML, renderiza do zero. O aviso de cookies também sai no HTML, porque no celular ele empurra a página: `public/consent-early.js`, no `<head>`, só diz ao CSS se já existe uma escolha, e assim quem já escolheu não vê o aviso piscar e a primeira visita não desloca o conteúdo (DEC-1040, RNF-LANDING-DESEMP-001).

Saída em `dist/`: um `index.html` por página e idioma (`features/`, `pt-br/features/`...), `invite/index.html`, `404.html`, `pt-br/404.html`, `sitemap.xml` (com `xhtml:link` por idioma), `robots.txt`, `assets/` (com hash), `config.json` (só local, ver abaixo). `<html lang>`, `<title>`, descrição, canonical no apex, `hreflang` (en-US, pt-BR, `x-default`), Open Graph com `og:locale` e JSON-LD (`SoftwareApplication`, só nas homes) por página vêm de `scripts/seo.ts`. A CDN deve servir `pt-br/404.html` para endereços inexistentes sob `/pt-br/` e reescrever `/waitlist/confirm` (sem barra) para o `index.html` da pasta. `SITE_ORIGIN` (opcional) muda a origem usada em canonical/sitemap.

## Estrutura

```
src/
├── app/                  páginas × idiomas (pages.tsx), idioma e contexto do site (App.tsx, language.ts), modo e flags (settings.ts),
│                         logotipos (brand.ts), medição (analytics.ts), composição (Providers.tsx), runtime.ts
├── modules/
│   ├── marketing/        domain/ (textos en-US/pt-BR, páginas, plano "baixar o app") + adapters/inbound/ui (layout, home, features,
│   │                     privacy, terms, delete-account, 404); recebe idioma, modo e slots pelo SiteProvider
│   ├── consent/          domain/ (textos) + di/ (estado da escolha, liga/desliga o GA4) + adapters/inbound/ui (aviso e preferências)
│   ├── waitlist/         domain/ (e-mail, token do link) → application/ (Join, Confirm, Leave) → adapters/{inbound/ui,outbound} → di/
│   └── invite-fallback/  domain/ (token, prévia) → application/ (caso de uso + porta) → adapters/{inbound/ui,outbound} → di/
├── entry-client.tsx      hidratação
└── entry-server.tsx      renderização estática (usada pelo prerender)
scripts/                  prerender.ts, seo.ts, check-architecture.ts
well-known-examples/      exemplos com placeholders (NÃO servidos)
tests/                    arquitetura, SEO, prerender, hidratação, invite-fallback e rf-lnd-*.test.tsx (um teste por cenário, `[RF-LND-…]`)
```

Regras de dependência (L1 a L8, no cabeçalho de `scripts/check-architecture.ts`): módulos não se importam; `domain` puro; `application` só vê `domain`; saída não importa UI; módulos não importam `app/`; `marketing` sem rede; sem `@mfp/web-auth`/`web-runtime`; sem pacotes de analytics nem scripts de terceiros no HTML (o GA4 entra só por `@mfp/web-consent`, depois do aceite). Catálogo canônico de módulos: [`09-modulos-e-camadas`](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (não copiado aqui).

Pacotes usados: `@mfp/ui` (tema, componentes e peças do site público), `@mfp/web-navigation` (idiomas do site, `routes.family.acceptInvite`), `@mfp/web-networking` (`query`/`command` anônimos), `@mfp/web-config` (`parseRuntimeConfig`), `@mfp/web-consent` (cookie `mfp_consent`, GA4), `@mfp/web-telemetry`.

## `/invite/:token` (ADR-0023)

1. O shell é pré-renderizado em `/invite/index.html` (estado "Verificando o convite…", igual para qualquer token; a CDN reescreve `/invite/<token>` para ele).
2. Após a hidratação a página lê o token, valida o **formato** (`parseInviteToken`: 22 a 128 caracteres `[A-Za-z0-9_-]`, o mínimo de 128 bits do `RNF-SEG-014`, PQ-191) e chama `GET /api/family/v1/queries/GetInvitePreview?inviteToken=…` (`QRY-GetInvitePreview`, pública, sem `Authorization`).
3. `valid`: mostra família e quem convidou e oferece Android (Play Store com `referrer=invite_token%3D…`, Play Install Referrer), iOS (App Store), "Já instalei, abrir convite no app" (link canônico) e "Aceitar pela web" (`/app/invite/<token>`). `unavailable` (mesma resposta para expirado/usado/cancelado/inexistente) e `error` têm mensagens próprias.
4. O token nunca vai para telemetria: `pageView` usa `toRouteTemplate` (`/invite/:token`) e o evento `invite.preview` leva só o estado. Sem scripts de terceiros; `<meta name="referrer" content="no-referrer">` no HTML (e o cabeçalho `Referrer-Policy: no-referrer` deve ser aplicado pela CDN, ver runbook).

## Config de runtime

`/config.json` (mesmo formato de `@mfp/web-config`) é lido no cliente depois da hidratação para `apiBaseUrl` e destino de telemetria; se faltar, usa mesma origem e sem telemetria. `public/config.json` é só para desenvolvimento local; em dev/prod o IaC publica o arquivo do ambiente (`no-cache`). O destino `rum` da telemetria ainda resulta em no-op (ver `@mfp/web-telemetry`).

## `/.well-known/`

`assetlinks.json` (Android App Links) e `apple-app-site-association` (iOS Universal Links, sem extensão, `Content-Type: application/json`, sem redirecionamento) **não ficam em `public/`**: dependem do pacote/bundle id, das impressões digitais de assinatura e do Team ID **por ambiente**, e são gerados/publicados pelo deploy/IaC (ADR-0023, `codigo/infra`). `well-known-examples/` traz só o formato, com `REPLACE_WITH_*`; não os publique.

## Perguntas em aberto

1. Se `GetInvitePreview` recebe o token por query string (usado aqui, via `@mfp/web-networking`) ou por outro formato; token em URL pode aparecer em logs de acesso.
2. Ids reais da Play Store e da App Store (`src/modules/invite-fallback/adapters/inbound/ui/store-links.ts` tem placeholders).
3. A arquitetura (ADR-0023/doc de componente) dizia que a página de convite "não chama a API"; o pedido da iteração 06 manda carregar a prévia no cliente via `QRY-GetInvitePreview`. Implementado assim; o doc de arquitetura foi alinhado.
4. Textos jurídicos de privacidade e termos são provisórios (marcados na página com o aviso "Texto provisório"); o texto do aviso de cookies espera aprovação (PQ-051).
6. O backend da lista de espera (`servico-lista-de-espera`, ADR-0037) ainda não existe: a landing chama `POST /api/waitlist/v1/commands/{JoinWaitlist,ConfirmWaitlistEmail,LeaveWaitlist}` e, no build local com `dev.fakeAdapters`, usa um gateway em memória (`/waitlist/confirm#t=local-confirm-token-0001` confirma). Os fakes ficam em `src/app/local-adapters.local.ts` e em `src/modules/*/local.ts`; `pnpm build` usa os gêmeos `.release.ts` (plugin `releaseTwins`, `codigo/apps/scripts/vite-release.ts`) e o `dist/` sai sem eles e sem `config.json` (ADR-0067).
5. `Referrer-Policy` e `X-Robots-Tag: noindex` (não-prod) dependem de cabeçalhos da CloudFront (IaC).
