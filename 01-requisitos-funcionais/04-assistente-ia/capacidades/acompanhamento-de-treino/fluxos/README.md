---
id: FL-IA-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-13
---

# fluxos — acompanhamento-de-treino

```mermaid
sequenceDiagram
  actor U as Membro
  participant P as Painel do treino (app)
  participant S as Sessão no aparelho
  participant Ag as Assistente
  participant Sv as servico-saude
  U->>P: toca "Registrar série"
  P->>S: registra a série
  Note over P,S: sem modelo e sem rede
  U->>Ag: "fiz 10 com 30" + retrato da sessão
  Ag-->>P: ação validada (série 2: 30 kg × 10)
  P->>S: aplica, se a revisão bate
  U->>P: toca "Concluir treino"
  P->>Sv: envia a sessão inteira
  Sv-->>Ag: resumo
  Ag-->>U: cartão "Treino concluído"
```

### FL-IA-TREINO-01 — Fazer o treino com o assistente

- Ator principal: membro, no assistente.
- Requisitos: RF-IA-TREINO-001 a RF-IA-TREINO-006.

**Caminho feliz**
1. O usuário pede "começa meu treino" ou toca em "Começar treino" no cartão "Treino de hoje".
2. A sessão começa e o painel aparece: exercício, série, carga e repetições sugeridas.
3. O usuário faz a série e toca em "Registrar série". O descanso começa sozinho.
4. No fim do descanso, o painel mostra a próxima série. O ciclo se repete.
5. A qualquer momento, o usuário fala ou escreve ("fiz 8 com 32", "como faz esse?") e o assistente registra ou responde.
6. Terminado o exercício, o painel passa para o próximo.

**Alternativos**
- A1: sem plano ativo: o assistente pergunta qual treino.
- A2: "Pular": o exercício fica pulado, com "Desfazer".
- A3: teclado aberto: o painel recolhe para uma linha.
- A4: "Sair do modo treino": o painel vira a faixa "Treino em andamento".

**Erros**
- E1: valor fora dos limites: nada é registrado; a conversa mostra o limite.
- E2: a sessão mudou enquanto o assistente respondia: o pedido não é aplicado.
- E3: sem conexão: o painel continua; a conversa fica desativada.

### FL-IA-TREINO-02 — Concluir o treino

- Requisitos: RF-IA-TREINO-007, RF-IA-TREINO-008.

**Caminho feliz**
1. Registrada a última série, o botão principal do painel vira "Concluir treino".
2. O usuário toca. A sessão é salva e a conversa mostra o cartão "Treino concluído".
3. "Abrir resumo" leva à tela de resumo do módulo 03.

**Alternativos**
- A1: "terminei, salva" com séries por fazer: cartão de confirmação com o que falta.
- A2: "descarta esse treino": cartão de confirmação; nada fica salvo.
- A3: sem conexão: o cartão traz "Não sincronizado" e a sessão sobe depois.
