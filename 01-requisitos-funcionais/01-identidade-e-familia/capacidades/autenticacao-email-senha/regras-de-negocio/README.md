---
id: RN-IDF-SENHA
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
atualizado: 2026-12-14
---

# regras-de-negocio — autenticacao-email-senha

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-SENHA-001 | Conta de e-mail e senha é uma conta do app como a conta Google. Onde os RFs e as regras de `autenticacao-google`, `convites`, `gestao-de-familia` e `cadastro-de-membros` dizem "conta Google" (entrar, aceitar convite, vincular conta a um dependente, excluir conta), vale **qualquer conta do app**, Google ou e-mail e senha. A exceção é o que depende do Google por natureza: a foto da conta Google no primeiro acesso (`RN-IDF-AUTH-003`) e a aba do Google (`RN-IDF-AUTH-012`). Conta de senha começa sem foto. | pedido do responsável (2026-12-14, `DEC-350`) | RF-IDF-SENHA-001, -003 |
| RN-IDF-SENHA-002 | O cadastro pede só **nome** (1 a 60 caracteres), **e-mail** e **senha**, mais o aceite dos Termos de Uso e da Política de Privacidade, registrado como em `RN-IDF-AUTH-011`. Nada além de nome e e-mail é coletado na criação da conta (Diretriz 4.8 da App Store, primeiro critério). | Diretriz 4.8 (verificada em 2026-12-14); `RN-IDF-AUTH-011` | RF-IDF-SENHA-001 |
| RN-IDF-SENHA-003 | O e-mail é guardado e comparado em minúsculas, sem espaços nas pontas. Criar conta com e-mail que já tem conta (de senha ou Google) **não diz isso na tela**: o app segue para a tela do código, e o dono do e-mail recebe um aviso com o caminho para entrar ou recuperar a senha. Assim a tela não revela quem tem conta. Cadastro **não confirmado** não conta como conta: se o e-mail tem só um cadastro de senha não confirmado criado **há mais de 15 minutos**, o novo cadastro o substitui (nome e senha novos) e o código vai para o e-mail; com menos de 15 minutos, o cadastro pendente fica e o novo recebe a mesma resposta, sem código. Assim um cadastro feito com o e-mail de outra pessoa não prende o e-mail nem confirma a senha de quem o fez. Os textos do aviso e dos códigos estão em [Textos dos e-mails](#textos-dos-e-mails). | derivado (não revelar existência de conta); revisão dos PRs 129 e 130 (pré-tomada de conta) | RF-IDF-SENHA-001 |
| RN-IDF-SENHA-004 | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). | pedido do responsável (2026-12-14); NIST SP 800-63B (tamanho mínimo, sem composição, lista de senhas proibidas); `RNF-SEG-020` | RF-IDF-SENHA-001, -004, -005, -007 |
| RN-IDF-SENHA-005 | A conta nasce **com o e-mail não confirmado** e não entra até confirmar. Conta não confirmada em **7 dias** é apagada por uma rotina diária, e o e-mail volta a ficar livre. Antes disso, um novo cadastro com o mesmo e-mail pode substituí-la (`RN-IDF-SENHA-003`). Ao confirmar o código, o app entra com a senha que a pessoa digitou no cadastro; se ela não entrar (o cadastro confirmado era de outra pessoa com o mesmo e-mail), o app leva direto a "Esqueci minha senha", e a dona do e-mail cria uma nova senha. | pedido do responsável (2026-12-14) | RF-IDF-SENHA-001, -002 |
| RN-IDF-SENHA-006 | Os códigos têm **6 dígitos** e chegam por e-mail, no idioma do app de quem pediu (en-US ou pt-BR). Código de confirmação vale **24 horas**; código de nova senha vale **1 hora**. Pedir um código novo invalida o anterior do mesmo tipo. "Reenviar código" fica indisponível por 60 s depois de cada envio. Os e-mails saem de `no-reply@my-family-pal.com` (prod) e `no-reply@dev.my-family-pal.com` (dev). | pedido do responsável (2026-12-14); ADR-0071 | RF-IDF-SENHA-002, -004 |
| RN-IDF-SENHA-007 | Falha de login por senha mostra uma única mensagem ("E-mail ou senha incorretos."), igual para e-mail sem conta, senha errada e conta que entra só com Google. "Esqueci a senha" responde igual exista ou não a conta. | derivado (não revelar existência de conta); `RN-IDF-TESTE-007` | RF-IDF-SENHA-003, -004 |
| RN-IDF-SENHA-008 | **Bloqueio por tentativas:** depois de **5 falhas seguidas** de senha na mesma conta, o login fica recusado por um tempo que cresce a cada nova falha, até **15 minutos**; um login certo depois da espera zera a contagem. Concluir "Esqueci a senha" libera a conta na hora. Pedidos de código (confirmação ou nova senha) para o mesmo e-mail ficam limitados a **5 por hora**. O bloqueio é do Cognito (ADR-0071) e o app só traduz o erro; e-mail sem conta recebe a mesma resposta. | pedido do responsável (2026-12-14); ADR-0071 | RF-IDF-SENHA-006 |
| RN-IDF-SENHA-009 | **Senha primeiro, Google depois:** quando alguém entra com Google e o e-mail verificado da conta Google é o de uma conta de senha **com e-mail confirmado**, o Google é **ligado** a essa conta (mesmo usuário, mesmo identificador, mesma família). Se a conta de senha ainda não foi confirmada, ela é apagada e o login com Google segue com conta própria. | derivado; `BL-IDF-AUTH-02` | RF-IDF-SENHA-008 |
| RN-IDF-SENHA-010 | **Google primeiro, senha depois:** e-mail que já entra só com Google não ganha conta de senha pelo cadastro (`RN-IDF-SENHA-003`); o aviso por e-mail manda usar "Continuar com Google". Criar senha para conta Google segue no backlog (`BL-IDF-AUTH-03`). Excluir a conta remove os dois meios de entrada. | derivado; `BL-IDF-AUTH-03` | RF-IDF-SENHA-001, -008 |
| RN-IDF-SENHA-011 | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. | pedido do responsável (2026-12-14, "ainda atrás de um toggle"); ADR-0013; ADR-0071 | RF-IDF-SENHA-001 a -009 |
| RN-IDF-SENHA-012 | **Dev:** o cadastro só aceita e-mails da lista de convidados de dev (a mesma das contas Google, `/mfp/dev/auth/allowed-emails`). **Todos os ambientes:** o domínio `e2e.my-family-pal.test` é reservado para contas de teste criadas pela API (`RF-IDF-TESTE-001`, só em dev) e é recusado no cadastro pela tela. | `AGENTS.md` (dev só para convidados); ADR-0066 | RF-IDF-SENHA-001 |
| RN-IDF-SENHA-013 | Trocar a senha ou concluir "Esqueci a senha" **encerra todas as outras sessões** da conta (outros aparelhos e web-app); a sessão de quem trocou continua ou começa com a nova senha. | derivado (segurança da conta); `RNF-SEG-020` | RF-IDF-SENHA-004, -007 |
| RN-IDF-SENHA-014 | A reautenticação de "Excluir conta" (`RN-IDF-AUTH-010`) é feita com a senha atual para conta de senha e com o Google para conta Google; conta com os dois meios escolhe qualquer um. | derivado; `RN-IDF-AUTH-010` | RF-IDF-SENHA-007, RF-IDF-AUTH-010 |
| RN-IDF-SENHA-015 | **Prod começa desligado.** Ligar os toggles de prod é decisão do responsável, depois de: telas aprovadas e implementadas nas três plataformas, envio de e-mail de prod fora do sandbox do SES e E2E verde em dev. Desligar o toggle de servidor em prod quando já existem contas de senha deixa essas contas sem entrar (as ligadas ao Google entram pelo Google): só com decisão do responsável e aviso às pessoas afetadas (runbook do `servico-identidade-familia`). | pedido do responsável (2026-12-14); `AGENTS.md`, seção 7, regra 15 (nada em prod sem ok) | RF-IDF-SENHA-009 |

