---
status: ativo
resumo: "RF-IDF-AUTH-012 no web-app. A sessão ganha o estado `blocked`, o shell mostra a tela no lugar do app e apaga os dados da família do navegador; o token handler distingue conta bloqueada. Exceção à regra 20 na DEC-1660."
---
# 2026-12-24: Conta bloqueada no web

- `RF-IDF-AUTH-012` no web-app: a sessão ganha o estado `blocked` (`@mfp/web-auth`), e o shell mostra `BlockedAccountPage` no lugar do app inteiro. Chega-se a ele por `403 account-blocked` de qualquer serviço, ou pela recusa do Cognito no login e na renovação.
- O token handler responde `403 { "error": "account-blocked" }` quando o gatilho de token do Cognito recusa com "The account is blocked.", e apaga o cookie.
- Ao abrir, a tela limpa o cache de leitura e as chaves `mfp.` do navegador; ficam só escolhas do próprio navegador (`apps/web-app/shell/src/auth/device-data.ts`). Chave nova que não é da família entra naquela lista.
- Para ver a tela no perfil memória: `/app/home?session=blocked`.
- Exceção à regra 20 só para este RF: DEC-1660, com o dono de cada bloqueio antigo do 01.
- Falta: Android e iPhone.
