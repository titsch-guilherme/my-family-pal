# e2e-web — jornadas ponta a ponta do web-app com Playwright

Testes E2E **caixa preta** do web-app contra o ambiente de dev real ([ADR-0066](../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md)): navegador de verdade, `https://dev.my-family-pal.com/app/`, API e Cognito de dev. Nada é simulado nem interceptado. O par desta pasta no mobile é [`codigo/e2e-mobile`](../e2e-mobile/README.md) (Maestro). Regras: [estratégia de testes §2.7](../../06-qualidade/estrategia-de-testes/README.md).

## Estrutura

```
e2e-web/
├── playwright.config.mjs                    # um worker, sem servidor local: o alvo é o ambiente publicado
├── journeys/<NN-modulo>/NN-<jornada>.spec.mjs   # uma jornada longa por arquivo; o título cita os RFs que percorre
├── support/
│   ├── env.mjs                              # MFP_E2E_BASE_URL e MFP_E2E_TEST_KEY (ambiente ou .env da raiz); recusa prod
│   ├── test-accounts.mjs                    # pré-voo (CMD-CreateTestAccount) e limpeza (CMD-DeleteTestAccount)
│   ├── test-operators.mjs                   # pré-voo e limpeza do backoffice (CMD-CreateTestOperator, CMD-DeleteTestOperator)
│   ├── totp.mjs                             # código do aplicativo autenticador, a partir do segredo que a tela de login mostra
│   ├── admin-journey.mjs                    # fixtures `env` e `operators` do painel e o aparelho com passkey
│   ├── managed-login.mjs                    # as telas de login do Cognito, percorridas como uma pessoa
│   ├── mcp-client.mjs                       # um cliente MCP de verdade, com o SDK oficial e o login no navegador
│   └── journey.mjs                          # fixtures `env` e `accounts`, abrir a entrada, entrar com conta de teste
├── scripts/check-black-box.mjs              # falha se uma jornada usar interceptação, mock, credencial fixa ou alvo local
└── tests/                                   # testes de unidade do apoio (sem rede)
```

## Regras

- **Apresentação dos módulos:** todo navegador limpo a mostra sobre o Início. `signInWithPassword` já deixa a jornada tocar em "Pular" quando ela aparece, como uma pessoa faria (ADR-0091, item 7). A jornada do módulo 09 entra com `{ keepTour: true }`.
- **Conta vazia:** toda jornada cria as contas pelo fixture `accounts` (`await accounts.create('Lia Teste')`) e parte delas. O fixture apaga as contas no fim, com a jornada passando ou falhando. A senha é sorteada a cada execução.
- **Uma iteração, o máximo de cenários:** a jornada encadeia os cenários com `test.step`, na ordem em que uma pessoa os viveria, sem voltar ao começo entre eles. Cenário novo entra numa jornada que já passa pela tela.
- **Caixa preta:** sem `page.route`, sem cabeçalho de identidade forjado, sem script injetado na página. Chamada direta à API só para o pré-voo, a limpeza e os cenários que são da própria API pública de conta de teste.
- **Seletores:** papel e nome acessível, com os textos do catálogo em pt-BR.
- **Cobertura:** cada cenário percorrido é marcado na matriz `06-qualidade/auditorias-de-desenvolvimento/<modulo>/cobertura-e2e.json`; o que não dá para cobrir leva um motivo da lista fechada (`cobertura_e2e.py verificar`).
- **Backoffice:** as jornadas do painel usam `MFP_E2E_ADMIN_URL` (dev por padrão). O operador de teste entra como um convidado: troca a senha provisória e cadastra a passkey e o autenticador na própria jornada. A passkey fica num autenticador virtual do Chromium; o site não muda.
- **Sem segredo no repositório:** `MFP_E2E_TEST_KEY` vem do ambiente ou do `.env` da raiz.
- A sessão do web-app sobrevive a recarga, aba nova e endereço aberto direto (cookie `HttpOnly` do token handler, PQ-062, DEC-300). Um contexto novo do navegador (`browser.newContext()`) começa sem sessão.

## Rodar

```bash
cd codigo
pnpm install
pnpm --filter @mfp/e2e-web exec playwright install chromium   # uma vez por máquina
pnpm --filter @mfp/e2e-web e2e                                # todas as jornadas, contra dev
pnpm --filter @mfp/e2e-web e2e journeys/01-identidade-e-familia
pnpm --filter @mfp/e2e-web e2e journeys/00-compartilhado          # navegação principal, dados e conexão; teclado e folhas no celular
pnpm --filter @mfp/e2e-web lint                               # verificação de caixa preta
pnpm --filter @mfp/e2e-web test                               # testes de unidade do apoio
```

`pnpm -r test` e `pnpm -r lint` da raiz rodam só os testes de unidade e a verificação de caixa preta: as jornadas contra dev só rodam com o script `e2e`. Pré-requisito em dev: toggle `auth.password-sign-in.enabled` ligado no AppConfig. Capturas, vídeos de falha e o JUnit ficam em `test-results/` (ignorado pelo git) ou em `MFP_E2E_OUTPUT_DIR` e `MFP_E2E_JUNIT`.
