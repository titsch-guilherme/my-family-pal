---
id: RNF-LANDING
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [landing-page]
atualizado: 2026-12-08
---
# landing-page

Landing comercial React em `my-family-pal.com` (apex canônico; `www` redireciona 301 para o apex), pré-renderizada, estática em S3 + CloudFront.

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-LANDING-DESEMP-001 | Core Web Vitals e LCP | LCP, INP, CLS (campo p75, 4G) | LCP <= 2,0 s (mais estrito); INP <= 200 ms; CLS <= 0,1; Lighthouse performance >= 90 | Lighthouse CI + RUM | RNF-DESEMP-006 | proposto |
| RNF-LANDING-DESEMP-002 | Pré-renderização (SSG) das páginas públicas | Conteúdo no HTML inicial | 100% do conteúdo indexável presente no HTML sem executar JS; JS inicial <= 100 KB gzip | Teste de build; análise do HTML | | proposto |
| RNF-LANDING-SEO-001 | SEO técnico | Itens | Títulos/meta únicos, canonical no apex, `robots.txt`, `sitemap.xml`, dados estruturados, Open Graph/Twitter cards, HTTP 301 de `www` | Lighthouse SEO >= 95; verificação em CI | | proposto |
| RNF-LANDING-USAB-001 | Acessibilidade | Violações | WCAG 2.2 AA, 0 violações axe; Lighthouse accessibility >= 95; dark mode opcional | axe CI | RNF-USAB-001 | proposto |
| RNF-LANDING-PRIV-001 | Privacidade e cookies | Conformidade | Sem rastreadores antes de consentimento; **GA4 carregado só após consentimento de cookies** (RNF-OBS-009, RNF-PRIV-014); política e termos acessíveis; analytics sem PII | Varredura de requisições | RNF-PRIV-011 | proposto |
| RNF-LANDING-ESCAL-001 | Servida inteiramente pelo CDN; independente da API | Arquitetura | Disponível mesmo com API fora do ar (a única chamada, `QRY-GetInvitePreview` em `/invite/*`, degrada para a mensagem "não foi possível verificar o convite agora"); cache longo para assets com hash | Teste de falha | RNF-DISP-001 | proposto |
| RNF-LANDING-COMPAT-001 | Rotas reservadas coexistem | Comportamento | `/app`, `/api`, `/agent`, `/invite/*`, `/.well-known/*` roteados para seus destinos; 404 próprio para o resto | Teste E2E de roteamento | | proposto |
| RNF-LANDING-I18N-001 | en-US (primário) e pt-BR; `lang` e `hreflang` para os dois idiomas; URLs em inglês | Config e rotas | `lang` correto por página; `hreflang` en-US, pt-BR e `x-default` (en-US); en-US sem prefixo e pt-BR sob `/pt-br/` com os mesmos slugs em inglês; 0 slug ou âncora fora do inglês | Lint; teste de rotas do app (`tests/prerender.test.tsx`) | RNF-I18N-001, RNF-I18N-010 | proposto |
| RNF-LANDING-MANUT-001 | Fronteiras e restrições verificadas (regras L1–L8: `marketing` e `invite-fallback` não se importam; camadas hexagonais; `marketing` sem rede; sem `@mfp/web-auth`/`@mfp/web-runtime`; sem scripts de terceiros além do GA4 carregado após consentimento, RNF-LANDING-PRIV-001) | Violações | 0 | `pnpm --filter @mfp/landing-page lint` (teste Vitest sobre `scripts/check-architecture.ts`) no PR ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-LANDING-PRIV-001 | proposto |

## Perguntas em aberto

- ~~Ferramenta de analytics~~: GA4 com consentimento (decisão do responsável). Ferramenta/banner de consentimento de cookies a escolher; a regra de arquitetura da landing que hoje proíbe analytics precisa ser ajustada pela arquitetura/código.
- Rota `/invite/{token}` fica na landing ou em página mínima própria com fallback às lojas? A arquitetura propõe a landing (ADR-0003, ADR-0023, `03-arquitetura/01-sistema/07-infraestrutura/dominio-e-roteamento.md`), aguardando aprovação.

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/landing-page/README.md`; arquitetura em `03-arquitetura/02-por-componente/landing-page/`.
