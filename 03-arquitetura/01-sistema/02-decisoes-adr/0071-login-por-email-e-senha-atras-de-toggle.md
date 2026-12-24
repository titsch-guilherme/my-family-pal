---
id: ADR-0071
status: aprovado
deriva_de: [ADR-0013, ADR-0015, ADR-0066, ADR-0067, 01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 98-prompt/2026-12-14-001-login-por-email-e-senha.md, 08-governanca/riscos/README.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, codigo/infra, codigo/contratos, codigo/e2e-mobile, codigo/e2e-web, 03-arquitetura/01-sistema/05-seguranca-e-autenticacao, 03-arquitetura/01-sistema/06-integracoes]
atualizado: 2026-12-24
aprovado_em: 2026-12-13   # revisão holística (01-identidade-e-familia)
---

# ADR-0071 — Login por e-mail e senha do produto, atrás de toggle, a partir do login de teste

## Contexto

- O único login do produto é o Google federado pelo Cognito (ADR-0015). O [RISCO-001](../../../08-governanca/riscos/README.md) é a recusa na App Store pela **Diretriz 4.8**. O texto vigente, conferido em 2026-12-14 (página "App Review Guidelines", atualização de 16/10/2026), diz que um app que usa login de terceiro (Google, entre outros) para a conta principal precisa oferecer **outro serviço de login equivalente** que: (1) limite a coleta a nome e e-mail; (2) permita à pessoa **manter o e-mail privado** ao criar a conta; (3) não colete interações para anúncios sem consentimento. A exceção "o app usa só o próprio sistema de conta" não vale enquanto houver Google.
- O ADR-0066 criou um **login de teste**: e-mail e senha no mesmo pool, `USER_PASSWORD_AUTH` sem SDK, contas criadas só por API (`CMD-CreateTestAccount`) no domínio `e2e.my-family-pal.test`, só em dev, atrás de `auth.password-sign-in.enabled` (AppConfig) e `auth_password_sign_in_ui_enabled` (Remote Config). Em prod os app clients não têm fluxo de senha e a build de prod não tem o adaptador.
- O ADR-0015 já deixou a direção para contas nativas e vínculo (seção "Contas nativas e vínculo de contas", PQ-059): pool com IdP nativo e federado, envio de e-mail pelo SES, ligação do Google a um usuário nativo verificado com `AdminLinkProviderForUser`.
- **Pedido do responsável (2026-12-14, `DEC-350`):** converter o login de teste no login por usuário e senha do backlog, ainda atrás de toggle, para mitigar o risco de a Apple negar a release.

## Decisão

### 1. Um login por senha, do produto, nos dois ambientes

O login por e-mail e senha deixa de ser recurso de teste e passa a ser do produto (capacidade [`autenticacao-email-senha`](../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/README.md), `RF-IDF-SENHA-001` a `-009`). Ele existe na infraestrutura e nas builds de **dev e prod**; o que muda entre os ambientes é o valor dos toggles. A conta de teste do E2E entra **pelo mesmo formulário** (`RF-IDF-TESTE-002`), e só a API de contas de teste continua restrita a dev.

### 2. Cognito: o que muda no pool

| Item | Hoje | Passa a ser |
|---|---|---|
| Autocadastro | desligado | ligado; o gatilho `PreSignUp` decide (seção 4) |
| Fluxos dos app clients `android`, `ios`, `web-app` | dev: `USER_PASSWORD_AUTH`; prod: nenhum | `USER_PASSWORD_AUTH` e `REFRESH_TOKEN_AUTH` nos dois ambientes, ao lado do Authorization Code + PKCE do Google |
| Verificação de e-mail | não há | código de 6 dígitos por e-mail (`auto_verified_attributes: email`); confirmação vale 24 h e nova senha 1 h (limites do Cognito) |
| Política de senha | dev: 12 caracteres | mínimo **10**, sem exigência de maiúscula, número ou símbolo (`RN-IDF-SENHA-004`, `RNF-SEG-020`) |
| Bloqueio por tentativas | padrão do Cognito | o mesmo: depois de 5 falhas, espera que cresce até 15 min; não é configurável e é aceito (`RN-IDF-SENHA-008`) |
| Prevenção de enumeração | ligada | ligada (`PreventUserExistenceErrors`); vale para login e "esqueci a senha" |
| Envio de e-mail | não há | **dev:** e-mail padrão do Cognito (cota baixa, suficiente para convidados). **prod:** SES com `no-reply@my-family-pal.com` (identidade de domínio já usada pela lista de espera). Ligar o toggle em prod exige o SES de prod fora do sandbox |
| Texto dos e-mails | não há | gatilho `CustomMessage` com os textos do catálogo, em en-US e pt-BR pelo atributo `locale` gravado no cadastro |

Usar `USER_PASSWORD_AUTH` (senha sobre TLS para o Cognito) em vez de SRP mantém a chamada HTTPS sem SDK já usada nos três clientes; a senha nunca passa por servidor nosso no login.

### 3. Quem fala com quem

