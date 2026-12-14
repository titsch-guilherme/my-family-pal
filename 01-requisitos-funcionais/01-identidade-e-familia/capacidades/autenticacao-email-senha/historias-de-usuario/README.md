---
id: HU-IDF-SENHA
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
atualizado: 2026-12-14
---

# historias-de-usuario — autenticacao-email-senha

Telas: `Login` (muda com o toggle ligado) e telas novas ainda **sem protótipo** (criar conta, código de confirmação, esqueci a senha, nova senha, trocar senha). Os textos entre aspas são sugestões em pt-BR; os definitivos entram no catálogo de textos com os protótipos. Em todos os RFs abaixo, "toggle ligado" quer dizer as duas condições de `RN-IDF-SENHA-011`.

### RF-IDF-SENHA-001 — Criar conta com e-mail e senha

**Como** visitante que não quer usar a conta Google, **quero** criar uma conta com meu e-mail e uma senha, **para** usar o app sem depender de outro provedor.

- Origem: pedido do responsável (2026-12-14, `DEC-350`); `BL-IDF-AUTH-01`; PQ-059. Regras: `RN-IDF-SENHA-002` a `-005`, `-009`, `-010`, `-012`. Fluxo: `FL-IDF-SENHA-01`.
- Telas: `Login` (link "Criar conta com e-mail"), "Criar conta" (nova).
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Entrada para criar conta
  Dado que o toggle está ligado
  Quando o visitante abre a tela de entrada
  Então vê "Continuar com Google", os campos "E-mail" e "Senha", o botão "Entrar com e-mail" e o link "Criar conta com e-mail"

Cenário: Criar conta
  Dado que o visitante está em "Criar conta"
  Quando ele informa nome, e-mail e uma senha válida, marca o aceite dos Termos de Uso e da Política de Privacidade e toca em "Criar conta"
  Então a conta é criada sem e-mail confirmado
  E o app envia um código de confirmação para o e-mail informado
  E mostra a tela do código (RF-IDF-SENHA-002)

Cenário: Só nome e e-mail
  Quando o visitante cria a conta
  Então o app pede apenas nome, e-mail e senha
  E não pede telefone, data de nascimento, foto nem outro dado

Cenário: E-mail já cadastrado
  Dado que já existe conta confirmada com o e-mail "ana@exemplo.com"
  Quando o visitante tenta criar outra conta com esse e-mail
  Então o app mostra a tela do código, como se a conta tivesse sido criada
  E envia a esse e-mail um aviso de que já existe conta e como entrar ou recuperar a senha
  E nenhuma segunda conta é criada

Cenário: E-mail que já entra com Google
  Dado que "ana@exemplo.com" já entra no app só com Google
  Quando o visitante tenta criar conta com senha com esse e-mail
  Então segue o mesmo caminho de "E-mail já cadastrado"
  E o aviso por e-mail diz para usar "Continuar com Google"

Cenário: Termos não aceitos
  Dado que o aceite dos termos não está marcado
  Então o botão "Criar conta" fica desabilitado

Cenário: Senha fora das regras
  Quando o visitante informa uma senha que não segue RF-IDF-SENHA-005
  Então o app mostra, junto do campo, o que falta
  E não cria a conta

Cenário: E-mail em formato inválido
  Quando o visitante informa um e-mail sem formato válido
  Então o app mostra "Informe um e-mail válido." junto do campo
  E não cria a conta

Cenário: Ambiente de dev só para convidados
  Dado que o ambiente é dev
  Quando alguém tenta criar conta com um e-mail fora da lista de convidados de dev
  Então a criação é recusada com "Este ambiente é só para convidados."

Cenário: Domínio de teste reservado
  Quando alguém tenta criar conta pela tela com um e-mail do domínio "e2e.my-family-pal.test"
  Então a criação é recusada como e-mail inválido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Entrada para criar conta | — | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Criar conta | id-fam | and, ios, web | and, ios, web | — | o E2E não lê caixa de e-mail; a conta de teste nasce confirmada pela API (ADR-0071) |
| C03 Só nome e e-mail | — | — | and, ios, web | — | — |
| C04 E-mail já cadastrado | id-fam, infra | and, ios, web | — | — | — |
| C05 E-mail que já entra com Google | id-fam, infra | — | — | — | — |
| C06 Termos não aceitos | — | and, ios, web | and, ios, web | — | — |
| C07 Senha fora das regras | id-fam | and, ios, web | and, ios, web | — | — |
| C08 E-mail em formato inválido | — | and, ios, web | and, ios, web | — | — |
| C09 Ambiente de dev só para convidados | id-fam, infra | — | — | — | — |
| C10 Domínio de teste reservado | id-fam, infra | — | — | — | — |

