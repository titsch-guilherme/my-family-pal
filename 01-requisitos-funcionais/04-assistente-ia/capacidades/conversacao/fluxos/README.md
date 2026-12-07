---
id: FL-IA-CONVERSA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/conversacao]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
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
  Ag->>Ag: ferramentas visíveis = permissões do usuário
  Ag->>S: create_invite em nome do usuário
  S->>S: autorização final (é administrador?)
  S-->>Ag: convite criado
  Ag-->>App: resposta + cartão "Compartilhar convite"
  U->>App: toca no botão
  App->>App: folha de compartilhamento nativa
```

### FL-IA-CONVERSA-01 — Pedido com ação

- Ator principal: usuário do chat.
- Requisitos: RF-IA-CONVERSA-002 a -005, -008; RF-IA-LIMITES-001 a -005.
- Pré-condições: sessão válida; usuário em uma família.

**Caminho feliz**
1. O usuário escreve o pedido.
2. O assistente identifica a intenção, os membros citados e os parâmetros.
3. O assistente escolhe uma ferramenta entre as visíveis para o usuário.
4. Se a ferramenta exige confirmação, segue `FL-IA-LIMITES-01`.
5. O assistente chama a ferramenta em nome do usuário.
6. O serviço autoriza e executa.
7. O assistente responde com o resumo e o cartão de resultado.

**Caminhos alternativos**
- A1 — no passo 2, faltam dados: o assistente pergunta e volta ao passo 2 com a resposta.
- A2 — no passo 2, membro ambíguo: o assistente pergunta qual.
- A3 — no passo 3, não há ferramenta visível para o pedido: responde conforme `RN-IA-CONVERSA-008`.
- A4 — no passo 7, a ação depende do dispositivo: o cartão traz o botão correspondente (`RN-IA-CONVERSA-011`).

**Erros**
- E1 — no passo 6, o serviço recusa por permissão: o assistente informa que o usuário não tem permissão; não tenta de novo por outro caminho.
- E2 — no passo 6, erro ou tempo esgotado: `RF-IA-CONVERSA-008`.
- E3 — sessão expirada em qualquer passo: nenhuma ferramenta é chamada; o app leva à introdução.