| Operação | Caminho |
|---|---|
| Entrar | Cliente → Cognito `InitiateAuth` (`USER_PASSWORD_AUTH`), como no login de teste. No web, os tokens seguem para o *token handler* (`POST /api/auth/v1/token`, DEC-300) para o refresh ir para o cookie |
| Criar conta | Cliente → `CMD-SignUpWithPassword` (novo, sem JWT) no `servico-identidade-familia` → confere regras de senha, domínio reservado, toggle e lista de dev → Cognito `SignUp` com `ClientMetadata` assinado pelo serviço. O `PreSignUp` recusa `SignUp` sem essa assinatura, o que fecha o atalho de chamar o Cognito direto com o client id público |
| Confirmar e-mail e reenviar código | Cliente → Cognito `ConfirmSignUp` / `ResendConfirmationCode` → com o código certo, o cliente entra (seção 5) |
| Esqueci a senha | Cliente → Cognito `ForgotPassword`; nova senha por `CMD-ConfirmPasswordReset` (novo, sem JWT) no serviço, que confere as regras e chama `ConfirmForgotPassword`, depois `AdminUserGlobalSignOut` |
| Trocar senha | Cliente → `CMD-ChangePassword` (novo, com JWT) no serviço, que confere as regras e chama `ChangePassword` com o access token do usuário, depois revoga as outras sessões |
| Excluir conta | Igual ao ADR-0015; a reautenticação de conta de senha é um novo `InitiateAuth` (`auth_time` recente) |

Os três comandos novos entram no catálogo de [`identidade-familia`](../03-cqrs-e-eventos/catalogo-identidade-familia.md) quando a implementação começar; nenhum vai para o assistente. As rotas sem JWT seguem o limite de requisições do estágio e um limite por e-mail no serviço (5 códigos por hora, `RN-IDF-SENHA-008`).

**Risco aceito:** `ChangePassword` e `ConfirmForgotPassword` também podem ser chamados direto no Cognito por quem tem o access token ou o código. Nesse atalho só valem as regras do pool (tamanho); a lista de senhas comuns e "igual ao e-mail" não. Só o próprio dono da conta consegue fazer isso, então o efeito é ele escolher uma senha fraca para si. Fechar o atalho exigiria o plano Plus do Cognito (credenciais comprometidas) ou um proxy completo do Cognito; nenhum dos dois compensa agora.

### 4. Gatilhos

| Gatilho | Regra |
|---|---|
| `PreSignUp_SignUp` | aceita só com a assinatura do serviço, toggle ligado, e-mail fora do domínio de teste e, em dev, na lista de convidados |
| `PreSignUp_AdminCreateUser` | só contas de teste, só em dev (como hoje, ADR-0066) |
| `PreSignUp_ExternalProvider` (Google) | se existe usuário nativo **confirmado** com o mesmo e-mail, `AdminLinkProviderForUser` e o login segue no usuário nativo (mesmo `sub`, mesmo `userId`); se o nativo existe e **não** está confirmado, ele é apagado e o Google segue com conta própria (`RN-IDF-SENHA-009`); lista de dev como hoje |
| Pre-token generation | como hoje, mais: usuário que **só tem senha** não recebe token com `auth.password-sign-in.enabled` desligado (login e renovação); usuário ligado ao Google continua recebendo |
| `CustomMessage` | textos e idioma dos e-mails de código e do aviso "você já tem conta" |

Criar conta com e-mail que já existe: o serviço não chama `SignUp`, responde como se tivesse criado e envia o aviso pelo SES (prod) ou pelo canal de dev (`RN-IDF-SENHA-003`). Uma rotina diária apaga nativos não confirmados com mais de 7 dias.

### 5. Depois do código, a pessoa já está dentro

Para não pedir a senha de novo depois do código (`RF-IDF-SENHA-002`), o cliente guarda a senha **só na memória da tela** durante o cadastro e faz o `InitiateAuth` logo após `ConfirmSignUp`. Se o app foi fechado no meio, a pessoa entra com e-mail e senha e cai na tela do código (`FL-IDF-SENHA-02`, A1). Senha nunca é gravada em disco, log ou telemetria.

### 6. Toggles

Os nomes de hoje ficam (o código e as jornadas E2E já os usam):

| Flag | Fonte | Dev | Prod | Efeito |
|---|---|---|---|---|
| `auth.password-sign-in.enabled` | AWS AppConfig do ambiente | ligado | **desligado** até o ok do responsável | Servidor: cadastro, login, códigos e renovação de quem só tem senha; contas de teste (só dev). Web: também mostra a interface, via `QRY-GetFeatureFlags` |
| `auth_password_sign_in_ui_enabled` | Firebase Remote Config do projeto do ambiente (`my-family-pal-dev` e `my-family-pal`) | ligado | **desligado** até o ok do responsável | Mostra a interface nos apps nativos |