## Mensagens ao usuário

Sugestões em pt-BR; os textos definitivos entram no catálogo de textos (en-US e pt-BR) com os protótipos.

| Situação | Mensagem (sugerida) |
|---|---|
| Login recusado | "E-mail ou senha incorretos." |
| E-mail inválido no cadastro | "Informe um e-mail válido." |
| Senha fora do tamanho | "Use de 10 a 64 caracteres." |
| Senha igual ao e-mail | "Escolha uma senha diferente do seu e-mail." |
| Senha comum | "Essa senha é muito comum. Escolha outra." |
| Código enviado (cadastro) | "Enviamos um código de 6 dígitos para {email}." |
| Código incorreto | "Código incorreto. Confira o e-mail e tente de novo." |
| Código vencido | "Este código venceu. Peça um novo." |
| Esqueci a senha | "Se houver uma conta com este e-mail, enviamos um código." |
| Bloqueio por tentativas | "Muitas tentativas. Espere alguns minutos e tente de novo, ou use \"Esqueci minha senha\"." |
| Limite de códigos | "Muitas tentativas. Espere alguns minutos e tente de novo." |
| Senha atual errada | "Senha atual incorreta." |
| Senha trocada | "Senha trocada. Saímos da sua conta nos outros aparelhos." |
| Dev fora da lista | "Este ambiente é só para convidados." |
| E-mail de aviso (conta já existe) | Assunto "Você já tem uma conta no My Family Pal"; corpo com "Entrar", "Esqueci minha senha" ou "Continuar com Google", conforme o meio da conta |

