---
id: FL-IDF-SENHA
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, infra]
atualizado: 2026-12-14
---

# fluxos — autenticacao-email-senha

Pré-condição comum: toggle ligado (`RN-IDF-SENHA-011`). Com ele desligado, nenhum destes fluxos começa: a tela de entrada só tem "Continuar com Google".

### FL-IDF-SENHA-01 — Criar conta e confirmar o e-mail

- Ator principal: visitante (ou convidado vindo do aceite de convite).
- Requisitos: RF-IDF-SENHA-001, -002, -005.

**Caminho feliz**
1. Na tela de entrada, o visitante toca em "Criar conta com e-mail".
2. Informa nome, e-mail e senha, marca o aceite dos termos e toca em "Criar conta".
3. O servidor confere toggle, lista de convidados (só dev), domínio reservado e regras de senha, cria a conta não confirmada e envia o código.
4. O app mostra "Código de confirmação" com o e-mail informado.
5. O visitante informa o código; o e-mail fica confirmado.
6. O app entra com a sessão da conta e segue o destino de `RF-IDF-AUTH-005` (primeira família, ou o convite que o trouxe).

**Caminhos alternativos**
- A1 — no passo 3, o e-mail já tem conta: nada é criado, o dono recebe o aviso (`RN-IDF-SENHA-003`) e o app segue para o passo 4 igual.
- A2 — no passo 5, o visitante toca em "Reenviar código": novo código, o anterior deixa de valer, botão indisponível por 60 s.
- A3 — o visitante fecha o app no passo 4: ao entrar depois com e-mail e senha, volta ao passo 4 com um código novo (`FL-IDF-SENHA-02`, A1).

**Erros**
- E1 — no passo 2, senha fora das regras ou e-mail inválido: o app aponta o campo e não envia.
- E2 — no passo 3, e-mail fora da lista de dev: "Este ambiente é só para convidados.".
- E3 — no passo 5, código errado ou vencido: mensagem do RF-IDF-SENHA-002; o visitante tenta de novo ou reenvia.
- E4 — no passo 3, limite de códigos atingido: mensagem de "Muitas tentativas".

### FL-IDF-SENHA-02 — Entrar com e-mail e senha

- Ator principal: pessoa com conta de senha; teste automatizado com conta de teste (só em dev).
- Requisitos: RF-IDF-SENHA-003, -006.

**Caminho feliz**
1. Na tela de entrada (ou na tela de aceite de convite), a pessoa preenche "E-mail" e "Senha" e toca em "Entrar com e-mail".
2. O app obtém os tokens no Cognito e guarda a sessão como no login com Google.
3. O app segue o destino de `RF-IDF-AUTH-005`.

**Caminhos alternativos**
- A1 — no passo 2, a conta não foi confirmada: o app pede um código novo e abre "Código de confirmação" (`FL-IDF-SENHA-01`, passo 4).

**Erros**
- E1 — no passo 2, credenciais recusadas: "E-mail ou senha incorretos.".
- E2 — no passo 2, conta bloqueada por tentativas: mensagem de bloqueio com o caminho para "Esqueci minha senha".
- E3 — no passo 2, rede ou provedor: mensagem de `RF-IDF-AUTH-007`, e-mail mantido.

### FL-IDF-SENHA-03 — Esqueci minha senha

- Ator principal: pessoa com conta de senha.
- Requisitos: RF-IDF-SENHA-004, -005.

**Caminho feliz**
1. Na tela de entrada, a pessoa toca em "Esqueci minha senha".
2. Informa o e-mail e toca em "Enviar código".
3. O app mostra a mensagem neutra e a tela "Nova senha"; se o e-mail tem conta de senha, o código chega.
4. A pessoa informa o código e a nova senha e toca em "Salvar".
5. O servidor troca a senha, encerra as outras sessões e libera um eventual bloqueio.
6. O app entra com a nova senha e segue o destino de `RF-IDF-AUTH-005`.

**Erros**
- E1 — no passo 4, código errado ou vencido: mensagem do RF-IDF-SENHA-002; a senha não muda.
- E2 — no passo 4, nova senha fora das regras: o app aponta o campo.
- E3 — no passo 2, limite de códigos: mensagem de "Muitas tentativas".

### FL-IDF-SENHA-04 — Trocar a senha

- Ator principal: pessoa com conta de senha, com sessão.
- Requisitos: RF-IDF-SENHA-007.

**Caminho feliz**
1. No próprio perfil, a pessoa toca em "Trocar senha".
2. Informa a senha atual e a nova senha e toca em "Salvar".
3. O servidor troca a senha e encerra as outras sessões; a deste aparelho continua.
4. O app volta ao perfil com "Senha trocada. Saímos da sua conta nos outros aparelhos.".

**Erros**
- E1 — no passo 2, senha atual errada: "Senha atual incorreta."; conta para o bloqueio.
- E2 — no passo 2, nova senha fora das regras: o app aponta o campo.

### FL-IDF-SENHA-05 — Ligar o Google a uma conta de senha

- Ator principal: pessoa com conta de senha confirmada.
- Requisitos: RF-IDF-SENHA-008.

**Caminho feliz**
1. A pessoa toca em "Continuar com Google" e escolhe a conta Google do mesmo e-mail.
2. No primeiro login federado, o servidor encontra a conta de senha confirmada do mesmo e-mail e liga o Google a ela.
3. O app entra na mesma conta, com a mesma família.

**Caminhos alternativos**
- A1 — no passo 2, a conta de senha do e-mail não foi confirmada: ela é apagada e o login com Google cria conta própria (`RF-IDF-AUTH-004`).
