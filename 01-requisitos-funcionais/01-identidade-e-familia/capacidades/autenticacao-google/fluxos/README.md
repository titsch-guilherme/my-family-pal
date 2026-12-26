---
id: FL-IDF-AUTH
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
---

# fluxos — autenticacao-google

## Visão geral da entrada no app

```mermaid
flowchart TD
  A[Abrir app] --> B[Splash padrão do OS]
  B --> C{Sessão válida?}
  C -- não --> D[Introdução: Continuar com Google]
  D --> E[Tela do Google]
  E -- cancelou --> D
  E -- ok --> F{Participa de família?}
  C -- sim --> F
  F -- sim --> G[Início da família]
  F -- não --> H["Criar sua família (PQ-022)"]
  H --> G
  L[Link de convite] --> M[Aceitar convite - ver convites]
  M --> E
```

### FL-IDF-AUTH-01 — Primeiro acesso sem convite

- Ator principal: visitante.
- Requisitos: RF-IDF-AUTH-001, -002, -003, -004, -005, -007.
- Pré-condições: app instalado; nenhuma sessão no dispositivo; conta Google nunca usada no app.
- Gatilho: o visitante abre o app.

**Caminho feliz**
1. O sistema operacional exibe a splash padrão.
2. O app mostra a tela de introdução.
3. O visitante toca em "Continuar com Google".
4. O sistema abre o login do Google (aba do navegador do sistema ou tela do Google; aceito em PQ-060).
5. O visitante escolhe a conta e autoriza.
6. O app mostra os Termos de Uso e a Política de Privacidade (RF-IDF-AUTH-011, proposto); com o aceite, cria a conta do usuário (nome, e-mail, foto) e a sessão.
7. Como o usuário não participa de família, o app mostra "Criar sua família" (`FL-IDF-FAMILIA-01`) (decidido em 2026-12-07, PQ-022).

**Caminhos alternativos**
- A1 — no passo 5, o visitante cancela: volta ao passo 2, sem mensagem de erro.
- A2 — no passo 6, a conta já existe e participa de uma família: o app vai para o Início (`FL-IDF-AUTH-03`).

**Erros**
- E1 — no passo 4 ou 5, sem conexão: mensagem de falha e botão para tentar de novo; permanece na introdução.
- E2 — no passo 6, falha ao criar a conta: mensagem de falha; nenhuma conta parcial; o usuário pode tentar de novo.
- E3 — no passo 6, a conta está bloqueada (pelo backoffice): mensagem informando que o acesso está indisponível e como pedir suporte.

**Pós-condições**
- Conta de usuário criada; sessão ativa no dispositivo; termos aceitos registrados.

### FL-IDF-AUTH-02 — Reabrir o app com sessão válida

- Ator principal: membro.
- Requisitos: RF-IDF-AUTH-001, RF-IDF-AUTH-006.
- Pré-condições: sessão válida no dispositivo.

**Caminho feliz**
1. Splash padrão.
2. O app valida a sessão.
3. O app mostra o Início da família.

**Caminhos alternativos**
- A1 — no passo 2, o usuário não participa mais de família (foi removido ou saiu em outro dispositivo): o app mostra aviso e a tela "Criar sua família".

**Erros**
- E1 — no passo 2, sessão expirada ou revogada: o app mostra a introdução com a mensagem de sessão terminada.
- E2 — no passo 2, sem conexão: o app abre com os dados locais disponíveis, conforme `02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia`.

### FL-IDF-AUTH-03 — Login de usuário existente sem sessão

- Ator principal: membro que saiu da conta ou usa um dispositivo novo.
- Requisitos: RF-IDF-AUTH-003, RF-IDF-AUTH-005.

**Caminho feliz**
1. Introdução → "Continuar com Google" → escolha da conta.
2. O app reconhece a conta existente e cria a sessão.
3. O app mostra o Início da família, com o mesmo papel de antes.

### FL-IDF-AUTH-04 — Sair da conta

- Ator principal: qualquer usuário conectado.
- Requisitos: RF-IDF-AUTH-008.

**Caminho feliz**
1. O usuário abre o próprio perfil e escolhe "Sair da conta".
2. O app pede confirmação simples.
3. O usuário confirma.
4. O app encerra a sessão no dispositivo, apaga os dados locais da família e mostra a introdução.