## Textos dos e-mails

Propostos para aprovação (`PQ-341`). O código vai em destaque; os e-mails saem de `no-reply@my-family-pal.com` (prod) ou `no-reply@dev.my-family-pal.com` (dev), no idioma do app de quem pediu (`RN-IDF-SENHA-006`). Nenhum e-mail diz se outra conta existe além do que o dono do e-mail já sabe.

| E-mail | Quando | pt-BR | en-US |
|---|---|---|---|
| Código de confirmação | Cadastro e "Reenviar código" (`RF-IDF-SENHA-001`, `-002`) | **Assunto:** Seu código do My Family Pal. **Corpo:** Seu código para confirmar o e-mail é **123456**. Ele vale por 24 horas. Se você não criou uma conta, ignore este e-mail. | **Subject:** Your My Family Pal code. **Body:** Your code to confirm your e-mail is **123456**. It expires in 24 hours. If you did not create an account, ignore this e-mail. |
| Código de nova senha | "Esqueci minha senha" (`RF-IDF-SENHA-004`) | **Assunto:** Nova senha do My Family Pal. **Corpo:** Seu código para criar uma nova senha é **123456**. Ele vale por 1 hora. Se você não pediu, ignore este e-mail: sua senha continua a mesma. | **Subject:** Reset your My Family Pal password. **Body:** Your code to set a new password is **123456**. It expires in 1 hour. If you did not ask for it, ignore this e-mail: your password stays the same. |
| Você já tem uma conta | Cadastro com e-mail que já tem conta confirmada, de senha ou Google (`RN-IDF-SENHA-003`, `-010`) | **Assunto:** Você já tem uma conta no My Family Pal. **Corpo:** Alguém tentou criar uma conta com este e-mail, mas ele já tem uma. Para entrar, abra o app e use "Entrar com e-mail" ou, se a conta é do Google, "Continuar com Google". Esqueceu a senha? Use "Esqueci minha senha" na tela de entrada. Se não foi você, ignore este e-mail: nada mudou na sua conta. | **Subject:** You already have a My Family Pal account. **Body:** Someone tried to create an account with this e-mail, but it already has one. To sign in, open the app and use "Sign in with e-mail" or, if it is a Google account, "Continue with Google". Forgot your password? Use "Forgot my password" on the sign-in screen. If it was not you, ignore this e-mail: nothing changed in your account. |

O aviso "Você já tem uma conta" conta para o limite de 5 envios por e-mail por hora (`RN-IDF-SENHA-008`) e não sai para cadastro não confirmado com menos de 15 minutos.
