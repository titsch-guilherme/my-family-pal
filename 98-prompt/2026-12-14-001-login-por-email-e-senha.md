# 2026-12-14-001 — Login por e-mail e senha atrás de toggle

Pedido do responsável (Guilherme), no projeto, 2026-12-14 03:09 UTC:

> vamos converter o login de teste no login por usuario e senha contido no backlog para mitigar o risco da apple negar a release. ainda atrás de um toggle

Encaminhamento do coordenador (resumo): primeiro os requisitos no módulo 01 (cadastro no app, verificação de e-mail, esqueci a senha, regras de senha, bloqueio por tentativas, Cognito), como fica o login de teste e o E2E, como os toggles se comportam em dev e prod; rodada de revisão standalone para aprovar no celular; depois implementação em PRs pequenos. Conferir a Diretriz 4.8 vigente e dizer se e-mail e senha resolve ou se ainda falta Sign in with Apple. Faixa DEC-350 a 369; ADR-0071.
