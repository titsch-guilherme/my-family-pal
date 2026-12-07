---
id: ADR-0021
status: aprovado
deriva_de: [AGENTS.md, 98-prompt/2026-12-07-001-initial-review.md, 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [landing-page, web-app, web-admin-app, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0021 — Frontends web em React + Vite: SPAs e landing pré-renderizada

> **Linha do `web-app` substituída por [ADR-0032](0032-frontends-web-react-hexagonal-e-microfrontends.md)** (webpack 5 + Module Federation 2, shell + remotes por domínio). `landing-page` e `web-admin-app` continuam com Vite conforme este ADR; versões em [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma).

## Contexto

- Decisões do responsável: `web-admin-app` em React (invariante); `web-app` em **React "normal"** (SPA, não React Native) em `my-family-pal.com/app`; nova **landing-page** comercial em React em `my-family-pal.com` (e `www` → apex).
- Frontends serverless em S3 (+ CloudFront), custo tendendo a zero.
- A landing precisa de SEO; o web-app e o backoffice são áreas autenticadas (SEO irrelevante).
- Design system único (tokens e componentes em `05-design/design-system`), com dark mode.

## Decisão

| Componente | Stack | Renderização | Hospedagem |
|---|---|---|---|
| `landing-page` | React + TypeScript + Vite | **Pré-renderização estática** no build (HTML por rota; ex.: React Router em modo framework com `prerender`, ou plugin SSG do Vite), hidratação mínima | Comportamento padrão `/` da distribuição do apex |
| `web-app` | ~~React + TypeScript + Vite~~ → React + TypeScript + webpack 5 + Module Federation 2 (ADR-0032) | **SPA** sob `/app/` (shell + remotes em `/app/remotes/<id>/`); roteamento no cliente | Comportamento `/app/*` da distribuição do apex |
| `web-admin-app` | React + TypeScript + Vite | SPA | Distribuição própria em `admin.` |

Hospedagem (S3 privado + OAC, cache, SPA fallback por CloudFront Function): [ADR-0004](0004-frontends-estaticos-s3-cloudfront.md) — este ADR decide só a stack de aplicação.

Bibliotecas comuns propostas: React Router, TanStack Query (estado do servidor e cache), cliente de API gerado de `codigo/contratos/`, pacote de UI/tokens compartilhado em `codigo/`. Sem servidor de renderização (sem SSR em tempo de requisição).

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Next.js (SSR/ISR) | SEO e rotas prontos | Exige compute para SSR (custo fixo ou Lambda@Edge/OpenNext), mais complexidade; ganho pequeno para landing estática |
| Next.js com `output: export` | SEO por HTML estático | Viável; convenções do framework sem uso do SSR; segunda stack diferente do web-app |
| Astro com ilhas React (landing) | Excelente desempenho/SEO | Outra ferramenta de build; responsável pediu React — aceitável como alternativa se a landing crescer em conteúdo |
| React Native Web / Expo para web-app | Reuso com mobile | Apps mobile são nativos (invariante); a menção a React Native foi erro (decisão do responsável) |
| Amplify Hosting | Deploy simplificado | Menos controle do roteamento por path compartilhado com `/api` e `/agent` na mesma distribuição |

## Consequências

- (+) Mesma stack de aplicação nos três frontends (o bundler do `web-app` passou a ser webpack pelo ADR-0032); build estático; custo de hospedagem perto de zero.
- (+) `/app`, `/api` e `/agent` no mesmo domínio: sem CORS para o web-app; cookies `SameSite=Strict` viáveis (token handler, ver `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`).
- (−) CSP precisa ser específica por app (cabeçalhos por comportamento).
- Componentes: arquitetura em `03-arquitetura/02-por-componente/{landing-page,web-app,web-admin-app}`; código em `codigo/apps/<c>`.