### RF-IDF-SENHA-002 — Confirmar o e-mail com código

**Como** pessoa que acabou de criar a conta, **quero** confirmar meu e-mail com um código, **para** provar que o e-mail é meu e poder entrar.

- Origem: pedido do responsável (2026-12-14). Regras: `RN-IDF-SENHA-005`, `-006`, `-012`. Fluxo: `FL-IDF-SENHA-01`, `FL-IDF-SENHA-02` (A1).
- Tela: "Código de confirmação" (nova).
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Confirmar com o código
  Dado que a pessoa criou a conta e recebeu o código de 6 dígitos no e-mail
  Quando ela informa o código na tela de confirmação
  Então o e-mail fica confirmado
  E o app entra com a sessão da conta, sem pedir a senha de novo
  E segue o destino de RF-IDF-AUTH-005 (primeira família ou aceite do convite que a trouxe)

Cenário: Código errado
  Quando a pessoa informa um código errado
  Então o app mostra "Código incorreto. Confira o e-mail e tente de novo."

Cenário: Código vencido
  Dado que o código foi enviado há mais de 24 horas
  Quando a pessoa informa esse código
  Então o app mostra "Este código venceu. Peça um novo."

Cenário: Reenviar o código
  Quando a pessoa toca em "Reenviar código"
  Então um novo código é enviado e o anterior deixa de valer
  E o botão fica indisponível por 60 segundos

Cenário: Conta não confirmada tenta entrar
  Dado que a conta foi criada e o e-mail não foi confirmado
  Quando a pessoa entra com e-mail e senha corretos
  Então o app envia um novo código e mostra a tela de confirmação

Cenário: Conta nunca confirmada
  Dado que uma conta não teve o e-mail confirmado em 7 dias
  Então ela é apagada
  E o e-mail fica livre para um novo cadastro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Confirmar com o código | id-fam | and, ios, web | and, ios, web | — | o E2E não lê caixa de e-mail (ADR-0071) |
| C02 Código errado | — | and, ios, web | and, ios, web | — | — |
| C03 Código vencido | — | and, ios, web | — | — | — |
| C04 Reenviar o código | — | and, ios, web | and, ios, web | — | — |
| C05 Conta não confirmada tenta entrar | — | and, ios, web | — | — | — |
| C06 Conta nunca confirmada | id-fam, infra | — | — | — | — |

### RF-IDF-SENHA-003 — Entrar com e-mail e senha

**Como** pessoa com conta de e-mail e senha, **quero** entrar com meu e-mail e minha senha, **para** usar o app em qualquer aparelho ou no web-app.

- Origem: pedido do responsável (2026-12-14). Substitui o formulário de teste de `RF-IDF-TESTE-002`: contas de teste entram por este mesmo formulário. Regras: `RN-IDF-SENHA-007`, `-008`, `-011`. Fluxo: `FL-IDF-SENHA-02`.
- Tela: `Login` (com o toggle ligado).
- Componentes: app-android, app-ios, web-app, servico-identidade-familia.

**Critérios de aceite**