**Caminhos alternativos**
- A1 — no passo 3, o usuário cancela: nada muda.

**Pós-condições**
- Sessão encerrada no dispositivo atual; participação na família inalterada.

### FL-IDF-AUTH-05 — Excluir conta (proposto)

- Ator principal: adulto ativo.
- Requisitos: RF-IDF-AUTH-010. Regras: `RN-IDF-AUTH-010`. (decidido em 2026-12-07, PQ-030)

**Caminho feliz**
1. O usuário abre o próprio perfil e escolhe "Excluir conta".
2. O app explica o efeito (conta e dados dele dentro da família serão excluídos) na confirmação reforçada, e o usuário confirma.
3. Se o último login foi há mais de 5 minutos, o app pede a reautenticação: a senha atual para conta com senha, o Google para conta só com Google (`RN-IDF-SENHA-014`). Com a senha certa, a exclusão segue na hora; com o Google, o usuário volta ao perfil e repete a exclusão.
4. O sistema exclui a conta e os dados do usuário na família (`CMD-DeleteUserAccount`) e encerra a sessão.
5. O app mostra a introdução.

**Caminhos alternativos**
- A1 — no passo 1, o usuário é o último administrador com outros adultos ativos: o app pede que promova outro antes e oferece abrir a lista de membros.
- A2 — no passo 2, o usuário é o único adulto ativo: o aviso inclui a exclusão da família, dos perfis de dependentes e dos dados dela.
- A3 — o usuário cancela em qualquer passo: nada muda.
- A4 — no passo 3, a conta tem senha e Google: o app pede a senha atual e oferece "Confirmar com o Google".
- A5 — no passo 3, o usuário não lembra a senha: toca em "Esqueci minha senha" e segue `RF-IDF-SENHA-005`.

**Erros**
- E1 — falha na reautenticação ou sem conexão: mensagem de falha; nada é excluído. Com a senha errada, "Senha atual incorreta."; com o Google recusado ou de outra conta, o perfil diz que a conta não foi excluída e pede a mesma conta. A recusa por conta bloqueada também é falha aqui, e a sessão atual continua (`RN-IDF-AUTH-013`).

**Pós-condições**
- Conta e dados pessoais do usuário excluídos; conteúdo compartilhado permanece na família; ação registrada para auditoria.

### FL-IDF-AUTH-06 — Conta bloqueada pelo backoffice

- Ator principal: qualquer pessoa com conta, adulta ou dependente.
- Requisitos: RF-IDF-AUTH-012. Regras: `RN-IDF-AUTH-013` a `RN-IDF-AUTH-015`.
- Pré-condições: a conta, ou a família dela, está bloqueada (`RF-BKO-ACAO-001`, `-002`).
- Gatilho: um serviço recusa um pedido do app, ou o login é recusado, por conta bloqueada. A reautenticação de "Excluir conta" não é gatilho (A4).

**Caminho feliz**
1. O app encerra a sessão no dispositivo e apaga os dados locais da família.
2. O app mostra "Sua conta está bloqueada", sem navegação.
3. A pessoa escolhe "Escrever para o suporte", e o app de e-mail abre com o endereço preenchido.
4. O suporte desbloqueia a conta.
5. A pessoa volta para o login, entra e chega ao destino de `RF-IDF-AUTH-005`.

**Caminhos alternativos**
- A1: no passo 3, não há app de e-mail; a pessoa copia o endereço mostrado na tela.
- A2: no passo 3, a pessoa escolhe "Voltar para o login" e entra com outra conta.
- A3: antes do passo 1, a sessão terminou sem o app saber do bloqueio; o app mostra a introdução (`RF-IDF-AUTH-006`), e a tela aparece quando a pessoa tenta entrar.
- A4: a recusa vem na reautenticação de "Excluir conta" (`FL-IDF-AUTH-05`, E1); o app mostra a mensagem de falha e mantém a sessão e os dados locais. Se a conta bloqueada for a da sessão, o caminho feliz começa na próxima recusa de um serviço.

**Pós-condições**
- Nenhum dado da família no dispositivo; no servidor, nada muda.
