---
id: ARQ-INFRA-FRONTENDS
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4.3.4), ADR-0032, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/desempenho, 02-requisitos-nao-funcionais/01-sistema/seguranca]
afeta: [landing-page, web-app, web-admin-app, 07-devops/ci-cd, codigo/infra]
atualizado: 2026-12-07
---

# Frontends web serverless em S3 + CloudFront

Landing, web-app e web-admin-app são aplicações React compiladas para arquivos estáticos (Vite na landing e no backoffice; webpack 5 + Module Federation no web-app, com shell e remotes por domínio — [ADR-0032](../02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md)), servidas por CloudFront a partir de buckets S3 privados. Não há servidor web. Decisão em [ADR-0004](../02-decisoes-adr/0004-frontends-estaticos-s3-cloudfront.md). Arquitetura interna de cada app: [`03-arquitetura/02-por-componente`](../../02-por-componente/).

## 1. Buckets

| App | Bucket (por conta de ambiente) | Prefixo dentro do bucket | Distribuição | Path público |
|---|---|---|---|---|
| `landing-page` | `mfp-<env>-landing-site-<id da conta>` | raiz | principal (`D`) | `/` (default) |
| `web-app` | `mfp-<env>-web-app-site-<id da conta>` | `app/` (shell, `publicPath` `/app/`) e `app/remotes/<id>/` (um prefixo por remote) | principal (`D`) | `/app/*` |
| `web-admin-app` | `mfp-<env>-web-admin-site-<id da conta>` | raiz | backoffice (`admin.D`) | `/*` |

Configuração comum dos buckets:
- Block Public Access ligado; sem website hosting do S3 (a origem é o endpoint REST do bucket, acessado só via **OAC**).
- Bucket policy permitindo `s3:GetObject` apenas para `cloudfront.amazonaws.com` com `aws:SourceArn` igual à distribuição do mesmo ambiente.
- Criptografia SSE-S3 (dados públicos por natureza; sem custo de KMS).
- Versionamento ligado com ciclo de vida que expira versões não correntes após 30 dias (permite rollback rápido sem crescer custo).
- Um bucket por app: deploy, permissões de CI e rollback independentes; um app não sobrescreve outro.

## 2. Cache

| Arquivo | `Cache-Control` gravado no upload | Por quê |
|---|---|---|
| Assets com hash no nome (`/assets/*.js`, `.css`, fontes, imagens) | `public, max-age=31536000, immutable` | Nome muda a cada build; cache eterno |
| `index.html` (de cada app e das páginas pré-renderizadas da landing) | `no-cache` (revalida sempre; resposta 304 barata) | Aponta para os assets da versão atual |
| `config.json` (config de runtime, ver seção 5) | `no-cache` | Muda por ambiente/deploy sem rebuild |
| `mf-manifest.json` de cada remote do web-app (`/app/remotes/<id>/`) | `no-cache` | Aponta para os chunks da versão atual do remote; os demais arquivos do remote têm hash e são `immutable` |
| `/.well-known/*` | `public, max-age=3600` e `Content-Type: application/json` | Lido pelos sistemas operacionais; não pode ter redirect |

Políticas do CloudFront: `CachingOptimized` (gerenciada) nos comportamentos de S3, com compressão Brotli/Gzip. O `Cache-Control` do objeto define o TTL efetivo.

## 3. SPA fallback (só onde há SPA)

- **web-app**: CloudFront Function de viewer request no comportamento `/app/*`. Se a URI não tem extensão de arquivo (ex.: `/app/family/members`), reescreve para `/app/index.html`. Arquivos inexistentes com extensão retornam 404 de verdade.
- **web-admin-app**: a mesma função no comportamento default do host `admin.D`.
- **landing**: não é SPA. Páginas pré-renderizadas (SEO) viram `.../index.html`; a função do default reescreve `/features` → `/features/index.html` e `/invite/*` → `/invite/index.html`.
- Proibido usar *custom error responses* (403/404 → `index.html`) na distribuição principal: eles valem para todos os comportamentos e transformariam erros da `/api` e do `/agent` em HTML com status 200.

CloudFront Functions estão incluídas no plano flat-rate e custam centavos no modelo pay-as-you-go; Lambda@Edge não é necessário.

## 4. Deploy e invalidação

