---
id: CODIGO-PACOTES-WEB-AUTH
status: rascunho
deriva_de: [ADR-0015, 03-arquitetura/01-sistema/05-seguranca-e-autenticacao, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app, web-admin-app]
atualizado: 2026-12-07
---

# `@mfp/web-auth`

Sessão dos frontends web: porta `SessionProvider`, sessão **só em memória**, PKCE com WebCrypto e adaptadores Cognito (managed login + Google, ADR-0015) e dev (sessão falsa para local/testes).

## API — `@mfp/web-auth`

| Export | Assinatura / papel |
|---|---|
| `SessionProvider` (porta) | `getSnapshot(): SessionSnapshot`, `subscribe(fn): () => void`, `initialize()`, `getAccessToken(): Promise<string \| null>`, `signIn({ returnTo? })`, `handleRedirectCallback(url): Promise<{ returnTo }>`, `signOut()`, `block()` (um serviço recusou a sessão por conta bloqueada, RF-IDF-AUTH-012) |
| `SessionSnapshot` | `{ status: 'unknown' \| 'anonymous' \| 'authenticated' \| 'blocked', session: Session \| null }` (objeto estável entre mudanças — compatível com `useSyncExternalStore`) |
| `Session` | `{ accessToken, expiresAt (epoch ms), user: { subject, name?, email?, pictureUrl? } }` |
| `createInMemorySessionStore()` | `{ getSnapshot, subscribe, set(session \| null), reset() }` — base para novos adaptadores |
| `createCognitoSessionProvider(opts)` | `opts: { domain, clientId, redirectUri, logoutUri, scopes, identityProvider?, fetch?, transientStorage?, navigate?, now?, refreshSkewMs? = 60000 }` |
| `createDevSessionProvider(opts?)` | `opts: { user?, accessToken? = 'dev-access-token', autoSignIn? = true }` |
| PKCE | `generateCodeVerifier(bytes = 32)`, `computeCodeChallenge(verifier)`, `createPkcePair()`, `generateState()`, `buildAuthorizeUrl({ authority, clientId, redirectUri, scopes, state, codeChallenge, identityProvider? })` |
| Utilitários | `base64UrlEncode`, `base64UrlDecodeToString`, `decodeJwtPayload(token)` (sem validar assinatura — só exibição), `AuthError` |

## API — `@mfp/web-auth/react`

`SessionContextProvider({ provider })`, `useSessionProvider()`, `useSession(): SessionSnapshot`.

## Estado e decisões pendentes

- O adaptador Cognito é **esqueleto não validado contra um User Pool real**: troca o `code` em `/oauth2/token` com `code_verifier`, guarda access/refresh token **em memória** e renova 60 s antes de expirar. O par PKCE + `state` fica em `sessionStorage` só durante o redirect (não é token) e é apagado no callback.
- O *token handler* com refresh em cookie `HttpOnly` (`/api/auth/*`) proposto em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` (pergunta 2) ainda não foi decidido; quando for, ele substitui a renovação em memória sem mudar a porta.
- `createDevSessionProvider` só pode ser escolhido via `config.json` com `auth.mode = "dev"`, que `@mfp/web-config` rejeita em `prod`.

Testes: `pnpm --filter @mfp/web-auth test` (vetor da RFC 7636, URL de autorização, callback com `state`, renovação, sessão em memória).
