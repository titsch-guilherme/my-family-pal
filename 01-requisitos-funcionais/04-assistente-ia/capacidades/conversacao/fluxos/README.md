---
id: FL-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# fluxos — conversacao

```mermaid
sequenceDiagram
  actor U as Usuário do chat
  participant App as App (aba Assistente)
  participant Ag as Assistente (my-family-pal.com/agent)
  participant S as Serviço de destino
  U->>App: "convida o Pedro"
  App->>Ag: mensagem + sessão do usuário
  Ag-->>App: estado "Pensando…"
  Ag->>Ag: ferramentas visíveis = permissões do usuário
  Ag->>S: create_invite em nome do usuário
  Ag-->>App: estado "Salvando…"
  S->>S: autorização final (é administrador?)
  S-->>Ag: convite criado
  Ag-->>App: texto em tempo real + cartão "Compartilhar convite"
  U->>App: toca no botão
  App->>App: folha de compartilhamento nativa
```

### FL-IA-CONVERSA-01 — Pedido com ação

- Ator principal: usuário do chat.
- Requisitos: RF-IA-CONVERSA-002 a -005, -008, -011; RF-IA-LIMITES-001 a -005.
- Pré-condições: sessão válida; usuário em uma família; conexão; limite de uso não atingido.

**Caminho feliz**
1. O usuário escreve o pedido. A mensagem aparece na conversa e o estado "Pensando…".
2. O assistente identifica a intenção, os membros citados e os parâmetros.
3. O assistente escolhe uma ferramenta entre as visíveis para o usuário.
4. Se a ferramenta exige confirmação, segue `FL-IA-LIMITES-01`.
5. O assistente chama a ferramenta em nome do usuário (estado "Consultando seus dados…" ou "Salvando…").
6. O serviço autoriza e executa.
7. O texto da resposta chega em tempo real, seguido do cartão de resultado.

**Caminhos alternativos**
- A1: no passo 2, faltam dados: o assistente pergunta e volta ao passo 2 com a resposta.
- A2: no passo 2, membro ambíguo: o assistente pergunta qual, com botões de escolha.
- A3: no passo 3, não há ferramenta visível para o pedido: responde conforme `RN-IA-CONVERSA-008`.
- A4: no passo 7, a ação depende do dispositivo: o cartão traz o botão correspondente (`RN-IA-CONVERSA-011`).
- A5: em qualquer passo, o usuário toca em "Parar": `RN-IA-CONVERSA-014`.

**Erros**
- E1: no passo 6, o serviço recusa por permissão: o assistente informa que o usuário não tem permissão; não tenta de novo por outro caminho.
- E2: no passo 6, erro ou tempo esgotado: `RF-IA-CONVERSA-008`.
- E3: sessão expirada em qualquer passo: nenhuma ferramenta é chamada; o app leva à introdução.
- E4: sem conexão: `RF-IA-CONVERSA-013`. Limite atingido ou modelo fora do ar: `RF-IA-CONVERSA-012`.

### FL-IA-CONVERSA-02 — Histórico

- Ator principal: usuário do chat.
- Requisitos: RF-IA-CONVERSA-009.

**Caminho feliz**
1. Na aba Assistente, o usuário abre "Conversas".
2. Vê a lista das conversas dele.
3. Toca em uma: a conversa abre com tudo encerrado (sem botões de confirmação).
4. Escreve um pedido novo: a conversa continua.

**Caminhos alternativos**
- A1: "Nova conversa": abre uma conversa vazia.
- A2: "Apagar conversa" ou "Apagar todas as conversas": pede confirmação na própria tela e exclui.
