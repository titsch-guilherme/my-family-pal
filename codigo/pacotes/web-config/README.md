---
id: CODIGO-PACOTES-WEB-CONFIG
status: rascunho
deriva_de: [ADR-0004, ADR-0013, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# `@mfp/web-config`

Carrega e valida o `config.json` de runtime (gerado pelo IaC por ambiente, `no-cache`, sem segredos — ADR-0004): o mesmo build roda em dev e prod.

## Formato (`RuntimeConfig`)

```json
{
  "environment": "prod",
  "apiBaseUrl": "",
  "agentBaseUrl": "",
  "auth": {
    "mode": "cognito",
    "domain": "https://auth.my-family-pal.com",
    "clientId": "<id do app client web-app>",
    "redirectPath": "/app/auth/callback",
    "logoutPath": "/app/",
    "scopes": ["openid", "email", "profile", "mfp-api/family.read", "mfp-api/family.write", "mfp-agent/chat"],
    "identityProvider": "Google"
  },
  "remotes": { "family": "/app/remotes/family/mf-manifest.json" },
  "flags": { "family.invites": true },
  "telemetry": { "sink": "rum", "sampleRate": 0.2, "rum": { "applicationId": "<id>", "region": "us-east-1" } }
}
```

- `apiBaseUrl`/`agentBaseUrl`: `''` = mesma origem (padrão: `/api` e `/agent` no mesmo domínio, sem CORS). Em dev, o `agentBaseUrl` é a origem da API do assistente enquanto não há CloudFront.
- `remotes`: só o web-app usa (id → URL do `mf-manifest.json`). Trocar a URL de um remote não exige rebuild do shell.
- `flags`: valores iniciais/estáticos. O valor vivo das flags vem de `/api/flags` (ADR-0013); `dev.fakeAdapters` liga adaptadores fake e só existe no build local: em `dev` e `prod` o parser recusa qualquer flag `dev.*` e `auth.mode "dev"` (ADR-0067).
- `auth.mode = "dev"` (sessão falsa) e URLs `http:` são **rejeitados em `prod`**; `http://localhost` só fora de prod.

## API — `@mfp/web-config`

| Export | Papel |
|---|---|
| `loadRuntimeConfig({ url, fetch?, signal? }): Promise<RuntimeConfig>` | `fetch` com `cache: 'no-store'` + validação. Use URL absoluta (`/app/config.json`) |
| `parseRuntimeConfig(input: unknown): RuntimeConfig` | valida/normaliza; lança `ConfigError` com **todos** os problemas em `issues` |
| `getFlag(config, key, fallback)`, `isFlagEnabled(config, key)` | leitura tipada de flags |
| Tipos | `RuntimeConfig`, `AuthConfig` (`CognitoAuthConfig` \| `DevAuthConfig`), `TelemetryConfig`, `FlagValue` |

## API — `@mfp/web-config/react`

`ConfigProvider({ config })`, `useConfig()`, `useFlag(key, fallback)`.

Testes: `pnpm --filter @mfp/web-config test`.
