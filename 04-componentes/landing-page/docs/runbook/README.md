---
id: COMP-LANDING-PAGE-DOCS-RUNBOOK
status: rascunho
deriva_de: [04-componentes/landing-page, 03-arquitetura/02-por-componente/landing-page, ADR-0004, ADR-0023]
afeta: [landing-page]
atualizado: 2026-12-07
---

# runbook — landing-page

Rascunho com o que já é conhecido pela fundação de código (`codigo/apps/landing-page`); o pipeline e o IaC reais ainda não existem (`07-devops`, `codigo/infra`), então os passos de publicação são o **contrato esperado**, não um procedimento testado. Estrutura-modelo: `04-componentes/_template-componente/docs/runbook/README.md`.

## Build e conteúdo publicado

Em `codigo/` com Node 26.14.0: `pnpm --filter @mfp/landing-page build`. Saída em `codigo/apps/landing-page/dist/` (estática, independente da API): HTML por rota, `404.html`, `sitemap.xml`, `robots.txt` e `assets/` com hash. Verificação mínima antes de publicar: `pnpm --filter @mfp/landing-page typecheck`, `test` e `lint`, e conferir que cada `index.html` contém o `<h1>` da página (conteúdo sem JS, RNF-LANDING-DESEMP-002).

## Deploy

1. Sincronizar `dist/` para o bucket S3 privado do ambiente (assets com `Cache-Control` longo e `immutable`; HTML com `no-cache`/revalidação).
2. **Não** publicar `dist/config.json` do build: o IaC publica o `/config.json` do ambiente (`apiBaseUrl`, destino de telemetria; `no-cache`).
3. Publicar `/.well-known/assetlinks.json` e `/.well-known/apple-app-site-association` gerados por ambiente (pacote/bundle id, impressões de assinatura, Team ID), `Content-Type: application/json`, sem redirecionamento. `codigo/apps/landing-page/well-known-examples/` mostra só o formato (placeholders).
4. Invalidar o HTML na CloudFront (assets têm hash).

Configuração de borda esperada (IaC): Function que reescreve `/invite/<token>` para `/invite/index.html`; `Referrer-Policy: no-referrer` em `/invite/*`; `X-Robots-Tag: noindex` e `robots.txt` com `Disallow: /` fora de produção; 301 de `www` para o apex; página 404 própria (`/404.html`) para o que não for rota reservada (`/app`, `/api`, `/agent`).

## Rollback

Reenviar a versão anterior de `dist/` ao bucket (guardar o artefato de cada release) e invalidar o HTML. Não há migração de dados nem acoplamento de versão com a API.

## Alarmes (propostos)

- Disponibilidade e taxa de 4xx/5xx da distribuição (CloudFront), independente da API (RNF-LANDING-ESCAL-001).
- Core Web Vitals pelo RUM (LCP p75 acima de 2,0 s) quando o app monitor existir; hoje o destino `rum` da telemetria ainda é no-op.
- Taxa de `GetInvitePreview` com erro/429 (WAF) vista no lado do serviço; a página mostra "Não foi possível verificar o convite agora" com tentar de novo.

## Ambiente local e evidências de teste

- Para testar a página de convite contra o backend, rode o ambiente local completo ([`codigo/ambiente-local`](../../../../codigo/ambiente-local/README.md), ADR-0035); anexe screenshots ao PR quando a página mudar (ADR-0036).

## Troubleshooting

| Sintoma | Causa provável | Ação |
|---|---|---|
| `/invite/<token>` devolve 404 | Function de reescrita ausente/errada | Conferir a regra para `/invite/index.html` (o `pnpm preview` reproduz o comportamento esperado) |
| Convite sempre "indisponível" | Token com formato fora de `[A-Za-z0-9_-]{22,128}` ou serviço respondendo `unavailable` | Conferir o token do link (o serviço gera 43 caracteres) e a query `GetInvitePreview` |
| Convite com "Não foi possível verificar" | `/config.json` com `apiBaseUrl` errado, rota bloqueada pelo WAF ou serviço fora | Ver `config.json` do ambiente e logs do WAF/serviço; a landing e o resto do site continuam no ar |
| App não abre pelo link no celular | `/.well-known/` ausente, com redirecionamento ou assinatura/Team ID divergente | Validar os dois arquivos do ambiente (ADR-0023) |
| Botão de loja leva a página inexistente | Ids de loja ainda são placeholders (`store-links.ts`) | Preencher com os ids reais |
| Página sem estilo em dev | Raiz do repo fora de `server.fs.allow` | Manter `fs.allow` com a raiz do repositório no `vite.config.ts` |
| Aviso de hidratação | HTML pré-renderizado diferente do primeiro render do cliente | Rodar `tests/hydration.test.tsx`; o shell do convite não pode depender do token no primeiro render |
