---
id: ADR-0004
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 4.3.4), 02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [landing-page, web-app, web-admin-app, 07-devops/ci-cd, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0004 — Frontends web estáticos em S3 privado + CloudFront

## Contexto
Landing (React, com SEO), web-app (React SPA) e web-admin-app (React SPA) precisam de hospedagem com custo ~zero sem uso, sem servidor, compatível com o roteamento por path do [ADR-0003](0003-dominio-e-roteamento-por-path.md). Detalhes em [`frontends-s3-cloudfront.md`](../07-infraestrutura/frontends-s3-cloudfront.md).

## Decisão
1. Build estático (React + Vite); landing pré-renderizada no build (SSG).
2. **Um bucket S3 privado por app e por ambiente**, acessado só via **OAC**; sem website hosting do S3.
3. **SPA fallback por CloudFront Function** apenas nos comportamentos de SPA (`/app/*` e o host `admin.`); proibido usar *custom error responses* globais.
4. Assets com hash: `immutable` por 1 ano; `index.html` e `config.json`: `no-cache`; invalidação só de arquivos sem hash.
5. **Build único promovido entre ambientes**; diferenças por ambiente em `config.json` gerado pelo IaC (sem segredos).

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| AWS Amplify Hosting | Pipeline e previews prontos | Distribuição gerenciada pelo Amplify dificulta compor `/app`, `/api`, `/agent` no mesmo host; menos controle de WAF/headers | Rejeitada |
| SSR (Next.js em Lambda/Web Functions) | SEO dinâmico | Compute por requisição; mais complexidade | Desnecessário agora (SSG atende) |
| Bucket único com prefixos por app | Menos recursos | Permissões e rollback acoplados entre apps | Rejeitada |
| Build por ambiente | Simples com variáveis do Vite | Artefato de prod diferente do testado em dev | Rejeitada |

## Consequências
- Custo praticamente zero; escala global do CloudFront.
- O pipeline de frontends não remove assets antigos imediatamente (abas abertas).
- Os apps leem a configuração em runtime antes de iniciar a autenticação.
- Se surgir necessidade de SSR, novo ADR.
