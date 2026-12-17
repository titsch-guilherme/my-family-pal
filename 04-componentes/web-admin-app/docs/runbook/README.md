---
id: COMP-WEB-ADMIN-APP-DOCS-RUNBOOK
status: rascunho
deriva_de: [04-componentes/web-admin-app, 03-arquitetura/02-por-componente/web-admin-app, 03-arquitetura/01-sistema/07-infraestrutura/dominio-e-roteamento.md]
afeta: [web-admin-app]
atualizado: 2026-12-07
---

# runbook — web-admin-app

Runbook operacional do backoffice. A pipeline e a infraestrutura ainda não existem (`codigo/infra`, `07-devops`): as seções de deploy e alarmes descrevem o desenho-alvo e o que já dá para executar localmente. Runbooks globais ficam em `07-devops`.

## Execução local

A partir de `codigo/`, com Node 26.14.0 e pnpm 12 (`.nvmrc`):

```
pnpm install
pnpm --filter @mfp/web-admin-app dev       # http://localhost:3200, sessão dev, adaptadores fake
pnpm --filter @mfp/web-admin-app build     # dist/
pnpm --filter @mfp/web-admin-app preview   # http://localhost:3201
```

Verificação antes de integrar: `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"`.

## Deploy (desenho-alvo)

- O build (`dist/`) é **o mesmo artefato em todos os ambientes**; o que muda é o `config.json` de runtime (`/config.json`, sem cache), gerado pelo IaC por ambiente (ADR-0004): `environment`, `auth` (`mode: cognito`, domínio `auth.admin.<domínio>`, app client do pool do backoffice, `redirectPath: /auth/callback`, `logoutPath: /`), `apiBaseUrl: ""`, `flags`, `telemetry`.
- Publicação em S3 privado (`web-admin-app`) atrás da distribuição CloudFront de `admin.<domínio>`; `index.html` e `config.json` sem cache, `assets/*` com cache longo (nomes com hash); fallback SPA para `index.html`; `X-Robots-Tag: noindex`.
- `auth.mode = "dev"` e URLs `http:` são rejeitados em `prod` pelo `@mfp/web-config`; nunca publicar o `public/config.json` de dev.
- Pós-deploy: abrir `https://admin.<domínio>/`, confirmar redirecionamento ao login do pool do backoffice, entrar com operador de teste e executar uma busca de família.

## Rollback

Reapontar a publicação para o `dist/` anterior (versão anterior no S3 ou nova invalidação do CloudFront com o artefato anterior). Sem migração de dados no frontend. Mudança de `config.json` (flags, auth) reverte-se republicando o arquivo anterior. Critério: erro de bootstrap ("Não foi possível iniciar") ou falha de login após o deploy.

## Alarmes

| Alarme | Condição | Severidade | Ação |
|---|---|---|---|
| Erros de JavaScript no RUM | taxa acima do limite por ambiente (a definir com ADR-0012) | média | verificar release recente; rollback se regressão |
| 5xx na API administrativa | acima do limite em `admin.<domínio>/api/*` | alta | acionar o dono do serviço; ver runbook do serviço |
| Falhas de login do pool do backoffice | pico de falhas de MFA/autorização | média | verificar Cognito e relógio dos operadores |

(Alarmes dependem da infraestrutura e do RUM, ainda não implementados.)

## Ambiente local e evidências de teste

- Para mudanças que atravessam serviços, rode o ambiente local completo ([`codigo/ambiente-local`](../../../../codigo/ambiente-local/README.md), ADR-0035) em vez de depender do `dev`; anexe screenshots ao PR quando a tela mudar (ADR-0036).

## Troubleshooting

| Sintoma | Causa provável | Diagnóstico | Correção |
|---|---|---|---|
| Tela "Não foi possível iniciar o My Family Pal" | `/config.json` ausente, inválido ou com `auth.mode=dev` em prod | aba Rede: status de `/config.json`; console mostra `ConfigError` com todos os problemas | corrigir/republicar o config do ambiente |
| Volta ao login em loop | callback do app client não bate com `redirectPath`; `state` perdido (sessionStorage limpo) | console em `/auth/callback`; configuração do app client no Cognito | alinhar URLs de callback/logout do pool do backoffice |
| Busca devolve 403 | operador sem o grupo/papel necessário ou token do pool errado | resposta RFC 9457 e `X-Correlation-Id` no log da API | ajustar grupo do operador; confirmar que o token é do pool do backoffice |
| Busca devolve 404 | API administrativa ainda não publicou a query (`AdminSearchFamilies` é provisória) | rota chamada: `/api/family/v1/queries/AdminSearchFamilies` | usar `dev.fakeAdapters` em local; publicar o contrato |
| Dev server não carrega estilos (403 em `@fs`) | raiz do repositório fora de `server.fs.allow` | console do navegador | manter `server.fs.allow` no `vite.config.ts` |

## Contatos e escalonamento

Dono a definir (ver ficha do componente). Canal de incidentes a definir com `07-devops`.
