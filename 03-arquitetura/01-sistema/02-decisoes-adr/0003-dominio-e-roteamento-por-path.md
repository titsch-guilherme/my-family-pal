---
id: ADR-0003
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 1, 3 e 4), 02-requisitos-nao-funcionais/01-sistema/seguranca]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0003 — Domínio `my-family-pal.com` e roteamento por path no CloudFront

## Contexto
O responsável definiu o domínio `my-family-pal.com`: apex e `www` para a landing, `/app` para o web-app, `/api` para a API CQRS, `/agent` para o assistente, e `admin.` para o backoffice. `dev.my-family-pal.com` replica a estrutura. Novos ambientes devem entrar sem retrabalho. Detalhes em [`dominio-e-roteamento.md`](../07-infraestrutura/dominio-e-roteamento.md).

## Decisão
1. **Domínio do ambiente** `D` = `my-family-pal.com` em prod e `<env>.my-family-pal.com` nos demais; todos os hosts derivam de `D` (`admin.D`, `auth.D`, `auth.admin.D`).
2. **Uma distribuição CloudFront por ambiente para `D`**, com comportamentos `/api/*` → API Gateway HTTP API, `/agent/*` → `api-agente`, `/app/*` → S3 do web-app (SPA fallback), default → S3 da landing (também `/invite/*` e `/.well-known/*`).
3. **Distribuição separada para `admin.D`** com o web-admin-app e uma API administrativa própria.
4. **`www.my-family-pal.com` redireciona 301 para o apex** via CloudFront Function na mesma distribuição.
5. **Route 53**: zona apex na `mfp-shared`; subzona delegada por ambiente não produtivo (`dev.` na `mfp-dev`); prod escreve no apex por role restrita a nomes específicos. ALIAS em vez de CNAME; CAA restringindo emissão à Amazon.
6. **ACM** em `us-east-1` na conta do ambiente, SANs explícitos (sem curinga). **WAF** com uma web ACL por distribuição.
7. Começar no **plano flat-rate Free** do CloudFront (inclui WAF), por isso no máximo 4 comportamentos na distribuição principal.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Subdomínios por função (`app.`, `api.`, `agent.`) | Isolamento de cookies/CSP por host; deploy de borda independente | Contraria o mapa definido pelo responsável; CORS entre hosts; mais certificados e registros | Rejeitada (mantida só para `admin.` e `auth.`) |
| Uma distribuição por app no mesmo host | - | CloudFront não divide um host entre distribuições | Inviável |
| Zona apex na conta `mfp-prod` | Plano flat-rate cobriria a zona; deploy sem role cruzada | Registros de dev, e-mail e verificação geridos a partir de prod | Rejeitada |
| `www` como canônico | Comum | Responsável indicou apex como principal | Rejeitada |

## Consequências
- Mais fácil: sem CORS no web-app; um certificado por distribuição; novo ambiente = configuração.
- Mais difícil: prefixos `/app`, `/api`, `/agent`, `/invite`, `/.well-known` ficam reservados; erros de roteamento afetam todos os apps do host; mudança de borda exige cuidado (deploy de distribuição única).
- Componentes: web-app compilado com `base: '/app/'`; APIs declaram rotas com o prefixo `/api`; apps nativos usam App Links/Universal Links no apex.
- Depende do ADR de identidade (agente arquitetura) para os domínios `auth.`.
