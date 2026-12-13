---
id: MEM-LOG-2026-12-13-51
iteracao: 51
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree keen-poincare-5b31b8)
pedido: thread "Tornar E2E caixa preta com login de teste" ([prompt](../../98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md))
atualizado: 2026-12-13
---

# Iteração 51 — E2E caixa preta e login de teste (PR do login de teste)

## Pedido

O responsável decidiu que Maestro e Playwright são E2E de verdade: tudo real, sem mock, caixa preta contra dev, com a cobertura mais alta possível dos casos de uso. Testes nativos de Android e iOS podem ter dados simulados. Para isso ser viável, o app ganha login por e-mail e senha atrás de toggle, só na build de dev (AppConfig e, no mobile, Firebase), e a criação de conta só por API, usada como pré-voo. Cada jornada parte de uma conta vazia e cobre o máximo de cenários numa execução. A entrega sai em mais de um PR: o do login de teste e depois um por jornada completa (`DEC-238`).

## O que foi feito

- **Decisão e requisitos:** [ADR-0066](../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (proposto), capacidade [`login-de-teste`](../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/README.md) (`RF-IDF-TESTE-001` a `004`, `RN-IDF-TESTE-001` a `011`), `RNF-SEG-019`, `RNF-MANUT-016`, estratégia de testes §2.7, `DEC-220` a `DEC-238`, regra 24 do `AGENTS.md` e seção "Testes" do `README.md`.
- **Flags (ADR-0013, primeira flag real):** catálogo `codigo/contratos/flags/flags.json`, pilha `flags` do CDK (AppConfig), leitura em `@mfp/service-kit/flags` e consulta pública `QRY-GetFeatureFlags`.
- **Serviço de identidade:** `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` (chave `x-mfp-test-key`, teto de 200, e-mail gerado pelo servidor em `e2e.my-family-pal.test`), expurgo diário, gatilhos do Cognito que só aceitam senha para conta de teste e recusam tudo com a capacidade desligada.
- **Infra:** `auth.testAccounts` (dev `true`; prod `false`, e a validação recusa `true`), fluxo `USER_PASSWORD_AUTH` só em dev, segredo da chave gerado pelo CDK, rotas e expurgo só em dev.
- **Clientes:** login por senha no `web-app` (formulário atrás de `QRY-GetFeatureFlags`, nunca em prod), no Android (fiação em `app/src/dev`, Remote Config só em dev) e no iOS (código compilado só na configuração Dev). A sessão por senha renova pela API do Cognito.
- **Documentação de operação:** `07-devops/ambientes` (tabela dev e prod, como ler a chave), `.env.example` (`MFP_E2E_TEST_KEY`), `codigo/e2e-mobile/README.md` (aviso de transição).

## Não verificado ainda (só depois da publicação em dev)

- `USER_PASSWORD_AUTH` com clientes do Cognito que só listam o Google como provedor.
- Formato do perfil do AppConfig lido pelo `parseAppConfigFlags`.
- Parâmetro `auth_password_sign_in_ui_enabled` no Remote Config de `my-family-pal-dev` (ainda não criado).

## Pendente

- Aprovação da rodada de revisão do módulo 01 (itens desta thread) e do ADR-0066.
- Depois do merge e da publicação em dev: lista de jornadas, `codigo/e2e-web` (Playwright), migração dos fluxos Maestro, matriz `cobertura-e2e.json` e `cobertura_e2e.py`, um PR por jornada.
