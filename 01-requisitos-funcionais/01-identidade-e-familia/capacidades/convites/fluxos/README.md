---
id: FL-IDF-CONVITE
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [app-android, app-ios, web-app, landing-page, servico-identidade-familia]
atualizado: 2026-12-07
---

# fluxos — convites

```mermaid
sequenceDiagram
  actor Adm as Administrador
  participant App as App (quem convida)
  participant OS as Folha de compartilhamento do OS
  actor Conv as Convidado
  participant Link as {domínio do ambiente}/invite/{token}
  Adm->>App: Adicionar → Nome "Pedro" (não dependente) → Compartilhar convite
  App->>App: cria convite + membro Pendente
  App->>OS: texto + link
  Adm->>OS: escolhe WhatsApp/SMS/e-mail/...
  OS-->>Conv: mensagem com o link
  Conv->>Link: toca no link
  Link-->>Conv: abre o app (ou página web com loja / continuar no navegador)
  Conv->>App: Entrar com Google e aceitar
  App->>App: valida convite, liga conta ao membro, convite = usado
  App-->>Conv: Início da família
  App-->>Adm: Pedro aparece como Ativo
```

### FL-IDF-CONVITE-01 — Convidar um adulto

- Ator principal: administrador.
- Requisitos: RF-IDF-CONVITE-001, -002, -003.
- Pré-condições: administrador conectado, na tela Família.
- Gatilho: toca em "Adicionar".

**Caminho feliz**
1. O app mostra o formulário com "Nome" e "É dependente" (desmarcada).
2. O administrador digita o nome.
3. O administrador toca em "Compartilhar convite".
4. O app cria o convite (válido por 7 dias (decidido em 2026-12-07, PQ-020)) e o membro pendente.
5. O app abre a folha de compartilhamento nativa com o texto e o link.
6. O administrador escolhe o destino e envia pelo app escolhido.
7. Ao voltar, o administrador vê o membro com o selo "Pendente" na tela Família.

**Caminhos alternativos**
- A1 — no passo 2, o administrador marca "É dependente": o botão vira "Adicionar à família" e o fluxo segue `FL-IDF-MEMBRO-01`. Um membro sem papel de administrador só tem o caminho de dependente ("Adicionar dependente", sem a caixa) (revisto em 2026-12-13, DIV-015).
- A2 — no passo 6, o administrador fecha a folha sem enviar: o membro continua "Pendente"; o convite pode ser compartilhado de novo (`FL-IDF-CONVITE-04`).
- A3 — no web-app sem compartilhamento do sistema: no passo 5, o app mostra o link com "Copiar link" (decidido em 2026-12-08, PQ-035).

**Erros**
- E1 — no passo 4, falha de rede: mensagem de erro; formulário preservado; nada é criado.

**Pós-condições**
- Convite válido e membro pendente existem, mesmo sem confirmação de envio.

### FL-IDF-CONVITE-02 — Abrir o link de convite

- Ator principal: convidado.
- Requisitos: RF-IDF-CONVITE-004.
- Gatilho: toca no link recebido.

**Caminho feliz (app instalado)**
1. O sistema operacional reconhece o link de `{domínio do ambiente}/invite/` (`my-family-pal.com` em prod, `dev.my-family-pal.com` em dev) e abre o app.
2. O app consulta o convite e mostra a tela de aceite no estado correspondente (`FL-IDF-CONVITE-03`).

**Caminhos alternativos**
- A1 — no passo 1, app não instalado no celular: o navegador abre a página do convite com o resumo, o botão da loja da plataforma e "Continuar no navegador" (decidido em 2026-12-07, PQ-021).
  - A1.1 — o convidado instala o app: na primeira abertura, se a plataforma permitir recuperar o convite, o app mostra a tela de aceite; senão, mostra a introdução, que orienta a abrir o link de novo.
  - A1.2 — o convidado escolhe "Continuar no navegador": a tela de aceite abre no web-app do mesmo ambiente (`{domínio do ambiente}/app`).
