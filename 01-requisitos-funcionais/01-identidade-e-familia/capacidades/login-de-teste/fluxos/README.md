---
id: FL-IDF-TESTE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-14
---

# fluxos — login-de-teste

### FL-IDF-TESTE-01 — Pré-voo: criar a conta de teste

- Ator principal: teste automatizado (Maestro ou Playwright).
- Requisitos: RF-IDF-TESTE-001, -003.
- Pré-condições: ambiente de dev; toggle `auth.password-sign-in.enabled` ligado; chave de teste no ambiente de quem executa (`MFP_E2E_TEST_KEY`).

**Caminho feliz**
1. O teste sorteia uma senha para esta execução.
2. O teste chama `CreateTestAccount` com a senha, o nome de exibição e a chave.
3. O servidor confere a chave, o toggle e o teto, gera o e-mail, cria o usuário já confirmado e devolve o e-mail.
4. O teste guarda e-mail e senha só na memória da execução.

**Erros**
- E1 — no passo 3, toggle desligado: 403 `test-accounts-disabled`; o teste para e avisa que o toggle está desligado.
- E2 — no passo 3, chave ausente ou errada: 401; o teste para e avisa que falta `MFP_E2E_TEST_KEY`.
- E3 — no passo 3, teto atingido: 429; o teste para e pede o expurgo.

### FL-IDF-TESTE-02 — Entrar com e-mail e senha

- Ator principal: teste automatizado.
- Requisitos: RF-IDF-TESTE-002.
- Pré-condições: FL-IDF-TESTE-01 concluído; build de dev instalada (apps) ou web-app de dev aberto; toggle de interface ligado.

**Caminho feliz**
1. O teste abre o app sem sessão e espera a tela de entrada com o login por e-mail e senha do produto (`FL-IDF-SENHA-02`).
2. Preenche "E-mail" e "Senha" e toca em "Entrar com e-mail".
3. O app obtém os tokens no Cognito e guarda a sessão como no login com Google.
4. O app segue para os Termos de Uso (conta vazia), como em `FL-IDF-AUTH-*`, sem pedir código de confirmação (a conta de teste nasce confirmada).

**Erros**
- E1 — no passo 2, credenciais recusadas: o app fica na tela de entrada com "E-mail ou senha incorretos.".
- E2 — no passo 1, o login por e-mail e senha não aparece em 20 s: o teste falha dizendo que um dos toggles está desligado ou não foi lido.

### FL-IDF-TESTE-03 — Limpeza

- Ator principal: teste automatizado; rotina de expurgo.
- Requisitos: RF-IDF-TESTE-004.

**Caminho feliz**
1. Ao fim da jornada, com sucesso ou falha, o teste chama `DeleteTestAccount` para cada conta que criou.
2. O servidor apaga os dados da conta e o usuário no pool.

**Caminhos alternativos**
- A1 — a jornada termina em "Excluir conta" pela interface (`RF-IDF-AUTH-008`): os dados já foram apagados; `DeleteTestAccount` remove o usuário do pool.
- A2 — o teste foi interrompido antes do passo 1: a rotina diária apaga a conta depois de 24 h.
