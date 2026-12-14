---
id: HU-IDF-TESTE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste]
afeta: [app-android, app-ios, web-app, servico-identidade-familia]
atualizado: 2026-12-13
---

# historias-de-usuario — login-de-teste

Tela: `Login` (`05-design/telas/3-aprovado/identidade-e-familia/Login/`), com o formulário de teste abaixo do botão "Continuar com Google". O formulário não tem estado no protótipo (recurso de teste da build de dev). Os textos entre aspas são as chaves `intro.test*` do catálogo de textos, mostradas em pt-BR.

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

### RF-IDF-TESTE-002 — Entrar com e-mail e senha na build de dev

**Como** teste automatizado, **quero** entrar no app com o e-mail e a senha da conta de teste, **para** percorrer o produto de verdade sem passar pela tela de login do Google.

- Origem: pedido do responsável (2026-12-13, "implementar uma auth de email + password atrás de um toggle, e que fique habilitada apenas na build de dev usando o AppConfig e o Firebase para mobile"). Regras: `RN-IDF-TESTE-005` a `-007`. Fluxo: `FL-IDF-TESTE-02`.
- Tela: `Login` (formulário de teste, sem estado no protótipo).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Formulário visível na build de dev com o toggle ligado
  Dado que o app é a build de dev
  E que o toggle de interface está ligado (Remote Config nos apps; GetFeatureFlags no web)
  Quando a pessoa abre a tela de entrada
  Então vê, abaixo de "Continuar com Google", os campos "E-mail" e "Senha" e o botão "Entrar com e-mail"
  E vê o aviso "Só para contas de teste neste ambiente."

Cenário: Entrar com a conta de teste
  Dado que existe uma conta de teste criada pelo pré-voo
  Quando o teste preenche o e-mail e a senha e toca em "Entrar com e-mail"
  Então o app entra com a sessão dessa conta
  E segue o mesmo caminho do login com Google (termos, primeira família ou Início)

Cenário: Sessão igual à do login com Google
  Dado que a conta de teste entrou
  Então as chamadas à API usam um token do mesmo pool, com as mesmas informações de família e papel
  E sair da conta, renovar a sessão e excluir a conta funcionam como para uma conta Google

Cenário: E-mail ou senha incorretos
  Quando o teste toca em "Entrar com e-mail" com a senha errada ou um e-mail que não existe
  Então o app continua na tela de entrada e mostra "E-mail ou senha incorretos."
  E a mensagem não diz qual dos dois está errado

Cenário: Campos vazios
  Dado que o e-mail ou a senha está vazio
  Então o botão "Entrar com e-mail" fica desabilitado

Cenário: Toggle desligado
  Dado que o toggle de interface está desligado ou não pôde ser lido
  Quando a pessoa abre a tela de entrada
  Então vê só "Continuar com Google", como no protótipo

Cenário: Build de prod
  Dado que o app é a build de prod
  Então a tela de entrada nunca mostra o formulário de e-mail e senha, qualquer que seja o valor dos toggles
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Formulário visível na build de dev com o toggle ligado | — | — | — | and, ios, web | — |
| C02 Entrar com a conta de teste | — | web | — | and, ios, web | — |
| C03 Sessão igual à do login com Google | id-fam | — | — | — | — |
| C04 E-mail ou senha incorretos | — | web | — | and, ios, web | — |
| C05 Campos vazios | — | web | — | and, ios, web | — |
| C06 Toggle desligado | — | web | — | — | o E2E roda em dev com o toggle ligado; estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C07 Build de prod | and, ios, web | web | — | — | E2E só roda em dev (ADR-0066); estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |

### RF-IDF-TESTE-003 — Recusa no servidor fora de dev ou com o toggle desligado

**Como** responsável pelo produto, **quero** que o login por senha e a criação de conta por API sejam recusados pelo servidor quando não deveriam existir, **para** que esconder a interface não seja a única proteção.

- Origem: pedido do responsável (2026-12-13, "habilitada apenas na build de dev"); ADR-0066, decisão 3. Regras: `RN-IDF-TESTE-003`, `-004`, `-009`. Fluxo: `FL-IDF-TESTE-01` (E1 e E2).
- Tela: nenhuma.
- Componentes: servico-identidade-familia.

**Critérios de aceite**

```gherkin
Cenário: Prod não tem o caminho
  Dado que o ambiente é prod
  Quando alguém chama CreateTestAccount ou DeleteTestAccount
  Então a rota não existe (404)
  E o pool de prod recusa qualquer tentativa de login por senha

Cenário: Toggle desligado em dev recusa a criação
  Dado que o ambiente é dev e o toggle "auth.password-sign-in.enabled" está desligado
  Quando o teste chama CreateTestAccount com a chave válida
  Então a resposta é 403 com o código "test-accounts-disabled"

Cenário: Toggle desligado em dev recusa o login e a renovação
  Dado que uma conta de teste existe e o toggle foi desligado
  Quando ela tenta entrar com e-mail e senha ou renovar a sessão
  Então o servidor recusa a emissão do token

Cenário: Senha só para contas de teste
  Dado que o toggle está ligado
  Quando o servidor recebe a criação de um usuário com senha fora do domínio de teste, ou um autocadastro
  Então a criação é recusada

Cenário: Conta Google não é afetada
  Dado que o toggle muda de valor
  Então o login com Google e a lista de convidados de dev continuam valendo como antes
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Prod não tem o caminho | infra | id-fam | — | — | — |
| C02 Toggle desligado em dev recusa a criação | — | id-fam | — | — | — |
| C03 Toggle desligado em dev recusa o login e a renovação | id-fam, infra | — | — | — | estado que o ambiente de dev não produz; não automatizado (decisão do responsável, 2026-12-14) |
| C04 Senha só para contas de teste | id-fam, infra | — | — | — | — |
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