- A2 — link aberto no computador: a página do convite abre no web-app diretamente.

**Erros**
- E1 — no passo 2, sem conexão: o app informa que não foi possível carregar o convite e oferece tentar de novo.

### FL-IDF-CONVITE-03 — Aceitar convite

- Ator principal: convidado.
- Requisitos: RF-IDF-CONVITE-009 a -013.
- Pré-condições: tela de aceite aberta.

**Caminho feliz (convite válido, sem sessão)**
1. O app mostra quem convidou e "Você aparecerá como {nome}".
2. O convidado toca em "Entrar com Google e aceitar".
3. Login com Google (`FL-IDF-AUTH-01`, passos 4 a 6).
4. O app valida o convite de novo e confere se a conta não participa de outra família.
5. O app liga a conta ao membro pendente (Ativo, papel Membro) e marca o convite como usado.
6. O app mostra o Início da família.

**Caminhos alternativos**
- A1 — no passo 1, o convidado já está conectado e sem família: o botão é "Aceitar convite"; pula o passo 3.
- A2 — no passo 4, a conta já é membro desta família: mostra "Você já faz parte desta família"; o convite não é consumido.
- A3 — no passo 4, a conta participa de outra família (decidido em 2026-12-07, PQ-023): mostra a explicação e as opções. Se o convidado escolher sair e a saída for permitida (`FL-IDF-FAMILIA-04`), após confirmação reforçada ele sai da família atual e segue no passo 5. Se escolher manter, nada muda e o convite continua válido.
- A4 — o convidado fecha a tela: nada muda; o convite segue válido até expirar.

**Erros**
- E1 — no passo 1 ou 4, convite indisponível (expirado, usado, cancelado, inexistente): mostra a mensagem única e "Ir para o início do app".
- E2 — no passo 3, login cancelado: volta ao passo 1.
- E3 — no passo 5, outro aceite do mesmo link terminou antes: tratar como E1.

**Pós-condições**
- Conta é membro ativo de exatamente uma família; convite "usado".

### FL-IDF-CONVITE-04 — Gerenciar convite pendente

- Ator principal: administrador.
- Requisitos: RF-IDF-CONVITE-006, -007, -008.
- Gatilho: toca em um membro "Pendente" na tela Família.

**Caminho feliz (compartilhar de novo)**
1. O app mostra o membro pendente com o estado do convite (válido até {data} ou expirado) e as ações.
2. Convite válido: o administrador toca em "Compartilhar convite"; a folha nativa abre com o mesmo link.

**Caminhos alternativos**
- A1 — convite expirado: a ação é "Gerar novo convite"; um novo link é criado e a folha nativa abre.
- A2 — "Cancelar convite": confirmação simples; o link fica indisponível e o membro sai da lista.
- A3 — "Corrigir nome": o administrador altera o nome do pendente antes do aceite (`RN-IDF-MEMBRO-010`).

### FL-IDF-CONVITE-05 — Vincular conta Google a um dependente

- Ator principal: responsável; depois, o dependente.
- Requisitos: RF-IDF-CONVITE-014, RF-IDF-MEMBRO-004.
- Pré-condições: perfil de dependente sem conta vinculada.

**Caminho feliz**
1. No perfil do dependente, o responsável toca em "Compartilhar convite de vínculo".
2. O app cria o convite de vínculo; o perfil mostra "Vínculo pendente"; a folha nativa abre.
3. O dependente (ou o responsável, no dispositivo do dependente) abre o link e vê "Vincular sua conta Google ao perfil de {dependente}".
4. Entra com uma conta Google sem família.
5. O app liga a conta ao perfil; o perfil continua "Dependente" e gerenciado.
6. O dispositivo do dependente mostra o Início com as permissões de dependente.

**Erros**
- E1 — no passo 4, a conta já participa de família: o vínculo não é feito; mensagem orienta usar outra conta.
- E2 — convite indisponível: mensagem única de indisponível.
