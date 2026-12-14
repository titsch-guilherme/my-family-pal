---
id: HU-IDF-TESTE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-14
---

# historias-de-usuario — login-de-teste

Desde 2026-12-14 (`DEC-350`, ADR-0071), a conta de teste entra pelo login de e-mail e senha do produto ([`autenticacao-email-senha`](../../autenticacao-email-senha/README.md), `RF-IDF-SENHA-003`); esta capacidade fica só com a criação e a limpeza das contas por API, que continuam só em dev.

### RF-IDF-TESTE-001 — Criar conta de teste por API

**Como** teste automatizado, **quero** criar uma conta nova e vazia antes de abrir o app, **para** que cada jornada comece do zero, sem depender de dados deixados por outra execução.

- Origem: pedido do responsável (2026-12-13, "para o create account, faça isso apenas por API tambem atrás do toggle e que o Maestro use isso como pre-flight"). Regras: `RN-IDF-TESTE-001` a `-004`, `-008`. Fluxo: `FL-IDF-TESTE-01`.
- Tela: nenhuma (só API).
- Componentes: servico-identidade-familia.

**Critérios de aceite**

```gherkin
Cenário: Conta criada pelo pré-voo
  Dado que o ambiente é dev e o toggle "auth.password-sign-in.enabled" está ligado
  E que a chamada traz a chave de teste válida
  Quando o teste chama CreateTestAccount com uma senha e um nome de exibição
  Então a resposta traz o e-mail gerado pelo servidor, no domínio "e2e.my-family-pal.test"
  E a conta já pode entrar com esse e-mail e essa senha, sem confirmar e-mail

Cenário: Conta nasce vazia
  Dado que uma conta de teste acabou de ser criada
  Quando ela entra no app pela primeira vez
  Então o app mostra os Termos de Uso para aceitar
  E, depois do aceite, a tela de criar a primeira família

Cenário: Chave ausente ou errada
  Quando alguém chama CreateTestAccount sem a chave de teste ou com uma chave errada
  Então a resposta é 401
  E nenhuma conta é criada

Cenário: Quem chama não escolhe o e-mail
  Quando o teste envia um e-mail no pedido
  Então o pedido é recusado como inválido
  E nenhuma conta é criada

Cenário: Senha fraca
  Quando o teste envia uma senha com menos de 12 caracteres
  Então o pedido é recusado como inválido

Cenário: Teto de contas de teste
  Dado que já existem 200 contas de teste no ambiente
  Quando o teste chama CreateTestAccount
  Então a resposta é 429
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conta criada pelo pré-voo | id-fam, infra | id-fam | — | — |
| C02 Conta nasce vazia | id-fam | — | — | — |
| C03 Chave ausente ou errada | — | id-fam | — | — |
| C04 Quem chama não escolhe o e-mail | — | id-fam | — | — |
| C05 Senha fraca | id-fam | id-fam | — | — |
| C06 Teto de contas de teste | id-fam | id-fam | — | — |

### RF-IDF-TESTE-002 — Conta de teste entra pelo login de e-mail e senha do produto

**Como** teste automatizado, **quero** entrar no app com o e-mail e a senha da conta de teste pelo mesmo formulário que as pessoas usam, **para** que o E2E percorra o login de verdade sem passar pela tela do Google.

- Origem: pedido do responsável (2026-12-13, "implementar uma auth de email + password atrás de um toggle"); revisto em 2026-12-14 (`DEC-350`): o formulário de teste vira o login do produto (`RF-IDF-SENHA-003`). Regras: `RN-IDF-TESTE-005` a `-007`. Fluxo: `FL-IDF-TESTE-02`.
- Tela: `Login` (com o toggle ligado, `RF-IDF-SENHA-003`).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Mesmo formulário do produto
  Dado que o ambiente é dev e os toggles estão ligados
  Quando o teste abre a tela de entrada
  Então vê o login por e-mail e senha de RF-IDF-SENHA-003
  E não há formulário nem aviso exclusivos de conta de teste

Cenário: Entrar com a conta de teste
  Dado que existe uma conta de teste criada pelo pré-voo
  Quando o teste preenche o e-mail e a senha e toca em "Entrar com e-mail"
  Então o app entra com a sessão dessa conta, sem pedir código de confirmação
  E segue o mesmo caminho de qualquer conta (termos, primeira família ou Início)

Cenário: Sessão igual à de qualquer conta
  Dado que a conta de teste entrou
  Então as chamadas à API usam um token do mesmo pool, com as mesmas informações de família e papel
  E sair da conta, renovar a sessão e excluir a conta funcionam como para qualquer conta
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Mesmo formulário do produto | — | — | — | and, ios, web | os estados da tela são cobertos por RF-IDF-SENHA-003 |
| C02 Entrar com a conta de teste | — | — | — | and, ios, web | — |
| C03 Sessão igual à de qualquer conta | id-fam | id-fam | — | — | — |

### RF-IDF-TESTE-003 — Contas de teste só em dev e só com o toggle ligado

**Como** responsável pelo produto, **quero** que a criação e a limpeza de contas de teste por API sejam recusadas pelo servidor quando não deveriam existir, **para** que nenhuma conta escape da verificação de e-mail fora do ambiente de teste.

- Origem: pedido do responsável (2026-12-13, "habilitada apenas na build de dev"); ADR-0066, decisão 3; revisto em 2026-12-14 (`DEC-350`, ADR-0071): o login por senha passa a existir em prod atrás do toggle; só a API de contas de teste continua restrita a dev. Regras: `RN-IDF-TESTE-003`, `-004`, `-009`. Fluxo: `FL-IDF-TESTE-01` (E1 e E2).
- Tela: nenhuma.
- Componentes: servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Prod não tem a API de contas de teste
  Dado que o ambiente é prod
  Quando alguém chama CreateTestAccount ou DeleteTestAccount
  Então a rota não existe (404)
  E nenhum usuário do domínio "e2e.my-family-pal.test" pode existir no pool de prod

Cenário: Toggle desligado em dev recusa a criação
  Dado que o ambiente é dev e o toggle "auth.password-sign-in.enabled" está desligado
  Quando o teste chama CreateTestAccount com a chave válida
  Então a resposta é 403 com o código "test-accounts-disabled"

Cenário: Toggle desligado em dev recusa o login e a renovação
  Dado que uma conta de teste existe e o toggle foi desligado
  Quando ela tenta entrar com e-mail e senha ou renovar a sessão
  Então o servidor recusa a emissão do token

Cenário: Domínio de teste só pela API
  Quando alguém tenta criar pela tela de cadastro uma conta no domínio "e2e.my-family-pal.test"
  Então a criação é recusada

Cenário: Conta Google não é afetada
  Dado que o toggle muda de valor
  Então o login com Google e a lista de convidados de dev continuam valendo como antes
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Prod não tem a API de contas de teste | infra | id-fam | — | — | — |
| C02 Toggle desligado em dev recusa a criação | — | id-fam | — | — | — |
| C03 Toggle desligado em dev recusa o login e a renovação | id-fam, infra | and, ios, web | — | — | — |
| C04 Domínio de teste só pela API | id-fam, infra | — | — | — | — |
| C05 Conta Google não é afetada | infra | — | — | — | login com Google fora do E2E; os apps não mudam neste RF |

### RF-IDF-TESTE-004 — Apagar contas de teste

**Como** responsável pelo ambiente de dev, **quero** que as contas de teste e os dados que elas criaram sejam apagados, **para** que dev não acumule famílias de teste.

- Origem: derivado (limpeza do ambiente); ADR-0066, decisão 4. Regras: `RN-IDF-TESTE-010`, `-011`. Fluxo: `FL-IDF-TESTE-03`.
- Tela: nenhuma.
- Componentes: servico-identidade-familia.

**Critérios de aceite**

```gherkin
Cenário: Teste apaga a conta que criou
  Dado que o teste criou uma conta de teste
  Quando ele chama DeleteTestAccount com o e-mail dela e a chave válida
  Então a conta sai da família (a família é apagada se ela era a única adulta), os dados dela são apagados e o usuário deixa de existir no pool
  E o mesmo e-mail e senha não entram mais

Cenário: Apagar duas vezes
  Quando o teste chama DeleteTestAccount para uma conta que já foi apagada
  Então a resposta é de sucesso (idempotente)

Cenário: Só contas de teste
  Quando alguém chama DeleteTestAccount com um e-mail fora do domínio de teste
  Então o pedido é recusado como inválido
  E nenhuma conta é tocada

Cenário: Expurgo diário
  Dado que uma conta de teste foi criada há mais de 24 horas e não foi apagada
  Quando a rotina de expurgo roda
  Então a conta e os dados dela são apagados
  E contas Google e contas de teste mais novas não são tocadas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Teste apaga a conta que criou | id-fam | id-fam | — | — |
| C02 Apagar duas vezes | — | id-fam | — | — |
| C03 Só contas de teste | — | id-fam | — | — |
| C04 Expurgo diário | id-fam, infra | — | — | — |

