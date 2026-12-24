---
id: MEM-LOG-2026-12-14-54
iteracao: 54
status: ativo
data: 2026-12-14
executado_por: agente (Claude Code, Mac do responsável, worktree gifted-banach-ba90ee)
pedido: thread "Manter sessão do web-app ao abrir link" (prompt em 98-prompt/2026-12-14-001-sessao-web-ao-abrir-link.md)
atualizado: 2026-12-14
resumo: "Sessão do web-app ao abrir um link direto (token handler)"
---

# Iteração 54: sessão do web-app ao abrir um link direto

## Pedido

Já autenticado, abrir um endereço do `/app` direto leva ao login. Responder se há requisito e corrigir.

## O que foi feito

- Resposta: `RF-IDF-AUTH-006` cobre a intenção, sem casos web; `RNF-WEB-SEG-001` deixava a sessão só em memória até a PQ-062 (em aberto). Ata em `08-governanca/atas-e-decisoes/2026-12-14-sessao-web-ao-abrir-link.md`, com a proposta de cenário web.
- Token handler (DEC-300 a DEC-304): Lambda `token-handler` no lado query do `servico-identidade-familia`, rotas `POST /api/auth/v1/{token,refresh,logout[,session]}`; `@mfp/web-auth` com `tokenHandlerUrl`; `auth.tokenHandlerPath` no `config.json`; CDK com as rotas sem autorizador.
- Testes: `query-side/tests/rf-idf-auth-006.test.ts`, `web-auth/tests/auth.test.ts`, `infra/test/test-accounts.test.ts`.

## Pendências

- Decisão do Guilherme na PQ-062 (DEC-300 é proposta).
- Confirmar em dev que o proxy do Amplify (`/api/<*>`) repassa `Cookie` e `Set-Cookie`.
- E2E Playwright de deep link com a thread do E2E caixa preta.