Ordem do deploy (detalhe em [`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md)):

1. Upload dos assets com hash (`immutable`), **sem apagar** os antigos (abas abertas ainda pedem chunks da versão anterior).
2. Upload de `index.html` e demais arquivos sem hash (`no-cache`).
3. Invalidação apenas dos arquivos sem hash: `/app/index.html` (web-app), `/index.html` e páginas alteradas (landing), `/index.html` (backoffice). Com `no-cache` a invalidação é quase redundante, mas garante efeito imediato nas bordas.
4. Limpeza de assets antigos por ciclo de vida/rotina após N dias (ex.: 30).

Invalidações: as primeiras 1.000 paths por mês são gratuitas; nunca invalidar `/*` como rotina.

Rollback: republicar o `index.html` (e `config.json`) da versão anterior; os assets antigos ainda estão no bucket.

Remotes do web-app (ADR-0032): cada remote tem deploy próprio, que só escreve em `app/remotes/<id>/` (assets com hash sem apagar os antigos, depois `mf-manifest.json` com `no-cache`) e invalida `/app/remotes/<id>/mf-manifest.json`. O shell não é republicado. Rollback de um remote = republicar o `mf-manifest.json` anterior. A SPA fallback não afeta os remotes (todos os arquivos têm extensão).

## 5. Build único, configuração em runtime

Como API, assistente e web-app estão no **mesmo host**, as URLs da API são relativas (`/api`, `/agent`) e não mudam por ambiente. O que muda (ID do app client do Cognito, domínio `auth.D`, chaves públicas de RUM/analytics, ambiente, URLs dos `mf-manifest.json` dos remotes) vai em `/app/config.json`, gerado pelo IaC de cada ambiente e lido pelo app na inicialização.

Benefício: **o mesmo artefato** de build é promovido de `dev` para `prod` ([`07-devops/ci-cd`](../../../07-devops/ci-cd/README.md#2-promoção-dev--prod)). Nenhum segredo vai em `config.json` (todo conteúdo é público).

## 6. Segurança e qualidade de entrega

- Response headers policy com HSTS, CSP por app, `nosniff`, `Referrer-Policy` e `frame-ancestors 'none'` ([`dominio-e-roteamento.md`](dominio-e-roteamento.md#10-cabeçalhos-de-segurança)).
- **CSP estrita por app** (RNF-SEG-011, RNF-WEB-SEG-001): `default-src 'self'`, sem `unsafe-inline`/`unsafe-eval` em `script-src`. As únicas origens de terceiros liberadas são as do **Google Analytics 4** (decisão do responsável, [ADR-0012](../02-decisoes-adr/0012-monitoramento-mobile-e-web.md), evolução de 2026-12-07), iguais nos três frontends (`landing-page`, `web-app`, `web-admin-app`):

  | Diretiva | Acrescenta, só para o GA4 |
  |---|---|
  | `script-src` | `https://www.googletagmanager.com` |
  | `connect-src` | `https://*.google-analytics.com` (e `https://*.analytics.google.com` se a coleta regional do GA4 exigir — confirmar na implementação) |
  | `img-src` | `https://*.google-analytics.com`, `https://www.googletagmanager.com` |

  A CSP libera as origens, mas o script do GA4 (`gtag.js`, sem Google Tag Manager) **só é carregado depois do consentimento de cookies** (Consent Mode v2, padrão `denied`), nunca em sessão de dependente e nunca com o token de convite na URL. Nenhum outro script de terceiros é permitido. Os endpoints do CloudWatch RUM em `us-east-1` (`dataplane.rum.us-east-1.amazonaws.com`, `cognito-identity.us-east-1.amazonaws.com`) e o domínio `auth.D` do Cognito entram em `connect-src` como origens AWS próprias. O ID de medição do GA4 vem do `config.json` (seção 5), separado por ambiente.
- Sem SSR: a landing usa pré-renderização no build (SSG); se um dia precisar de SSR, avaliar Lambda Web Functions como origem (registrar ADR).
- HTTP/2 e HTTP/3 ligados; IPv6 ligado.
- Logs de acesso padrão do CloudFront opcionais, com retenção curta ([`08-observabilidade-e-feature-toggles`](../08-observabilidade-e-feature-toggles/README.md)).

## 7. Custo

Praticamente zero sem uso: S3 (centavos por GB armazenado; coberto pelos créditos de S3 do plano flat-rate), CloudFront no plano Free (1 milhão de requisições e 100 GB/mês por distribuição) ou pay-as-you-go com volume baixo, CloudFront Functions (centavos). Ver [`escalabilidade-e-custos.md`](escalabilidade-e-custos.md).

## Perguntas em aberto

1. A landing terá conteúdo gerenciado (CMS) ou só conteúdo versionado no repositório? (afeta pipeline de publicação)
2. Prazo de retenção dos assets antigos após deploy (proposta: 30 dias).
