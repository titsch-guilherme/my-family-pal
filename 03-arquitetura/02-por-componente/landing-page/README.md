---
id: ARQ-COMP-LANDING-PAGE
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review.md, 00-visao/proposta-de-valor, ADR-0003, ADR-0004, ADR-0021, ADR-0023]
afeta: [landing-page]
atualizado: 2026-12-07
---

# Arquitetura — `landing-page`

Página comercial do produto (novo componente, iteração 4), em React. Também hospeda a **página de fallback dos convites** e os arquivos de **`/.well-known/`**. Ficha operacional: `04-componentes/landing-page/README.md`.

| Item | Definição |
|---|---|
| Endereço | `my-family-pal.com` (canônico); `www.my-family-pal.com` → 301 para o apex. Dev: `dev.my-family-pal.com` com `noindex` |
| Stack | React + TypeScript + Vite com **pré-renderização estática** no build (HTML completo por rota; ex.: React Router em modo framework com `prerender` ou plugin SSG do Vite); hidratação mínima |
| Hospedagem | S3 privado + comportamento padrão (`*`) da distribuição do apex (ADR-0003, ADR-0004) |
| Código | `codigo/apps/landing-page` |

## Estrutura

```
codigo/apps/landing-page/
├── src/routes/        páginas (home, recursos, privacidade, termos, exclusão de conta, invite)
├── src/components/    seções da landing com o design system web
├── public/.well-known/ assetlinks.json e apple-app-site-association (gerados por ambiente no pipeline)
└── content/           textos (i18n; pt-BR primeiro)
```

## Regras

- **SEO**: HTML pré-renderizado, `<title>`/meta/Open Graph por página, `sitemap.xml`, `robots.txt` (bloqueia tudo fora de prod), dados estruturados (`SoftwareApplication`), URL canônica no apex.
- **Desempenho**: JavaScript mínimo, imagens otimizadas, fontes auto-hospedadas (ADR-0029); metas em `02-requisitos-nao-funcionais/01-sistema/desempenho`.
- **Prefixos reservados**: a landing não cria rotas em `/app`, `/api`, `/agent`; `/invite` e `/.well-known` são dela, mas com regras próprias (abaixo).
- **`/invite/{token}`** (fallback do convite, ADR-0023): uma única página pré-renderizada (`/invite/index.html`, reescrita pela CloudFront Function); lê o token no cliente; **não** chama a API; oferece "abrir no app", lojas (Android com `referrer` para o Play Install Referrer) e "continuar na web" (`/app/invite/{token}`). Sem scripts de terceiros, `Referrer-Policy: no-referrer`, token removido de qualquer telemetria.
- **`/.well-known/`**: `assetlinks.json` e `apple-app-site-association` gerados por ambiente (pacote/bundle e impressões de assinatura), `Content-Type: application/json`, sem redirecionamento.
- **Lojas**: página pública de exclusão de conta exigida pelas lojas aponta para o fluxo autenticado no `web-app`.

## Autenticação

Nenhuma. Links "Entrar" levam a `/app/`.

## Observabilidade

CloudWatch RUM com amostragem e sem PII (ADR-0012, ADR-0014). Analytics de marketing com consentimento (pergunta 1).

## Perguntas em aberto

1. Haverá analytics de marketing/consentimento de cookies na landing? Qual ferramenta?
2. Conteúdo gerenciado por CMS ou textos versionados no repositório (proposta: repositório no início)?
3. Idiomas da landing no lançamento?