```gherkin
Cenário: Entrar
  Dado que existe conta confirmada com e-mail e senha
  Quando a pessoa preenche "E-mail" e "Senha" e toca em "Entrar com e-mail"
  Então o app entra com a sessão dessa conta
  E segue o destino de RF-IDF-AUTH-005 (termos, primeira família ou Início)

Cenário: Sessão igual à do login com Google
  Dado que a pessoa entrou com e-mail e senha
  Então as chamadas à API usam um token do mesmo pool, com as mesmas informações de família e papel
  E a sessão se mantém entre aberturas, sai e é excluída como em RF-IDF-AUTH-006, -008 e -010

Cenário: E-mail ou senha incorretos
  Quando a pessoa toca em "Entrar com e-mail" com a senha errada ou um e-mail que não tem conta
  Então o app continua na tela de entrada e mostra "E-mail ou senha incorretos."
  E a mensagem não diz qual dos dois está errado

Cenário: Campos vazios
  Dado que o e-mail ou a senha está vazio
  Então o botão "Entrar com e-mail" fica desabilitado

Cenário: Mostrar a senha
  Quando a pessoa toca no ícone de olho do campo "Senha"
  Então a senha fica visível até ela tocar de novo

Cenário: Gerenciador de senhas
  Então os campos "E-mail" e "Senha" se identificam para o preenchimento automático do sistema (Android, iOS e navegador)
  E, em "Criar conta" e "Trocar senha", o campo da nova senha aceita a senha sugerida pelo sistema

Cenário: Entrar a partir do convite
  Dado que a pessoa abriu um link de convite e não tem sessão
  Quando ela entra com e-mail e senha na tela de aceite
  Então o convite segue como em RF-IDF-CONVITE-* depois do login com Google

Cenário: Falha de rede
  Quando o login falha por rede ou pelo provedor
  Então o app mostra a mensagem de RF-IDF-AUTH-007 e mantém o e-mail preenchido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Entrar | — | and, ios, web | — | and, ios, web | — |
| C02 Sessão igual à do login com Google | id-fam | id-fam | — | and, ios, web | — |
| C03 E-mail ou senha incorretos | — | and, ios, web | and, ios, web | and, ios, web | — |
| C04 Campos vazios | — | and, ios, web | and, ios, web | and, ios, web | — |
| C05 Mostrar a senha | — | and, ios, web | and, ios, web | — | — |
| C06 Gerenciador de senhas | and, ios, web | — | — | — | — |
| C07 Entrar a partir do convite | — | and, ios, web | — | and, ios, web | — |
| C08 Falha de rede | — | and, ios, web | — | — | — |

### RF-IDF-SENHA-004 — Esqueci minha senha

**Como** pessoa que esqueceu a senha, **quero** definir uma nova senha com um código enviado ao meu e-mail, **para** voltar a entrar sem pedir ajuda.

- Origem: pedido do responsável (2026-12-14). Regras: `RN-IDF-SENHA-004`, `-006`, `-007`, `-013`. Fluxo: `FL-IDF-SENHA-03`.
- Telas: `Login` (link "Esqueci minha senha"), "Esqueci a senha" e "Nova senha" (novas).
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Pedir o código
  Dado que a pessoa está em "Esqueci a senha"
  Quando ela informa o e-mail e toca em "Enviar código"
  Então o app mostra "Se houver uma conta com este e-mail, enviamos um código." e a tela "Nova senha"

Cenário: Resposta igual exista ou não a conta
  Quando a pessoa informa um e-mail sem conta, ou de uma conta que entra só com Google
  Então o app mostra a mesma mensagem e a mesma tela
  E nenhum código é enviado para e-mail sem conta de senha

Cenário: Definir a nova senha
  Dado que a pessoa recebeu o código
  Quando ela informa o código e uma nova senha válida
  Então a senha é trocada
  E todas as sessões abertas da conta, em outros aparelhos e no web-app, são encerradas
  E o app entra com a nova senha

Cenário: Código errado ou vencido
  Quando a pessoa informa um código errado ou enviado há mais de 1 hora
  Então o app mostra a mensagem de código incorreto ou vencido de RF-IDF-SENHA-002
  E a senha não muda

Cenário: Conta bloqueada por tentativas
  Dado que a conta está bloqueada por tentativas (RF-IDF-SENHA-006)
  Quando a pessoa conclui "Esqueci a senha"
  Então a nova senha já entra, sem esperar o fim do bloqueio

Cenário: Conta ainda não confirmada
  Dado que a conta não teve o e-mail confirmado
  Quando a pessoa conclui "Esqueci a senha" com o código recebido
  Então o e-mail também fica confirmado
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Pedir o código | — | and, ios, web | and, ios, web | — | o E2E não lê caixa de e-mail (ADR-0071) |
| C02 Resposta igual exista ou não a conta | id-fam, infra | and, ios, web | — | — | — |
| C03 Definir a nova senha | id-fam | and, ios, web | and, ios, web | — | — |
| C04 Código errado ou vencido | — | and, ios, web | and, ios, web | — | — |
| C05 Conta bloqueada por tentativas | infra | — | — | — | comportamento do Cognito, conferido em dev |
| C06 Conta ainda não confirmada | infra | — | — | — | comportamento do Cognito, conferido em dev |

### RF-IDF-SENHA-005 — Regras de senha

**Como** responsável pelo produto, **quero** regras de senha simples e fortes, **para** proteger as contas sem irritar quem cria a senha.

- Origem: pedido do responsável (2026-12-14). Regras: `RN-IDF-SENHA-004`. RNF: `RNF-SEG-020`.
- Telas: "Criar conta", "Nova senha", "Trocar senha".
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Tamanho
  Quando a pessoa define uma senha com menos de 10 caracteres ou mais de 64
  Então a senha é recusada com "Use de 10 a 64 caracteres."

Cenário: Sem regra de composição
  Quando a pessoa define uma senha de 10 a 64 caracteres só com letras minúsculas, espaços ou emoji
  Então a senha é aceita

Cenário: Senha igual ao e-mail
  Quando a pessoa define como senha o próprio e-mail, ou a parte antes do "@"
  Então a senha é recusada com "Escolha uma senha diferente do seu e-mail."

Cenário: Senha comum
  Quando a pessoa define uma senha da lista de senhas mais comuns
  Então a senha é recusada com "Essa senha é muito comum. Escolha outra."

Cenário: Indicação ao digitar
  Enquanto a pessoa digita a nova senha
  Então o app mostra se o tamanho já está certo, sem medidor de força

Cenário: Servidor confere as mesmas regras
  Quando um cliente envia ao servidor uma senha que viola uma das regras
  Então o servidor recusa, mesmo que o app não tenha conferido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tamanho | id-fam, and, ios, web | — | and, ios, web | — |
| C02 Sem regra de composição | id-fam, and, ios, web | — | — | — |
| C03 Senha igual ao e-mail | id-fam, and, ios, web | — | — | — |
| C04 Senha comum | id-fam | and, ios, web | — | — |
| C05 Indicação ao digitar | — | and, ios, web | and, ios, web | — |
| C06 Servidor confere as mesmas regras | id-fam, infra | id-fam | — | — |

### RF-IDF-SENHA-006 — Bloqueio por tentativas

**Como** responsável pelo produto, **quero** que tentativas seguidas de senha errada bloqueiem a conta por um tempo, **para** dificultar quem tenta adivinhar senhas.

- Origem: pedido do responsável (2026-12-14). Regras: `RN-IDF-SENHA-008`, `-012`. RNF: `RNF-SEG-020`.
- Tela: `Login`.
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Bloqueio temporário
  Dado que houve 5 tentativas seguidas com a senha errada para a mesma conta
  Quando a pessoa tenta de novo, mesmo com a senha certa
  Então o login é recusado com "Muitas tentativas. Espere alguns minutos e tente de novo, ou use \"Esqueci minha senha\"."
  E cada nova falha durante o bloqueio aumenta a espera, até no máximo 15 minutos

Cenário: Fim do bloqueio
  Dado que a espera terminou
  Quando a pessoa entra com a senha certa
  Então o login funciona e a contagem de falhas volta a zero

Cenário: Bloqueio não revela a conta
  Quando alguém erra 5 vezes com um e-mail que não tem conta
  Então a mensagem é a mesma de uma conta que existe

Cenário: Google não é afetado
  Dado que a conta está bloqueada por tentativas de senha
  Quando a mesma pessoa entra com "Continuar com Google" numa conta ligada (RF-IDF-SENHA-008)
  Então o login com Google funciona

Cenário: Limite de envio de códigos
  Quando alguém pede mais de 5 códigos (confirmação ou senha) para o mesmo e-mail em 1 hora
  Então os pedidos seguintes são recusados com "Muitas tentativas. Espere alguns minutos e tente de novo."
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Bloqueio temporário | infra | and, ios, web | and, ios, web | — | regra do Cognito (ADR-0071); o app só traduz o erro |
| C02 Fim do bloqueio | infra | — | — | — | comportamento do Cognito, conferido em dev |
| C03 Bloqueio não revela a conta | infra | — | — | — | — |
| C04 Google não é afetado | infra | — | — | — | — |
| C05 Limite de envio de códigos | id-fam, infra | and, ios, web | — | — | — |

### RF-IDF-SENHA-007 — Trocar a senha no perfil

**Como** pessoa com conta de e-mail e senha, **quero** trocar a minha senha pelo perfil, **para** substituí-la quando eu quiser.

- Origem: derivado (conta com senha precisa poder trocá-la sem passar por "Esqueci a senha"). Regras: `RN-IDF-SENHA-004`, `-013`, `-014`. Fluxo: `FL-IDF-SENHA-04`.
- Telas: perfil do próprio usuário (item "Trocar senha") e "Trocar senha" (nova).
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Item no perfil
  Dado que a conta tem senha
  Quando a pessoa abre o próprio perfil
  Então vê "Trocar senha", junto de "Sair da conta" e "Excluir conta"

Cenário: Conta só com Google
  Dado que a conta entra só com Google
  Então o item "Trocar senha" não aparece

Cenário: Trocar
  Quando a pessoa informa a senha atual e uma nova senha válida e toca em "Salvar"
  Então a senha é trocada
  E as sessões abertas em outros aparelhos e no web-app são encerradas
  E a sessão deste aparelho continua

Cenário: Senha atual errada
  Quando a senha atual está errada
  Então o app mostra "Senha atual incorreta."
  E as falhas contam para o bloqueio de RF-IDF-SENHA-006
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Item no perfil | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Conta só com Google | — | and, ios, web | — | — |
| C03 Trocar | id-fam, infra | and, ios, web | and, ios, web | and, ios, web |
| C04 Senha atual errada | id-fam | and, ios, web | and, ios, web | and, ios, web |

### RF-IDF-SENHA-008 — Mesmo e-mail com Google e com senha

**Como** pessoa que criou a conta com e-mail e senha, **quero** poder entrar depois com o Google do mesmo e-mail e cair na mesma conta, **para** não acabar com duas contas e duas famílias.

- Origem: derivado; `BL-IDF-AUTH-02` (vincular conta Google a usuário existente). Regras: `RN-IDF-SENHA-009`, `-010`. Fluxo: `FL-IDF-SENHA-05`.
- Tela: nenhuma nova.
- Componentes: servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Senha primeiro, Google depois
  Dado que "ana@exemplo.com" tem conta de senha com o e-mail confirmado
  Quando ela toca em "Continuar com Google" com a conta Google "ana@exemplo.com"
  Então ela entra na mesma conta, com a mesma família e os mesmos dados
  E, dali em diante, entra pelos dois meios

Cenário: Cadastro não confirmado não captura o e-mail
  Dado que alguém criou conta de senha com "ana@exemplo.com" e não confirmou o e-mail
  Quando a dona da conta Google "ana@exemplo.com" entra com Google
  Então ela entra numa conta só dela, com o Google
  E o cadastro não confirmado é apagado

Cenário: Google primeiro, senha depois
  Dado que "ana@exemplo.com" entra só com Google
  Quando alguém tenta criar conta de senha com esse e-mail
  Então nenhuma conta nova é criada (RF-IDF-SENHA-001, "E-mail que já entra com Google")
  E criar senha para a conta Google fica no backlog (BL-IDF-AUTH-03)

Cenário: Excluir a conta ligada
  Dado que a conta entra pelos dois meios
  Quando a pessoa exclui a conta (RF-IDF-AUTH-010)
  Então os dois meios de entrada deixam de funcionar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Senha primeiro, Google depois | id-fam, infra | id-fam | — | — | tela do Google fora do E2E (ADR-0066) |
| C02 Cadastro não confirmado não captura o e-mail | id-fam, infra | — | — | — | — |
| C03 Google primeiro, senha depois | id-fam, infra | — | — | — | — |
| C04 Excluir a conta ligada | id-fam | id-fam | — | — | — |

### RF-IDF-SENHA-009 — Toggle no servidor e na interface, em dev e prod

**Como** responsável pelo produto, **quero** ligar e desligar o login por e-mail e senha sem publicar versão nova, em cada ambiente, **para** liberar o recurso quando ele estiver pronto e poder recuar.

- Origem: pedido do responsável (2026-12-14, "ainda atrás de um toggle"). Regras: `RN-IDF-SENHA-011`, `-015`. RNF: `RNF-SEG-019`.
- Tela: `Login`.
- Componentes: app-android, app-ios, web-app, servico-identidade-familia, infra.

**Critérios de aceite**

```gherkin
Cenário: Toggle desligado
  Dado que o toggle de servidor ou o de interface está desligado, ou não pôde ser lido
  Quando a pessoa abre a tela de entrada
  Então vê só "Continuar com Google", como no protótipo aprovado de hoje

Cenário: Servidor recusa com o toggle desligado
  Dado que "auth.password-sign-in.enabled" está desligado no ambiente
  Quando um cliente tenta criar conta, entrar com senha, renovar a sessão de uma conta que só tem senha ou pedir código
  Então o servidor recusa

Cenário: Mesma build em dev e prod
  Dado que o app é a build de prod
  Quando os dois toggles de prod estão ligados
  Então a tela de entrada mostra o login por e-mail e senha, como em dev

Cenário: Prod começa desligado
  Dado que o recurso acabou de chegar em prod
  Então os dois toggles de prod estão desligados
  E só são ligados com o ok do responsável

Cenário: Conta Google não é afetada
  Quando qualquer toggle muda de valor
  Então o login com Google continua igual, inclusive para contas ligadas aos dois meios
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Toggle desligado | — | and, ios, web | and, ios, web | — | o E2E roda em dev com os toggles ligados |
| C02 Servidor recusa com o toggle desligado | id-fam, infra | id-fam | — | — | — |
| C03 Mesma build em dev e prod | and, ios, web | — | — | — | — |
| C04 Prod começa desligado | infra | — | — | — | — |
| C05 Conta Google não é afetada | id-fam, infra | — | — | — | — |
