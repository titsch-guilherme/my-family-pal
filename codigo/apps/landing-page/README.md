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

Rotas, slugs, identificadores e nomes de arquivos do código são em inglês (regra HARD do `AGENTS.md`, `RNF-I18N-010` e `RNF-MANUT-015`); a versão pt-BR, quando o código tratar idiomas, usa o prefixo `/pt-br/` com os **mesmos** slugs (`RN-LND-IDIOMA-003`). Rotas atuais: `/`, `/features/`, `/privacy/`, `/terms/`, `/invite/:token` e o 404. Ainda faltam `/delete-account/`, `/waitlist/confirm`, `/waitlist/leave` e o prefixo `/pt-br/` (o conteúdo de hoje é só o placeholder em pt-BR). `tests/prerender.test.tsx` falha se aparecer um slug em português.

## Pré-renderização: por que um script próprio

Em vez de React Router em modo framework (`prerender`) ou plugin SSG, o build roda o bundle SSR do Vite e `scripts/prerender.ts` chama `renderToString` (`react-dom/server`) com `StaticRouter` para cada entrada de `src/app/pages.tsx`. Motivos: são poucas rotas estáticas; não há loaders nem segunda camada de roteamento; o resultado é verificável em teste (`tests/prerender.test.tsx`, `tests/hydration.test.tsx`) e o JS inicial fica em ~89 KB gzip (meta RNF-LANDING-DESEMP-002: 100 KB). O navegador **hidrata** (`hydrateRoot`) o HTML pronto; em dev, sem HTML, renderiza do zero.

Saída em `dist/`: `index.html`, `features/`, `privacy/`, `terms/`, `invite/index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `assets/` (com hash), `config.json` (só local, ver abaixo). `<title>`, descrição, canonical no apex, Open Graph e JSON-LD (`SoftwareApplication`, só na home) por página vêm de `scripts/seo.ts`. `SITE_ORIGIN` (opcional) muda a origem usada em canonical/sitemap.

## Estrutura

```
src/
├── app/                  rotas e metadados (pages.tsx), layout/navegação (App.tsx), composição (Providers.tsx), runtime.ts
├── modules/
│   ├── marketing/        domain/ (conteúdo) + adapters/inbound/ui (home, features, privacy, terms, 404)
│   └── invite-fallback/  domain/ (token, prévia) → application/ (caso de uso + porta) → adapters/{inbound/ui,outbound} → di/
├── entry-client.tsx      hidratação
└── entry-server.tsx      renderização estática (usada pelo prerender)
scripts/                  prerender.ts, seo.ts, check-architecture.ts
well-known-examples/      exemplos com placeholders (NÃO servidos)
tests/                    arquitetura, SEO, prerender, hidratação, invite-fallback
```

Regras de dependência (L1 a L8, no cabeçalho de `scripts/check-architecture.ts`): módulos não se importam; `domain` puro; `application` só vê `domain`; saída não importa UI; módulos não importam `app/`; `marketing` sem rede; sem `@mfp/web-auth`/`web-runtime`; sem analytics/scripts de terceiros. Catálogo canônico de módulos: [`09-modulos-e-camadas`](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (não copiado aqui).

Pacotes usados: `@mfp/ui` (tema e componentes), `@mfp/web-navigation` (`DEFAULT_BASE_PATH`, `routes.family.acceptInvite`, `toRouteTemplate`), `@mfp/web-networking` (`query` anônimo), `@mfp/web-config` (`parseRuntimeConfig`), `@mfp/web-telemetry`.

## `/invite/:token` (ADR-0023)

1. O shell é pré-renderizado em `/invite/index.html` (estado "Verificando o convite…", igual para qualquer token; a CDN reescreve `/invite/<token>` para ele).
2. Após a hidratação a página lê o token, valida o **formato** (`parseInviteToken`) e chama `GET /api/family/v1/queries/GetInvitePreview?token=…` (`QRY-GetInvitePreview`, pública, sem `Authorization`).
3. `valid`: mostra família e quem convidou e oferece Android (Play Store com `referrer=invite_token%3D…`, Play Install Referrer), iOS (App Store), "Já instalei, abrir convite no app" (link canônico) e "Aceitar pela web" (`/app/invite/<token>`). `unavailable` (mesma resposta para expirado/usado/cancelado/inexistente) e `error` têm mensagens próprias.
4. O token nunca vai para telemetria: `pageView` usa `toRouteTemplate` (`/invite/:token`) e o evento `invite.preview` leva só o estado. Sem scripts de terceiros; `<meta name="referrer" content="no-referrer">` no HTML (e o cabeçalho `Referrer-Policy: no-referrer` deve ser aplicado pela CDN, ver runbook).

## Config de runtime

`/config.json` (mesmo formato de `@mfp/web-config`) é lido no cliente depois da hidratação para `apiBaseUrl` e destino de telemetria; se faltar, usa mesma origem e sem telemetria. `public/config.json` é só para desenvolvimento local; em dev/prod o IaC publica o arquivo do ambiente (`no-cache`). O destino `rum` da telemetria ainda resulta em no-op (ver `@mfp/web-telemetry`).

## `/.well-known/`

`assetlinks.json` (Android App Links) e `apple-app-site-association` (iOS Universal Links, sem extensão, `Content-Type: application/json`, sem redirecionamento) **não ficam em `public/`**: dependem do pacote/bundle id, das impressões digitais de assinatura e do Team ID **por ambiente**, e são gerados/publicados pelo deploy/IaC (ADR-0023, `codigo/infra`). `well-known-examples/` traz só o formato, com `REPLACE_WITH_*`; não os publique.

## Perguntas em aberto

1. Formato real do token de convite (aqui: 16 a 128 caracteres `[A-Za-z0-9_-]`) e se `GetInvitePreview` recebe o token por query string (usado aqui, via `@mfp/web-networking`) ou por outro formato; token em URL pode aparecer em logs de acesso.
2. Ids reais da Play Store e da App Store (`src/modules/invite-fallback/adapters/inbound/ui/store-links.ts` tem placeholders).
3. A arquitetura (ADR-0023/doc de componente) dizia que a página de convite "não chama a API"; o pedido da iteração 06 manda carregar a prévia no cliente via `QRY-GetInvitePreview`. Implementado assim; o doc de arquitetura foi alinhado.
4. Textos finais de marketing, privacidade e termos (hoje placeholders coerentes com `00-visao`); página pública de exclusão de conta (exigida pelas lojas) ainda não existe.
5. `Referrer-Policy` e `X-Robots-Tag: noindex` (não-prod) dependem de cabeçalhos da CloudFront (IaC).
