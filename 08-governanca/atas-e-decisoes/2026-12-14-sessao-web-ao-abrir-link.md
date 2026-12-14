# 2026-12-14 — Sessão do web-app ao abrir um link direto

Pedido do Guilherme: já autenticado no web-app de prod, abrir um endereço do `/app` direto (ex.: `/app/workouts/new?ex=back-squat`) leva ao login (`/app/auth/sign-in?returnTo=...`).

## Requisitos que já tratam disso

- `RF-IDF-AUTH-006` (Sessão mantida entre aberturas): o Gherkin vale para qualquer plataforma, mas a tabela de casos de teste só lista Android e iOS.
- `RNF-WEB-COMPAT-001`: deep links e refresh sob `/app` precisam funcionar.
- `RNF-WEB-SEG-001` e a seção de sessão de `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` deixavam o web com a sessão só em memória até a resposta da **PQ-062**, que nunca veio. O bug B7 do teste do módulo 01 (`2026-12-13-correcao-bugs-teste-modulo-01.md`) ficou parado pelo mesmo motivo.

## Causa

O `@mfp/web-auth` guardava o refresh token só na memória da aba. Toda carga completa da página começava sem sessão e o guarda de rota (`RequireSession`) mandava para o login. A tela de login já redirecionava ao `returnTo` quando havia sessão; não havia.

## Correção proposta

Token handler (DEC-300 a DEC-304), recomendado ao Guilherme como opção 1 na thread. Alternativas apresentadas: login silencioso por redirecionamento ao Cognito (sem backend novo, mas com um pulo visível a cada abertura e sem funcionar com as contas de teste por senha) e refresh token no `localStorage` (contraria `RNF-WEB-SEG-001`).

## Decisão

O Guilherme aceitou as sugestões na thread em 2026-12-14 01:13 UTC ("Aceito as sugestões"): PQ-062 respondida com o token handler (DEC-300 a DEC-304) e o cenário web do `RF-IDF-AUTH-006` aprovado na rodada `2026-12-13-r20` (RF e casos de teste).

## Cenário acrescentado

Acrescentar ao `RF-IDF-AUTH-006` um cenário web e a coluna web nos casos de teste:

```gherkin
Cenário: Abrir um endereço do web-app com sessão válida
  Dado que o usuário entrou no web-app e não saiu da conta
  E a sessão continua válida
  Quando ele abre direto um endereço de {domínio do ambiente}/app (link, aba nova ou recarga)
  Então ele vê a tela desse endereço, sem passar pelo login
```

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Reabrir o app com sessão válida | web, id-fam | — | — | and, ios, web |
| C02 Sessão expirada ou revogada | and, ios, web, id-fam | and, ios | — | — |
| C03 Abrir um endereço do web-app com sessão válida | web | — | — | web |