- A build de prod dos apps passa a conter o adaptador de senha e a ler o Remote Config do projeto de prod. Isso **substitui** o item 5 das camadas de recusa do ADR-0066 ("a build prod não tem o adaptador").
- Leitura que falha vale desligado. Ligar: servidor primeiro, interface depois; desligar: na ordem inversa.
- Ligar em prod é ação em prod (`AGENTS.md`, seção 7, regra 15): só com o ok do responsável, depois das telas aprovadas e implementadas, do SES de prod e do E2E verde em dev (`RN-IDF-SENHA-015`).
- Código atrás de interruptor não é mock (ADR-0067, `AGENTS.md` regra 23): o adaptador de senha vai para prod desligado.

### 7. O que fica do ADR-0066

- Continua: E2E caixa preta, conta vazia por jornada, `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` com chave, domínio reservado, teto, expurgo, `testAccounts` só em dev e o `synth` falhando se for ligado em prod.
- Muda: a seção 2 ("só para contas de teste, só em dev") e os itens 1, 4 e 5 da seção 3 (camadas de recusa). Prod passa a ter fluxo de senha nos app clients e autocadastro, recusados pelo toggle e pelo `PreSignUp`; contas de teste nascem confirmadas e entram pelo formulário do produto; o formulário de teste e as chaves `intro.test*` saem.
- As jornadas E2E mudam pouco: o mesmo campo, botão e conta; sai o aviso "Só para contas de teste". Qualquer mudança em fluxo que as jornadas usam é combinada antes com a frente dona do E2E.

### 8. Diretriz 4.8: o que resolve e o que não resolve

O login por e-mail e senha próprio atende o critério (1), só nome e e-mail (`RN-IDF-SENHA-002`), e o (3), sem rastreio para anúncios. O critério (2), **manter o e-mail privado**, não é garantido pelo app: quem usa iCloud+ pode criar a conta com um endereço do "Ocultar meu e-mail" sugerido pelo próprio teclado do iOS no campo de e-mail, e isso deve ser explicado nas notas para o revisor, mas a leitura fica com a Apple. Por isso o risco **cai, mas não some**. Sign in with Apple atende os três critérios por construção e fica como `BL-IDF-AUTH-04`, a decidir antes da primeira submissão (PQ-221).

Quando o login com a Apple for revisto, avaliar junto a **conexão com o iCloud por conta** para as agendas externas do módulo 08: hoje o iCloud entra só por link ([ADR-0088](0088-agendas-externas-somente-leitura.md); pedido do responsável em 2026-12-24, `DEC-1246`).

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Sign in with Apple agora, no lugar de e-mail e senha | Atende a 4.8 sem discussão, mas não foi o pedido, só ajuda no iOS e ainda deixaria o E2E com o login de teste separado. Fica no backlog como próximo passo se o revisor recusar |
| Manter o login de teste separado e criar outro login do produto | Dois formulários e dois caminhos de senha para manter; o E2E não testaria o login real |
| Managed login do Cognito (página hospedada) para cadastro e senha | Tela fora do design system, em aba do navegador, com textos e idiomas do Cognito; perde a tela própria que o protótipo vai definir |
| SRP no lugar de `USER_PASSWORD_AUTH` | Exige SDK ou implementação de SRP nos três clientes; ganho pequeno com TLS e sem servidor próprio no caminho do login |
| Plano Plus do Cognito (credenciais comprometidas, bloqueio adaptativo) | Custo por MAU maior; as regras de senha no serviço cobrem o essencial (seção 3, risco aceito) |
| Um único toggle também para os apps (sem Remote Config) | O ADR-0013 separa as fontes por quem lê; os apps já leem o Remote Config para esta interface |

## Consequências

- Prod ganha superfície de ataque por senha (força bruta, enumeração, abuso de envio de código). Mitigação: toggle desligado até a liberação, bloqueio do Cognito, prevenção de enumeração, limite de códigos, regras de senha no serviço, WAF opcional (`RNF-SEG-019`, `RNF-SEG-020`).
- Custo: MAU do Cognito igual por usuário; SES de prod por mensagem (centavos por mil); nenhuma tabela nova além dos registros de limite de código.
- Novo trabalho de design: telas de criar conta, código, esqueci a senha, nova senha e trocar senha, e a tela `Login` com o toggle ligado. A interface só é implementada depois de aprovada.
- `03-arquitetura/01-sistema/05-seguranca-e-autenticacao` e `06-integracoes` (SES do Cognito) são atualizados quando este ADR for aprovado.

## Transição

PRs pequenos, cada um revisado antes do seguinte:

1. **Infra e gatilhos:** pool (autocadastro, verificação, política, SES em prod), app clients com senha nos dois ambientes, `PreSignUp` com assinatura, vínculo no `ExternalProvider`, pre-token, `CustomMessage`, rotina de não confirmados; toggles de prod criados desligados.
2. **Serviço:** `CMD-SignUpWithPassword`, `CMD-ConfirmPasswordReset`, `CMD-ChangePassword`, regras de senha, limite de códigos; contrato e catálogo.
3. **Web-app**, depois **Android** e **iOS** (`DEC-055`): telas aprovadas, adaptador de senha na build de prod, leitura do toggle de prod.
4. **E2E:** troca do formulário de teste pelo do produto nas jornadas, combinada com a frente dona do E2E.
5. Deploy em dev; ligar em prod só com o ok do responsável.
